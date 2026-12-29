import { useMemo, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { CASE_STUDIES, DURATION_OPTIONS, IMPACT_CALC_OPTIONS } from '../config/site';
import { formatGBP } from '../utils/leadSubmit';
import { SafeImage } from './SafeImage';

interface CaseStudiesProps {
  onStartCheck: () => void;
}

export function CaseStudies({ onStartCheck }: CaseStudiesProps) {
  const [durationId, setDurationId] = useState<(typeof DURATION_OPTIONS)[number]['id']>('medium');
  const [impactId, setImpactId] =
    useState<(typeof IMPACT_CALC_OPTIONS)[number]['id']>('belongings');

  const estimate = useMemo(() => {
    const duration = DURATION_OPTIONS.find((item) => item.id === durationId) ?? DURATION_OPTIONS[1];
    const impact =
      IMPACT_CALC_OPTIONS.find((item) => item.id === impactId) ?? IMPACT_CALC_OPTIONS[1];
    const general = Math.round((impact.generalBase * duration.multiplier) / 50) * 50;
    const special =
      Math.round((impact.specialBase * (duration.multiplier * 0.75 + 0.25)) / 50) * 50;
    return { general, special, total: general + special };
  }, [durationId, impactId]);

  return (
    <section
      id="case-studies"
      className="scroll-mt-20 py-20 sm:py-24 bg-[#F8FAFC] border-b border-slate-200/70"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start mb-16">
          <div className="lg:col-span-5">
            <p className="text-xs font-semibold tracking-wider text-[#0D9488] mb-2.5">
              Verified Outcomes &amp; Illustration
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#0B2536] mb-4 text-balance">
              Recent UK Disrepair Case Studies
            </h2>
            <p className="text-base text-slate-600 leading-relaxed mb-5">
              Compensation typically combines{' '}
              <strong className="text-[#0B2536]">General Damages</strong> (for distress, health
              impact, and reduced enjoyment of your home) and{' '}
              <strong className="text-[#0B2536]">Special Damages</strong> (for damaged carpets,
              furniture, clothing, or extra heating costs).
            </p>
            <p className="text-xs text-slate-500 leading-relaxed">
              The examples below are representative UK social housing case studies. Individual
              claims are assessed on their own facts, tenancy rent, and surveyor report.
            </p>
          </div>

          <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-6 sm:p-7">
            <div className="flex flex-wrap items-baseline justify-between gap-2 mb-5 pb-4 border-b border-slate-100">
              <h3 className="font-display text-xl font-semibold text-[#0B2536]">
                Interactive Claim Guide
              </h3>
              <span className="text-xs text-slate-500">Indicative illustration only</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 mb-6">
              <div>
                <p className="text-xs font-semibold text-[#0B2536] mb-2">
                  Time left unresolved after notice
                </p>
                <div className="flex flex-col gap-1.5">
                  {DURATION_OPTIONS.map((option) => (
                    <button
                      key={option.id}
                      type="button"
                      onClick={() => setDurationId(option.id)}
                      className={`text-left px-3.5 py-2 text-xs font-semibold rounded-lg border transition-colors cursor-pointer ${
                        durationId === option.id
                          ? 'bg-[#0B2536] text-white border-[#0B2536]'
                          : 'bg-[#F8FAFC] text-slate-700 border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      {option.label}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <p className="text-xs font-semibold text-[#0B2536] mb-2">Impact on household</p>
                <div className="flex flex-col gap-1.5">
                  {IMPACT_CALC_OPTIONS.map((option) => (
                    <button
                      key={option.id}
                      type="button"
                      onClick={() => setImpactId(option.id)}
                      className={`text-left px-3.5 py-2 text-xs font-semibold rounded-lg border transition-colors cursor-pointer ${
                        impactId === option.id
                          ? 'bg-[#0B2536] text-white border-[#0B2536]'
                          : 'bg-[#F8FAFC] text-slate-700 border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      {option.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="bg-[#F8FAFC] border border-slate-200/80 rounded-xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="grid grid-cols-3 gap-4 sm:gap-6 flex-1">
                <div>
                  <p className="text-[11px] text-slate-500 mb-0.5">General</p>
                  <p className="font-mono tabular-nums text-sm sm:text-base font-semibold text-[#0B2536]">
                    {formatGBP(estimate.general)}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] text-slate-500 mb-0.5">Special</p>
                  <p className="font-mono tabular-nums text-sm sm:text-base font-semibold text-[#0B2536]">
                    {formatGBP(estimate.special)}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] text-[#059669] font-medium mb-0.5">Est. Total*</p>
                  <p className="font-mono tabular-nums text-base sm:text-lg font-semibold text-[#059669]">
                    {formatGBP(estimate.total)}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onStartCheck}
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 text-xs font-semibold text-white bg-[#D97706] hover:bg-[#B45309] rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                Check exact claim
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {CASE_STUDIES.map((study) => {
            const generalPercent = Math.round((study.generalDamages / study.totalAward) * 100);
            const specialPercent = 100 - generalPercent;

            return (
              <article
                key={study.id}
                className="bg-white rounded-2xl border border-slate-200 overflow-hidden flex flex-col"
              >
                <div className="aspect-[4/3] w-full overflow-hidden bg-slate-100">
                  <SafeImage
                    src={study.image}
                    alt={study.imageAlt}
                    fallbackTitle={study.location}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="p-6 flex flex-col flex-1 justify-between">
                  <div>
                    <div className="flex items-center gap-2 text-xs text-slate-500 mb-2">
                      <span>{study.landlordType}</span>
                      <span aria-hidden="true">·</span>
                      <span>{study.timeframe}</span>
                    </div>
                    <h3 className="font-display text-xl font-semibold text-[#0B2536] leading-snug mb-1">
                      {study.location}
                    </h3>
                    <p className="font-mono tabular-nums text-2xl font-semibold text-[#059669] mb-3">
                      {formatGBP(study.totalAward)}{' '}
                      <span className="font-sans text-xs font-medium text-slate-500">
                        + Full Repairs
                      </span>
                    </p>
                    <p className="text-sm text-slate-600 leading-relaxed mb-4">
                      {study.issueSummary}
                    </p>
                  </div>

                  <div className="pt-4 border-t border-slate-100 space-y-3">
                    <div>
                      <div className="flex items-center justify-between text-xs mb-1.5">
                        <span className="text-slate-600">
                          General Damages{' '}
                          <strong className="font-mono tabular-nums text-[#0B2536]">
                            {formatGBP(study.generalDamages)}
                          </strong>
                        </span>
                        <span className="text-slate-600">
                          Special{' '}
                          <strong className="font-mono tabular-nums text-[#0B2536]">
                            {formatGBP(study.specialDamages)}
                          </strong>
                        </span>
                      </div>
                      <div className="h-1.5 w-full rounded-full bg-slate-100 overflow-hidden flex">
                        <div className="h-full bg-[#0B2536]" style={{ width: `${generalPercent}%` }} />
                        <div className="h-full bg-[#059669]" style={{ width: `${specialPercent}%` }} />
                      </div>
                    </div>
                    <p className="text-xs text-slate-500">
                      <span className="font-semibold text-[#0B2536]">Works secured:</span>{' '}
                      {study.worksCompleted}
                    </p>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
