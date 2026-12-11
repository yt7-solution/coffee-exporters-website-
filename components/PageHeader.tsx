import Link from 'next/link';
import type { ReactNode } from 'react';
import type { SiteDictionary } from '@/content/dictionaries/types';
import { buildBreadcrumbJsonLd } from '@/lib/seo';
import { type Locale, localizePath } from '@/lib/site.config';

export interface BreadcrumbItem {
  label: string;
  href?: string;
}

interface PageHeaderProps {
  locale: Locale;
  dict: SiteDictionary;
  breadcrumbs: BreadcrumbItem[];
  currentPath?: string;
  eyebrow: string;
  title: string;
  intro: string;
  lastUpdatedIso?: string;
  lastUpdatedLabel?: string;
  actions?: ReactNode;
}

export function PageHeader({
  locale,
  dict,
  breadcrumbs,
  currentPath,
  eyebrow,
  title,
  intro,
  lastUpdatedIso,
  lastUpdatedLabel,
  actions,
}: PageHeaderProps) {
  const breadcrumbJsonLdItems = [
    { name: dict.common.homeLabel, path: localizePath(locale, '/') },
    ...breadcrumbs.map((crumb, idx) => {
      const isLast = idx === breadcrumbs.length - 1;
      const fallbackPath =
        isLast && currentPath ? localizePath(locale, currentPath) : localizePath(locale, '/');
      return {
        name: crumb.label,
        path: crumb.href ?? fallbackPath,
      };
    }),
  ];

  const breadcrumbJsonLd = buildBreadcrumbJsonLd(breadcrumbJsonLdItems);

  return (
    <section className="bg-espresso py-14 text-cream sm:py-20">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <nav aria-label={dict.common.breadcrumbLabel} className="mb-6 text-sm text-cream/80">
          <ol className="flex flex-wrap items-center gap-2">
            <li>
              <Link
                href={localizePath(locale, '/')}
                className="underline decoration-cream/30 underline-offset-4 transition-colors duration-150 hover:text-gold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
              >
                {dict.common.homeLabel}
              </Link>
            </li>
            {breadcrumbs.map((crumb, idx) => {
              const isLast = idx === breadcrumbs.length - 1;
              return (
                <li key={crumb.label} className="inline-flex items-center gap-2">
                  <span aria-hidden="true" className="text-cream/40">
                    /
                  </span>
                  {crumb.href && !isLast ? (
                    <Link
                      href={crumb.href}
                      className="underline decoration-cream/30 underline-offset-4 transition-colors duration-150 hover:text-gold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
                    >
                      {crumb.label}
                    </Link>
                  ) : (
                    <span aria-current={isLast ? 'page' : undefined} className="font-bold text-gold">
                      {crumb.label}
                    </span>
                  )}
                </li>
              );
            })}
          </ol>
        </nav>

        <p className="text-xs font-bold tracking-[0.14em] text-gold uppercase">{eyebrow}</p>
        <h1 className="mt-3 max-w-3xl text-4xl leading-[1.1] text-cream sm:text-5xl">
          {title}
        </h1>
        <p className="mt-5 max-w-2xl text-base leading-relaxed text-cream/90 sm:text-lg">
          {intro}
        </p>

        {lastUpdatedIso && lastUpdatedLabel && (
          <p className="mt-4 text-xs font-semibold tracking-[0.04em] text-cream/75">
            {dict.common.lastUpdatedLabel}{' '}
            <time dateTime={lastUpdatedIso} className="text-gold">
              {lastUpdatedLabel}
            </time>
          </p>
        )}

        {actions && <div className="mt-8 flex flex-wrap gap-4">{actions}</div>}
      </div>
    </section>
  );
}
