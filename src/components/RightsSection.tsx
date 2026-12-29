import { ArrowRight, Scale, ShieldCheck } from 'lucide-react';
import { AWAABS_LAW_TIMELINES, SITE_IMAGES } from '../config/site';
import { SafeImage } from './SafeImage';

interface RightsSectionProps {
  onStartCheck: () => void;
}

export function RightsSection({ onStartCheck }: RightsSectionProps) {
  return (
    <section id="your-rights" className="scroll-mt-20 py-20 sm:py-24 bg-[#0B2536] text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-14 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-between">
            <div>
              <p className="text-xs font-semibold tracking-wider text-teal-300 mb-3">
                Awaab’s Law &amp; Statutory Protection
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-white leading-tight mb-5 text-balance">
                Social landlords have strict legal deadlines to keep your home safe.
              </h2>
              <p className="text-base text-slate-300 leading-relaxed mb-8">
                Introduced through the Social Housing (Regulation) Act alongside Section 11 of the
                Landlord and Tenant Act 1985, Awaab’s Law reinforces clear repair timescales for
                councils and housing associations. You are legally protected against eviction for
                asking your landlord to fix disrepair.
              </p>

              <div className="divide-y divide-white/12 border-t border-b border-white/12">
                {AWAABS_LAW_TIMELINES.map((item) => (
                  <div
                    key={item.title}
                    className="py-5 grid grid-cols-1 sm:grid-cols-12 gap-2 sm:gap-4"
                  >
                    <div className="sm:col-span-4">
                      <span className="font-mono tabular-nums text-xs font-semibold text-amber-400">
                        {item.window}
                      </span>
                    </div>
                    <div className="sm:col-span-8">
                      <h3 className="font-sans text-sm font-semibold text-white mb-1">
                        {item.title}
                      </h3>
                      <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                        {item.detail}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-8 flex flex-col sm:flex-row sm:items-center gap-5">
              <button
                type="button"
                onClick={onStartCheck}
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 text-sm font-semibold text-white bg-[#D97706] hover:bg-[#B45309] rounded-lg transition-colors cursor-pointer shrink-0 whitespace-nowrap"
              >
                Check If Your Landlord Is in Breach
                <ArrowRight className="w-4 h-4" />
              </button>
              <span className="inline-flex items-center gap-2 text-xs text-slate-300">
                <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
                Protected against retaliatory eviction
              </span>
            </div>
          </div>

          <div className="lg:col-span-6 flex flex-col gap-5">
            <div className="relative rounded-2xl overflow-hidden flex-1 min-h-[300px] lg:min-h-[380px] border border-white/10">
              <SafeImage
                src={SITE_IMAGES.heroEstate}
                alt="British red-brick social housing apartments and terraced street at morning"
                fallbackTitle="UK Social Housing Protection"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0B2536]/90 via-[#0B2536]/25 to-transparent flex items-end p-6 sm:p-7">
                <div className="max-w-md">
                  <div className="flex items-center gap-2 text-xs text-emerald-300 font-semibold mb-1.5">
                    <Scale className="w-4 h-4" />
                    Legal Right to a Habitable Home
                  </div>
                  <p className="text-sm text-slate-100 leading-relaxed">
                    Under the Homes (Fitness for Human Habitation) Act 2018, social tenants cannot
                    be evicted or penalised for pursuing a legitimate repair or disrepair claim.
                  </p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 text-sm">
              <div className="rounded-xl bg-white/[0.04] border border-white/10 p-5">
                <p className="font-mono tabular-nums text-2xl font-semibold text-white mb-1">
                  Sec. 11
                </p>
                <p className="text-xs text-slate-300 leading-relaxed">
                  Landlord and Tenant Act 1985 repairing duty on structure, exterior, and boilers.
                </p>
              </div>
              <div className="rounded-xl bg-white/[0.04] border border-white/10 p-5">
                <p className="font-mono tabular-nums text-2xl font-semibold text-white mb-1">
                  Zero Risk
                </p>
                <p className="text-xs text-slate-300 leading-relaxed">
                  No upfront fee to inspect your home or send a formal Letter of Claim.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
