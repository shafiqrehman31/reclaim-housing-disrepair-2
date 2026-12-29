import { SITE_CONFIG } from '../config/site';
import { BrandLogo } from './BrandLogo';

interface HeaderProps {
  onStartCheck: () => void;
}

export function Header({ onStartCheck }: HeaderProps) {
  return (
    <header className="sticky top-0 z-40 bg-[#F8FAFC]/94 backdrop-blur-md border-b border-[#E2E8F0]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4 sm:gap-8">
        <a
          href="#top"
          aria-label={`${SITE_CONFIG.brandName} — Home`}
          className="whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D97706] rounded-md py-1"
        >
          <BrandLogo variant="light" />
        </a>

        <nav
          aria-label="Primary"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600"
        >
          <a
            href="#claim-categories"
            className="hover:text-[#0B2536] transition-colors whitespace-nowrap shrink-0 underline-offset-4 hover:underline"
          >
            What You Claim
          </a>
          <a
            href="#your-rights"
            className="hover:text-[#0B2536] transition-colors whitespace-nowrap shrink-0 underline-offset-4 hover:underline"
          >
            Your Rights
          </a>
          <a
            href="#case-studies"
            className="hover:text-[#0B2536] transition-colors whitespace-nowrap shrink-0 underline-offset-4 hover:underline"
          >
            Case Studies
          </a>
          <a
            href="#faq"
            className="hover:text-[#0B2536] transition-colors whitespace-nowrap shrink-0 underline-offset-4 hover:underline"
          >
            FAQ
          </a>
        </nav>

        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onStartCheck}
            className="px-3.5 sm:px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-[#D97706] hover:bg-[#B45309] rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#D97706]"
          >
            Check Eligibility
          </button>
        </div>
      </div>
    </header>
  );
}
