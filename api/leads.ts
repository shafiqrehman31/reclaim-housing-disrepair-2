import type { IncomingMessage, ServerResponse } from 'node:http';
import nodemailer from 'nodemailer';

const TEAM_RECIPIENTS = [
  'cuebixinfo@gmail.com',
  'anasicm@gmail.com',
  'shafiq.rehman31@gmail.com',
];

const BRAND_NAME = 'Claim Housing Disrepair';
const BRAND_DOMAIN = 'reclaim-housing-disrepair.co.uk';
const BRAND_EMAIL = 'claims@reclaim-housing-disrepair.co.uk';

const ALLOWED_PROPERTY_TYPES = new Set(['Council Tenant', 'Housing Association']);

const ALLOWED_ISSUES = new Map<string, string>([
  ['damp_mould', 'Damp & Black Mould'],
  ['water_leaks', 'Water Leaks / Roof Damage'],
  ['heating_boiler', 'Broken Heating / Boiler'],
  ['structural_windows', 'Structural Cracks / Windows'],
  ['plumbing_drainage', 'Plumbing / Drainage'],
  ['infestation_rot', 'Infestation / Rot'],
]);

const ALLOWED_REPORTED = new Set([
  'Yes, over 3 months ago',
  'Yes, recently (under 3 months)',
  'No, not yet',
]);

const ALLOWED_IMPACT = new Set([
  'Yes — Health / Breathing Issues',
  'Yes — Damaged Furniture / Clothes',
  'Both Health & Belongings',
  'Neither, Just Unresolved Repairs',
]);

const ALLOWED_CALLBACK_WINDOWS = new Set(['Morning', 'Afternoon', 'Evening']);

interface VercelRequestLike extends IncomingMessage {
  body?: unknown;
}

interface ValidatedLead {
  reference_id: string;
  full_name: string;
  phone: string;
  email: string;
  postcode: string;
  callback_time: string;
  property_type: string;
  disrepair_issues: string[];
  reported_to_landlord: string;
  health_or_belongings_impact: string;
  utm_source: string;
  utm_medium: string;
  utm_campaign: string;
  page_url: string;
  submitted_at: string;
}

interface EstimatedTier {
  label: string;
  indicativeRange: string;
  priority: string;
}

interface OutgoingEmail {
  to: string | string[];
  subject: string;
  text: string;
  html: string;
  replyTo?: string;
}

type MailProvider = 'smtp' | 'resend' | 'none';

const RATE_LIMIT_WINDOW_MS = 15 * 60 * 1000;
const RATE_LIMIT_MAX_REQUESTS = 10;
const ipHits = new Map<string, number[]>();

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const windowStart = now - RATE_LIMIT_WINDOW_MS;
  const recent = (ipHits.get(ip) ?? []).filter((ts) => ts > windowStart);

  if (recent.length >= RATE_LIMIT_MAX_REQUESTS) {
    ipHits.set(ip, recent);
    return true;
  }

  recent.push(now);
  ipHits.set(ip, recent);

  if (ipHits.size > 2000) {
    for (const [key, timestamps] of ipHits.entries()) {
      const active = timestamps.filter((ts) => ts > windowStart);
      if (active.length === 0) {
        ipHits.delete(key);
      } else {
        ipHits.set(key, active);
      }
    }
  }

  return false;
}

function getClientIp(req: VercelRequestLike): string {
  const forwarded = req.headers['x-forwarded-for'];
  if (typeof forwarded === 'string' && forwarded.length > 0) {
    return forwarded.split(',')[0].trim();
  }
  return req.socket?.remoteAddress || 'unknown';
}

function sendJson(res: ServerResponse, statusCode: number, body: Record<string, unknown>): void {
  res.statusCode = statusCode;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.end(JSON.stringify(body));
}

