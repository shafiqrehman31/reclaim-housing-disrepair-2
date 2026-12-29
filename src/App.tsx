import { useEffect, useRef, useState } from 'react';
import { Clock, ShieldCheck, Star } from 'lucide-react';
import { type DisrepairIssueId, SITE_CONFIG } from './config/site';
import { CaseStudies } from './components/CaseStudies';
import { ClaimCategories } from './components/ClaimCategories';
import {
  EligibilityWizard,
  type PreselectedIssueRequest,
} from './components/EligibilityWizard';
import { FaqSection } from './components/FaqSection';
import { Footer, type LegalModalType } from './components/Footer';
import { Header } from './components/Header';
import { HowItWorks } from './components/HowItWorks';
import { LegalModal } from './components/LegalModal';
import { MobileStickyBar } from './components/MobileStickyBar';
import { RightsSection } from './components/RightsSection';

export default function App() {
  const wizardWrapperRef = useRef<HTMLDivElement | null>(null);
  const [showStickyCta, setShowStickyCta] = useState(false);
  const [legalModal, setLegalModal] = useState<LegalModalType>(null);
  const [preselectedIssueRequest, setPreselectedIssueRequest] =
    useState<PreselectedIssueRequest | null>(null);

  useEffect(() => {
    const node = wizardWrapperRef.current;
    if (!node || typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        setShowStickyCta(!entry.isIntersecting);
      },
      { threshold: 0.15 },
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const scrollToChecker = () => {
    const element = document.getElementById('eligibility-checker');
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleClaimIssue = (issueId: DisrepairIssueId) => {
    setPreselectedIssueRequest({ issue: issueId, nonce: Date.now() });
    scrollToChecker();
  };

  return (
    <div id="top" className="min-h-screen bg-[#F8FAFC] text-[#0B2536] flex flex-col">
      <Header onStartCheck={scrollToChecker} />

      <main className="flex-1">
        <section className="relative pt-10 pb-16 sm:pt-14 sm:pb-24 overflow-x-clip">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-[460px] bg-gradient-to-b from-[#0B2536]/[0.04] to-transparent"
          />
          <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
              <div className="lg:col-span-6 lg:pt-6">
                <p className="text-xs font-semibold tracking-wider text-[#0D9488] mb-4">
                  {SITE_CONFIG.eyebrowText}
                </p>
                <h1 className="font-display text-[clamp(2.15rem,4vw,3.45rem)] font-semibold tracking-[-0.025em] leading-[1.08] text-[#0B2536] mb-5 text-balance">
                  Living With Unresolved Damp, Mould, or Leaks in Council or Housing Association
                  Property?
                </h1>
                <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-xl mb-8">
                  Force your landlord to complete essential repairs and claim 100% No Win, No Fee
                  compensation. Check if you qualify in under 60 seconds.
                </p>

                <div className="pt-6 border-t border-slate-200/90 space-y-5">
                  <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
                    <div className="flex items-center gap-2.5">
                      <div className="flex items-center gap-0.5" aria-label="Rated 4.9 out of 5">
                        {Array.from({ length: 5 }).map((_, index) => (
                          <span
                            key={index}
                            className="w-5 h-5 bg-[#059669] rounded-[3px] flex items-center justify-center"
                          >
                            <Star className="w-3.5 h-3.5 text-white fill-white" />
                          </span>
                        ))}
                      </div>
                      <div className="text-xs text-slate-600 leading-tight">
                        <span className="font-mono tabular-nums font-semibold text-[#0B2536]">
                          {SITE_CONFIG.trustRating}/5
                        </span>{' '}
                        Excellent
                        <span className="text-slate-400 mx-1.5">·</span>
                        <span className="font-mono tabular-nums">
                          {SITE_CONFIG.trustReviewCount}
                        </span>{' '}
                        tenant reviews
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm text-slate-700">
                    <div className="flex items-center gap-2.5">
                      <ShieldCheck className="w-4 h-4 text-[#059669] shrink-0" />
                      <span className="font-medium text-[#0B2536]">No Win, No Fee Guarantee</span>
                    </div>
                    <div className="flex items-center gap-2.5">
                      <Clock className="w-4 h-4 text-[#059669] shrink-0" />
                      <span className="font-medium text-[#0B2536]">Fast-Track Survey Booking</span>
                    </div>
                  </div>
                </div>

                <div className="mt-9 pt-6 border-t border-slate-200/70 grid grid-cols-3 gap-4 max-w-lg">
                  <div>
                    <p className="font-mono tabular-nums text-xl sm:text-2xl font-semibold text-[#0B2536]">
                      60s
                    </p>
                    <p className="text-xs text-slate-500 mt-0.5">Online eligibility check</p>
                  </div>
                  <div>
                    <p className="font-mono tabular-nums text-xl sm:text-2xl font-semibold text-[#0B2536]">
                      £0
                    </p>
                    <p className="text-xs text-slate-500 mt-0.5">Upfront inspection cost</p>
                  </div>
                  <div>
                    <p className="font-mono tabular-nums text-xl sm:text-2xl font-semibold text-[#0B2536]">
                      UK-Wide
                    </p>
                    <p className="text-xs text-slate-500 mt-0.5">Council &amp; HA homes</p>
                  </div>
                </div>
              </div>

              <div ref={wizardWrapperRef} className="lg:col-span-6 w-full">
                <EligibilityWizard preselectedIssueRequest={preselectedIssueRequest} />
              </div>
            </div>
          </div>
        </section>

        <ClaimCategories onClaimIssue={handleClaimIssue} />
        <RightsSection onStartCheck={scrollToChecker} />
        <CaseStudies onStartCheck={scrollToChecker} />
        <HowItWorks />
        <FaqSection />
      </main>

      <Footer onOpenLegal={setLegalModal} onStartCheck={scrollToChecker} />
      <MobileStickyBar visible={showStickyCta} onAction={scrollToChecker} />
      <LegalModal type={legalModal} onClose={() => setLegalModal(null)} />
    </div>
  );
}
