import { ArrowDown } from 'lucide-react';
import type { SiteDictionary } from '@/content/dictionaries/types';
import { VIDEO2_POSTER_URL, VIDEO2_URL } from '@/lib/site.config';
import AutoVideo from './AutoVideo';

interface CinematicVideoBandProps {
  dict: SiteDictionary;
}

export function CinematicVideoBand({ dict }: CinematicVideoBandProps) {
  return (
    <section
      aria-label={dict.home.videoBand.ariaLabel}
      className="relative flex h-[70svh] min-h-[420px] w-full items-center overflow-hidden bg-espresso text-cream"
    >
      <AutoVideo
        src={VIDEO2_URL}
        poster={VIDEO2_POSTER_URL}
        lazy
        brighten
        label={dict.home.videoBand.posterAlt}
      />

      <div
        className="hero-scrim-side pointer-events-none absolute inset-0 z-[1]"
        aria-hidden="true"
      />

      <div className="relative z-10 mx-auto w-full max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <h2 className="hero-headline-shadow text-[clamp(2.25rem,4.8vw,4rem)] leading-[1.08] text-cream">
            {dict.home.videoBand.headline}
          </h2>
          <div className="mt-8">
            <a
              href="#process"
              className="inline-flex min-h-[52px] items-center justify-center gap-2 rounded-[4px] border-2 border-gold bg-gold px-6 py-3 text-base font-bold tracking-[0.01em] text-espresso whitespace-nowrap transition-colors duration-150 hover:bg-gold/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
            >
              <span>{dict.home.videoBand.ctaLabel}</span>
              <ArrowDown className="h-4 w-4" aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