async function readJsonBody(req: VercelRequestLike): Promise<{ data?: unknown; error?: string }> {
  if (req.body !== undefined && req.body !== null) {
    if (typeof req.body === 'string') {
      if (req.body.length > 32768) {
        return { error: 'Request payload is too large.' };
      }
      try {
        return { data: JSON.parse(req.body) };
      } catch {
        return { error: 'Invalid JSON payload.' };
      }
    }
    return { data: req.body };
  }

  return new Promise((resolve) => {
    let raw = '';
    let size = 0;
    req.on('data', (chunk: Buffer) => {
      size += chunk.length;
      if (size > 32768) {
        resolve({ error: 'Request payload is too large.' });
        req.destroy();
        return;
      }
      raw += chunk.toString('utf8');
    });
    req.on('end', () => {
      try {
        resolve({ data: raw ? JSON.parse(raw) : {} });
      } catch {
        resolve({ error: 'Invalid JSON payload.' });
      }
    });
    req.on('error', () => resolve({ error: 'Could not read request body.' }));
  });
}

function escapeHtml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function sanitizeHeader(value: string): string {
  return value.replace(/[\r\n]+/g, ' ').trim();
}

function sanitizeTextField(value: unknown, maxLength: number): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLength);
}

function sanitizeUrl(value: unknown): string {
  if (typeof value !== 'string') return '';
  try {
    const parsed = new URL(value.trim());
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return parsed.toString().slice(0, 500);
    }
    return '';
  } catch {
    return '';
  }
}

function formatPostcode(raw: string): string {
  const cleaned = raw.replace(/\s+/g, '').toUpperCase();
  return cleaned.length > 3 ? `${cleaned.slice(0, -3)} ${cleaned.slice(-3)}` : cleaned;
}

function isValidUkPhone(phone: string): boolean {
  const stripped = phone.replace(/[\s()-]/g, '');
  return /^(?:(?:\+44|0044)[1-9]\d{8,9}|0[1-9]\d{8,9})$/.test(stripped);
}

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) && email.length <= 254;
}

function isValidUkPostcode(postcode: string): boolean {
  const normalized = postcode.trim().toUpperCase();
  return /^[A-Z]{1,2}\d[A-Z\d]?\s*\d[A-Z]{2}$/.test(normalized);
}

function generateReferenceId(): string {
  const randomDigits = Math.floor(10000 + Math.random() * 89999);
  return `CHD-${randomDigits}`;
}

function calculateEstimatedTier(
  issues: string[],
  reported: string,
  impact: string,
): EstimatedTier {
  let score = issues.length;

  if (reported === 'Yes, over 3 months ago') {
    score += 3;
  } else if (reported === 'Yes, recently (under 3 months)') {
    score += 1;
  }

  if (impact === 'Both Health & Belongings') {
    score += 3;
  } else if (
    impact === 'Yes — Health / Breathing Issues' ||
    impact === 'Yes — Damaged Furniture / Clothes'
  ) {
    score += 2;
  }

  if (issues.includes('damp_mould') || issues.includes('heating_boiler')) {
    score += 1;
  }

  if (score >= 7) {
    return {
      label: 'High-Priority Statutory Claim Tier',
      indicativeRange: '£3,500 – £8,500+*',
      priority: 'Priority Review',
    };
  }
  if (score >= 4) {
    return {
      label: 'Enhanced Disrepair Tier',
      indicativeRange: '£2,000 – £5,000+*',
      priority: 'Fast-Track Survey',
    };
  }
  return {
    label: 'Initial Repair & Review Tier',
    indicativeRange: '£1,200 – £3,000+*',
    priority: 'Standard Assessment',
  };
}

