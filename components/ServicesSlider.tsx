/* eslint-disable @next/next/no-img-element */
'use client';

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react';
import Link from 'next/link';
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import type { SiteDictionary } from '@/content/dictionaries/types';
import { SERVICE_IMAGES } from '@/lib/images';
import { type Locale, localizePath } from '@/lib/site.config';

interface NetworkInformationLike {
  saveData?: boolean;
}

interface NavigatorWithConnection extends Navigator {
  connection?: NetworkInformationLike;
}

interface ServicesSliderProps {
  locale: Locale;
  dict: SiteDictionary;
}

export const CONFIG = {
  autoplay: true,
  interval: 3200,
  duration: 550,
};

const SERVICE_ROUTES = [
  '/products/green-coffee',
  '/origins',
  '/products/green-coffee',
  '/request-quote',
  '/shipping-and-incoterms',
  '/trust',
] as const;

function toCardImageUrl(url: string): string {
  if (url.includes('w_1280')) {
    return url.replace('w_1280', 'w_480');
  }
  return url.replace(/([?&])w=\d+/, '$1w=480');
}

function subscribeReducedMotion(callback: () => void) {
  const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
  mq.addEventListener('change', callback);
  return () => mq.removeEventListener('change', callback);
}

function getReducedMotionSnapshot() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function getReducedMotionServerSnapshot() {
  return false;
}

function isSaveDataEnabled(): boolean {
  if (typeof navigator === 'undefined') {
    return false;
  }
  const nav = navigator as NavigatorWithConnection;
  return nav.connection?.saveData === true;
}

