'use client';

import { useEffect, useId, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ChevronDown } from 'lucide-react';
import {
  getLanguageMeta,
  LOCALE_COOKIE_NAME,
  type Locale,
  localizePath,
  siteConfig,
} from '@/lib/site.config';
import { cn } from '@/lib/utils';

interface LanguageSwitcherProps {
  locale: Locale;
  ariaLabel: string;
  variant: 'header-desktop' | 'header-mobile' | 'footer';
  onSelect?: () => void;
}

function getPathWithoutLocale(pathname: string, currentLocale: Locale): string {
  const prefix = `/${currentLocale}`;
  if (pathname === prefix) {
    return '/';
  }
  if (pathname.startsWith(`${prefix}/`)) {
    return pathname.slice(prefix.length);
  }
  return '/';
}

function persistLocaleCookie(targetLocale: Locale) {
  document.cookie = `${LOCALE_COOKIE_NAME}=${targetLocale}; Path=/; Max-Age=31536000; SameSite=Lax`;
}

export function LanguageSwitcher({
  locale,
  ariaLabel,
  variant,
  onSelect,
}: LanguageSwitcherProps) {
  const pathname = usePathname() || `/${locale}`;
  const pathSuffix = getPathWithoutLocale(pathname, locale);
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const popoverId = useId();
  const currentLanguage = getLanguageMeta(locale);

  useEffect(() => {
    if (variant !== 'header-mobile' || !open) {
      return;
    }

    const handlePointerDown = (event: PointerEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
        buttonRef.current?.focus();
      }
    };

    document.addEventListener('pointerdown', handlePointerDown);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [open, variant]);

  if (variant === 'header-desktop') {
    return (
      <nav
        aria-label={ariaLabel}
        className="flex items-center gap-1 text-xs font-bold tracking-[0.06em]"
      >
        {siteConfig.languages.map((lang) => {
          const langHref = localizePath(lang.code, pathSuffix);
          const isCurrent = lang.code === locale;
          return (
            <Link
              key={lang.code}
              href={langHref}
              lang={lang.code}
              hrefLang={lang.code}
              aria-current={isCurrent ? 'true' : undefined}
              onClick={() => {
                persistLocaleCookie(lang.code);
                onSelect?.();
              }}
              className={cn(
                'inline-flex h-7 items-center justify-center rounded-full px-2.5 whitespace-nowrap transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold',
                isCurrent
                  ? 'bg-gold font-extrabold text-espresso'
                  : 'text-cream/80 hover:text-cream'
              )}
            >
              {lang.shortLabel}
            </Link>
          );
        })}
      </nav>
    );
  }

  if (variant === 'header-mobile') {
    return (
      <div ref={containerRef} className="relative">
        <button
          ref={buttonRef}
          type="button"
          onClick={() => setOpen((prev) => !prev)}
          aria-haspopup="true"
          aria-expanded={open}
          aria-controls={popoverId}
          aria-label={ariaLabel}
          className="inline-flex h-11 min-w-[44px] items-center justify-center gap-1 rounded-[4px] border border-cream/25 px-2.5 text-xs font-extrabold tracking-[0.06em] text-cream transition-colors duration-150 hover:border-gold hover:text-gold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
        >
          <span>{currentLanguage.shortLabel}</span>
          <ChevronDown
            className={cn('h-3.5 w-3.5 text-gold transition-transform duration-150', open && 'rotate-180')}
            aria-hidden="true"
          />
        </button>

        {open && (
          <div
            id={popoverId}
            className="absolute end-0 top-[calc(100%+8px)] z-50 min-w-[184px] rounded-[6px] border border-[rgba(212,162,76,0.35)] bg-espresso p-1.5 shadow-[0_12px_32px_rgba(0,0,0,0.45)]"
          >
            <nav aria-label={ariaLabel} className="flex flex-col gap-1">
              {siteConfig.languages.map((lang) => {
                const langHref = localizePath(lang.code, pathSuffix);
                const isCurrent = lang.code === locale;
                return (
                  <Link
                    key={lang.code}
                    href={langHref}
                    lang={lang.code}
                    hrefLang={lang.code}
                    aria-current={isCurrent ? 'true' : undefined}
                    onClick={() => {
                      persistLocaleCookie(lang.code);
                      setOpen(false);
                      onSelect?.();
                    }}
                    className={cn(
                      'flex min-h-[42px] items-center justify-between gap-3 rounded-[4px] px-3 py-2 text-sm whitespace-nowrap transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold',
                      isCurrent
                        ? 'bg-gold font-extrabold text-espresso'
                        : 'font-semibold text-cream/90 hover:bg-cream/10 hover:text-gold'
                    )}
                  >
                    <span>{lang.nativeName}</span>
                    <span
                      className={cn(
                        'text-[11px] font-bold tracking-[0.06em]',
                        isCurrent ? 'text-espresso/85' : 'text-cream/60'
                      )}
                    >
                      {lang.shortLabel}
                    </span>
                  </Link>
                );
              })}
            </nav>
          </div>
        )}
      </div>
    );
  }

  return (
    <nav aria-label={ariaLabel} className="mt-2.5 flex flex-wrap gap-x-4 gap-y-2 text-sm">
      {siteConfig.languages.map((lang) => {
        const langHref = localizePath(lang.code, pathSuffix);
        const isCurrent = lang.code === locale;
        return (
          <Link
            key={lang.code}
            href={langHref}
            lang={lang.code}
            hrefLang={lang.code}
            aria-current={isCurrent ? 'true' : undefined}
            onClick={() => {
              persistLocaleCookie(lang.code);
              onSelect?.();
            }}
            className={
              isCurrent
                ? 'font-bold text-gold underline underline-offset-4'
                : 'text-cream/80 transition-colors duration-150 hover:text-gold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold'
            }
          >
            {lang.nativeName}
          </Link>
        );
      })}
    </nav>
  );
}