function validateLeadBody(body: unknown): { lead?: ValidatedLead; error?: string } {
  if (!body || typeof body !== 'object') {
    return { error: 'Invalid request payload.' };
  }

  const raw = body as Record<string, unknown>;

  const propertyType = sanitizeTextField(raw.property_type, 80);
  if (!ALLOWED_PROPERTY_TYPES.has(propertyType)) {
    return { error: 'Please select a valid social housing tenancy type.' };
  }

  if (!Array.isArray(raw.disrepair_issues) || raw.disrepair_issues.length === 0) {
    return { error: 'Please select at least one disrepair issue.' };
  }

  const uniqueIssues: string[] = [];
  for (const item of raw.disrepair_issues) {
    if (typeof item === 'string' && ALLOWED_ISSUES.has(item) && !uniqueIssues.includes(item)) {
      uniqueIssues.push(item);
    }
  }
  if (uniqueIssues.length === 0) {
    return { error: 'Please select valid disrepair issues.' };
  }

  const reported = sanitizeTextField(raw.reported_to_landlord, 100);
  if (!ALLOWED_REPORTED.has(reported)) {
    return { error: 'Please confirm whether you have reported this to your landlord.' };
  }

  const impact = sanitizeTextField(raw.health_or_belongings_impact, 100);
  if (!ALLOWED_IMPACT.has(impact)) {
    return { error: 'Please select how the disrepair has affected your household.' };
  }

  const fullName = sanitizeTextField(raw.full_name, 120);
  if (fullName.length < 2) {
    return { error: 'Please enter your full name.' };
  }

  const phone = sanitizeTextField(raw.phone, 32);
  if (!isValidUkPhone(phone)) {
    return { error: 'Please enter a valid UK phone number.' };
  }

  const email = sanitizeTextField(raw.email, 254).toLowerCase();
  if (!isValidEmail(email)) {
    return { error: 'Please enter a valid email address.' };
  }

  const rawPostcode = sanitizeTextField(raw.postcode, 16);
  if (!isValidUkPostcode(rawPostcode)) {
    return { error: 'Please enter a valid UK postcode.' };
  }

  const callbackTime = sanitizeTextField(raw.callback_time, 32);
  if (!ALLOWED_CALLBACK_WINDOWS.has(callbackTime)) {
    return { error: 'Please select a valid preferred callback window.' };
  }

  if (raw.gdpr_consent !== true) {
    return { error: 'Please confirm GDPR consent to continue.' };
  }

  return {
    lead: {
      reference_id: generateReferenceId(),
      full_name: fullName,
      phone,
      email,
      postcode: formatPostcode(rawPostcode),
      callback_time: callbackTime,
      property_type: propertyType,
      disrepair_issues: uniqueIssues,
      reported_to_landlord: reported,
      health_or_belongings_impact: impact,
      utm_source: sanitizeTextField(raw.utm_source, 80) || 'direct',
      utm_medium: sanitizeTextField(raw.utm_medium, 80) || 'none',
      utm_campaign: sanitizeTextField(raw.utm_campaign, 120) || 'organic',
      page_url: sanitizeUrl(raw.page_url),
      submitted_at: new Date().toISOString(),
    },
  };
}

