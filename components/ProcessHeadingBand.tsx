'use client';

import { Bean } from 'lucide-react';
import { motion, MotionConfig } from 'motion/react';
import type { SiteDictionary } from '@/content/dictionaries/types';

interface ProcessHeadingBandProps {
  dict: SiteDictionary;
}

export function ProcessHeadingBand({ dict }: ProcessHeadingBandProps) {
  const copy = dict.home.processHeadingBand;

  return (
    <section
      aria-labelledby="process-heading-band-title"
      className="w-full bg-cream px-4 py-16 text-espresso sm:px-6 md:py-24"
    >
      <MotionConfig reducedMotion="user">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="mx-auto max-w-[760px] text-center"
        >
          <p className="inline-flex items-center justify-center gap-3.5 text-xs font-bold tracking-[0.18em] text-gold uppercase sm:text-sm">
            <span aria-hidden="true" className="h-px w-8 bg-gold sm:w-10" />
            <span>{copy.eyebrow}</span>
            <span aria-hidden="true" className="h-px w-8 bg-gold sm:w-10" />
          </p>

          <h2
            id="process-heading-band-title"
            className="font-display mt-5 text-[clamp(2.75rem,4.4vw,3.5rem)] leading-[1.12] text-espresso"
          >
            {copy.heading}
          </h2>

          <p className="mt-5 text-[18px] leading-[1.6] font-medium text-[#5B4A40]">
            {copy.subtitle}
          </p>

          <div
            aria-hidden="true"
            className="mx-auto mt-8 flex max-w-[240px] items-center justify-center gap-4"
          >
            <span className="h-px flex-1 bg-gold/80" />
            <Bean className="h-4 w-4 shrink-0 text-gold" strokeWidth={1.75} aria-hidden="true" />
            <span className="h-px flex-1 bg-gold/80" />
          </div>
        </motion.div>
      </MotionConfig>
    </section>
  );
}
