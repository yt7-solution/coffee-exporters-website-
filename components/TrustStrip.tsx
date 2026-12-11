import Link from 'next/link';
import { FileCheck2, Globe, MapPin, PackageCheck, ShieldCheck, Ship } from 'lucide-react';
import type { SiteDictionary } from '@/content/dictionaries/types';
import { type Locale, localizePath } from '@/lib/site.config';

interface TrustStripProps {
  locale: Locale;
  dict: SiteDictionary;
}

export function TrustStrip({ locale, dict }: TrustStripProps) {
  const items = [
    {
      key: 'licensed',
      label: dict.home.trustItems.licensed,
      href: localizePath(locale, '/trust'),
      Icon: ShieldCheck,
    },
    {
      key: 'traceability',
      label: dict.home.trustItems.traceability,
      href: localizePath(locale, '/eudr'),
      Icon: MapPin,
    },
    {
      key: 'samples',
      label: dict.home.trustItems.samples,
      href: localizePath(locale, '/sample-request'),
      Icon: PackageCheck,
    },
    {
      key: 'fobTerms',
      label: dict.home.trustItems.fobTerms,
      href: localizePath(locale, '/shipping-and-incoterms'),
      Icon: Ship,
    },
    {
      key: 'exportDocs',
      label: dict.home.trustItems.exportDocs,
      href: localizePath(locale, '/shipping-and-incoterms'),
      Icon: FileCheck2,
    },
    {
      key: 'multiLanguage',
      label: dict.home.trustItems.multiLanguage,
      href: localizePath(locale, '/contact'),
      Icon: Globe,
    },
  ] as const;

  const renderGroup = (isClone: boolean) => (
    <div
      className={isClone ? 'trust-marquee-group trust-marquee-clone' : 'trust-marquee-group'}
      aria-hidden={isClone ? 'true' : undefined}
    >
      {items.map(({ key, label, href, Icon }, idx) => {
        const isLast = idx === items.length - 1;
        return (
          <div key={`${isClone ? 'clone' : 'primary'}-${key}`} className="flex items-center">
            <Link
              href={href}
              tabIndex={isClone ? -1 : undefined}
              className="inline-flex min-h-[44px] items-center gap-2.5 px-5 py-2 text-[15px] font-bold text-espresso whitespace-nowrap transition-opacity duration-150 hover:opacity-75 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-espresso"
            >
              <Icon className="h-[18px] w-[18px] shrink-0 text-espresso" aria-hidden="true" />
              <span>{label}</span>
            </Link>
            <span
              aria-hidden="true"
              className={
                !isClone && isLast
                  ? 'trust-marquee-trailing-diamond h-1.5 w-1.5 shrink-0 rotate-45 bg-espresso'
                  : 'h-1.5 w-1.5 shrink-0 rotate-45 bg-espresso'
              }
            />
          </div>
        );
      })}
    </div>
  );

  return (
    <section
      aria-label={dict.home.trustStripLabel}
      className="flex min-h-[72px] w-full items-center overflow-hidden border-b border-espresso/15 bg-gold text-espresso"
    >
      <div className="trust-marquee-viewport">
        <div className="trust-marquee-track">
          {renderGroup(false)}
          {renderGroup(true)}
        </div>
      </div>
    </section>
  );
}
