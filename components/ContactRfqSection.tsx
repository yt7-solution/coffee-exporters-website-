import { Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import type { SiteDictionary } from '@/content/dictionaries/types';
import { siteConfig } from '@/lib/site.config';
import { RfqForm } from './RfqForm';

interface ContactRfqSectionProps {
  dict: SiteDictionary;
}

export function ContactRfqSection({ dict }: ContactRfqSectionProps) {
  const copy = dict.home.contactSection;

  return (
    <section
      id="contact"
      aria-labelledby="contact-heading"
      className="scroll-mt-20 bg-cream py-16 text-espresso sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-12 lg:items-start">
          <div className="lg:col-span-5">
            <p className="text-xs font-bold tracking-[0.14em] text-espresso/70 uppercase">
              {copy.eyebrow}
            </p>
            <h2
              id="contact-heading"
              className="mt-2 text-[clamp(2rem,3.8vw,3.25rem)] leading-[1.1] text-espresso"
            >
              {copy.heading}
            </h2>
            <p className="mt-4 max-w-md text-base leading-relaxed text-espresso/85">
              {copy.intro}
            </p>

            <dl className="mt-8 space-y-4 border-t border-espresso/15 pt-8 text-base">
              <div className="flex items-start gap-3">
                <MapPin className="mt-1 h-5 w-5 shrink-0 text-espresso" aria-hidden="true" />
                <div>
                  <dt className="text-xs font-bold tracking-[0.06em] text-espresso/65 uppercase">
                    {copy.officeLabel}
                  </dt>
                  <dd className="font-semibold text-espresso">{dict.meta.address}</dd>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Phone className="mt-1 h-5 w-5 shrink-0 text-espresso" aria-hidden="true" />
                <div>
                  <dt className="text-xs font-bold tracking-[0.06em] text-espresso/65 uppercase">
                    {copy.telephoneLabel}
                  </dt>
                  <dd>
                    <a
                      href={siteConfig.contact.phoneHref}
                      className="font-semibold text-espresso underline decoration-gold decoration-2 underline-offset-4 hover:text-espresso/75 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-espresso"
                    >
                      {siteConfig.contact.phone}
                    </a>
                  </dd>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Mail className="mt-1 h-5 w-5 shrink-0 text-espresso" aria-hidden="true" />
                <div>
                  <dt className="text-xs font-bold tracking-[0.06em] text-espresso/65 uppercase">
                    {copy.emailLabel}
                  </dt>
                  <dd>
                    <a
                      href={siteConfig.contact.emailHref}
                      className="font-semibold text-espresso underline decoration-gold decoration-2 underline-offset-4 hover:text-espresso/75 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-espresso"
                    >
                      {siteConfig.contact.email}
                    </a>
                  </dd>
                </div>
              </div>
            </dl>

            <div className="mt-8">
              <a
                href={siteConfig.whatsapp.href}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[52px] items-center justify-center gap-2.5 rounded-[4px] border-2 border-espresso bg-espresso px-6 py-3 text-base font-bold text-cream whitespace-nowrap transition-colors duration-150 hover:bg-espresso/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-espresso"
              >
                <MessageCircle className="h-5 w-5 text-gold" aria-hidden="true" />
                <span>{copy.whatsappCta}</span>
              </a>
            </div>
          </div>

          <div className="lg:col-span-7">
            <RfqForm dict={dict} />
          </div>
        </div>
      </div>
    </section>
  );
}
