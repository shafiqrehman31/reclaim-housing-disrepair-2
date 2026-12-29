import {
  ArrowUpRight,
  Bug,
  CloudRain,
  Droplets,
  Flame,
  House,
  Wrench,
} from 'lucide-react';
import { CLAIM_CATEGORIES, type DisrepairIssueId, SITE_IMAGES } from '../config/site';
import { SafeImage } from './SafeImage';

interface ClaimCategoriesProps {
  onClaimIssue: (issueId: DisrepairIssueId) => void;
}

const CATEGORY_ICONS: Record<DisrepairIssueId, typeof Droplets> = {
  damp_mould: Droplets,
  water_leaks: CloudRain,
  heating_boiler: Flame,
  structural_windows: House,
  plumbing_drainage: Wrench,
  infestation_rot: Bug,
};

export function ClaimCategories({ onClaimIssue }: ClaimCategoriesProps) {
  const primaryCategory = CLAIM_CATEGORIES[0];
  const secondaryCategories = CLAIM_CATEGORIES.slice(1);

  return (
    <section
      id="claim-categories"
      className="scroll-mt-20 py-20 sm:py-24 bg-[#F8FAFC] border-t border-slate-200/70"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mb-12">
          <p className="text-xs font-semibold tracking-wider text-[#0D9488] mb-2.5">
            Eligible Claim Categories
          </p>
          <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#0B2536] mb-3 text-balance">
            What Can You Claim For?
          </h2>
          <p className="text-base text-slate-600 leading-relaxed">
            If your council or housing association has failed to fix defects within a reasonable
            timeframe after being notified, you can compel full repairs and claim compensation.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          <article className="md:col-span-2 bg-white rounded-2xl border border-slate-200 overflow-hidden grid grid-cols-1 sm:grid-cols-12 items-stretch">
            <div className="sm:col-span-5 relative min-h-[220px] sm:min-h-full">
              <SafeImage
                src={SITE_IMAGES.bentoDampWall}
                alt="Condensation and black mould spreading on plaster wall beside a UK uPVC window frame"
                fallbackTitle="Damp & Toxic Mould"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="sm:col-span-7 p-6 sm:p-8 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between gap-2 text-xs text-slate-500 mb-3">
                  <span className="font-semibold text-[#0B2536]">01. Primary Hazard</span>
                  <span className="font-mono tabular-nums font-medium text-[#059669]">
                    Typ. {primaryCategory.typicalRange}
                  </span>
                </div>
                <h3 className="font-display text-2xl sm:text-[1.7rem] font-semibold text-[#0B2536] leading-tight mb-3">
                  {primaryCategory.bentoTitle}
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed mb-4">
                  {primaryCategory.summary}
                </p>
                <p className="text-xs text-slate-500 leading-relaxed">
                  Common examples: {primaryCategory.examples}.
                </p>
              </div>
              <div className="mt-6 pt-5 border-t border-slate-100 flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => onClaimIssue(primaryCategory.id)}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#D97706] hover:text-[#B45309] transition-colors cursor-pointer group"
                >
                  Claim for this issue
                  <ArrowUpRight className="w-4 h-4 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </button>
              </div>
            </div>
          </article>

          {secondaryCategories.map((category, index) => {
            const Icon = CATEGORY_ICONS[category.id];
            const numberLabel = `0${index + 2}.`;
            return (
              <article
                key={category.id}
                className={`bg-white rounded-2xl border border-slate-200 p-6 sm:p-7 flex flex-col justify-between hover:border-slate-300 transition-colors ${
                  index === 4 ? 'md:col-span-2 lg:col-span-1' : ''
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-5">
                    <div className="w-10 h-10 rounded-xl bg-[#0B2536]/[0.04] border border-slate-200/80 flex items-center justify-center text-[#0B2536]">
                      <Icon className="w-5 h-5" strokeWidth={1.6} />
                    </div>
                    <span className="font-mono tabular-nums text-xs font-medium text-slate-500">
                      {category.typicalRange}
                    </span>
                  </div>
                  <p className="text-xs font-medium text-slate-500 mb-1">
                    {numberLabel} Category
                  </p>
                  <h3 className="font-display text-xl font-semibold text-[#0B2536] leading-snug mb-2.5">
                    {category.bentoTitle}
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed mb-3">{category.summary}</p>
                  <p className="text-xs text-slate-500 leading-relaxed">{category.examples}.</p>
                </div>
                <div className="mt-6 pt-4 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => onClaimIssue(category.id)}
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0B2536] hover:text-[#D97706] transition-colors cursor-pointer group"
                  >
                    Claim for this issue
                    <ArrowUpRight className="w-4 h-4 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>

        <p className="mt-6 text-xs text-slate-500">
          Typical ranges are illustrative examples based on UK social housing disrepair outcomes
          and depend on severity, duration, tenancy rent level, and surveyor evidence.
        </p>
      </div>
    </section>
  );
}
