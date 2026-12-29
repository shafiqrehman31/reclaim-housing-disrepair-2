import { type FormEvent, useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Bug,
  Check,
  CircleAlert,
  CircleCheck,
  CloudRain,
  Droplets,
  Flame,
  House,
  LoaderCircle,
  Lock,
  RotateCcw,
  ShieldCheck,
  Wrench,
} from 'lucide-react';
import {
  CALLBACK_WINDOWS,
  CLAIM_CATEGORIES,
  type DisrepairIssueId,
  IMPACT_OPTIONS,
  REPORTING_OPTIONS,
  SITE_CONFIG,
  TENANCY_OPTIONS,
  WIZARD_STEPS,
} from '../config/site';
import {
  extractUtmParams,
  formatPostcode,
  isValidEmail,
  isValidUkPhone,
  isValidUkPostcode,
  type LeadSubmissionRequest,
  type LeadSubmitResponse,
  submitLead,
} from '../utils/leadSubmit';

export interface PreselectedIssueRequest {
  issue: DisrepairIssueId;
  nonce: number;
}

interface EligibilityWizardProps {
  preselectedIssueRequest: PreselectedIssueRequest | null;
}

interface FormErrors {
  fullName?: string;
  phone?: string;
  email?: string;
  postcode?: string;
  gdprConsent?: string;
  submit?: string;
}

const ISSUE_ICONS: Record<DisrepairIssueId, typeof Droplets> = {
  damp_mould: Droplets,
  water_leaks: CloudRain,
  heating_boiler: Flame,
  structural_windows: House,
  plumbing_drainage: Wrench,
  infestation_rot: Bug,
};

