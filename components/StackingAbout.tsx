'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { ArrowDown, ArrowRight } from 'lucide-react';
import type { SiteDictionary } from '@/content/dictionaries/types';
import { ABOUT_IMAGES } from '@/lib/images';
import { type Locale, localizePath } from '@/lib/site.config';

interface StackingAboutProps {
  locale: Locale;
  dict: SiteDictionary;
}

const OUTRO_BUTTON_HREF = '/request-quote';

function isReducedMotionPreferred(): boolean {
  if (typeof window === 'undefined') {
    return true;
  }
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export default function StackingAbout({ locale, dict }: StackingAboutProps) {
  const containerRef = useRef<HTMLElement>(null);
  const introRef = useRef<HTMLDivElement>(null);
  const introHeadingRef = useRef<HTMLHeadingElement>(null);
  const cardsWrapRef = useRef<HTMLDivElement>(null);
  const cardElementsRef = useRef<(HTMLDivElement | null)[]>([]);
  const cardInnerRef = useRef<(HTMLDivElement | null)[]>([]);
  const cardDimRef = useRef<(HTMLDivElement | null)[]>([]);
  const cardImgRef = useRef<(HTMLDivElement | null)[]>([]);
  const cardContentRef = useRef<(HTMLDivElement | null)[]>([]);
  const outroRef = useRef<HTMLDivElement>(null);
  const outroContentRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef<HTMLElement>(null);
  const scrollTriggerApiRef = useRef<{
    getById: (id: string) => { start: number } | undefined;
  } | null>(null);

  const [activeCardIndex, setActiveCardIndex] = useState<number>(0);
  const [isProgressVisible, setIsProgressVisible] = useState<boolean>(false);

  useEffect(() => {
    const container = containerRef.current;
    if (!container || isReducedMotionPreferred()) {
      return;
    }

    let cancelled = false;
    let cleanupGsap: (() => void) | null = null;

    const initStackingAnimation = async () => {
      const [{ default: gsap }, { ScrollTrigger }] = await Promise.all([
        import('gsap'),
        import('gsap/ScrollTrigger'),
      ]);

      if (cancelled || isReducedMotionPreferred()) {
        return;
      }

      gsap.registerPlugin(ScrollTrigger);
      ScrollTrigger.config({ ignoreMobileResize: true });
      scrollTriggerApiRef.current = ScrollTrigger;

      const cards = cardElementsRef.current.filter(
        (el): el is HTMLDivElement => el !== null
      );
      const cardInners = cardInnerRef.current.filter(
        (el): el is HTMLDivElement => el !== null
      );
      const cardDims = cardDimRef.current.filter(
        (el): el is HTMLDivElement => el !== null
      );
      const cardImgs = cardImgRef.current.filter(
        (el): el is HTMLDivElement => el !== null
      );
      const cardContents = cardContentRef.current.filter(
        (el): el is HTMLDivElement => el !== null
      );
      const intro = introRef.current;
      const introHeading = introHeadingRef.current;
      const outro = outroRef.current;
      const outroContent = outroContentRef.current;
      const totalCards = cards.length;

      if (totalCards === 0 || !intro || !outro) {
        return;
      }

      const mm = gsap.matchMedia();

      mm.add(
        {
          isDesktop: '(min-width: 768px)',
          isMobile: '(max-width: 767px)',
        },
        (context) => {
          const isDesktop = Boolean(context.conditions?.isDesktop);
          const scrubValue = isDesktop ? 1 : 0.6;
          const prevScale = isDesktop ? 0.91 : 0.94;
          const prevYPercent = isDesktop ? -3.5 : -2;
          const earlierScaleStep = isDesktop ? 0.04 : 0.03;
          const earlierScaleMin = isDesktop ? 0.82 : 0.86;
          const earlierYStep = isDesktop ? 1.5 : 1;
          const prevDimOpacity = isDesktop ? 0.35 : 0.32;
          const outroDimOpacity = isDesktop ? 0.38 : 0.34;

          if (introHeading) {
            gsap.to(introHeading, {
              opacity: 0,
              y: -40,
              scale: 0.96,
              ease: 'none',
              scrollTrigger: {
                trigger: intro,
                start: 'top top',
                end: 'bottom top',
                scrub: scrubValue,
                invalidateOnRefresh: true,
              },
            });
          }

          cards.forEach((card, i) => {
            ScrollTrigger.create({
              id: `sa-pin-${i}`,
              trigger: card,
              start: 'top top',
              endTrigger: outro,
              end: 'top top',
              pin: true,
              pinSpacing: false,
              anticipatePin: 1,
              invalidateOnRefresh: true,
            });
          });

          if (cardImgs[0]) {
            gsap.fromTo(
              cardImgs[0],
              { scale: 1.08 },
              {
                scale: 1.0,
                ease: 'none',
                scrollTrigger: {
                  trigger: cards[0],
                  start: 'top bottom',
                  end: 'top top',
                  scrub: scrubValue,
                },
              }
            );
          }

          for (let i = 1; i < totalCards; i++) {
            const incomingCard = cards[i];
            const incomingImg = cardImgs[i];
            const incomingContent = cardContents[i];

            const tl = gsap.timeline({
              scrollTrigger: {
                trigger: incomingCard,
                start: 'top bottom',
                end: 'top top',
                scrub: scrubValue,
                invalidateOnRefresh: true,
              },
            });

            if (cardInners[i - 1]) {
              tl.to(
                cardInners[i - 1],
                {
                  scale: prevScale,
                  yPercent: prevYPercent,
                  ease: 'none',
                },
                0
              );
            }

            if (cardDims[i - 1]) {
              tl.to(
                cardDims[i - 1],
                {
                  opacity: prevDimOpacity,
                  ease: 'none',
                },
                0
              );
            }

            for (let j = 0; j < i - 1; j++) {
              const distance = i - 1 - j;
              if (cardInners[j]) {
                tl.to(
                  cardInners[j],
                  {
                    scale: Math.max(earlierScaleMin, prevScale - distance * earlierScaleStep),
                    yPercent: prevYPercent - distance * earlierYStep,
                    ease: 'none',
                  },
                  0
                );
              }
              if (cardDims[j]) {
                tl.to(
                  cardDims[j],
                  {
                    opacity: Math.min(0.45, prevDimOpacity + distance * 0.05),
                    ease: 'none',
                  },
                  0
                );
              }
            }

            if (incomingImg) {
              tl.fromTo(
                incomingImg,
                { scale: 1.12 },
                { scale: 1.0, ease: 'none' },
                0
              );
            }

            if (incomingContent) {
              tl.fromTo(
                incomingContent,
                { opacity: 0.15, y: 35 },
                { opacity: 1, y: 0, ease: 'none' },
                0
              );
            }
          }

          const lastCardInner = cardInners[totalCards - 1];
          const lastCardDim = cardDims[totalCards - 1];
          if (lastCardInner && outro) {
            const outroTl = gsap.timeline({
              scrollTrigger: {
                trigger: outro,
                start: 'top bottom',
                end: 'top top',
                scrub: scrubValue,
                invalidateOnRefresh: true,
              },
            });

            outroTl.to(
              lastCardInner,
              {
                scale: prevScale,
                yPercent: prevYPercent,
                ease: 'none',
              },
              0
            );

            if (lastCardDim) {
              outroTl.to(
                lastCardDim,
                {
                  opacity: outroDimOpacity,
                  ease: 'none',
                },
                0
              );
            }

            if (outroContent) {
              outroTl.fromTo(
                outroContent,
                { opacity: 0.2, y: 40 },
                { opacity: 1, y: 0, ease: 'none' },
                0
              );
            }
          }

          cards.forEach((card, index) => {
            ScrollTrigger.create({
              trigger: card,
              start: 'top center',
              end: 'bottom center',
              onEnter: () => setActiveCardIndex(index),
              onEnterBack: () => setActiveCardIndex(index),
            });
          });

          if (cardsWrapRef.current) {
            ScrollTrigger.create({
              trigger: cardsWrapRef.current,
              start: 'top center',
              endTrigger: outro,
              end: 'top center',
              onEnter: () => setIsProgressVisible(true),
              onLeave: () => setIsProgressVisible(false),
              onEnterBack: () => setIsProgressVisible(true),
              onLeaveBack: () => setIsProgressVisible(false),
            });
          }
        }
      );

      const images = container.querySelectorAll('img');
      let loadedCount = 0;
      const totalImgCount = images.length;

      const onImageLoaded = () => {
        loadedCount++;
        if (loadedCount >= totalImgCount) {
          ScrollTrigger.refresh();
        }
      };

      images.forEach((img) => {
        if (img.complete) {
          onImageLoaded();
        } else {
          img.addEventListener('load', onImageLoaded);
          img.addEventListener('error', onImageLoaded);
        }
      });

      const handleResize = () => {
        ScrollTrigger.refresh();
      };
      window.addEventListener('resize', handleResize);

      cleanupGsap = () => {
        window.removeEventListener('resize', handleResize);
        images.forEach((img) => {
          img.removeEventListener('load', onImageLoaded);
          img.removeEventListener('error', onImageLoaded);
        });
        mm.revert();
        scrollTriggerApiRef.current = null;
      };
    };

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          observer.disconnect();
          void initStackingAnimation();
        }
      },
      { rootMargin: '600px 0px' }
    );

    observer.observe(container);

    return () => {
      cancelled = true;
      observer.disconnect();
      cleanupGsap?.();
    };
  }, [locale]);

  const copy = dict.about;
  const totalCards = copy.cards.length;

  const handleDotClick = (index: number) => {
    const targetPin = scrollTriggerApiRef.current?.getById(`sa-pin-${index}`);
    if (targetPin) {
      window.scrollTo({
        top: targetPin.start,
        behavior: 'smooth',
      });
    } else {
      cardElementsRef.current[index]?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <section
      ref={containerRef}
      className="sa-section"
      aria-label={copy.sectionAriaLabel}
    >
      <style>{`
        .sa-section {
          --sa-bg: var(--espresso, #1F130E);
          --sa-card-bg: #141519;
          --sa-text: var(--cream, #F7F1E8);
          --sa-text-muted: rgba(247, 241, 232, 0.84);
          --sa-accent: var(--gold, #D4A24C);
          --sa-accent-hover: #E0B66B;
          --sa-font-heading: var(--font-serif);
          --sa-font-body: var(--font-sans);
          --sa-radius: clamp(16px, 2.5vw, 26px);
          --sa-shadow: 0 30px 70px -15px rgba(0, 0, 0, 0.65), 0 0 0 1px rgba(212, 162, 76, 0.22);

          position: relative;
          width: 100%;
          background-color: var(--sa-bg);
          color: var(--sa-text);
          font-family: var(--sa-font-body);
          overflow-x: clip;
          box-sizing: border-box;
          -webkit-font-smoothing: antialiased;
          -moz-osx-font-smoothing: grayscale;
        }

        .sa-section *, .sa-section *::before, .sa-section *::after {
          box-sizing: border-box;
        }

        .sa-intro {
          position: relative;
          min-height: 100svh;
          width: 100%;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          text-align: center;
          padding: clamp(2rem, 5vw, 4rem) clamp(1.25rem, 4vw, 2.5rem);
          z-index: 1;
        }

        .sa-intro-content {
          max-width: clamp(320px, 90vw, 920px);
          margin-inline: auto;
        }

        .sa-intro-eyebrow {
          display: inline-block;
          font-size: clamp(0.75rem, 0.9vw, 0.875rem);
          font-weight: 700;
          letter-spacing: 0.16em;
          text-transform: uppercase;
          color: var(--sa-accent);
          margin-block-end: clamp(0.75rem, 2svh, 1.25rem);
        }

        .sa-intro-heading {
          font-family: var(--sa-font-heading);
          font-size: clamp(2.25rem, 5.2vw, 4.25rem);
          font-weight: 400;
          line-height: 1.12;
          color: var(--sa-text);
          margin: 0 0 clamp(1rem, 2.5svh, 1.75rem) 0;
          text-wrap: balance;
        }

        .sa-intro-prompt {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 0.5rem;
          font-size: 0.8125rem;
          font-weight: 600;
          letter-spacing: 0.08em;
          text-transform: uppercase;
          color: var(--sa-text-muted);
          opacity: 0.85;
          margin-block-start: 1rem;
        }

        .sa-intro-prompt svg {
          width: 14px;
          height: 14px;
          stroke: currentColor;
          animation: sa-bounce 2s infinite ease-in-out;
        }

        @keyframes sa-bounce {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(4px); }
        }

        .sa-cards-wrap {
          position: relative;
          width: 100%;
        }

        .sa-card {
          position: relative;
          height: 100svh;
          width: 100%;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: clamp(1rem, 3svh, 2.5rem) clamp(1rem, 3.5vw, 3rem);
          overflow: hidden;
        }

        .sa-card-inner {
          position: relative;
          width: 100%;
          max-width: clamp(320px, 86vw, 1200px);
          height: clamp(500px, 80svh, 740px);
          border-radius: var(--sa-radius);
          overflow: hidden;
          background-color: var(--sa-card-bg);
          box-shadow: var(--sa-shadow);
          transform-origin: center top;
          will-change: transform;
        }

        .sa-card-img-wrap {
          position: absolute;
          inset: 0;
          width: 100%;
          height: 100%;
          overflow: hidden;
          background-color: var(--sa-card-bg);
        }

        .sa-card-img-motion {
          position: absolute;
          inset: 0;
          width: 100%;
          height: 100%;
        }

        .sa-card-img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          object-position: center;
          display: block;
        }

        .sa-card-scrim {
          position: absolute;
          inset: 0;
          background: linear-gradient(
            180deg,
            rgba(31, 19, 14, 0.1) 0%,
            rgba(31, 19, 14, 0.2) 40%,
            rgba(31, 19, 14, 0.78) 100%
          );
          pointer-events: none;
        }

        .sa-dim {
          position: absolute;
          inset: 0;
          background-color: #000000;
          opacity: 0;
          pointer-events: none;
          z-index: 3;
        }

        .sa-card-header {
          position: absolute;
          top: clamp(1.25rem, 3.5svh, 2.25rem);
          inset-inline-start: clamp(1.25rem, 3.5vw, 2.5rem);
          inset-inline-end: clamp(1.25rem, 3.5vw, 2.5rem);
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 1rem;
          text-shadow: 0 2px 12px rgba(0, 0, 0, 0.45);
          z-index: 2;
        }

        .sa-card-eyebrow {
          font-size: clamp(0.75rem, 0.85vw, 0.875rem);
          font-weight: 700;
          letter-spacing: 0.16em;
          text-transform: uppercase;
          color: var(--sa-accent);
        }

        .sa-card-number {
          font-variant-numeric: tabular-nums;
          font-size: clamp(0.75rem, 0.85vw, 0.875rem);
          font-weight: 700;
          letter-spacing: 0.12em;
          color: rgba(247, 241, 232, 0.8);
        }

        .sa-card-content {
          position: absolute;
          bottom: clamp(1.5rem, 4.5svh, 3rem);
          inset-inline-start: clamp(1.25rem, 3.5vw, 2.5rem);
          inset-inline-end: clamp(1.25rem, 3.5vw, 2.5rem);
          max-width: clamp(280px, 90%, 660px);
          z-index: 2;
        }

        .sa-card-title {
          font-family: var(--sa-font-heading);
          font-size: clamp(1.65rem, 3.2vw, 2.75rem);
          font-weight: 400;
          line-height: 1.16;
          color: var(--sa-text);
          margin: 0 0 clamp(0.5rem, 1.5svh, 0.875rem) 0;
          text-shadow: 0 2px 14px rgba(0, 0, 0, 0.48);
          text-wrap: balance;
        }

        .sa-card-text {
          font-size: clamp(0.95rem, 1.15vw, 1.125rem);
          line-height: 1.6;
          color: var(--sa-text-muted);
          text-shadow: 0 1px 10px rgba(0, 0, 0, 0.45);
          margin: 0;
        }

        .sa-progress {
          position: fixed;
          inset-inline-end: clamp(1rem, 2.5vw, 2.5rem);
          top: 50%;
          transform: translateY(-50%);
          z-index: 40;
          display: flex;
          flex-direction: column;
          gap: 10px;
          align-items: center;
          padding: 10px 6px;
          background: rgba(31, 19, 14, 0.78);
          border-radius: 9999px;
          border: 1px solid rgba(212, 162, 76, 0.25);
          opacity: 0;
          pointer-events: none;
          transition: opacity 0.35s ease;
        }

        .sa-progress.is-visible {
          opacity: 1;
          pointer-events: auto;
        }

        .sa-progress-dot {
          width: 6px;
          height: 6px;
          border-radius: 9999px;
          border: none;
          padding: 0;
          background: rgba(247, 241, 232, 0.32);
          cursor: pointer;
          transition: all 0.3s cubic-bezier(0.16, 1, 0.3, 1);
        }

        .sa-progress-dot:hover {
          background: rgba(247, 241, 232, 0.75);
        }

        .sa-progress-dot:focus-visible {
          outline: 2px solid var(--sa-accent);
          outline-offset: 2px;
        }

        .sa-progress-dot.is-active {
          height: 22px;
          background: var(--sa-accent);
        }

        .sa-outro {
          position: relative;
          min-height: 100svh;
          width: 100%;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          text-align: center;
          padding: clamp(2rem, 5vw, 4rem) clamp(1.25rem, 4vw, 2.5rem);
          background-color: var(--sa-bg);
          z-index: 20;
        }

        .sa-outro-content {
          max-width: clamp(320px, 90vw, 860px);
          margin-inline: auto;
        }

        .sa-outro-heading {
          font-family: var(--sa-font-heading);
          font-size: clamp(2.25rem, 5.2vw, 4.25rem);
          font-weight: 400;
          line-height: 1.15;
          color: var(--sa-text);
          margin: 0 0 clamp(1.5rem, 3.5svh, 2.5rem) 0;
          text-wrap: balance;
        }

        .sa-outro-btn {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 0.65rem;
          min-height: 52px;
          padding: 0.85rem 2rem;
          background-color: var(--sa-accent);
          color: var(--espresso, #1F130E);
          font-family: var(--sa-font-body);
          font-size: 1rem;
          font-weight: 700;
          letter-spacing: 0.01em;
          text-decoration: none;
          border-radius: 4px;
          border: 2px solid var(--sa-accent);
          cursor: pointer;
          transition: background-color 0.15s ease, transform 0.15s ease;
        }

        .sa-outro-btn:hover {
          background-color: var(--sa-accent-hover);
        }

        .sa-outro-btn:focus-visible {
          outline: 2px solid var(--sa-accent);
          outline-offset: 3px;
        }

        .sa-outro-btn svg {
          width: 18px;
          height: 18px;
          stroke: currentColor;
          transition: transform 0.15s ease;
        }

        .sa-outro-btn:hover svg {
          transform: translateX(3px);
        }

        [dir='rtl'] .sa-outro-btn svg {
          transform: scaleX(-1);
        }

        [dir='rtl'] .sa-outro-btn:hover svg {
          transform: scaleX(-1) translateX(3px);
        }

        @media (max-width: 768px) {
          .sa-card {
            padding: 1rem 0.75rem;
          }

          .sa-card-inner {
            max-width: 95vw;
            height: clamp(480px, 82svh, 640px);
            border-radius: 18px;
          }

          .sa-card-header {
            top: 1.25rem;
            inset-inline-start: 1.25rem;
            inset-inline-end: 1.25rem;
          }

          .sa-card-content {
            bottom: 1.5rem;
            inset-inline-start: 1.25rem;
            inset-inline-end: 1.25rem;
          }

          .sa-card-title {
            font-size: 1.65rem;
            line-height: 1.2;
          }

          .sa-card-text {
            font-size: 0.95rem;
            line-height: 1.55;
          }

          .sa-progress {
            inset-inline-end: 0.65rem;
            padding: 8px 5px;
            gap: 8px;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .sa-intro-prompt svg {
            animation: none;
          }

          .sa-intro,
          .sa-outro {
            min-height: auto;
            padding-block: clamp(3.5rem, 8svh, 6rem);
          }

          .sa-intro-prompt {
            display: none;
          }

          .sa-card {
            position: relative !important;
            height: auto !important;
            min-height: 75svh !important;
            margin-block-end: 2rem !important;
            transform: none !important;
            opacity: 1 !important;
          }

          .sa-card-inner {
            transform: none !important;
            opacity: 1 !important;
          }

          .sa-dim {
            opacity: 0 !important;
          }

          .sa-card-img-motion,
          .sa-card-content,
          .sa-intro-content,
          .sa-outro-content {
            transform: none !important;
            opacity: 1 !important;
          }

          .sa-progress {
            display: none !important;
          }
        }
      `}</style>

      <div ref={introRef} className="sa-intro">
        <div ref={introHeadingRef} className="sa-intro-content">
          <span className="sa-intro-eyebrow">{copy.intro.eyebrow}</span>
          <h2 className="sa-intro-heading">{copy.intro.heading}</h2>
          <div className="sa-intro-prompt" aria-hidden="true">
            <span>{copy.intro.scrollPrompt}</span>
            <ArrowDown strokeWidth={2} aria-hidden="true" />
          </div>
        </div>
      </div>

      <div ref={cardsWrapRef} className="sa-cards-wrap">
        {copy.cards.map((card, idx) => {
          const cardNumber = `${String(idx + 1).padStart(2, '0')} / ${String(totalCards).padStart(2, '0')}`;
          const imageSrc = ABOUT_IMAGES[idx] ?? ABOUT_IMAGES[0];
          return (
            <div
              key={idx}
              ref={(el) => {
                cardElementsRef.current[idx] = el;
              }}
              className="sa-card"
              style={{ zIndex: idx + 1 }}
              data-card-index={idx}
            >
              <div
                ref={(el) => {
                  cardInnerRef.current[idx] = el;
                }}
                className="sa-card-inner"
              >
                <div className="sa-card-img-wrap">
                  <div
                    ref={(el) => {
                      cardImgRef.current[idx] = el;
                    }}
                    className="sa-card-img-motion"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={imageSrc}
                      alt={card.alt}
                      loading={idx < 2 ? 'eager' : 'lazy'}
                      decoding="async"
                      referrerPolicy="no-referrer"
                      className="sa-card-img"
                      onError={(e) => {
                        e.currentTarget.style.opacity = '0';
                      }}
                    />
                  </div>
                  <div className="sa-card-scrim" />
                </div>

                <div
                  ref={(el) => {
                    cardDimRef.current[idx] = el;
                  }}
                  className="sa-dim"
                  aria-hidden="true"
                />

                <header className="sa-card-header">
                  <span className="sa-card-eyebrow">{card.eyebrow}</span>
                  <span className="sa-card-number">{cardNumber}</span>
                </header>

                <div
                  ref={(el) => {
                    cardContentRef.current[idx] = el;
                  }}
                  className="sa-card-content"
                >
                  <h3 className="sa-card-title">{card.title}</h3>
                  <p className="sa-card-text">{card.text}</p>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <nav
        ref={progressRef}
        className={`sa-progress ${isProgressVisible ? 'is-visible' : ''}`}
        aria-label={copy.navProgressAria}
      >
        {copy.cards.map((_, dotIdx) => (
          <button
            key={dotIdx}
            type="button"
            className={`sa-progress-dot ${activeCardIndex === dotIdx ? 'is-active' : ''}`}
            aria-label={`${copy.jumpToCardLabel} ${dotIdx + 1} / ${totalCards}`}
            aria-current={activeCardIndex === dotIdx ? 'step' : undefined}
            onClick={() => handleDotClick(dotIdx)}
          />
        ))}
      </nav>

      <div ref={outroRef} className="sa-outro">
        <div ref={outroContentRef} className="sa-outro-content">
          <h2 className="sa-outro-heading">{copy.outro.heading}</h2>
          <Link
            href={localizePath(locale, OUTRO_BUTTON_HREF)}
            className="sa-outro-btn"
          >
            <span>{copy.outro.buttonLabel}</span>
            <ArrowRight strokeWidth={2} aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
}
