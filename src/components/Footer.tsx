import { SITE_CONFIG } from '../config/site';
import { BrandLogo } from './BrandLogo';

export type LegalModalType = 'privacy' | 'terms' | null;

interface FooterProps {
  onOpenLegal: (type: Exclude<LegalModalType, null>) => void;
  onStartCheck: () => void;
}

export function Footer({ onOpenLegal, onStartCheck }: FooterProps) {
  const year = new Date().getFullYear();

  return (
    <footer className="bg-[#0B2536] text-slate-300 pt-16 pb-24 md:pb-12 border-t border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-12 border-b border-white/12">
          <div className="md:col-span-5 space-y-4">
            <a
              href="#top"
              aria-label={`${SITE_CONFIG.brandName} — Back to top`}
              className="inline-block rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D97706]"
            >
              <BrandLogo variant="dark" />
            </a>
            <p className="text-sm text-slate-300 leading-relaxed max-w-sm">
              {SITE_CONFIG.tagline}. Helping council and housing association tenants compel lasting
              repairs and pursue fair compensation.
            </p>
            <div className="text-xs text-slate-300 space-y-1.5 pt-1">
              <p>
                Phone:{' '}
                <span className="font-mono text-slate-100">{SITE_CONFIG.phonePlaceholder}</span>
              </p>
              <p>
                Email:{' '}
                <a
                  href={`mailto:${SITE_CONFIG.emailPlaceholder}`}
                  className="font-mono text-slate-100 hover:text-white underline-offset-4 hover:underline"
                >
                  {SITE_CONFIG.emailPlaceholder}
                </a>
              </p>
              <p>
                Website:{' '}
                <span className="font-mono text-slate-100">{SITE_CONFIG.domain}</span>
              </p>
            </div>
          </div>

          <div className="md:col-span-3">
            <h3 className="font-sans text-xs font-semibold tracking-wider text-white mb-4">
              Navigation
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <button
                  type="button"
                  onClick={onStartCheck}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Eligibility Checker
                </button>
              </li>
              <li>
                <a href="#claim-categories" className="hover:text-white transition-colors">
                  What You Can Claim
                </a>
              </li>
              <li>
                <a href="#your-rights" className="hover:text-white transition-colors">
                  Awaab’s Law &amp; Rights
                </a>
              </li>
              <li>
                <a href="#case-studies" className="hover:text-white transition-colors">
                  Case Studies
                </a>
              </li>
              <li>
                <a href="#faq" className="hover:text-white transition-colors">
                  FAQ
                </a>
              </li>
            </ul>
          </div>

          <div className="md:col-span-4">
            <h3 className="font-sans text-xs font-semibold tracking-wider text-white mb-4">
              Legal &amp; Compliance
            </h3>
            <ul className="space-y-2.5 text-sm mb-5">
              <li>
                <button
                  type="button"
                  onClick={() => onOpenLegal('privacy')}
                  className="hover:text-white transition-colors cursor-pointer underline-offset-4 hover:underline"
                >
                  Privacy Policy (UK GDPR)
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onOpenLegal('terms')}
                  className="hover:text-white transition-colors cursor-pointer underline-offset-4 hover:underline"
                >
                  Terms of Business &amp; Fees
                </button>
              </li>
            </ul>
            <p className="text-xs text-slate-300/90 leading-relaxed">
              Independent complaints can also be raised directly with your landlord or the Housing
              Ombudsman Service free of charge.
            </p>
          </div>
        </div>

        <div className="pt-8 space-y-3 text-xs text-slate-300 leading-relaxed">
          <p className="text-slate-200">{SITE_CONFIG.regulatoryBodyNote}</p>
          <p className="text-slate-400 pt-1">
            © {year} {SITE_CONFIG.brandName}. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
