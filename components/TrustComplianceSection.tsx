import Link from 'next/link';
import { ArrowRight, FileText } from 'lucide-react';
import type { SiteDictionary } from '@/content/dictionaries/types';
import { type Locale, localizePath } from '@/lib/site.config';

interface TrustComplianceSectionProps {
  locale: Locale;
  dict: SiteDictionary;
}

export function TrustComplianceSection({ locale, dict }: TrustComplianceSectionProps) {
  const copy = dict.home.trustCompliance;

  return (
    <section
      aria-labelledby="trust-compliance-heading"
      className="bg-espresso py-16 text-cream sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl">
          <p className="text-xs font-bold tracking-[0.14em] text-gold uppercase">
            {copy.eyebrow}
          </p>
          <h2
            id="trust-compliance-heading"
            className="mt-2 text-[clamp(2rem,3.6vw,3rem)] leading-[1.12] text-cream"
          >
            {copy.heading}
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-cream/85 sm:text-base">
            {copy.intro}
          </p>
        </div>

        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {copy.docs.map((doc) => (
            <article
              key={doc.docCode}
              className="flex flex-col justify-between rounded-[4px] border border-cream/20 p-5"
            >
              <div>
                <div
                  aria-hidden="true"
                  className="relative overflow-hidden rounded-[4px] border border-espresso/20 bg-cream p-5 text-espresso"
                >
                  <div className="flex items-center justify-between border-b border-espresso/15 pb-3">
                    <span className="inline-flex items-center gap-1.5 text-xs font-bold tracking-[0.06em] text-espresso/80">
                      <FileText className="h-4 w-4" aria-hidden="true" />
                      <span>{doc.docCode}</span>
                    </span>
                    <span className="h-2 w-12 bg-espresso/15" />
                  </div>

                  <div className="mt-4 space-y-2 text-xs text-espresso/75">
                    {doc.lines.map((line) => (
                      <p key={line} className="truncate font-semibold">
                        {line}
                      </p>
                    ))}
                    <div className="space-y-1.5 pt-2">
                      <div className="h-1.5 w-full bg-espresso/10" />
                      <div className="h-1.5 w-4/5 bg-espresso/10" />
                    </div>
                  </div>

                  <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                    <span className="-rotate-24 border-2 border-espresso/25 px-4 py-1 text-xl font-extrabold tracking-[0.28em] text-espresso/25 uppercase select-none">
                      {copy.sampleWatermark}
                    </span>
                  </div>
                </div>

                <h3 className="mt-5 text-2xl text-cream">{doc.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-cream/80">{doc.summary}</p>
              </div>
            </article>
          ))}
        </div>

        <div className="mt-8 rounded-[4px] border border-gold/40 p-6 sm:p-8">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-2xl">
              <p className="text-xs font-bold tracking-[0.14em] text-gold uppercase">
                {copy.eudrEyebrow}
              </p>
              <h3 className="mt-2 text-2xl text-cream sm:text-3xl">
                {copy.eudrHeading}
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-cream/85 sm:text-base">
                {copy.eudrText}
              </p>
            </div>

            <Link
              href={localizePath(locale, '/eudr')}
              className="inline-flex min-h-[52px] shrink-0 items-center justify-center gap-2 rounded-[4px] border-2 border-gold bg-gold px-6 py-3 text-base font-bold text-espresso whitespace-nowrap transition-colors duration-150 hover:bg-gold/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
            >
              <span>{copy.eudrCta}</span>
              <ArrowRight className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
