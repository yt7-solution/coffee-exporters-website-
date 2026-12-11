'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ArrowRight, Menu, X } from 'lucide-react';
import type { SiteDictionary } from '@/content/dictionaries/types';
import { type Locale, localizePath, siteConfig } from '@/lib/site.config';
import { cn } from '@/lib/utils';
import { LanguageSwitcher } from './LanguageSwitcher';

interface SiteHeaderProps {
  locale: Locale;
  dict: SiteDictionary;
}

export function SiteHeader({ locale, dict }: SiteHeaderProps) {
  const pathname = usePathname() || `/${locale}`;
  const [mobileOpen, setMobileOpen] = useState(false);
  const [logoFailed, setLogoFailed] = useState(false);

  useEffect(() => {
    if (!mobileOpen) {
      return;
    }
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setMobileOpen(false);
      }
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [mobileOpen]);

  const showLogoImage = Boolean(siteConfig.LOGO_URL) && !logoFailed;

  const isActiveNav = (href: string): boolean => {
    const localized = localizePath(locale, href);
    if (href === '/') {
      return pathname === localized;
    }
    return pathname === localized || pathname.startsWith(`${localized}/`);
  };

  return (
    <header className="sticky top-0 z-50 border-b border-[rgba(212,162,76,0.35)] bg-espresso text-cream shadow-[0_4px_20px_rgba(0,0,0,0.22)]">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:h-[76px] lg:gap-5 lg:px-8">
        <Link
          href={localizePath(locale, '/')}
          onClick={() => setMobileOpen(false)}
          aria-label={`${dict.meta.siteName} — ${dict.header.nav.home}`}
          className="inline-flex shrink-0 items-center rounded-[4px] py-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
        >
          {showLogoImage ? (
            <Image
              src={siteConfig.LOGO_URL}
              alt={dict.header.logoAlt}
              width={200}
              height={38}
              priority
              className="h-9 w-auto object-contain"
              onError={() => setLogoFailed(true)}
            />
          ) : (
            <span className="flex flex-col leading-none">
              <span className="font-display text-lg tracking-[0.08em] text-cream whitespace-nowrap">
                {siteConfig.shortName}
              </span>
              <span className="mt-1 text-[10px] font-bold tracking-[0.22em] text-gold whitespace-nowrap">
                {siteConfig.subName}
              </span>
            </span>
          )}
        </Link>

        <nav
          aria-label={dict.header.primaryNavLabel}
          className="hidden items-center gap-3.5 lg:flex xl:gap-6"
        >
          {siteConfig.navItems.map((item) => {
            const target = localizePath(locale, item.href);
            const active = isActiveNav(item.href);
            const label = dict.header.nav[item.key];
            return (
              <Link
                key={item.key}
                href={target}
                aria-current={active ? 'page' : undefined}
                className={cn(
                  'group relative py-2 text-[16px] font-bold whitespace-nowrap shrink-0 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold',
                  active ? 'text-gold' : 'text-cream/90 hover:text-gold'
                )}
              >
                <span>{label}</span>
                <span
                  aria-hidden="true"
                  className={cn(
                    'absolute inset-x-0 bottom-0 h-[3px] origin-left bg-gold transition-transform duration-200 rtl:origin-right',
                    active
                      ? 'scale-x-100'
                      : 'scale-x-0 group-hover:scale-x-100 group-focus-visible:scale-x-100'
                  )}
                />
              </Link>
            );
          })}
        </nav>

        <div className="hidden items-center gap-3 lg:flex xl:gap-4 shrink-0">
          <LanguageSwitcher
            locale={locale}
            ariaLabel={dict.header.languageSwitcherLabel}
            variant="header-desktop"
          />

          <Link
            href={localizePath(locale, '/request-quote')}
            className="group inline-flex h-12 items-center justify-center gap-2.5 rounded-full bg-gold px-5 text-[15px] font-extrabold text-espresso whitespace-nowrap shrink-0 shadow-[0_6px_18px_rgba(212,162,76,0.35)] transition-all duration-150 hover:-translate-y-[2px] hover:bg-[#E2B35E] active:translate-y-0 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
          >
            <span>{dict.header.requestQuoteCta}</span>
            <span
              className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-espresso text-gold"
              aria-hidden="true"
            >
              <ArrowRight className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-1 rtl:rotate-180 rtl:group-hover:-translate-x-1" />
            </span>
          </Link>
        </div>

        <div className="flex items-center gap-2 lg:hidden">
          <LanguageSwitcher
            locale={locale}
            ariaLabel={dict.header.languageSwitcherLabel}
            variant="header-mobile"
          />

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-controls="mobile-navigation"
            aria-label={mobileOpen ? dict.header.closeMenuLabel : dict.header.openMenuLabel}
            className="inline-flex h-11 w-11 items-center justify-center rounded-[4px] border border-cream/25 text-cream transition-colors duration-150 hover:border-gold hover:text-gold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
          >
            {mobileOpen ? (
              <X className="h-6 w-6" aria-hidden="true" />
            ) : (
              <Menu className="h-6 w-6" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div
          id="mobile-navigation"
          className="border-t border-[rgba(212,162,76,0.25)] bg-espresso px-4 pb-6 pt-4 sm:px-6 lg:hidden"
        >
          <nav aria-label={dict.header.primaryNavLabel} className="flex flex-col divide-y divide-cream/10">
            {siteConfig.navItems.map((item) => {
              const target = localizePath(locale, item.href);
              const active = isActiveNav(item.href);
              return (
                <Link
                  key={item.key}
                  href={target}
                  aria-current={active ? 'page' : undefined}
                  onClick={() => setMobileOpen(false)}
                  className={cn(
                    'flex min-h-[48px] items-center justify-between text-base font-bold transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold',
                    active ? 'text-gold' : 'text-cream hover:text-gold'
                  )}
                >
                  <span>{dict.header.nav[item.key]}</span>
                </Link>
              );
            })}
          </nav>

          <div className="mt-5">
            <Link
              href={localizePath(locale, '/request-quote')}
              onClick={() => setMobileOpen(false)}
              className="group inline-flex h-12 w-full items-center justify-center gap-2.5 rounded-full bg-gold px-6 text-[16px] font-extrabold text-espresso whitespace-nowrap shadow-[0_6px_18px_rgba(212,162,76,0.35)] transition-all duration-150 hover:bg-[#E2B35E] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
            >
              <span>{dict.header.requestQuoteCta}</span>
              <span
                className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-espresso text-gold"
                aria-hidden="true"
              >
                <ArrowRight className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-1 rtl:rotate-180 rtl:group-hover:-translate-x-1" />
              </span>
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
