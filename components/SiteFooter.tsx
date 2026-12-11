import Link from 'next/link';
import type { SiteDictionary } from '@/content/dictionaries/types';
import { isDemoMode, type Locale, localizePath, siteConfig } from '@/lib/site.config';
import { LanguageSwitcher } from './LanguageSwitcher';

interface SiteFooterProps {
  locale: Locale;
  dict: SiteDictionary;
}

export function SiteFooter({ locale, dict }: SiteFooterProps) {
  const companyLinks = [
    { label: dict.footer.links.home, href: localizePath(locale, '/') },
    { label: dict.footer.links.about, href: localizePath(locale, '/about') },
    { label: dict.footer.links.blog, href: localizePath(locale, '/blog') },
    { label: dict.footer.links.contact, href: localizePath(locale, '/contact') },
  ];

  const sourcingLinks = [
    { label: dict.footer.links.greenCoffee, href: localizePath(locale, '/products/green-coffee') },
    { label: dict.footer.links.origins, href: localizePath(locale, '/origins') },
    { label: dict.footer.links.requestQuote, href: localizePath(locale, '/request-quote') },
    { label: dict.footer.links.sampleRequest, href: localizePath(locale, '/sample-request') },
    { label: dict.footer.links.shippingIncoterms, href: localizePath(locale, '/shipping-and-incoterms') },
  ];

  const complianceLinks = [
    { label: dict.footer.links.trust, href: localizePath(locale, '/trust') },
    { label: dict.footer.links.eudr, href: localizePath(locale, '/eudr') },
    { label: dict.footer.links.faq, href: localizePath(locale, '/faq') },
    { label: dict.footer.links.privacy, href: localizePath(locale, '/privacy') },
    { label: dict.footer.links.terms, href: localizePath(locale, '/terms') },
  ];

  return (
    <footer className="border-t border-cream/15 bg-espresso text-cream">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <Link
              href={localizePath(locale, '/')}
              className="inline-flex flex-col rounded-[4px] leading-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold"
            >
              <span className="font-display text-2xl tracking-[0.06em] text-cream">
                {siteConfig.shortName}
              </span>
              <span className="mt-1.5 text-[11px] font-bold tracking-[0.22em] text-gold">
                {siteConfig.subName}
              </span>
            </Link>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-cream/80">
              {dict.meta.tagline}
            </p>

            <div className="mt-6 space-y-2 text-sm text-cream/90">
              <p className="font-bold text-gold">{dict.footer.contactHeading}</p>
              <p>{dict.meta.address}</p>
              <p>
                <a
                  href={siteConfig.contact.phoneHref}
                  className="underline decoration-cream/35 underline-offset-4 transition-colors duration-150 hover:text-gold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
                >
                  {siteConfig.contact.phone}
                </a>
              </p>
              <p>
                <a
                  href={siteConfig.contact.emailHref}
                  className="underline decoration-cream/35 underline-offset-4 transition-colors duration-150 hover:text-gold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
                >
                  {siteConfig.contact.email}
                </a>
              </p>
              <p>
                <a
                  href={siteConfig.whatsapp.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline decoration-cream/35 underline-offset-4 transition-colors duration-150 hover:text-gold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
                >
                  {dict.footer.whatsappLabel}
                </a>
              </p>
            </div>
          </div>

          <div className="lg:col-span-2">
            <h2 className="font-sans text-sm font-bold tracking-[0.04em] text-gold">
              {dict.footer.companyColumnTitle}
            </h2>
            <ul className="mt-4 space-y-2.5 text-sm">
              {companyLinks.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="text-cream/85 transition-colors duration-150 hover:text-gold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-3">
            <h2 className="font-sans text-sm font-bold tracking-[0.04em] text-gold">
              {dict.footer.sourcingColumnTitle}
            </h2>
            <ul className="mt-4 space-y-2.5 text-sm">
              {sourcingLinks.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="text-cream/85 transition-colors duration-150 hover:text-gold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-3">
            <h2 className="font-sans text-sm font-bold tracking-[0.04em] text-gold">
              {dict.footer.complianceColumnTitle}
            </h2>
            <ul className="mt-4 space-y-2.5 text-sm">
              {complianceLinks.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="text-cream/85 transition-colors duration-150 hover:text-gold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>

            <div className="mt-7">
              <p className="text-xs font-bold tracking-[0.06em] text-gold">
                {dict.footer.languagesHeading}
              </p>
              <LanguageSwitcher
                locale={locale}
                ariaLabel={dict.header.languageSwitcherLabel}
                variant="footer"
              />
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-3 border-t border-cream/15 pt-6 text-xs text-cream/75 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <span>
              &copy; {new Date().getFullYear()} {dict.footer.copyright}
            </span>
            {siteConfig.socials.map((social) => (
              <a
                key={social.label}
                href={social.href}
                target="_blank"
                rel="noopener noreferrer"
                className="underline decoration-cream/30 underline-offset-4 transition-colors duration-150 hover:text-gold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
              >
                {social.label}
              </a>
            ))}
          </div>

          {isDemoMode && <p className="text-cream/70">{dict.meta.demoNotice}</p>}
        </div>
      </div>
    </footer>
  );
}