export default function ServicesSlider({ locale, dict }: ServicesSliderProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [fadingOutIndex, setFadingOutIndex] = useState<number | null>(null);
  const [transitioningDir, setTransitioningDir] = useState<'next' | 'prev' | null>(null);
  const [isHovered, setIsHovered] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const [isTouched, setIsTouched] = useState(false);
  const [saveData, setSaveData] = useState(false);

  const reducedMotion = useSyncExternalStore(
    subscribeReducedMotion,
    getReducedMotionSnapshot,
    getReducedMotionServerSnapshot
  );

  const sectionRef = useRef<HTMLElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const elapsedRef = useRef<number>(0);
  const rafIdRef = useRef<number | null>(null);
  const transitionTimerRef = useRef<number | null>(null);
  const fadeTimerRef = useRef<number | null>(null);
  const isTransitioningRef = useRef(false);
  const isVisibleInViewportRef = useRef(false);
  const isTabVisibleRef = useRef(true);
  const pointerDownInsideRef = useRef(false);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);

  const sliderCopy = dict.services;
  const services = sliderCopy.services.map((service, idx) => {
    const bgUrl = SERVICE_IMAGES[idx] ?? SERVICE_IMAGES[0];
    return {
      ...service,
      buttonHref: SERVICE_ROUTES[idx] ?? '/products/green-coffee',
      bgImage: bgUrl,
      cardImage: toCardImageUrl(bgUrl),
    };
  });

  const total = services.length;
  const isRtl = locale === 'ar';
  const nextIndex = (currentIndex + 1) % total;
  const nextBgImage = SERVICE_IMAGES[nextIndex] ?? SERVICE_IMAGES[0];
  const nextCardImage = toCardImageUrl(nextBgImage);
  const isPaused = isHovered || isFocused || isTouched;

  useEffect(() => {
    const id = window.requestAnimationFrame(() => {
      setSaveData(isSaveDataEnabled());
    });
    return () => window.cancelAnimationFrame(id);
  }, []);

  useEffect(() => {
    return () => {
      if (transitionTimerRef.current !== null) {
        window.clearTimeout(transitionTimerRef.current);
      }
      if (fadeTimerRef.current !== null) {
        window.clearTimeout(fadeTimerRef.current);
      }
    };
  }, []);

  // Preload only the next background and card image for smooth transitions
  useEffect(() => {
    const bgPreload = new window.Image();
    bgPreload.referrerPolicy = 'no-referrer';
    bgPreload.src = nextBgImage;

    const cardPreload = new window.Image();
    cardPreload.referrerPolicy = 'no-referrer';
    cardPreload.src = nextCardImage;
  }, [nextBgImage, nextCardImage]);

  const goToSlide = useCallback(
    (nextSlideIndex: number, direction: 'next' | 'prev' = 'next') => {
      if (isTransitioningRef.current || nextSlideIndex === currentIndex) {
        return;
      }

      elapsedRef.current = 0;
      if (progressBarRef.current) {
        progressBarRef.current.style.transform = 'scaleX(0)';
      }

      if (reducedMotion) {
        setFadingOutIndex(null);
        setCurrentIndex(nextSlideIndex);
        return;
      }

      isTransitioningRef.current = true;
      setFadingOutIndex(currentIndex);
      setTransitioningDir(direction);

      if (transitionTimerRef.current !== null) {
        window.clearTimeout(transitionTimerRef.current);
      }
      if (fadeTimerRef.current !== null) {
        window.clearTimeout(fadeTimerRef.current);
      }

      transitionTimerRef.current = window.setTimeout(() => {
        setCurrentIndex(nextSlideIndex);
        setTransitioningDir(null);
        isTransitioningRef.current = false;
        fadeTimerRef.current = window.setTimeout(() => {
          setFadingOutIndex(null);
        }, CONFIG.duration);
      }, CONFIG.duration);
    },
    [currentIndex, reducedMotion]
  );

  const handleNext = useCallback(() => {
    goToSlide((currentIndex + 1) % total, 'next');
  }, [currentIndex, total, goToSlide]);

  const handlePrev = useCallback(() => {
    goToSlide((currentIndex - 1 + total) % total, 'prev');
  }, [currentIndex, total, goToSlide]);

  // Tab visibility listener
  useEffect(() => {
    isTabVisibleRef.current = !document.hidden;
    const handleVisibility = () => {
      isTabVisibleRef.current = !document.hidden;
    };
    document.addEventListener('visibilitychange', handleVisibility);
    return () => document.removeEventListener('visibilitychange', handleVisibility);
  }, []);

  // Pause autoplay when the slider section is off-screen
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) {
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          isVisibleInViewportRef.current = entry.isIntersecting && entry.intersectionRatio > 0.2;
        });
      },
      { threshold: [0, 0.2, 0.5] }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Autoplay loop using requestAnimationFrame for accurate pause/resume
  useEffect(() => {
    if (!CONFIG.autoplay || reducedMotion || saveData) {
      if (progressBarRef.current) {
        progressBarRef.current.style.transform = 'scaleX(0)';
      }
      return;
    }

    let lastTimestamp = performance.now();

    const loop = (timestamp: number) => {
      const delta = Math.min(timestamp - lastTimestamp, 100);
      lastTimestamp = timestamp;

      const shouldAdvance =
        !isPaused &&
        !isTransitioningRef.current &&
        isVisibleInViewportRef.current &&
        isTabVisibleRef.current;

      if (shouldAdvance) {
        elapsedRef.current += delta;
        const progress = Math.min(elapsedRef.current / CONFIG.interval, 1);
        if (progressBarRef.current) {
          progressBarRef.current.style.transform = `scaleX(${progress})`;
        }

        if (elapsedRef.current >= CONFIG.interval) {
          elapsedRef.current = 0;
          handleNext();
        }
      }

      rafIdRef.current = window.requestAnimationFrame(loop);
    };

    rafIdRef.current = window.requestAnimationFrame(loop);

    return () => {
      if (rafIdRef.current !== null) {
        window.cancelAnimationFrame(rafIdRef.current);
      }
    };
  }, [isPaused, reducedMotion, saveData, handleNext]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      if (isRtl) {
        handlePrev();
      } else {
        handleNext();
      }
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      if (isRtl) {
        handleNext();
      } else {
        handlePrev();
      }
    } else if (e.key === 'PageDown') {
      e.preventDefault();
      handleNext();
    } else if (e.key === 'PageUp') {
      e.preventDefault();
      handlePrev();
    }
  };

  const onTouchStart = (e: React.TouchEvent) => {
    setIsTouched(true);
    touchStartRef.current = {
      x: e.touches[0].clientX,
      y: e.touches[0].clientY,
    };
  };

  const onTouchEnd = (e: React.TouchEvent) => {
    setIsTouched(false);
    if (!touchStartRef.current) {
      return;
    }
    const diffX = e.changedTouches[0].clientX - touchStartRef.current.x;
    const diffY = e.changedTouches[0].clientY - touchStartRef.current.y;
    touchStartRef.current = null;

    if (Math.abs(diffX) > 40 && Math.abs(diffX) > Math.abs(diffY)) {
      const movedForward = isRtl ? diffX > 0 : diffX < 0;
      if (movedForward) {
        handleNext();
      } else {
        handlePrev();
      }
    }
  };

  const inactiveCards = Array.from({ length: total - 1 }, (_, i) => {
    const slideIdx = (currentIndex + 1 + i) % total;
    return {
      index: slideIdx,
      data: services[slideIdx],
    };
  });

  return (
    <>
      <style>{`
        .sv-slider-root {
          --sv-accent: var(--gold, #D4A24C);
          --sv-accent-hover: #E0B66B;
          --sv-bg: var(--espresso, #1F130E);
          --sv-card-bg: #160D0A;
          --sv-text: var(--cream, #F7F1E8);
          --sv-text-muted: rgba(247, 241, 232, 0.78);
          --sv-font-heading: var(--font-serif);
          --sv-font-body: var(--font-sans);
          --sv-radius: 10px;
          --sv-card-w: clamp(140px, 14vw, 220px);
          --sv-card-h: clamp(200px, 21vw, 320px);
          --sv-card-gap: clamp(12px, 1.2vw, 24px);

          position: relative;
          width: 100%;
          min-height: clamp(620px, 92svh, 920px);
          height: 100svh;
          max-height: 1080px;
          background-color: var(--sv-bg);
          color: var(--sv-text);
          font-family: var(--sv-font-body);
          overflow: hidden;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          padding: clamp(24px, 4vw, 56px) clamp(20px, 4.5vw, 64px);
          box-sizing: border-box;
          outline: none;
        }

        .sv-slider-root:focus-visible {
          box-shadow: inset 0 0 0 2px var(--sv-accent);
        }

        .sv-bg-layers {
          position: absolute;
          inset: 0;
          width: 100%;
          height: 100%;
          background-color: var(--sv-bg);
          z-index: 1;
          pointer-events: none;
          overflow: hidden;
        }

        .sv-bg-item {
          position: absolute;
          inset: 0;
          width: 100%;
          height: 100%;
          background-color: var(--sv-bg);
          opacity: 0;
          transform: scale(1.04);
          transition: opacity ${CONFIG.duration}ms cubic-bezier(0.22, 0.8, 0.2, 1),
                      transform ${Math.round(CONFIG.duration * 1.4)}ms cubic-bezier(0.22, 0.8, 0.2, 1);
          will-change: opacity, transform;
        }

        .sv-bg-item.sv-active {
          opacity: 1;
          transform: scale(1);
          z-index: 2;
        }

        .sv-bg-item img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          object-position: center;
          display: block;
        }

        .sv-bg-item.sv-active img {
          filter: brightness(1.06);
        }

        .sv-overlay {
          position: absolute;
          inset: 0;
          z-index: 3;
          pointer-events: none;
          background: linear-gradient(
            to right,
            rgba(31, 19, 14, 0.78) 0%,
            rgba(31, 19, 14, 0.35) 40%,
            transparent 70%
          );
        }

        [dir='rtl'] .sv-overlay {
          background: linear-gradient(
            to left,
            rgba(31, 19, 14, 0.78) 0%,
            rgba(31, 19, 14, 0.35) 40%,
            transparent 70%
          );
        }

        .sv-top-bar {
          position: relative;
          z-index: 10;
          display: flex;
          align-items: center;
          justify-content: space-between;
          width: 100%;
        }

        .sv-section-badge {
          display: inline-flex;
          align-items: center;
          gap: 10px;
          font-family: var(--sv-font-body);
          font-size: clamp(12px, 0.9vw, 14px);
          font-weight: 700;
          letter-spacing: 0.14em;
          text-transform: uppercase;
          color: var(--sv-accent);
        }

        .sv-section-badge::before {
          content: '';
          display: inline-block;
          width: 24px;
          height: 1px;
          background: var(--sv-accent);
          opacity: 0.85;
        }

        .sv-stage {
          position: relative;
          z-index: 10;
          display: grid;
          grid-template-columns: 1.15fr 1fr;
          align-items: center;
          gap: clamp(32px, 5vw, 80px);
          width: 100%;
          margin: auto 0;
        }

        .sv-info-pane {
          display: grid;
          max-width: 580px;
          width: 100%;
        }

        .sv-info-slide {
          grid-area: 1 / 1;
          display: flex;
          flex-direction: column;
          align-items: flex-start;
          transition: opacity 320ms cubic-bezier(0.22, 0.8, 0.2, 1);
        }

        .sv-info-slide.sv-info-active {
          opacity: 1;
          visibility: visible;
          pointer-events: auto;
          z-index: 2;
        }

        .sv-info-slide.sv-info-hidden {
          opacity: 0;
          visibility: hidden;
          pointer-events: none;
          z-index: 1;
        }

        .sv-eyebrow {
          font-size: clamp(12px, 0.95vw, 14px);
          font-weight: 700;
          letter-spacing: 0.12em;
          text-transform: uppercase;
          color: var(--sv-accent);
          margin-block-end: 14px;
          display: flex;
          align-items: center;
          gap: 10px;
        }

        .sv-eyebrow-num {
          font-variant-numeric: tabular-nums;
          font-feature-settings: 'tnum';
        }

        .sv-heading {
          font-family: var(--sv-font-heading);
          font-size: clamp(2rem, 3.8vw, 3.6rem);
          line-height: 1.08;
          font-weight: 400;
          color: var(--sv-text);
          text-shadow: 0 2px 16px rgba(0, 0, 0, 0.45);
          margin: 0 0 16px 0;
          text-wrap: balance;
          max-width: 15ch;
        }

        .sv-heading-link {
          color: inherit;
          text-decoration: none;
          transition: color 150ms ease;
        }

        .sv-heading-link:hover {
          color: var(--sv-accent);
        }

        .sv-heading-link:focus-visible {
          outline: 2px solid var(--sv-accent);
          outline-offset: 4px;
        }

        .sv-desc {
          font-size: clamp(15px, 1.1vw, 18px);
          line-height: 1.55;
          color: rgba(247, 241, 232, 0.94);
          text-shadow: 0 2px 12px rgba(0, 0, 0, 0.45);
          margin: 0 0 clamp(24px, 2.5svh, 36px) 0;
          max-width: 46ch;
        }

        .sv-cta-btn {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 10px;
          min-height: 52px;
          background-color: var(--sv-accent);
          color: var(--espresso, #1F130E);
          font-family: var(--sv-font-body);
          font-size: 16px;
          font-weight: 700;
          letter-spacing: 0.01em;
          text-decoration: none;
          padding: 12px 26px;
          border-radius: 4px;
          border: 2px solid var(--sv-accent);
          transition: background-color 160ms ease, transform 160ms ease;
          cursor: pointer;
          white-space: nowrap;
        }

        .sv-cta-btn:hover {
          background-color: var(--sv-accent-hover);
        }

        .sv-cta-btn:focus-visible {
          outline: 2px solid var(--sv-accent);
          outline-offset: 3px;
        }

        .sv-cta-arrow {
          width: 18px;
          height: 18px;
          transition: transform 160ms ease;
        }

        .sv-cta-btn:hover .sv-cta-arrow {
          transform: translateX(3px);
        }

        [dir='rtl'] .sv-cta-arrow {
          transform: scaleX(-1);
        }

        [dir='rtl'] .sv-cta-btn:hover .sv-cta-arrow {
          transform: scaleX(-1) translateX(3px);
        }

        .sv-carousel-window {
          position: relative;
          width: 100%;
          overflow: hidden;
          padding: 16px 0;
          mask-image: linear-gradient(to right, black 80%, transparent 100%);
          -webkit-mask-image: linear-gradient(to right, black 80%, transparent 100%);
        }

        [dir='rtl'] .sv-carousel-window {
          mask-image: linear-gradient(to left, black 80%, transparent 100%);
          -webkit-mask-image: linear-gradient(to left, black 80%, transparent 100%);
        }

        .sv-cards-track {
          display: flex;
          gap: var(--sv-card-gap);
          transition: transform ${CONFIG.duration}ms cubic-bezier(0.22, 0.8, 0.2, 1);
          will-change: transform;
        }

        .sv-cards-track.sv-animating-next {
          transform: translateX(calc(-1 * (var(--sv-card-w) + var(--sv-card-gap))));
        }

        .sv-cards-track.sv-animating-prev {
          transform: translateX(calc(1 * (var(--sv-card-w) + var(--sv-card-gap))));
        }

        [dir='rtl'] .sv-cards-track.sv-animating-next {
          transform: translateX(calc(1 * (var(--sv-card-w) + var(--sv-card-gap))));
        }

        [dir='rtl'] .sv-cards-track.sv-animating-prev {
          transform: translateX(calc(-1 * (var(--sv-card-w) + var(--sv-card-gap))));
        }

        .sv-card {
          position: relative;
          flex-shrink: 0;
          width: var(--sv-card-w);
          height: var(--sv-card-h);
          border-radius: var(--sv-radius);
          overflow: hidden;
          background-color: var(--sv-card-bg);
          border: 1px solid rgba(212, 162, 76, 0.22);
          box-shadow: 0 8px 24px rgba(0, 0, 0, 0.45);
          cursor: pointer;
          transition: transform 220ms cubic-bezier(0.22, 0.8, 0.2, 1),
                      border-color 220ms ease;
          transform: translateY(0);
          text-align: start;
          padding: 0;
          margin: 0;
          outline: none;
        }

        .sv-card:hover {
          transform: translateY(-8px);
          border-color: var(--sv-accent);
        }

        .sv-card:focus-visible {
          box-shadow: 0 0 0 2px var(--sv-accent);
        }

        .sv-cards-track.sv-animating-next .sv-card:first-child {
          opacity: 0.15;
          transform: scale(1.06) translateY(-6px);
          transition: opacity ${CONFIG.duration}ms cubic-bezier(0.22, 0.8, 0.2, 1),
                      transform ${CONFIG.duration}ms cubic-bezier(0.22, 0.8, 0.2, 1);
        }

        .sv-card-img-wrap {
          position: absolute;
          inset: 0;
          width: 100%;
          height: 100%;
          background-color: var(--sv-card-bg);
        }

        .sv-card-img-wrap img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          object-position: center;
          display: block;
        }

        .sv-card-overlay {
          position: absolute;
          inset-inline: 0;
          bottom: 0;
          height: 35%;
          background: linear-gradient(to top, rgba(31, 19, 14, 0.86) 0%, transparent 100%);
          pointer-events: none;
        }

        .sv-card-meta {
          position: absolute;
          bottom: 0;
          inset-inline: 0;
          padding: 16px;
          z-index: 2;
          display: flex;
          flex-direction: column;
          gap: 4px;
          text-shadow: 0 1px 8px rgba(0, 0, 0, 0.45);
        }

        .sv-card-index {
          font-size: 11px;
          font-weight: 700;
          letter-spacing: 0.08em;
          color: var(--sv-accent);
          font-variant-numeric: tabular-nums;
        }

        .sv-card-title {
          font-family: var(--sv-font-heading);
          font-size: clamp(14px, 1.05vw, 16px);
          font-weight: 400;
          line-height: 1.25;
          color: var(--cream, #F7F1E8);
          margin: 0;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        .sv-bottom-bar {
          position: relative;
          z-index: 10;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 16px;
          width: 100%;
          padding-top: 20px;
        }

        .sv-controls-group {
          display: flex;
          align-items: center;
          gap: clamp(14px, 2vw, 24px);
        }

        .sv-progress-group {
          display: flex;
          align-items: center;
          justify-content: flex-end;
          flex: 1;
        }

        .sv-counter {
          font-family: var(--sv-font-body);
          font-size: clamp(13px, 1vw, 15px);
          font-weight: 700;
          color: var(--sv-text-muted);
          letter-spacing: 0.04em;
          display: flex;
          align-items: center;
          gap: 6px;
          font-variant-numeric: tabular-nums;
        }

        .sv-counter-active {
          color: var(--sv-accent);
          font-size: clamp(15px, 1.1vw, 18px);
        }

        .sv-counter-sep {
          opacity: 0.45;
        }

        .sv-arrow-btns {
          display: flex;
          align-items: center;
          gap: 10px;
        }

        .sv-nav-btn {
          width: 44px;
          height: 44px;
          border-radius: 50%;
          background: rgba(247, 241, 232, 0.06);
          border: 1px solid rgba(247, 241, 232, 0.22);
          color: var(--sv-text);
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          transition: background-color 160ms ease,
                      border-color 160ms ease,
                      transform 160ms ease;
          outline: none;
        }

        .sv-nav-btn:hover {
          background: rgba(212, 162, 76, 0.18);
          border-color: var(--sv-accent);
          color: var(--sv-accent);
          transform: translateY(-2px);
        }

        .sv-nav-btn:active {
          transform: translateY(0);
        }

        .sv-nav-btn:focus-visible {
          box-shadow: 0 0 0 2px var(--sv-accent);
        }

        .sv-nav-btn svg {
          width: 18px;
          height: 18px;
        }

        [dir='rtl'] .sv-nav-btn svg {
          transform: scaleX(-1);
        }

        .sv-progress-container {
          flex: 1;
          max-width: 240px;
          height: 2px;
          background: rgba(247, 241, 232, 0.16);
          border-radius: 2px;
          overflow: hidden;
          position: relative;
        }

        .sv-progress-fill {
          position: absolute;
          inset: 0;
          background: var(--sv-accent);
          transform-origin: left;
          transform: scaleX(0);
          will-change: transform;
        }

        [dir='rtl'] .sv-progress-fill {
          transform-origin: right;
        }

        @media (max-width: 1024px) {
          .sv-stage {
            grid-template-columns: 1fr 1fr;
            gap: 28px;
          }
          .sv-slider-root {
            --sv-card-w: clamp(130px, 18vw, 170px);
            --sv-card-h: clamp(190px, 26vw, 240px);
          }
        }

        @media (max-width: 768px) {
          .sv-slider-root {
            height: 100svh;
            min-height: 580px;
            padding: 20px 18px 18px 18px;
            display: flex;
            flex-direction: column;
            justify-content: space-between;
            --sv-card-w: 120px;
            --sv-card-h: 165px;
            --sv-card-gap: 12px;
          }

          .sv-top-bar {
            margin-bottom: 8px;
          }

          .sv-stage {
            display: flex;
            flex-direction: column;
            align-items: flex-start;
            gap: 18px;
            width: 100%;
            margin: 0;
            flex: 1;
            justify-content: center;
          }

          .sv-info-pane {
            max-width: 100%;
          }

          .sv-eyebrow {
            margin-block-end: 8px;
            font-size: 11px;
          }

          .sv-heading {
            font-size: clamp(1.65rem, 7vw, 2.2rem);
            margin-block-end: 10px;
            max-width: 100%;
            line-height: 1.15;
          }

          .sv-desc {
            font-size: 14px;
            line-height: 1.45;
            margin-block-end: 18px;
            max-width: 100%;
          }

          .sv-carousel-window {
            width: 100%;
            padding: 6px 0;
            mask-image: linear-gradient(to right, black 75%, transparent 100%);
            -webkit-mask-image: linear-gradient(to right, black 75%, transparent 100%);
          }

          [dir='rtl'] .sv-carousel-window {
            mask-image: linear-gradient(to left, black 75%, transparent 100%);
            -webkit-mask-image: linear-gradient(to left, black 75%, transparent 100%);
          }

          .sv-bottom-bar {
            padding-top: 10px;
          }

          .sv-progress-container {
            max-width: 96px;
          }
        }

        @media (max-width: 400px) {
          .sv-slider-root {
            --sv-card-w: 105px;
            --sv-card-h: 145px;
            --sv-card-gap: 10px;
          }
          .sv-heading {
            font-size: 1.5rem;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .sv-bg-item,
          .sv-info-slide,
          .sv-cards-track,
          .sv-card,
          .sv-cta-btn,
          .sv-nav-btn {
            transition: none !important;
          }
          .sv-progress-fill {
            display: none !important;
          }
          .sv-bg-item {
            transform: none !important;
          }
        }
      `}</style>

      <section
        ref={sectionRef}
        className="sv-slider-root"
        aria-label={sliderCopy.sectionLabel}
        tabIndex={0}
        onKeyDown={handleKeyDown}
        onMouseDown={() => {
          pointerDownInsideRef.current = true;
        }}
        onMouseUp={() => {
          pointerDownInsideRef.current = false;
        }}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => {
          setIsHovered(false);
          pointerDownInsideRef.current = false;
        }}
        onFocus={() => {
          if (!pointerDownInsideRef.current) {
            setIsFocused(true);
          }
        }}
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget)) {
            setIsFocused(false);
            pointerDownInsideRef.current = false;
          }
        }}
        onTouchStart={onTouchStart}
        onTouchEnd={onTouchEnd}
        onTouchCancel={() => setIsTouched(false)}
      >
        <div className="sv-bg-layers" aria-hidden="true">
          {services.map((item, idx) => {
            const isActive = idx === currentIndex;
            const isNext = idx === nextIndex;
            const isOutgoing = idx === fadingOutIndex;
            const shouldMountImage = isActive || isNext || isOutgoing;

            return (
              <div
                key={idx}
                className={`sv-bg-item ${isActive ? 'sv-active' : ''}`}
              >
                {shouldMountImage && (
                  <img
                    src={item.bgImage}
                    alt={item.alt}
                    loading={isActive || isNext ? 'eager' : 'lazy'}
                    decoding="async"
                    referrerPolicy="no-referrer"
                    onError={(e) => {
                      e.currentTarget.style.opacity = '0';
                    }}
                  />
                )}
              </div>
            );
          })}
        </div>

        <div className="sv-overlay" aria-hidden="true" />

        <header className="sv-top-bar">
          <span className="sv-section-badge">{sliderCopy.sectionLabel}</span>
        </header>

        <div className="sv-stage">
          <div className="sv-info-pane">
            {services.map((service, idx) => {
              const isActive = idx === currentIndex;
              const serviceHref = localizePath(locale, service.buttonHref);

              return (
                <div
                  key={idx}
                  className={`sv-info-slide ${isActive ? 'sv-info-active' : 'sv-info-hidden'}`}
                  aria-hidden={!isActive}
                >
                  <span className="sv-eyebrow">
                    <span className="sv-eyebrow-num">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <span aria-hidden="true">—</span>
                    <span>{service.eyebrow}</span>
                  </span>

                  <h2 className="sv-heading">
                    <Link
                      href={serviceHref}
                      tabIndex={isActive ? 0 : -1}
                      className="sv-heading-link"
                    >
                      {service.title}
                    </Link>
                  </h2>

                  <p className="sv-desc">{service.text}</p>

                  <Link
                    href={serviceHref}
                    tabIndex={isActive ? 0 : -1}
                    className="sv-cta-btn"
                    aria-label={`${service.buttonLabel}: ${service.title}`}
                  >
                    <span>{service.buttonLabel}</span>
                    <ArrowRight className="sv-cta-arrow" strokeWidth={2.5} aria-hidden="true" />
                  </Link>
                </div>
              );
            })}
          </div>

          <div className="sv-carousel-window" aria-label={sliderCopy.previewAriaLabel}>
            <div
              className={`sv-cards-track ${
                transitioningDir === 'next'
                  ? 'sv-animating-next'
                  : transitioningDir === 'prev'
                    ? 'sv-animating-prev'
                    : ''
              }`}
            >
              {inactiveCards.map((card) => (
                <button
                  type="button"
                  key={card.index}
                  className="sv-card"
                  onClick={() => goToSlide(card.index, 'next')}
                  aria-label={`${sliderCopy.switchToPrefix} ${card.data.title}`}
                >
                  <div className="sv-card-img-wrap">
                    <img
                      src={card.data.cardImage}
                      alt={card.data.alt}
                      loading={card.index === nextIndex ? 'eager' : 'lazy'}
                      decoding="async"
                      referrerPolicy="no-referrer"
                      onError={(e) => {
                        e.currentTarget.style.opacity = '0';
                      }}
                    />
                  </div>
                  <div className="sv-card-overlay" />
                  <div className="sv-card-meta">
                    <span className="sv-card-index">
                      {String(card.index + 1).padStart(2, '0')}
                    </span>
                    <h3 className="sv-card-title">{card.data.title}</h3>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>

        <footer className="sv-bottom-bar">
          <div className="sv-controls-group">
            <div className="sv-arrow-btns">
              <button
                type="button"
                className="sv-nav-btn"
                onClick={handlePrev}
                aria-label={sliderCopy.prevAriaLabel}
              >
                <ChevronLeft strokeWidth={2.25} aria-hidden="true" />
              </button>

              <button
                type="button"
                className="sv-nav-btn"
                onClick={handleNext}
                aria-label={sliderCopy.nextAriaLabel}
              >
                <ChevronRight strokeWidth={2.25} aria-hidden="true" />
              </button>
            </div>

            <div className="sv-counter" aria-live="polite">
              <span className="sv-counter-active">
                {String(currentIndex + 1).padStart(2, '0')}
              </span>
              <span className="sv-counter-sep">/</span>
              <span>{String(total).padStart(2, '0')}</span>
            </div>
          </div>

          <div className="sv-progress-group">
            <div
              className="sv-progress-container"
              role="progressbar"
              aria-label={sliderCopy.progressAriaLabel}
              aria-valuemin={0}
              aria-valuemax={100}
            >
              <div ref={progressBarRef} className="sv-progress-fill" />
            </div>
          </div>
        </footer>
      </section>
    </>
  );
}
