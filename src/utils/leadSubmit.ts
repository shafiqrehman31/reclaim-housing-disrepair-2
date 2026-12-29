import { type DisrepairIssueId, SITE_CONFIG } from '../config/site';

export interface LeadPayload {
  source: string;
  reference_id: string;
  full_name: string;
  phone: string;
  email: string;
  postcode: string;
  callback_time: string;
  property_type: string;
  disrepair_issues: DisrepairIssueId[];
  reported_to_landlord: string;
  health_or_belongings_impact: string;
  gdpr_consent: boolean;
  utm_source: string;
  utm_medium: string;
  utm_campaign: string;
  page_url: string;
  submitted_at: string;
}

export interface EstimatedTier {
  label: string;
  indicativeRange: string;
  priority: string;
}

export function formatGBP(amount: number): string {
  return new Intl.NumberFormat('en-GB', {
    style: 'currency',
    currency: 'GBP',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatPostcode(raw: string): string {
  const cleaned = raw.replace(/\s+/g, '').toUpperCase();
  return cleaned.length > 3 ? `${cleaned.slice(0, -3)} ${cleaned.slice(-3)}` : cleaned;
}

export function isValidUkPhone(phone: string): boolean {
  const stripped = phone.replace(/[\s()-]/g, '');
  return /^(?:(?:\+44|0044)[1-9]\d{8,9}|0[1-9]\d{8,9})$/.test(stripped);
}

export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim());
}

export function isValidUkPostcode(postcode: string): boolean {
  const normalized = postcode.trim().toUpperCase();
  return /^[A-Z]{1,2}\d[A-Z\d]?\s*\d[A-Z]{2}$/.test(normalized);
}

export function extractUtmParams(): {
  utm_source: string;
  utm_medium: string;
  utm_campaign: string;
} {
  if (typeof window === 'undefined') {
    return { utm_source: '', utm_medium: '', utm_campaign: '' };
  }
  const params = new URLSearchParams(window.location.search);
  return {
    utm_source: params.get('utm_source') || 'direct',
    utm_medium: params.get('utm_medium') || 'none',
    utm_campaign: params.get('utm_campaign') || 'organic',
  };
}

export function generateReferenceId(): string {
  const randomDigits = Math.floor(10000 + Math.random() * 89999);
  return `${SITE_CONFIG.referencePrefix}-${randomDigits}`;
}

export function calculateEstimatedTier(
  issues: DisrepairIssueId[],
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

export async function submitLead(payload: LeadPayload): Promise<{
  success: boolean;
  referenceId: string;
  deliveryMode: string;
}> {
  await new Promise((resolve) => setTimeout(resolve, 950));
  return {
    success: true,
    referenceId: payload.reference_id,
    deliveryMode: 'demo',
  };
}