function buildTeamEmail(lead: ValidatedLead, tier: EstimatedTier) {
  const issueLabels = lead.disrepair_issues.map((id) => ALLOWED_ISSUES.get(id) ?? id);
  const issuesText = issueLabels.join(', ');
  const submittedReadable = new Date(lead.submitted_at).toLocaleString('en-GB', {
    dateStyle: 'medium',
    timeStyle: 'short',
    timeZone: 'Europe/London',
  });

  const subject = sanitizeHeader(
    `New Disrepair Lead #${lead.reference_id} — ${lead.postcode} (${lead.property_type})`,
  );

  const text = [
    `New housing disrepair enquiry received via ${BRAND_NAME}`,
    ``,
    `Reference ID: #${lead.reference_id}`,
    `Submitted: ${submittedReadable} (UK)`,
    `Estimated Tier: ${tier.label} (${tier.indicativeRange}) — ${tier.priority}`,
    ``,
    `TENANT DETAILS`,
    `Full Name: ${lead.full_name}`,
    `Phone: ${lead.phone}`,
    `Email: ${lead.email}`,
    `Postcode: ${lead.postcode}`,
    `Preferred Callback: ${lead.callback_time}`,
    ``,
    `CLAIM DETAILS`,
    `Landlord / Property Type: ${lead.property_type}`,
    `Disrepair Issues: ${issuesText}`,
    `Reported to Landlord: ${lead.reported_to_landlord}`,
    `Health / Belongings Impact: ${lead.health_or_belongings_impact}`,
    ``,
    `ATTRIBUTION`,
    `UTM Source: ${lead.utm_source}`,
    `UTM Medium: ${lead.utm_medium}`,
    `UTM Campaign: ${lead.utm_campaign}`,
    lead.page_url ? `Page URL: ${lead.page_url}` : '',
    `GDPR Consent: Confirmed`,
  ].join('\n');

  const safeRows: Array<[string, string]> = [
    ['Reference ID', `#${lead.reference_id}`],
    ['Submitted', `${submittedReadable} (UK)`],
    ['Estimated Tier', `${tier.label} (${tier.indicativeRange})`],
    ['Priority', tier.priority],
    ['Full Name', lead.full_name],
    ['Phone', lead.phone],
    ['Email', lead.email],
    ['Postcode', lead.postcode],
    ['Preferred Callback', lead.callback_time],
    ['Landlord Type', lead.property_type],
    ['Disrepair Issues', issuesText],
    ['Reported to Landlord', lead.reported_to_landlord],
    ['Health / Belongings Impact', lead.health_or_belongings_impact],
    ['UTM Source / Medium / Campaign', `${lead.utm_source} / ${lead.utm_medium} / ${lead.utm_campaign}`],
    ['GDPR Consent', 'Confirmed'],
  ];

  const rowsHtml = safeRows
    .map(
      ([label, value]) => `
        <tr>
          <td style="padding:10px 14px;border-bottom:1px solid #e2e8f0;color:#475569;font-size:13px;font-weight:600;width:38%;vertical-align:top;">${escapeHtml(label)}</td>
          <td style="padding:10px 14px;border-bottom:1px solid #e2e8f0;color:#0b2536;font-size:13px;vertical-align:top;">${escapeHtml(value)}</td>
        </tr>`,
    )
    .join('');

  const pageUrlBlock = lead.page_url
    ? `<p style="margin:16px 0 0;font-size:12px;color:#64748b;">Submitted from: <a href="${escapeHtml(lead.page_url)}" style="color:#0d9488;">${escapeHtml(lead.page_url)}</a></p>`
    : '';

  const html = `
<!doctype html>
<html lang="en">
  <body style="margin:0;padding:24px;background:#f8fafc;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;color:#0b2536;">
    <div style="max-width:640px;margin:0 auto;background:#ffffff;border:1px solid #e2e8f0;border-radius:12px;overflow:hidden;">
      <div style="background:#0b2536;padding:22px 24px;color:#ffffff;">
        <p style="margin:0 0 4px;font-size:12px;color:#5eead4;font-weight:600;letter-spacing:0.04em;">${escapeHtml(BRAND_NAME)}</p>
        <h1 style="margin:0;font-size:20px;font-weight:700;">New Housing Disrepair Enquiry</h1>
      </div>
      <div style="padding:24px;">
        <table style="width:100%;border-collapse:collapse;border:1px solid #e2e8f0;border-radius:8px;">
          ${rowsHtml}
        </table>
        ${pageUrlBlock}
      </div>
    </div>
  </body>
</html>`.trim();

  return { subject, text, html };
}

