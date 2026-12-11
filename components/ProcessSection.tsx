'use client';

import { useEffect, useRef, useState, type CSSProperties } from 'react';
import type { SiteDictionary } from '@/content/dictionaries/types';

interface ProcessSectionProps {
  dict: SiteDictionary;
}

type StepVisibilityState = 'initial' | 'upcoming' | 'in' | 'past' | 'below';

function StepCustomIcon({ stepIndex }: { stepIndex: number }) {
  switch (stepIndex) {
    case 0:
      // 01 Inquiry: chat bubble with a small magnifier
      return (
        <svg
          viewBox="0 0 40 40"
          fill="none"
          stroke="#D4A24C"
          strokeWidth="2.25"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="h-9 w-9 lg:h-10 lg:w-10"
          aria-hidden="true"
        >
          <path d="M 7 10.5 A 3.5 3.5 0 0 1 10.5 7 H 29.5 A 3.5 3.5 0 0 1 33 10.5 V 22.5 A 3.5 3.5 0 0 1 29.5 26 H 17 L 11 32 V 26 H 10.5 A 3.5 3.5 0 0 1 7 22.5 Z" />
          <circle cx="19" cy="15.5" r="4.2" />
          <path d="M 22.2 18.7 L 25.5 22" />
        </svg>
      );
    case 1:
      // 02 Sample: coffee cup with a small sample bag
      return (
        <svg
          viewBox="0 0 40 40"
          fill="none"
          stroke="#D4A24C"
          strokeWidth="2.25"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="h-9 w-9 lg:h-10 lg:w-10"
          aria-hidden="true"
        >
          {/* Small sample pouch */}
          <path d="M 6.5 11.5 L 7.8 8.5 H 16.2 L 17.5 11.5" />
          <path d="M 6 11.5 H 18" />
          <path d="M 6.5 11.5 L 5.5 30.5 A 2 2 0 0 0 7.5 32.5 H 16.5 A 2 2 0 0 0 18.5 30.5 L 17.5 11.5" />
          <path d="M 9.5 18 H 14.5" />
          {/* Coffee cup */}
          <path d="M 22 20.5 H 33 V 27 A 5.5 5.5 0 0 1 22 27 Z" />
          <path d="M 33 22 H 35 A 2.2 2.2 0 0 1 35 26.5 H 33" />
          <path d="M 25.5 16 C 25.5 14 27 13.5 27 11.5" />
          <path d="M 29.5 16.5 C 29.5 14.5 31 14 31 12" />
        </svg>
      );
    case 2:
      // 03 Approval: shield badge with a check mark
      return (
        <svg
          viewBox="0 0 40 40"
          fill="none"
          stroke="#D4A24C"
          strokeWidth="2.25"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="h-9 w-9 lg:h-10 lg:w-10"
          aria-hidden="true"
        >
          <path d="M 20 6 L 31.5 10.2 V 19.2 C 31.5 26.6 26.5 32.1 20 34.8 C 13.5 32.1 8.5 26.6 8.5 19.2 V 10.2 Z" />
          <path d="M 14.5 20.2 L 18.4 24.1 L 26.2 16.2" />
        </svg>
      );
    case 3:
      // 04 Contract & terms: document with a pen
      return (
        <svg
          viewBox="0 0 40 40"
          fill="none"
          stroke="#D4A24C"
          strokeWidth="2.25"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="h-9 w-9 lg:h-10 lg:w-10"
          aria-hidden="true"
        >
          <path d="M 9 7 H 22.5 L 27.5 12 V 32 A 2 2 0 0 1 25.5 34 H 9 A 2 2 0 0 1 7 32 V 9 A 2 2 0 0 1 9 7 Z" />
          <path d="M 22.5 7 V 12 H 27.5" />
          <path d="M 11.5 17 H 20.5" />
          <path d="M 11.5 22 H 17.5" />
          <path d="M 11.5 27 H 15.5" />
          {/* Pen */}
          <path
            d="M 21.5 30.5 L 23 26.2 L 31.5 17.7 A 2 2 0 0 1 34.3 20.5 L 25.8 29 Z"
            fill="#2A1B14"
          />
        </svg>
      );
    case 4:
      // 05 Packing & documents: open box with a document
      return (
        <svg
          viewBox="0 0 40 40"
          fill="none"
          stroke="#D4A24C"
          strokeWidth="2.25"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="h-9 w-9 lg:h-10 lg:w-10"
          aria-hidden="true"
        >
          {/* Document rising out of box */}
          <path d="M 13.5 17 V 8 A 1.5 1.5 0 0 1 15 6.5 H 23 L 26.5 10 V 17" />
          <path d="M 23 6.5 V 10 H 26.5" />
          <path d="M 17 12 H 21.5" />
          {/* Open box flaps and body */}
          <path d="M 10 17.5 H 30" />
          <path d="M 10 17.5 L 6.5 22 H 17.5 L 20 17.5" />
          <path d="M 30 17.5 L 33.5 22 H 22.5 L 20 17.5" />
          <path d="M 9.5 22 V 32 A 2 2 0 0 0 11.5 34 H 28.5 A 2 2 0 0 0 30.5 32 V 22" />
          <path d="M 20 22 V 34" />
        </svg>
      );
    default:
      // 06 Shipment & tracking: container ship with a location pin
      return (
        <svg
          viewBox="0 0 40 40"
          fill="none"
          stroke="#D4A24C"
          strokeWidth="2.25"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="h-9 w-9 lg:h-10 lg:w-10"
          aria-hidden="true"
        >
          {/* Container stack & ship hull */}
          <rect x="8.5" y="19" width="7" height="5" rx="0.8" />
          <rect x="15.5" y="19" width="7" height="5" rx="0.8" />
          <path d="M 6.5 24 H 31.5 L 28.5 30 H 9.5 Z" />
          <path d="M 5 33.5 Q 10 31.5 15 33.5 T 25 33.5 T 35 33.5" />
          {/* Location pin */}
          <path
            d="M 28.5 7 A 5 5 0 0 1 33.5 12 C 33.5 15.8 28.5 20.5 28.5 20.5 C 28.5 20.5 23.5 15.8 23.5 12 A 5 5 0 0 1 28.5 7 Z"
            fill="#2A1B14"
          />
          <circle cx="28.5" cy="12" r="1.6" />
        </svg>
      );
  }
}

