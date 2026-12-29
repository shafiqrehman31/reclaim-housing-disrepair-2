import { useEffect } from 'react';
import { X } from 'lucide-react';
import { SITE_CONFIG } from '../config/site';
import type { LegalModalType } from './Footer';

interface LegalModalProps {
  type: LegalModalType;
  onClose: () => void;
}

export function LegalModal({ type, onClose }: LegalModalProps) {
  useEffect(() => {
    if (!type) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [type, onClose]);

  if (!type) return null;

  const isPrivacy = type === 'privacy';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0B2536]/65 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="legal-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl max-h-[85vh] bg-white rounded-2xl border border-[#E2E8F0] shadow-2xl flex flex-col overflow-hidden animate-step-in"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-5 border-b border-[#E2E8F0] flex items-center justify-between gap-4">
          <div>
            <h2 id="legal-modal-title" className="font-display text-2xl font-semibold text-[#0B2536]">
              {isPrivacy ? 'Privacy Policy' : 'Terms of Business'}
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              {SITE_CONFIG.brandName} · Last updated{' '}
              {isPrivacy ? SITE_CONFIG.privacyUpdated : SITE_CONFIG.termsUpdated}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close legal notice"
            className="w-9 h-9 rounded-lg flex items-center justify-center text-slate-500 hover:text-[#0B2536] hover:bg-slate-100 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="px-6 py-6 overflow-y-auto space-y-5 text-sm text-slate-600 leading-relaxed">
          {isPrivacy ? (
            <>
              <section>
                <h3 className="font-sans text-sm font-semibold text-[#0B2536] mb-1.5">
                  1. Who We Are &amp; Data Controller
                </h3>
                <p>
                  {SITE_CONFIG.brandName} is a trading style of {SITE_CONFIG.legalEntityName}. We
                  are responsible for personal information submitted through this eligibility
                  checker. For data enquiries, contact{' '}
                  <span className="font-mono text-[#0B2536]">{SITE_CONFIG.emailPlaceholder}</span>.
                </p>
              </section>
              <section>
                <h3 className="font-sans text-sm font-semibold text-[#0B2536] mb-1.5">
                  2. What Information We Collect
                </h3>
                <p>
                  When you complete the 5-step checker, we collect your tenancy type, selected
                  disrepair categories, landlord reporting timeline, impact summary, full name, UK
                  telephone number, email address, UK postcode, preferred callback window, and
                  campaign attribution parameters (UTM tags).
                </p>
              </section>
              <section>
                <h3 className="font-sans text-sm font-semibold text-[#0B2536] mb-1.5">
                  3. How We Use Your Data
                </h3>
                <p>
                  Under UK GDPR lawful bases of consent and legitimate interest, we use your data to
                  perform an initial eligibility triage, generate your reference number, and—with
                  your explicit permission—connect you with a regulated partner housing disrepair
                  solicitor for a free assessment. We never sell your personal details to unrelated
                  marketing lists.
                </p>
              </section>
              <section>
                <h3 className="font-sans text-sm font-semibold text-[#0B2536] mb-1.5">
                  4. Your UK GDPR Rights &amp; Retention
                </h3>
                <p>
                  Enquiry records are retained only for as long as necessary to progress your case
                  or comply with statutory record-keeping duties. You may request access,
                  correction, erasure, or withdrawal of consent at any time via{' '}
                  <span className="font-mono text-[#0B2536]">{SITE_CONFIG.emailPlaceholder}</span>.
                  You also have the right to complain to the Information Commissioner’s Office
                  (ICO).
                </p>
              </section>
            </>
          ) : (
            <>
              <section>
                <h3 className="font-sans text-sm font-semibold text-[#0B2536] mb-1.5">
                  1. Scope of Service
                </h3>
                <p>
                  {SITE_CONFIG.brandName} provides a free initial eligibility assessment for UK
                  council and housing association tenants experiencing unresolved property
                  disrepair. Completing the online checker does not create a solicitor-client
                  retainer until you formally sign a Conditional Fee Agreement with a regulated
                  partner law firm.
                </p>
              </section>
              <section>
                <h3 className="font-sans text-sm font-semibold text-[#0B2536] mb-1.5">
                  2. Transparent No Win, No Fee Structure
                </h3>
                <p>{SITE_CONFIG.feeDisclosure}</p>
              </section>
              <section>
                <h3 className="font-sans text-sm font-semibold text-[#0B2536] mb-1.5">
                  3. Indicative Compensation Estimates
                </h3>
                <p>
                  Any compensation range, tier classification, or case study illustration shown on
                  this site is for general guidance only and is not a guarantee of outcome. Actual
                  awards depend on property condition, tenancy rent, surveyor evidence, and court or
                  settlement outcomes.
                </p>
              </section>
              <section>
                <h3 className="font-sans text-sm font-semibold text-[#0B2536] mb-1.5">
                  4. Alternative Free Complaints Routes
                </h3>
                <p>
                  You are never obliged to use a claims service or solicitor. You may raise a formal
                  complaint directly with your local council or housing association, escalate to the
                  Housing Ombudsman Service, or seek free advice from Citizens Advice.
                </p>
              </section>
            </>
          )}
        </div>

        <div className="px-6 py-4 bg-[#F8FAFC] border-t border-[#E2E8F0] flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 text-sm font-semibold text-white bg-[#0B2536] hover:bg-[#12354A] rounded-lg transition-colors cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