function buildUserEmail(lead: ValidatedLead, tier: EstimatedTier) {
  const issueLabels = lead.disrepair_issues.map((id) => ALLOWED_ISSUES.get(id) ?? id);
  const issuesText = issueLabels.join(', ');
  const firstName = lead.full_name.split(/\s+/)[0] || lead.full_name;

  const subject = sanitizeHeader(
    `We've Received Your Enquiry — Reference #${lead.reference_id} | ${BRAND_NAME}`,
  );

  const text = [
    `Hello ${firstName},`,
    ``,
    `Thank you for completing the eligibility check with ${BRAND_NAME}. We have received your enquiry and your case reference is ready.`,
    ``,
    `YOUR CASE SUMMARY`,
    `Reference ID: #${lead.reference_id}`,
    `Estimated Claim Tier: ${tier.indicativeRange} (${tier.label})`,
    `Landlord / Property Type: ${lead.property_type}`,
    `Issues Reported: ${issuesText}`,
    `Postcode: ${lead.postcode}`,
    `Preferred Callback Window: ${lead.callback_time}`,
    ``,
    `WHAT HAPPENS NEXT`,
    `1. A housing disrepair specialist will call ${lead.phone} during your preferred ${lead.callback_time.toLowerCase()} window.`,
    `2. We will confirm your tenancy details and let you know which photos or repair tickets to keep handy.`,
    `3. If eligible, an independent surveyor inspection can be booked at no upfront cost.`,
    ``,
    `If you have any questions or would like to update your callback time, reply to this email or contact ${BRAND_EMAIL}.`,
    ``,
    `*Indicative tier estimate based on your answers only, not a guarantee of compensation. Final awards depend on surveyor findings, tenancy records, and legal assessment.`,
    ``,
    `Kind regards,`,
    `${BRAND_NAME}`,
    BRAND_DOMAIN,
  ].join('\n');

  const html = `
<!doctype html>
<html lang="en">
  <body style="margin:0;padding:24px;background:#f8fafc;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;color:#0b2536;">
    <div style="max-width:600px;margin:0 auto;background:#ffffff;border:1px solid #e2e8f0;border-radius:12px;overflow:hidden;">
      <div style="background:#0b2536;padding:24px;color:#ffffff;">
        <p style="margin:0 0 6px;font-size:12px;color:#5eead4;font-weight:600;letter-spacing:0.04em;">${escapeHtml(BRAND_NAME)}</p>
        <h1 style="margin:0;font-size:22px;font-weight:700;">Your enquiry is confirmed</h1>
      </div>
      <div style="padding:24px;">
        <p style="margin:0 0 16px;font-size:15px;line-height:1.6;color:#334155;">
          Hello ${escapeHtml(firstName)},<br />
          Thank you for completing your housing disrepair eligibility check. Our team has received your details and will review your case shortly.
        </p>

        <div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:10px;padding:16px 18px;margin-bottom:20px;">
          <table style="width:100%;border-collapse:collapse;">
            <tr>
              <td style="padding:4px 0;font-size:12px;color:#64748b;">Reference ID</td>
              <td style="padding:4px 0;font-size:14px;font-weight:700;color:#0b2536;text-align:right;font-family:monospace;">#${escapeHtml(lead.reference_id)}</td>
            </tr>
            <tr>
              <td style="padding:4px 0;font-size:12px;color:#64748b;">Estimated Claim Tier*</td>
              <td style="padding:4px 0;font-size:14px;font-weight:700;color:#059669;text-align:right;font-family:monospace;">${escapeHtml(tier.indicativeRange)}</td>
            </tr>
            <tr>
              <td style="padding:4px 0;font-size:12px;color:#64748b;">Landlord Type</td>
              <td style="padding:4px 0;font-size:13px;color:#0b2536;text-align:right;">${escapeHtml(lead.property_type)}</td>
            </tr>
            <tr>
              <td style="padding:4px 0;font-size:12px;color:#64748b;">Issues Selected</td>
              <td style="padding:4px 0;font-size:13px;color:#0b2536;text-align:right;">${escapeHtml(issuesText)}</td>
            </tr>
            <tr>
              <td style="padding:4px 0;font-size:12px;color:#64748b;">Postcode</td>
              <td style="padding:4px 0;font-size:13px;color:#0b2536;text-align:right;font-family:monospace;">${escapeHtml(lead.postcode)}</td>
            </tr>
            <tr>
              <td style="padding:4px 0;font-size:12px;color:#64748b;">Preferred Callback</td>
              <td style="padding:4px 0;font-size:13px;color:#0b2536;text-align:right;">${escapeHtml(lead.callback_time)}</td>
            </tr>
          </table>
        </div>

        <h2 style="margin:0 0 10px;font-size:15px;color:#0b2536;">What happens next</h2>
        <ol style="margin:0 0 20px;padding-left:20px;font-size:14px;line-height:1.65;color:#334155;">
          <li>A housing disrepair specialist will call <strong>${escapeHtml(lead.phone)}</strong> during your preferred <strong>${escapeHtml(lead.callback_time.toLowerCase())}</strong> window.</li>
          <li>We will verify your tenancy details and let you know which photos or repair tickets to keep handy.</li>
          <li>If eligible, an independent surveyor inspection can be booked at no upfront cost.</li>
        </ol>

        <p style="margin:0 0 16px;font-size:13px;color:#475569;line-height:1.6;">
          Need to update your details? Contact us at <a href="mailto:${escapeHtml(BRAND_EMAIL)}" style="color:#0d9488;text-decoration:none;font-weight:600;">${escapeHtml(BRAND_EMAIL)}</a> quoting reference <strong>#${escapeHtml(lead.reference_id)}</strong>.
        </p>

        <p style="margin:0;padding-top:16px;border-top:1px solid #e2e8f0;font-size:11px;color:#64748b;line-height:1.5;">
          *Indicative tier estimate based on your answers only, not a guarantee of compensation. Final awards depend on surveyor findings, tenancy records, and legal assessment.
        </p>
      </div>
    </div>
  </body>
</html>`.trim();

  return { subject, text, html };
}

