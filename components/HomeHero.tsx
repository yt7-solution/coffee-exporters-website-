import Link from 'next/link';
import { ArrowDown, ArrowRight } from 'lucide-react';
import type { SiteDictionary } from '@/content/dictionaries/types';
import { HERO_POSTER_URL, HERO_VIDEO_URL, type Locale, localizePath } from '@/lib/site.config';
import AutoVideo from './AutoVideo';

interface HomeHeroProps {
  locale: Locale;
  dict: SiteDictionary;
}

export function HomeHero({ locale, dict }: HomeHeroProps) {
  return (
    <section className="relative flex min-h-[100svh] w-full items-center overflow-hidden bg-espresso text-cream">
      <AutoVideo
        src={HERO_VIDEO_URL}
        poster={HERO_POSTER_URL}
        lazy={false}
        brighten
        label={dict.home.posterAlt}
      />

      <div
        className="hero-scrim-side pointer-events-none absolute inset-0 z-[1]"
        aria-hidden="true"
      />
      <div
        className="hero-scrim-bottom pointer-events-none absolute inset-x-0 bottom-0 z-[1] h-[25%]"
        aria-hidden="true"
      />

      <div className="relative z-10 mx-auto w-full max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="max-w-3xl">
          <p className="text-xs font-bold tracking-[0.16em] text-gold sm:text-sm">
            {dict.home.eyebrow}
          </p>

          <h1 className="hero-headline-shadow mt-4 text-[clamp(2.5rem,5.4vw,4.65rem)] leading-[1.05] text-cream">
            {dict.home.title}
          </h1>

          <p className="hero-headline-shadow mt-6 max-w-2xl text-base leading-relaxed text-cream/95 sm:text-xl">
            {dict.home.subtitle}
          </p>

          <div className="mt-9 flex flex-col gap-4 sm:flex-row sm:flex-wrap sm:items-center">
            <Link
              href={localizePath(locale, '/request-quote')}
              className="group inline-flex h-[60px] w-full items-center justify-center gap-3.5 rounded-full bg-gold px-[34px] text-[18px] font-extrabold text-espresso whitespace-nowrap shadow-[0_10px_28px_rgba(212,162,76,0.45)] transition-all duration-150 hover:-translate-y-[2px] hover:bg-[#E2B35E] active:translate-y-0 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold sm:w-auto"
            >
              <span>{dict.home.primaryCta}</span>
              <span
                className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-espresso text-gold"
                aria-hidden="true"
              >
                <ArrowRight className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-1 rtl:rotate-180 rtl:group-hover:-translate-x-1" />
              </span>
            </Link>

            <Link
              href={localizePath(locale, '/sample-request')}
              className="inline-flex h-[60px] w-full items-center justify-center rounded-full border-2 border-cream bg-[rgba(255,255,255,0.14)] px-8 text-[18px] font-bold text-cream whitespace-nowrap transition-colors duration-150 hover:bg-cream hover:text-espresso active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold sm:w-auto"
            >
              {dict.home.secondaryCta}
            </Link>
          </div>

          <div className="mt-7">
            <a
              href="#lots"
              className="group inline-flex min-h-[44px] items-center gap-2 text-base font-bold text-gold focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold"
            >
              <span className="relative border-b border-gold/45 pb-1 after:absolute after:inset-x-0 after:-bottom-[1px] after:h-[2px] after:origin-left after:scale-x-0 after:bg-gold after:transition-transform after:duration-200 group-hover:after:scale-x-100 group-focus-visible:after:scale-x-100 rtl:after:origin-right">
                {dict.home.seeLotsLink}
              </span>
              <ArrowDown
                className="h-4 w-4 text-gold transition-transform duration-150 group-hover:translate-y-0.5"
                aria-hidden="true"
              />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
