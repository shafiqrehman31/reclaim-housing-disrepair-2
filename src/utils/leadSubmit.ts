import { type DisrepairIssueId } from '../config/site';

export interface LeadSubmissionRequest {
  property_type: string;
  disrepair_issues: DisrepairIssueId[];
  reported_to_landlord: string;
  health_or_belongings_impact: string;
  full_name: string;
  phone: string;
  email: string;
  postcode: string;
  callback_time: string;
  gdpr_consent: boolean;
  utm_source: string;
  utm_medium: string;
  utm_campaign: string;
  page_url: string;
}

export interface EstimatedTier {
  label: string;
  indicativeRange: string;
  priority: string;
}

export interface LeadSubmitResponse {
  success: boolean;
  referenceId: string;
  estimatedTier: EstimatedTier;
  deliveryMode: 'live' | 'not_configured';
  teamNotified: boolean;
  userNotified: boolean;
  warning?: string;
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

export async function submitLead(payload: LeadSubmissionRequest): Promise<LeadSubmitResponse> {
  const response = await fetch('/api/leads', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  });

  const data = (await response.json().catch(() => null)) as
    | (Partial<LeadSubmitResponse> & { error?: string })
    | null;

  if (!response.ok || !data || !data.success || !data.referenceId || !data.estimatedTier) {
    throw new Error(
      data?.error ||
        'We could not send your enquiry to our assessment team right now. Please try again.',
    );
  }

  return {
    success: true,
    referenceId: data.referenceId,
    estimatedTier: data.estimatedTier,
    deliveryMode: data.deliveryMode === 'live' ? 'live' : 'not_configured',
    teamNotified: Boolean(data.teamNotified),
    userNotified: Boolean(data.userNotified),
    ...(typeof data.warning === 'string' && data.warning.length > 0
      ? { warning: data.warning }
      : {}),
  };
}