export function EligibilityWizard({ preselectedIssueRequest }: EligibilityWizardProps) {
  const [step, setStep] = useState(1);
  const [disqualifiedType, setDisqualifiedType] = useState<string | null>(null);
  const [propertyType, setPropertyType] = useState<string | null>(null);
  const [selectedIssues, setSelectedIssues] = useState<DisrepairIssueId[]>([]);
  const [reportedStatus, setReportedStatus] = useState<string | null>(null);
  const [impactStatus, setImpactStatus] = useState<string | null>(null);
  const [issueError, setIssueError] = useState('');

  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [postcode, setPostcode] = useState('');
  const [callbackTime, setCallbackTime] = useState<(typeof CALLBACK_WINDOWS)[number]>('Morning');
  const [gdprConsent, setGdprConsent] = useState(false);
  const [errors, setErrors] = useState<FormErrors>({});

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [confirmation, setConfirmation] = useState<{
    payload: LeadSubmissionRequest;
    result: LeadSubmitResponse;
  } | null>(null);

  useEffect(() => {
    if (!preselectedIssueRequest) return;
    const { issue } = preselectedIssueRequest;
    setSelectedIssues((prev) => (prev.includes(issue) ? prev : [...prev, issue]));
    setIssueError('');

    if (disqualifiedType || confirmation) {
      setDisqualifiedType(null);
      setConfirmation(null);
      setPropertyType(null);
      setStep(1);
    } else {
      setStep(
        propertyType === 'Council Tenant' || propertyType === 'Housing Association' ? 2 : 1,
      );
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [preselectedIssueRequest]);

  const handleReset = () => {
    setStep(1);
    setDisqualifiedType(null);
    setPropertyType(null);
    setSelectedIssues([]);
    setReportedStatus(null);
    setImpactStatus(null);
    setIssueError('');
    setFullName('');
    setPhone('');
    setEmail('');
    setPostcode('');
    setCallbackTime('Morning');
    setGdprConsent(false);
    setErrors({});
    setIsSubmitting(false);
    setConfirmation(null);
  };

  const handlePropertySelect = (value: string) => {
    setPropertyType(value);
    if (value === 'Private Landlord' || value === 'Homeowner') {
      setDisqualifiedType(value);
    } else {
      setDisqualifiedType(null);
      setStep(2);
    }
  };

  const toggleIssue = (issueId: DisrepairIssueId) => {
    setIssueError('');
    setSelectedIssues((prev) =>
      prev.includes(issueId) ? prev.filter((item) => item !== issueId) : [...prev, issueId],
    );
  };

  const handleIssuesContinue = () => {
    if (selectedIssues.length === 0) {
      setIssueError('Please select at least one issue affecting your home.');
      return;
    }
    setStep(3);
  };

  const handleReportedSelect = (value: string) => {
    setReportedStatus(value);
    setStep(4);
  };

  const handleImpactSelect = (value: string) => {
    setImpactStatus(value);
    setStep(5);
  };

  const handleBack = () => {
    if (disqualifiedType) {
      setDisqualifiedType(null);
      setPropertyType(null);
    } else {
      setStep((prev) => Math.max(1, prev - 1));
    }
  };

  const validateContact = (): FormErrors => {
    const nextErrors: FormErrors = {};
    if (fullName.trim().length < 2) {
      nextErrors.fullName = 'Please enter your full name.';
    }
    if (!isValidUkPhone(phone)) {
      nextErrors.phone = 'Enter a valid UK phone number (e.g. 07700 900123).';
    }
    if (!isValidEmail(email)) {
      nextErrors.email = 'Enter a valid email address.';
    }
    if (!isValidUkPostcode(postcode)) {
      nextErrors.postcode = 'Enter a valid UK postcode (e.g. M2 4WQ).';
    }
    if (!gdprConsent) {
      nextErrors.gdprConsent = 'Please tick to confirm consent so a specialist can contact you.';
    }
    return nextErrors;
  };

  const dispatchLead = async () => {
    if (!propertyType || !reportedStatus || !impactStatus) return;

    setErrors((prev) => ({ ...prev, submit: undefined }));
    setIsSubmitting(true);

    const utms = extractUtmParams();
    const payload: LeadSubmissionRequest = {
      full_name: fullName.trim(),
      phone: phone.trim(),
      email: email.trim(),
      postcode: formatPostcode(postcode),
      callback_time: callbackTime,
      property_type: propertyType,
      disrepair_issues: selectedIssues,
      reported_to_landlord: reportedStatus,
      health_or_belongings_impact: impactStatus,
      gdpr_consent: true,
      utm_source: utms.utm_source,
      utm_medium: utms.utm_medium,
      utm_campaign: utms.utm_campaign,
      page_url: typeof window !== 'undefined' ? window.location.href : '',
    };

    try {
      const result = await submitLead(payload);
      setConfirmation({ payload, result });
    } catch (err) {
      const message =
        err instanceof Error && err.message
          ? err.message
          : 'We could not send your enquiry to our assessment team right now. Please check your connection and try again.';
      setErrors((prev) => ({
        ...prev,
        submit: message,
      }));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    const validationErrors = validateContact();
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) return;
    await dispatchLead();
  };

  const progressPercent = disqualifiedType || confirmation ? 100 : (step / 5) * 100;

  return (
    <div
      id="eligibility-checker"
      className="scroll-mt-24 bg-white rounded-2xl border border-slate-200/90 shadow-[0_20px_50px_-24px_rgba(11,25,44,0.22)] overflow-hidden"
    >
      {!confirmation && (
        <div className="px-6 pt-5 pb-4 border-b border-slate-100">
          <div className="flex items-center justify-between gap-4 mb-2.5">
            <div className="flex items-center gap-2 text-xs font-medium text-slate-600">
              {disqualifiedType ? (
                <span>Eligibility check paused</span>
              ) : (
                <>
                  <span className="font-mono tabular-nums font-semibold text-[#0B2536]">
                    Step {step} of 5
                  </span>
                  <span aria-hidden="true" className="text-slate-300">
                    ·
                  </span>
                  <span>{WIZARD_STEPS[step - 1]}</span>
                </>
              )}
            </div>
            {(step > 1 || disqualifiedType) && !isSubmitting && (
              <button
                type="button"
                onClick={handleBack}
                className="inline-flex items-center gap-1 text-xs font-semibold text-slate-600 hover:text-[#0B2536] transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                Back
              </button>
            )}
          </div>
          <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
            <div
              className="h-full transition-all duration-300 ease-out rounded-full"
              style={{
                width: `${progressPercent}%`,
                background: disqualifiedType
                  ? '#64748B'
                  : 'linear-gradient(90deg, #0D9488 0%, #059669 100%)',
              }}
            />
          </div>
        </div>
      )}

      <div className="p-6 sm:p-7">
        {isSubmitting && (
          <div
            className="py-16 flex flex-col items-center justify-center text-center animate-step-in"
            role="status"
            aria-live="polite"
          >
            <LoaderCircle className="w-10 h-10 text-[#D97706] animate-spin mb-4" strokeWidth={1.75} />
            <h3 className="font-display text-2xl font-semibold text-[#0B2536] mb-2">
              Matching with a Housing Disrepair Specialist...
            </h3>
            <p className="text-sm text-slate-600 max-w-xs">
              Checking your tenancy type, reported issues, and local panel surveyor availability.
            </p>
          </div>
        )}

        {!isSubmitting && confirmation && (
          <div className="animate-step-in space-y-5">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-full bg-emerald-50 border border-emerald-200 flex items-center justify-center shrink-0">
                <CircleCheck className="w-5 h-5 text-[#059669]" />
              </div>
              <div>
                <p className="text-xs font-semibold text-[#059669] tracking-wide mb-0.5">
                  Initial Eligibility Confirmed
                </p>
                <h3 className="font-display text-2xl font-semibold text-[#0B2536] leading-tight">
                  Your case reference is ready
                </h3>
              </div>
            </div>

            <div className="bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl p-4 grid grid-cols-2 gap-4">
              <div>
                <p className="text-xs text-slate-500 mb-1">Reference ID</p>
                <p className="font-mono tabular-nums text-base font-semibold text-[#0B2536]">
                  #{confirmation.result.referenceId}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500 mb-1">Estimated Claim Tier</p>
                <p className="font-mono tabular-nums text-base font-semibold text-[#059669]">
                  {confirmation.result.estimatedTier.indicativeRange}
                </p>
              </div>
              <div className="col-span-2 pt-3 border-t border-slate-200/80 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
                <span className="font-medium text-[#0B2536]">
                  {confirmation.result.estimatedTier.label}
                </span>
                <span>{confirmation.result.estimatedTier.priority}</span>
              </div>
            </div>

            {confirmation.result.deliveryMode === 'live' && confirmation.result.userNotified && (
              <p className="text-xs text-[#059669] bg-emerald-50 border border-emerald-200 rounded-lg px-3.5 py-2.5">
                A confirmation email has been sent to{' '}
                <span className="font-medium text-[#0B2536]">{confirmation.payload.email}</span>.
              </p>
            )}

            {confirmation.result.deliveryMode === 'not_configured' && (
              <p className="text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded-lg px-3.5 py-2.5">
                Email delivery is not yet configured on this server. Add SMTP or Resend credentials
                in environment settings to enable instant team and user email notifications.
              </p>
            )}

            <div className="space-y-2.5 text-sm text-slate-700">
              <p className="font-semibold text-[#0B2536]">What happens next</p>
              <ol className="space-y-2 text-sm text-slate-600">
                <li className="flex items-start gap-2.5">
                  <span className="font-mono tabular-nums text-xs font-semibold text-[#0B2536] mt-0.5">
                    01.
                  </span>
                  <span>
                    A housing disrepair specialist will call{' '}
                    <span className="font-medium text-[#0B2536]">{confirmation.payload.phone}</span>{' '}
                    during your preferred{' '}
                    <span className="font-medium text-[#0B2536]">
                      {confirmation.payload.callback_time.toLowerCase()}
                    </span>{' '}
                    window.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="font-mono tabular-nums text-xs font-semibold text-[#0B2536] mt-0.5">
                    02.
                  </span>
                  <span>
                    We verify your tenancy details for{' '}
                    <span className="font-medium text-[#0B2536]">
                      {confirmation.payload.postcode}
                    </span>{' '}
                    and outline any photos or repair tickets worth keeping handy.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="font-mono tabular-nums text-xs font-semibold text-[#0B2536] mt-0.5">
                    03.
                  </span>
                  <span>
                    If eligible, an independent surveyor inspection is booked to document the
                    defects at no upfront cost.
                  </span>
                </li>
              </ol>
            </div>

            <p className="text-[11px] leading-relaxed text-slate-500">
              *Indicative tier estimate based on your answers only, not a guarantee of compensation.
              Final awards depend on surveyor findings, tenancy records, and legal assessment.
            </p>

            <button
              type="button"
              onClick={handleReset}
              className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 text-sm font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              Start a new eligibility check
            </button>
          </div>
        )}

        {!isSubmitting && !confirmation && disqualifiedType && (
          <div className="animate-step-in space-y-5 py-2">
            <div className="w-11 h-11 rounded-full bg-slate-100 flex items-center justify-center">
              <CircleAlert className="w-5 h-5 text-slate-700" />
            </div>
            <div>
              <h3 className="font-display text-2xl font-semibold text-[#0B2536] mb-2">
                This scheme is for social housing tenants
              </h3>
              <p className="text-sm leading-relaxed text-slate-600">
                You selected <strong className="text-[#0B2536]">{disqualifiedType}</strong>. Current
                UK Housing Disrepair claims handled under this fast-track service apply strictly to{' '}
                <strong className="text-[#0B2536]">Council</strong> and{' '}
                <strong className="text-[#0B2536]">Housing Association</strong> tenants.
              </p>
            </div>
            <div className="bg-[#F8FAFC] border border-slate-200 rounded-xl p-4 text-xs leading-relaxed text-slate-600">
              {disqualifiedType === 'Private Landlord' ? (
                <span>
                  If you rent privately and face unsafe conditions, you can contact your local
                  council’s Environmental Health department for a Housing Health and Safety Rating
                  System (HHSRS) inspection, or speak with Citizens Advice free of charge.
                </span>
              ) : (
                <span>
                  As a homeowner, structural issues may instead be covered by your buildings
                  insurance policy, NHBC/new-build warranty, or an independent RICS surveyor.
                </span>
              )}
            </div>
            <button
              type="button"
              onClick={handleReset}
              className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 text-sm font-semibold text-white bg-[#0B2536] hover:bg-[#12354A] rounded-lg transition-colors cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              Start Over
            </button>
          </div>
        )}

        {!isSubmitting && !confirmation && !disqualifiedType && (
          <div key={step} className="animate-step-in">
            {step === 1 && (
              <div>
                <h2 className="font-display text-2xl font-semibold text-[#0B2536] leading-snug mb-1.5">
                  Who is your landlord?
                </h2>
                <p className="text-sm text-slate-600 mb-5">
                  Select your tenancy type to check if your home qualifies.
                </p>
                <div className="space-y-2.5">
                  {TENANCY_OPTIONS.map((option) => {
                    const isSelected = propertyType === option.value;
                    return (
                      <button
                        key={option.value}
                        type="button"
                        onClick={() => handlePropertySelect(option.value)}
                        className={`w-full text-left px-4 py-3.5 rounded-xl border transition-all duration-150 flex items-center justify-between gap-3 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D97706] ${
                          isSelected
                            ? 'border-[#0B2536] bg-[#0B2536]/[0.03]'
                            : 'border-slate-200 hover:border-[#0B2536]/50 hover:bg-slate-50/70'
                        }`}
                      >
                        <div>
                          <div className="text-sm font-semibold text-[#0B2536]">{option.value}</div>
                          <div className="text-xs text-slate-500 mt-0.5">{option.subtitle}</div>
                        </div>
                        <ArrowRight className="w-4 h-4 text-slate-400 shrink-0" />
                      </button>
                    );
                  })}
                </div>
                {selectedIssues.length > 0 && (
                  <p className="mt-4 text-xs text-[#059669] font-medium flex items-center gap-1.5">
                    <Check className="w-3.5 h-3.5 shrink-0" />
                    Selected issue queued:{' '}
                    {selectedIssues
                      .map((id) => CLAIM_CATEGORIES.find((cat) => cat.id === id)?.label)
                      .join(', ')}
                  </p>
                )}
              </div>
            )}

            {step === 2 && (
              <div>
                <h2 className="font-display text-2xl font-semibold text-[#0B2536] leading-snug mb-1.5">
                  Which issues affect your home?
                </h2>
                <p className="text-sm text-slate-600 mb-5">
                  Select all disrepair problems currently unresolved.
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {CLAIM_CATEGORIES.map((category) => {
                    const Icon = ISSUE_ICONS[category.id];
                    const isSelected = selectedIssues.includes(category.id);
                    return (
                      <button
                        key={category.id}
                        type="button"
                        onClick={() => toggleIssue(category.id)}
                        aria-pressed={isSelected}
                        className={`text-left px-3.5 py-3 rounded-xl border transition-all duration-150 flex items-start gap-3 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D97706] ${
                          isSelected
                            ? 'border-[#059669] bg-emerald-50/60 text-[#0B2536]'
                            : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50/70 text-[#0B2536]'
                        }`}
                      >
                        <div
                          className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 mt-0.5 ${
                            isSelected
                              ? 'bg-gradient-to-br from-[#0D9488] to-[#059669] text-white'
                              : 'bg-slate-100 text-slate-600'
                          }`}
                        >
                          <Icon className="w-4 h-4" strokeWidth={1.75} />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="text-sm font-semibold leading-snug">{category.label}</div>
                        </div>
                        {isSelected && (
                          <Check className="w-4 h-4 text-[#059669] shrink-0 mt-1" />
                        )}
                      </button>
                    );
                  })}
                </div>
                {issueError && (
                  <p className="mt-3 text-xs font-medium text-red-600 flex items-center gap-1.5">
                    <CircleAlert className="w-3.5 h-3.5 shrink-0" />
                    {issueError}
                  </p>
                )}
                <button
                  type="button"
                  onClick={handleIssuesContinue}
                  className="mt-5 w-full inline-flex items-center justify-center gap-2 py-3.5 px-5 text-sm font-semibold text-white bg-[#D97706] hover:bg-[#B45309] rounded-lg transition-colors cursor-pointer"
                >
                  Continue
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            )}

            {step === 3 && (
              <div>
                <h2 className="font-display text-2xl font-semibold text-[#0B2536] leading-snug mb-1.5">
                  Have you reported this to your landlord?
                </h2>
                <p className="text-sm text-slate-600 mb-5">
                  Prior notice helps establish how long your landlord has left the issue unresolved.
                </p>
                <div className="space-y-2.5">
                  {REPORTING_OPTIONS.map((option) => {
                    const isSelected = reportedStatus === option.value;
                    return (
                      <button
                        key={option.value}
                        type="button"
                        onClick={() => handleReportedSelect(option.value)}
                        className={`w-full text-left px-4 py-3.5 rounded-xl border transition-all duration-150 flex items-center justify-between gap-3 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D97706] ${
                          isSelected
                            ? 'border-[#059669] bg-emerald-50/50'
                            : 'border-slate-200 hover:border-[#0B2536]/50 hover:bg-slate-50/70'
                        }`}
                      >
                        <div>
                          <div className="text-sm font-semibold text-[#0B2536]">{option.value}</div>
                          <div className="text-xs text-slate-500 mt-0.5">{option.subtitle}</div>
                        </div>
                        <ArrowRight className="w-4 h-4 text-slate-400 shrink-0" />
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {step === 4 && (
              <div>
                <h2 className="font-display text-2xl font-semibold text-[#0B2536] leading-snug mb-1.5">
                  Has it affected health or belongings?
                </h2>
                <p className="text-sm text-slate-600 mb-5">
                  This helps estimate whether special or health-related damages may apply.
                </p>
                <div className="space-y-2.5">
                  {IMPACT_OPTIONS.map((option) => {
                    const isSelected = impactStatus === option.value;
                    return (
                      <button
                        key={option.value}
                        type="button"
                        onClick={() => handleImpactSelect(option.value)}
                        className={`w-full text-left px-4 py-3.5 rounded-xl border transition-all duration-150 flex items-center justify-between gap-3 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D97706] ${
                          isSelected
                            ? 'border-[#059669] bg-emerald-50/50'
                            : 'border-slate-200 hover:border-[#0B2536]/50 hover:bg-slate-50/70'
                        }`}
                      >
                        <div>
                          <div className="text-sm font-semibold text-[#0B2536]">{option.value}</div>
                          <div className="text-xs text-slate-500 mt-0.5">{option.subtitle}</div>
                        </div>
                        <ArrowRight className="w-4 h-4 text-slate-400 shrink-0" />
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {step === 5 && (
              <form onSubmit={handleSubmit} noValidate className="space-y-3.5">
                <div>
                  <h2 className="font-display text-2xl font-semibold text-[#0B2536] leading-snug mb-1">
                    Where should we send your result?
                  </h2>
                  <p className="text-xs text-slate-600">
                    Your details are used strictly to assess your eligibility and arrange a free
                    callback.
                  </p>
                </div>

                <div>
                  <label
                    htmlFor="chd-fullname"
                    className="block text-xs font-semibold text-[#0B2536] mb-1"
                  >
                    Full Name
                  </label>
                  <input
                    id="chd-fullname"
                    type="text"
                    autoComplete="name"
                    value={fullName}
                    onChange={(e) => {
                      setFullName(e.target.value);
                      if (errors.fullName) setErrors((prev) => ({ ...prev, fullName: undefined }));
                    }}
                    placeholder="e.g. Hannah Patel"
                    className="w-full px-3.5 py-2.5 text-sm text-[#0B2536] bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#D97706] focus:border-[#D97706]"
                  />
                  {errors.fullName && (
                    <p className="mt-1 text-xs text-red-600">{errors.fullName}</p>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label
                      htmlFor="chd-phone"
                      className="block text-xs font-semibold text-[#0B2536] mb-1"
                    >
                      UK Phone Number
                    </label>
                    <input
                      id="chd-phone"
                      type="tel"
                      autoComplete="tel"
                      value={phone}
                      onChange={(e) => {
                        setPhone(e.target.value);
                        if (errors.phone) setErrors((prev) => ({ ...prev, phone: undefined }));
                      }}
                      placeholder="07700 900123"
                      className="w-full px-3.5 py-2.5 text-sm text-[#0B2536] bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#D97706] focus:border-[#D97706]"
                    />
                    {errors.phone && <p className="mt-1 text-xs text-red-600">{errors.phone}</p>}
                  </div>
                  <div>
                    <label
                      htmlFor="chd-postcode"
                      className="block text-xs font-semibold text-[#0B2536] mb-1"
                    >
                      UK Postcode
                    </label>
                    <input
                      id="chd-postcode"
                      type="text"
                      autoComplete="postal-code"
                      value={postcode}
                      onChange={(e) => {
                        setPostcode(e.target.value.toUpperCase());
                        if (errors.postcode) {
                          setErrors((prev) => ({ ...prev, postcode: undefined }));
                        }
                      }}
                      onBlur={() => setPostcode((prev) => formatPostcode(prev))}
                      placeholder="M2 4WQ"
                      className="w-full px-3.5 py-2.5 text-sm text-[#0B2536] bg-white border border-slate-300 rounded-lg font-mono uppercase focus:outline-none focus:ring-2 focus:ring-[#D97706] focus:border-[#D97706]"
                    />
                    {errors.postcode && (
                      <p className="mt-1 text-xs text-red-600">{errors.postcode}</p>
                    )}
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="chd-email"
                    className="block text-xs font-semibold text-[#0B2536] mb-1"
                  >
                    Email Address
                  </label>
                  <input
                    id="chd-email"
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (errors.email) setErrors((prev) => ({ ...prev, email: undefined }));
                    }}
                    placeholder="hannah.patel@example.co.uk"
                    className="w-full px-3.5 py-2.5 text-sm text-[#0B2536] bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#D97706] focus:border-[#D97706]"
                  />
                  {errors.email && <p className="mt-1 text-xs text-red-600">{errors.email}</p>}
                </div>

                <div>
                  <span className="block text-xs font-semibold text-[#0B2536] mb-1.5">
                    Preferred Callback Time
                  </span>
                  <div
                    role="group"
                    aria-label="Preferred callback time"
                    className="grid grid-cols-3 gap-1 p-1 bg-slate-100 rounded-lg"
                  >
                    {CALLBACK_WINDOWS.map((windowLabel) => (
                      <button
                        key={windowLabel}
                        type="button"
                        onClick={() => setCallbackTime(windowLabel)}
                        className={`py-2 text-xs font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                          callbackTime === windowLabel
                            ? 'bg-white text-[#0B2536] shadow-xs'
                            : 'text-slate-600 hover:text-[#0B2536]'
                        }`}
                      >
                        {windowLabel}
                      </button>
                    ))}
                  </div>
                </div>

                <label className="flex items-start gap-2.5 pt-1 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={gdprConsent}
                    onChange={(e) => {
                      setGdprConsent(e.target.checked);
                      if (errors.gdprConsent) {
                        setErrors((prev) => ({ ...prev, gdprConsent: undefined }));
                      }
                    }}
                    className="mt-0.5 w-4 h-4 rounded border-slate-300 text-[#059669] focus:ring-[#059669] shrink-0"
                  />
                  <span className="text-[11px] leading-relaxed text-slate-600">
                    I agree to be contacted by {SITE_CONFIG.brandName} and its regulated partner
                    solicitors by phone, SMS, or email regarding my housing disrepair enquiry, in
                    accordance with UK GDPR and the Privacy Policy.
                  </span>
                </label>
                {errors.gdprConsent && (
                  <p className="text-xs text-red-600">{errors.gdprConsent}</p>
                )}

                {errors.submit && (
                  <div
                    role="alert"
                    className="bg-red-50 border border-red-200 rounded-xl px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="flex items-start gap-2 text-xs text-red-700 leading-relaxed">
                      <CircleAlert className="w-4 h-4 shrink-0 mt-0.5 text-red-600" />
                      <span>{errors.submit}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        void dispatchLead();
                      }}
                      className="px-3 py-1.5 text-xs font-semibold text-red-700 bg-white border border-red-300 hover:bg-red-100/70 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      Try Again
                    </button>
                  </div>
                )}

                <button
                  type="submit"
                  className="w-full inline-flex items-center justify-center gap-2 py-3.5 px-5 text-sm font-semibold text-white bg-[#D97706] hover:bg-[#B45309] rounded-lg transition-colors cursor-pointer shadow-sm"
                >
                  See My Eligibility Result
                  <ArrowRight className="w-4 h-4" />
                </button>

                <div className="flex items-center justify-center gap-4 pt-1 text-[11px] text-slate-500">
                  <span className="inline-flex items-center gap-1">
                    <Lock className="w-3 h-3 text-[#059669]" />
                    256-bit Encrypted
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="inline-flex items-center gap-1">
                    <ShieldCheck className="w-3 h-3 text-[#059669]" />
                    No Obligation
                  </span>
                </div>
              </form>
            )}
          </div>
        )}
      </div>

      {!confirmation && !disqualifiedType && !isSubmitting && step < 5 && (
        <div className="px-6 py-3 bg-[#F8FAFC] border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
          <span className="inline-flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-[#059669]" />
            Takes under 60 seconds
          </span>
          <span>Free · Confidential</span>
        </div>
      )}
    </div>
  );
}
