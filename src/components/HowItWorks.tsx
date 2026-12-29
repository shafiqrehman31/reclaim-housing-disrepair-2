import { ClipboardCheck, Gavel, SearchCheck } from 'lucide-react';

const STEPS = [
  {
    number: '01',
    title: 'Free 60-Second Eligibility Check',
    duration: 'Day 1',
    description:
      'Answer five straightforward questions about your tenancy, unresolved defects, and whether your landlord has already been notified.',
    icon: ClipboardCheck,
  },
  {
    number: '02',
    title: 'Independent Surveyor Inspection',
    duration: 'Weeks 1–3',
    description:
      'A qualified surveyor visits your home at zero upfront cost to document damp readings, structural defects, and a formal schedule of repair works.',
    icon: SearchCheck,
  },
  {
    number: '03',
    title: 'Repairs Completed & Compensation Paid',
    duration: 'Target 4–6 Months',
    description:
      'Partner solicitors pursue the landlord legally to complete lasting repairs and negotiate compensation for inconvenience, health, and ruined belongings.',
    icon: Gavel,
  },
] as const;

export function HowItWorks() {
  return (
    <section className="py-20 sm:py-24 bg-white border-b border-slate-200/70">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mb-14">
          <p className="text-xs font-semibold tracking-wider text-[#0D9488] mb-2.5">How It Works</p>
          <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#0B2536] text-balance">
            From unresolved disrepair to finished works in three steps.
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 lg:gap-12 relative">
          {STEPS.map((step) => {
            const Icon = step.icon;
            return (
              <div
                key={step.number}
                className="flex flex-col pt-6 border-t border-slate-200 md:border-t-2 md:border-[#0B2536]/15"
              >
                <div className="flex items-center justify-between mb-5">
                  <span className="font-mono tabular-nums text-sm font-semibold text-[#D97706]">
                    {step.number}
                  </span>
                  <span className="text-xs text-slate-500">{step.duration}</span>
                </div>
                <div className="w-10 h-10 rounded-xl bg-[#F8FAFC] border border-slate-200 flex items-center justify-center text-[#0B2536] mb-4">
                  <Icon className="w-5 h-5" strokeWidth={1.6} />
                </div>
                <h3 className="font-display text-xl font-semibold text-[#0B2536] leading-snug mb-2.5">
                  {step.title}
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed">{step.description}</p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
