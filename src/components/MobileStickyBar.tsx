import { ArrowUpRight } from 'lucide-react';

interface MobileStickyBarProps {
  visible: boolean;
  onAction: () => void;
}

export function MobileStickyBar({ visible, onAction }: MobileStickyBarProps) {
  if (!visible) return null;

  return (
    <div className="md:hidden fixed inset-x-0 bottom-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200 px-4 py-2.5 shadow-[0_-8px_24px_-12px_rgba(11,25,44,0.18)]">
      <button
        type="button"
        onClick={onAction}
        className="w-full h-11 inline-flex items-center justify-center gap-2 text-sm font-semibold text-white bg-[#D97706] active:bg-[#B45309] rounded-lg transition-colors cursor-pointer"
      >
        Check Eligibility in 60s
        <ArrowUpRight className="w-4 h-4" />
      </button>
    </div>
  );
}