function getConfiguredMailProvider(): MailProvider {
  if (process.env.SMTP_USER?.trim() && process.env.SMTP_PASS?.trim()) {
    return 'smtp';
  }
  if (process.env.RESEND_API_KEY?.trim()) {
    return 'resend';
  }
  return 'none';
}

function getFromAddress(provider: MailProvider): string {
  const configured = process.env.MAIL_FROM?.trim();
  if (configured) return sanitizeHeader(configured);

  if (provider === 'smtp' && process.env.SMTP_USER?.trim()) {
    return sanitizeHeader(`${BRAND_NAME} <${process.env.SMTP_USER.trim()}>`);
  }
  return sanitizeHeader(`${BRAND_NAME} <${BRAND_EMAIL}>`);
}

async function sendViaResend(email: OutgoingEmail, from: string): Promise<void> {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  if (!apiKey) {
    throw new Error('RESEND_API_KEY missing');
  }

  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      from,
      to: Array.isArray(email.to) ? email.to : [email.to],
      subject: email.subject,
      text: email.text,
      html: email.html,
      ...(email.replyTo ? { reply_to: email.replyTo } : {}),
    }),
  });

  if (!response.ok) {
    const errorBody = await response.text();
    throw new Error(`Resend API error (${response.status}): ${errorBody.slice(0, 200)}`);
  }
}

async function sendViaSmtp(email: OutgoingEmail, from: string): Promise<void> {
  const user = process.env.SMTP_USER?.trim();
  const host = process.env.SMTP_HOST?.trim() || 'smtp.gmail.com';
  const rawPass = process.env.SMTP_PASS?.trim() || '';
  const pass = host.toLowerCase().includes('gmail') ? rawPass.replace(/\s+/g, '') : rawPass;
  const port = Number(process.env.SMTP_PORT) || 465;
  const secure = port === 465;

  const transporter = nodemailer.createTransport({
    host,
    port,
    secure,
    auth: { user, pass },
  });

  await transporter.sendMail({
    from,
    to: email.to,
    subject: email.subject,
    text: email.text,
    html: email.html,
    ...(email.replyTo ? { replyTo: email.replyTo } : {}),
  });
}

async function sendEmail(provider: MailProvider, email: OutgoingEmail): Promise<void> {
  const from = getFromAddress(provider);
  if (provider === 'smtp') {
    await sendViaSmtp(email, from);
    return;
  }
  if (provider === 'resend') {
    await sendViaResend(email, from);
    return;
  }
  throw new Error('No email provider configured');
}