export function ProcessSection({ dict }: ProcessSectionProps) {
  const copy = dict.home.processSection;
  const stepCount = copy.steps.length;

  const [isAnimReady, setIsAnimReady] = useState(false);
  const [stepStates, setStepStates] = useState<StepVisibilityState[]>(() =>
    Array.from({ length: stepCount }, () => 'initial')
  );
  const [animatingFlags, setAnimatingFlags] = useState<boolean[]>(() =>
    Array.from({ length: stepCount }, () => false)
  );

  const stepRefs = useRef<(HTMLLIElement | null)[]>([]);
  const hasEnteredOnceRef = useRef<boolean[]>(Array.from({ length: stepCount }, () => false));
  const animTimersRef = useRef<(number | null)[]>(Array.from({ length: stepCount }, () => null));

  useEffect(() => {
    if (typeof window === 'undefined') {
      return;
    }

    const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (reducedMotionQuery.matches) {
      return;
    }

    const markAnimating = (idx: number, durationMs: number) => {
      const existing = animTimersRef.current[idx];
      if (existing !== null) {
        window.clearTimeout(existing);
      }
      setAnimatingFlags((prev) => {
        if (prev[idx]) return prev;
        const next = [...prev];
        next[idx] = true;
        return next;
      });
      animTimersRef.current[idx] = window.setTimeout(() => {
        setAnimatingFlags((prev) => {
          if (!prev[idx]) return prev;
          const next = [...prev];
          next[idx] = false;
          return next;
        });
        animTimersRef.current[idx] = null;
      }, durationMs);
    };

    const rafId = window.requestAnimationFrame(() => {
      setIsAnimReady(true);
    });

    const observer = new IntersectionObserver(
      (entries) => {
        setStepStates((prev) => {
          let changed = false;
          const next = [...prev];

          for (const entry of entries) {
            const idxAttr = (entry.target as HTMLElement).dataset.stepIndex;
            const idx = idxAttr ? Number.parseInt(idxAttr, 10) : -1;
            if (idx < 0 || idx >= next.length) {
              continue;
            }

            let targetState: StepVisibilityState;
            if (entry.isIntersecting) {
              hasEnteredOnceRef.current[idx] = true;
              targetState = 'in';
            } else {
              const viewportH = entry.rootBounds?.height ?? window.innerHeight;
              const topThreshold = (entry.rootBounds?.top ?? 0) + viewportH * 0.4;
              const isAboveViewport = entry.boundingClientRect.top < topThreshold;

              if (isAboveViewport) {
                targetState = 'past';
              } else if (hasEnteredOnceRef.current[idx]) {
                targetState = 'below';
              } else {
                targetState = 'upcoming';
              }
            }

            if (next[idx] !== targetState) {
              next[idx] = targetState;
              changed = true;
              markAnimating(idx, targetState === 'in' ? idx * 90 + 820 : 500);
            }
          }

          return changed ? next : prev;
        });
      },
      {
        threshold: 0.25,
        rootMargin: '-8% 0px',
      }
    );

    const elements = stepRefs.current;
    for (const el of elements) {
      if (el) {
        observer.observe(el);
      }
    }

    const handleMotionChange = (e: MediaQueryListEvent) => {
      if (e.matches) {
        setIsAnimReady(false);
        observer.disconnect();
      }
    };
    reducedMotionQuery.addEventListener('change', handleMotionChange);

    const timers = animTimersRef.current;

    return () => {
      window.cancelAnimationFrame(rafId);
      observer.disconnect();
      reducedMotionQuery.removeEventListener('change', handleMotionChange);
      for (let i = 0; i < timers.length; i += 1) {
        if (timers[i] !== null) {
          window.clearTimeout(timers[i]!);
          timers[i] = null;
        }
      }
    };
  }, [stepCount]);

  return (
    <section
      id="process"
      aria-labelledby="process-heading"
      className={`process-section scroll-mt-20 border-t border-espresso/15 bg-cream py-16 text-espresso sm:py-24 ${
        isAnimReady ? 'process-anim-ready' : ''
      }`}
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl">
          <p className="text-xs font-bold tracking-[0.14em] text-espresso/70 uppercase">
            {copy.eyebrow}
          </p>
          <h2
            id="process-heading"
            className="mt-2 font-display text-[clamp(2rem,3.6vw,3rem)] leading-[1.12] text-espresso"
          >
            {copy.heading}
          </h2>
          <p className="mt-3 text-base leading-relaxed text-espresso/80">{copy.intro}</p>
        </div>

        <ol className="relative mt-12 grid grid-cols-1 gap-y-6 lg:grid-cols-3 lg:gap-x-8 lg:gap-y-12">
          {copy.steps.map((step, idx) => {
            const state = stepStates[idx] ?? 'initial';
            const isIn = state === 'in';
            const isAnimating = animatingFlags[idx] ?? false;
            const isLastStep = idx === stepCount - 1;
            const hasDesktopHorizontalConnector = idx === 0 || idx === 1 || idx === 3 || idx === 4;
            const hasDesktopRowBridge = idx === 2;

            const stateClass =
              state === 'in'
                ? 'is-in'
                : state === 'past'
                  ? 'is-past'
                  : state === 'below'
                    ? 'is-below'
                    : state === 'upcoming'
                      ? 'is-upcoming'
                      : '';

            return (
              <li
                key={step.number}
                ref={(el) => {
                  stepRefs.current[idx] = el;
                }}
                data-step-index={idx}
                style={{ '--step-idx': idx } as CSSProperties}
                className={`process-step relative flex items-stretch ps-14 lg:ps-0 ${stateClass} ${
                  isAnimating ? 'is-animating' : ''
                }`}
              >
                {/* Mobile single-column vertical timeline (< 1024px) */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-0 start-0 flex w-10 flex-col items-center lg:hidden"
                >
                  {/* Round numbered node on timeline */}
                  <span
                    className={`process-mobile-node relative z-10 mt-6 flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-2 border-gold font-display text-base font-normal tabular-nums transition-colors duration-300 ${
                      isIn || !isAnimReady
                        ? 'bg-espresso text-gold'
                        : 'bg-cream text-espresso/60'
                    }`}
                  >
                    {step.number}
                  </span>

                  {/* 3px vertical gold line connecting downward to the next node */}
                  {!isLastStep && (
                    <span className="relative mt-1 block w-[3px] flex-1 overflow-visible">
                      <span
                        className="absolute inset-x-0 top-0 bottom-[-2rem] bg-gold/25"
                        aria-hidden="true"
                      />
                      <span
                        className="process-mobile-line absolute inset-x-0 top-0 bottom-[-2rem] origin-top bg-gold"
                        aria-hidden="true"
                      />
                    </span>
                  )}
                </div>

                {/* Desktop horizontal connector (steps 01->02, 02->03, 04->05, 05->06) */}
                {hasDesktopHorizontalConnector && (
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute top-[62px] start-full hidden h-[3px] w-8 lg:block"
                  >
                    <span className="absolute inset-0 bg-gold/25" />
                    <span className="process-connector-h absolute inset-0 bg-gold" />
                  </div>
                )}

                {/* Desktop Row 1 -> Row 2 reading-order connector bridge (step 03 -> step 04) */}
                {hasDesktopRowBridge && (
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute top-full end-0 hidden h-12 w-[calc(300%+4rem)] lg:block"
                  >
                    {/* Base subtle track */}
                    <span className="absolute top-0 bottom-1/2 end-[calc((100%-4rem)/6)] w-[3px] -translate-x-1/2 rtl:translate-x-1/2 bg-gold/25" />
                    <span className="absolute top-1/2 start-[calc((100%-4rem)/6)] end-[calc((100%-4rem)/6)] h-[3px] -translate-y-1/2 bg-gold/25" />
                    <span className="absolute top-1/2 bottom-0 start-[calc((100%-4rem)/6)] w-[3px] -translate-x-1/2 rtl:translate-x-1/2 bg-gold/25" />

                    {/* Animated drawing gold line segments (transform only) */}
                    <span className="process-bridge-down-1 absolute top-0 bottom-1/2 end-[calc((100%-4rem)/6)] w-[3px] origin-top -translate-x-1/2 rtl:translate-x-1/2 bg-gold" />
                    <span className="process-bridge-across absolute top-1/2 start-[calc((100%-4rem)/6)] end-[calc((100%-4rem)/6)] h-[3px] -translate-y-1/2 bg-gold" />
                    <span className="process-bridge-down-2 absolute top-1/2 bottom-0 start-[calc((100%-4rem)/6)] w-[3px] origin-top -translate-x-1/2 rtl:translate-x-1/2 bg-gold" />
                  </div>
                )}

                {/* Step Card */}
                <article className="process-card group/step relative flex w-full flex-col justify-between rounded-[20px] border border-gold/20 bg-espresso p-6 text-cream sm:p-7">
                  {/* Opacity-only desktop hover gold border glow */}
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 rounded-[20px] border-2 border-gold/80 opacity-0 transition-opacity duration-300 lg:group-hover/step:opacity-100"
                  />
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute -inset-px rounded-[21px] opacity-0 transition-opacity duration-300 lg:group-hover/step:opacity-100"
                    style={{
                      background:
                        'radial-gradient(ellipse at 50% 0%, rgba(212, 162, 76, 0.16) 0%, rgba(212, 162, 76, 0) 68%)',
                    }}
                  />

                  <div className="relative z-10">
                    {/* Top row: Icon tile + Big low-opacity gold number */}
                    <div className="flex items-start justify-between gap-4">
                      <div className="process-tile-pop">
                        <div className="process-tile-tilt flex h-16 w-16 items-center justify-center rounded-[16px] border border-gold/35 bg-[#2A1B14] lg:h-[72px] lg:w-[72px]">
                          <StepCustomIcon stepIndex={idx} />
                        </div>
                      </div>

                      <span
                        aria-hidden="true"
                        className="process-step-num font-display text-[56px] leading-none text-gold select-none tabular-nums"
                      >
                        {step.number}
                      </span>
                    </div>

                    <h3 className="mt-5 font-display text-[22px] leading-[1.2] text-cream">
                      {step.title}
                    </h3>

                    <p className="mt-2.5 text-[16px] leading-[1.6] text-cream/[0.82]">
                      {step.description}
                    </p>
                  </div>

                  {/* Bottom indicative timeline gold chip */}
                  <div className="relative z-10 mt-6 pt-1">
                    <span className="inline-flex min-h-[36px] items-center rounded-full bg-gold px-4 py-1.5 text-[16px] font-bold text-espresso tabular-nums lg:text-[14px]">
                      {step.timing}
                    </span>
                  </div>
                </article>
              </li>
            );
          })}
        </ol>
      </div>

      <style>{`
        /* Base visible state (SSR and prefers-reduced-motion fallback) */
        .process-card {
          transition: transform 280ms cubic-bezier(0.22, 0.8, 0.2, 1);
        }

        .process-tile-tilt {
          transition: transform 280ms cubic-bezier(0.22, 0.8, 0.2, 1);
        }

        .process-step-num {
          opacity: 0.28;
        }

        @media (min-width: 1024px) {
          .process-card:hover {
            transform: translate3d(0, -6px, 0);
          }

          .process-card:hover .process-tile-tilt {
            transform: rotate(4deg);
          }
        }

        /* Scroll animation states applied strictly after client hydration */
        .process-anim-ready .process-step .process-card {
          transition:
            opacity 650ms cubic-bezier(0.22, 0.8, 0.2, 1),
            transform 650ms cubic-bezier(0.22, 0.8, 0.2, 1);
        }

        .process-anim-ready .process-step.is-animating .process-card,
        .process-anim-ready .process-step.is-animating .process-tile-pop,
        .process-anim-ready .process-step.is-animating .process-step-num,
        .process-anim-ready .process-step.is-animating .process-mobile-line,
        .process-anim-ready .process-step.is-animating .process-connector-h,
        .process-anim-ready .process-step.is-animating .process-bridge-down-1,
        .process-anim-ready .process-step.is-animating .process-bridge-across,
        .process-anim-ready .process-step.is-animating .process-bridge-down-2 {
          will-change: transform, opacity;
        }

        .process-anim-ready .process-step.is-upcoming .process-card {
          opacity: 0;
          transform: translate3d(0, 32px, 0) scale(0.96);
          transition-delay: 0ms;
        }

        .process-anim-ready .process-step.is-past .process-card {
          opacity: 0.2;
          transform: translate3d(0, -20px, 0) scale(1);
          transition:
            opacity 450ms ease-out,
            transform 450ms ease-out;
        }

        .process-anim-ready .process-step.is-below .process-card {
          opacity: 0.2;
          transform: translate3d(0, 20px, 0) scale(1);
          transition:
            opacity 450ms ease-out,
            transform 450ms ease-out;
        }

        .process-anim-ready .process-step.is-in .process-card {
          opacity: 1;
          transform: translate3d(0, 0, 0) scale(1);
          transition-delay: calc(var(--step-idx, 0) * 90ms);
        }

        @media (min-width: 1024px) {
          .process-anim-ready .process-step.is-in .process-card:hover {
            transform: translate3d(0, -6px, 0) scale(1);
            transition:
              opacity 650ms cubic-bezier(0.22, 0.8, 0.2, 1),
              transform 280ms cubic-bezier(0.22, 0.8, 0.2, 1);
            transition-delay: 0ms;
          }
        }

        /* Icon tile pop (scale 0.6 -> 1 with slight overshoot, 150ms after its card) */
        .process-anim-ready .process-step .process-tile-pop {
          transform: scale(0.6);
          opacity: 0;
          transition:
            transform 420ms cubic-bezier(0.34, 1.45, 0.64, 1),
            opacity 320ms ease-out;
        }

        .process-anim-ready .process-step.is-in .process-tile-pop {
          transform: scale(1);
          opacity: 1;
          transition-delay: calc(var(--step-idx, 0) * 90ms + 150ms);
        }

        .process-anim-ready .process-step.is-past .process-tile-pop,
        .process-anim-ready .process-step.is-below .process-tile-pop {
          transform: scale(0.82);
          opacity: 0.35;
          transition-duration: 300ms;
          transition-delay: 0ms;
        }

        /* Big gold number fade-in */
        .process-anim-ready .process-step .process-step-num {
          opacity: 0;
          transition: opacity 500ms ease-out;
        }

        .process-anim-ready .process-step.is-in .process-step-num {
          opacity: 0.28;
          transition-delay: calc(var(--step-idx, 0) * 90ms + 120ms);
        }

        /* Connector draw / un-draw animations (transform only) */
        .process-anim-ready .process-mobile-line {
          transform: scaleY(0);
          transition: transform 420ms cubic-bezier(0.22, 0.8, 0.2, 1);
        }

        .process-anim-ready .process-step.is-in .process-mobile-line {
          transform: scaleY(1);
          transition-delay: calc(var(--step-idx, 0) * 90ms + 160ms);
        }

        .process-anim-ready .process-connector-h {
          transform: scaleX(0);
          transform-origin: left center;
          transition: transform 400ms cubic-bezier(0.22, 0.8, 0.2, 1);
        }

        [dir='rtl'] .process-anim-ready .process-connector-h {
          transform-origin: right center;
        }

        .process-anim-ready .process-step.is-in .process-connector-h {
          transform: scaleX(1);
          transition-delay: calc(var(--step-idx, 0) * 90ms + 180ms);
        }

        /* Row 1 -> Row 2 S-bridge (draws in reading order on step 03 enter) */
        .process-anim-ready .process-bridge-down-1,
        .process-anim-ready .process-bridge-down-2 {
          transform: scaleY(0);
          transition: transform 180ms cubic-bezier(0.22, 0.8, 0.2, 1);
        }

        .process-anim-ready .process-bridge-across {
          transform: scaleX(0);
          transform-origin: right center;
          transition: transform 240ms cubic-bezier(0.22, 0.8, 0.2, 1);
        }

        [dir='rtl'] .process-anim-ready .process-bridge-across {
          transform-origin: left center;
        }

        .process-anim-ready .process-step.is-in .process-bridge-down-1 {
          transform: scaleY(1);
          transition-delay: 260ms;
        }

        .process-anim-ready .process-step.is-in .process-bridge-across {
          transform: scaleX(1);
          transition-delay: 400ms;
        }

        .process-anim-ready .process-step.is-in .process-bridge-down-2 {
          transform: scaleY(1);
          transition-delay: 580ms;
        }

        @media (prefers-reduced-motion: reduce) {
          .process-section * {
            transition: none !important;
            animation: none !important;
            will-change: auto !important;
          }

          .process-card,
          .process-tile-pop,
          .process-mobile-line,
          .process-connector-h,
          .process-bridge-down-1,
          .process-bridge-across,
          .process-bridge-down-2 {
            opacity: 1 !important;
            transform: none !important;
          }

          .process-step-num {
            opacity: 0.28 !important;
          }
        }
      `}</style>
    </section>
  );
}
