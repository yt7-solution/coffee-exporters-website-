import { ChevronDown } from 'lucide-react';
import type { SiteDictionary } from '@/content/dictionaries/types';

interface BuyerFaqSectionProps {
  dict: SiteDictionary;
}

export function BuyerFaqSection({ dict }: BuyerFaqSectionProps) {
  const copy = dict.home.buyerFaq;
  const faqs = dict.faqItems.slice(0, 8);

  const faqJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((item) => ({
      '@type': 'Question',
      name: item.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: item.answer,
      },
    })),
  };

  return (
    <section
      aria-labelledby="buyer-faq-heading"
      className="border-b border-espresso/15 bg-cream py-16 text-espresso sm:py-24"
    >
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl">
          <p className="text-xs font-bold tracking-[0.14em] text-espresso/70 uppercase">
            {copy.eyebrow}
          </p>
          <h2
            id="buyer-faq-heading"
            className="mt-2 text-[clamp(2rem,3.6vw,3rem)] leading-[1.12] text-espresso"
          >
            {copy.heading}
          </h2>
        </div>

        <div className="mt-10 divide-y divide-espresso/15 border-y border-espresso/15">
          {faqs.map((item, idx) => (
            <details key={idx} className="group py-5">
              <summary className="flex min-h-[44px] cursor-pointer list-none items-center justify-between gap-4 text-start focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-espresso [&::-webkit-details-marker]:hidden">
                <span className="font-display text-xl leading-snug text-espresso sm:text-2xl">
                  {item.question}
                </span>
                <ChevronDown
                  className="h-5 w-5 shrink-0 text-espresso transition-transform duration-150 group-open:rotate-180"
                  aria-hidden="true"
                />
              </summary>
              <p className="mt-3 max-w-3xl text-base leading-relaxed text-espresso/85">
                {item.answer}
              </p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