function getSafeReasonHint(provider: MailProvider, reason: unknown): string {
  const msg = reason instanceof Error ? reason.message : String(reason || '');
  const lower = msg.toLowerCase();

  if (provider === 'resend') {
    if (lower.includes('403') || lower.includes('verify') || lower.includes('domain') || lower.includes('testing emails')) {
      return 'Resend requires verifying your sending domain (reclaim-housing-disrepair.co.uk) and matching MAIL_FROM before sending to external email addresses.';
    }
    if (lower.includes('401') || lower.includes('invalid') || lower.includes('api key')) {
      return 'Your RESEND_API_KEY was rejected. Check that the full key starting with re_ is saved and redeploy.';
    }
    return 'Resend could not send this email. Check your RESEND_API_KEY, MAIL_FROM, and Resend logs.';
  }

  if (provider === 'smtp') {
    if (lower.includes('535') || lower.includes('eauth') || lower.includes('invalid login') || lower.includes('username and password')) {
      return 'SMTP login was rejected. For Gmail, enable 2-Step Verification and use a 16-character Google App Password in SMTP_PASS.';
    }
    return 'SMTP could not send this email. Check SMTP_HOST, SMTP_PORT, SMTP_USER, and SMTP_PASS.';
  }

  return 'Email delivery is not configured on this server.';
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function sendEmailWithRetry(provider: MailProvider, email: OutgoingEmail): Promise<void> {
  try {
    await sendEmail(provider, email);
  } catch (err) {
    const msg = err instanceof Error ? err.message.toLowerCase() : '';
    if (provider === 'resend' && (msg.includes('429') || msg.includes('rate'))) {
      await sleep(1100);
      await sendEmail(provider, email);
      return;
    }
    throw err;
  }
}

export default async function handler(req: VercelRequestLike, res: ServerResponse): Promise<void> {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    sendJson(res, 405, { success: false, error: 'Method not allowed.' });
    return;
  }

  const clientIp = getClientIp(req);
  if (isRateLimited(clientIp)) {
    sendJson(res, 429, {
      success: false,
      error: 'Too many submissions from your connection. Please wait a few minutes and try again.',
    });
    return;
  }

  const parsed = await readJsonBody(req);
  if (parsed.error) {
    sendJson(res, 400, { success: false, error: parsed.error });
    return;
  }

  const { lead, error } = validateLeadBody(parsed.data);
  if (!lead || error) {
    sendJson(res, 400, {
      success: false,
      error: error || 'Please check your details and try again.',
    });
    return;
  }

  const estimatedTier = calculateEstimatedTier(
    lead.disrepair_issues,
    lead.reported_to_landlord,
    lead.health_or_belongings_impact,
  );

  const provider = getConfiguredMailProvider();

  if (provider === 'none') {
    sendJson(res, 200, {
      success: true,
      referenceId: lead.reference_id,
      estimatedTier,
      deliveryMode: 'not_configured',
      teamNotified: false,
      teamSentCount: 0,
      teamTotalCount: TEAM_RECIPIENTS.length,
      userNotified: false,
      warning:
        'No email provider is configured yet (RESEND_API_KEY or SMTP_USER/SMTP_PASS missing in environment variables).',
    });
    return;
  }

  const teamMail = buildTeamEmail(lead, estimatedTier);
  const userMail = buildUserEmail(lead, estimatedTier);

  // Send each team recipient separately with gentle pacing to avoid Resend 2 req/s limits
  // and prevent one bounced/filtered address from blocking the other inboxes.
  let teamSentCount = 0;
  let firstTeamError: unknown = null;
  for (let i = 0; i < TEAM_RECIPIENTS.length; i += 1) {
    const recipient = TEAM_RECIPIENTS[i];
    if (provider === 'resend' && i > 0) {
      await sleep(600);
    }
    try {
      await sendEmailWithRetry(provider, {
        to: recipient,
        subject: teamMail.subject,
        text: teamMail.text,
        html: teamMail.html,
        replyTo: sanitizeHeader(lead.email),
      });
      teamSentCount += 1;
    } catch (err) {
      if (!firstTeamError) firstTeamError = err;
      console.error(`Failed to send team notification to recipient #${i + 1}:`, err);
    }
  }

  if (provider === 'resend') {
    await sleep(600);
  }

  let userNotified = false;
  let userError: unknown = null;
  try {
    await sendEmailWithRetry(provider, {
      to: lead.email,
      subject: userMail.subject,
      text: userMail.text,
      html: userMail.html,
      replyTo: BRAND_EMAIL,
    });
    userNotified = true;
  } catch (err) {
    userError = err;
    console.error('Failed to send user confirmation email:', err);
  }

  const teamNotified = teamSentCount === TEAM_RECIPIENTS.length;

  if (teamSentCount === 0 && !userNotified) {
    sendJson(res, 502, {
      success: false,
      error: getSafeReasonHint(provider, firstTeamError ?? userError),
    });
    return;
  }

  let warning: string | undefined;
  if (teamSentCount === 0) {
    warning = `Enquiry notification failed for all team inboxes: ${getSafeReasonHint(provider, firstTeamError)}`;
  } else if (teamSentCount < TEAM_RECIPIENTS.length) {
    warning = `Enquiry notification reached ${teamSentCount} of ${TEAM_RECIPIENTS.length} team inboxes. ${getSafeReasonHint(provider, firstTeamError)}`;
  } else if (!userNotified) {
    warning = `User confirmation failed: ${getSafeReasonHint(provider, userError)}`;
  }

  sendJson(res, 200, {
    success: true,
    referenceId: lead.reference_id,
    estimatedTier,
    deliveryMode: 'live',
    teamNotified,
    teamSentCount,
    teamTotalCount: TEAM_RECIPIENTS.length,
    userNotified,
    ...(warning ? { warning } : {}),
  });
}
