import { SITE_CONFIG } from '../config/site';

interface BrandLogoProps {
  variant?: 'light' | 'dark';
  className?: string;
}

export function BrandLogo({ variant = 'light', className = '' }: BrandLogoProps) {
  const isDark = variant === 'dark';
  const src = isDark
    ? '/assets/aistudio/reclaim-logo-white-cropped.png'
    : '/assets/aistudio/reclaim-logo-dark-cropped.png';

  return (
    <img
      src={src}
      alt={SITE_CONFIG.brandName}
      width={isDark ? 746 : 753}
      height={isDark ? 203 : 204}
      className={`w-auto object-contain select-none shrink-0 ${
        isDark ? 'h-10 sm:h-11' : 'h-8 sm:h-10'
      } ${className}`}
    />
  );
}
