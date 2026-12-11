/* eslint-disable @next/next/no-img-element */
'use client';

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type KeyboardEvent as ReactKeyboardEvent,
  type PointerEvent as ReactPointerEvent,
  type TouchEvent as ReactTouchEvent,
} from 'react';
import Link from 'next/link';
import { ArrowLeft, ArrowRight, Pause, Play } from 'lucide-react';
import type { EthiopiaMapData } from '@/lib/ethiopia-map';
import type { OriginSlug } from '@/lib/origins';
import { type Locale, localizePath } from '@/lib/site.config';

export interface OriginRingCardItem {
  slug: OriginSlug;
  name: string;
  secondaryLabel: string;
  oneLineFlavor: string;
  altitude: string;
  process: string;
  imageUrl: string | null;
}

export interface OriginsRingLabels {
  eyebrow: string;
  heading: string;
  allProfilesLink: string;
  viewOriginCta: string;
  prevOriginAria: string;
  nextOriginAria: string;
  ringAriaLabel: string;
  mapAriaLabel: string;
  focusOriginPrefix: string;
  pauseRotationAria: string;
  playRotationAria: string;
  dragHint: string;
}

interface OriginsRingClientProps {
  locale: Locale;
  isRtl: boolean;
  items: OriginRingCardItem[];
  mapData: EthiopiaMapData;
  labels: OriginsRingLabels;
}

interface RingMetrics {
  mode: 'phone' | 'tablet' | 'desktop';
  cardWidth: number;
  cardHeight: number;
  radius: number;
  ringTop: number;
  stageHeight: number;
}

const CARD_ART_PALETTES: Record<
  OriginSlug,
  {
    base: string;
    glowTop: string;
    glowMid: string;
    glowAccent: string;
  }
> = {
  sidamo: {
    base: '#1F130E',
    glowTop: 'radial-gradient(circle at 22% 18%, rgba(142, 44, 34, 0.72), transparent 60%)',
    glowMid: 'radial-gradient(circle at 82% 28%, rgba(212, 162, 76, 0.42), transparent 58%)',
    glowAccent: 'radial-gradient(circle at 48% 58%, rgba(47, 107, 63, 0.44), transparent 65%)',
  },
  guji: {
    base: '#1A120D',
    glowTop: 'radial-gradient(circle at 76% 18%, rgba(47, 107, 63, 0.74), transparent 62%)',
    glowMid: 'radial-gradient(circle at 20% 34%, rgba(212, 162, 76, 0.46), transparent 56%)',
    glowAccent: 'radial-gradient(circle at 60% 62%, rgba(142, 44, 34, 0.36), transparent 62%)',
  },
  yirgacheffe: {
    base: '#1B140F',
    glowTop: 'radial-gradient(circle at 30% 15%, rgba(212, 162, 76, 0.56), transparent 58%)',
    glowMid: 'radial-gradient(circle at 78% 36%, rgba(47, 107, 63, 0.64), transparent 60%)',
    glowAccent: 'radial-gradient(circle at 35% 65%, rgba(142, 44, 34, 0.28), transparent 64%)',
  },
  jimma: {
    base: '#1F130E',
    glowTop: 'radial-gradient(circle at 68% 20%, rgba(142, 44, 34, 0.58), transparent 58%)',
    glowMid: 'radial-gradient(circle at 22% 38%, rgba(180, 128, 52, 0.42), transparent 62%)',
    glowAccent: 'radial-gradient(circle at 55% 68%, rgba(47, 107, 63, 0.38), transparent 65%)',
  },
  limu: {
    base: '#1C130E',
    glowTop: 'radial-gradient(circle at 24% 22%, rgba(47, 107, 63, 0.66), transparent 58%)',
    glowMid: 'radial-gradient(circle at 78% 24%, rgba(142, 44, 34, 0.54), transparent 56%)',
    glowAccent: 'radial-gradient(circle at 50% 60%, rgba(212, 162, 76, 0.36), transparent 62%)',
  },
  harrar: {
    base: '#21120E',
    glowTop: 'radial-gradient(circle at 50% 18%, rgba(142, 44, 34, 0.78), transparent 60%)',
    glowMid: 'radial-gradient(circle at 80% 42%, rgba(212, 162, 76, 0.48), transparent 58%)',
    glowAccent: 'radial-gradient(circle at 18% 55%, rgba(47, 107, 63, 0.32), transparent 62%)',
  },
  kaffa: {
    base: '#19140E',
    glowTop: 'radial-gradient(circle at 34% 20%, rgba(47, 107, 63, 0.78), transparent 62%)',
    glowMid: 'radial-gradient(circle at 78% 34%, rgba(212, 162, 76, 0.4), transparent 56%)',
    glowAccent: 'radial-gradient(circle at 24% 64%, rgba(142, 44, 34, 0.34), transparent 64%)',
  },
  nekemte: {
    base: '#1E130D',
    glowTop: 'radial-gradient(circle at 72% 18%, rgba(212, 162, 76, 0.54), transparent 58%)',
    glowMid: 'radial-gradient(circle at 22% 30%, rgba(142, 44, 34, 0.52), transparent 58%)',
    glowAccent: 'radial-gradient(circle at 55% 64%, rgba(47, 107, 63, 0.46), transparent 64%)',
  },
};

const CARD_COUNT = 8;
const STEP_DEG = 45;
const FULL_TURN_MS = 28000;
const AUTOPLAY_DEG_PER_MS = 360 / FULL_TURN_MS;
const RESUME_DELAY_MS = 1200;
const RESUME_RAMP_MS = 600;
const WATCHDOG_TIMEOUT_MS = 2500;
const STEP_EASE_MS = 600;
const DRAG_DEG_PER_PX = 0.35;
const RING_TILT_DEG = 6;
const SIN_PI_8 = Math.sin(Math.PI / 8);

function computeRingRadius(cardW: number): number {
  return Math.round((cardW + 24) / (2 * SIN_PI_8));
}

function computeMetricsForViewport(vw: number): RingMetrics {
  let mode: RingMetrics['mode'] = 'desktop';
  let cardWidth = 300;
  let cardHeight = 400;

  if (vw >= 1024) {
    mode = 'desktop';
    cardWidth = 300;
    cardHeight = 400;
  } else if (vw >= 640) {
    mode = 'tablet';
    cardWidth = 220;
    cardHeight = 320;
  } else {
    mode = 'phone';
    cardWidth = Math.round(Math.min(170, Math.max(132, vw * 0.38)));
    cardHeight = Math.round(cardWidth * 1.4);
  }

  const radius = computeRingRadius(cardWidth);
  const tiltDrop = Math.round(radius * Math.sin((RING_TILT_DEG * Math.PI) / 180));
  const ringTop = Math.round(cardHeight / 2 + 8);
  const stageHeight = cardHeight + tiltDrop + 18;

  return {
    mode,
    cardWidth,
    cardHeight,
    radius,
    ringTop,
    stageHeight,
  };
}

function modPositive(n: number, m: number): number {
  return ((n % m) + m) % m;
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

function supportsFineHover(): boolean {
  if (typeof window === 'undefined') {
    return false;
  }
  return window.matchMedia('(hover: hover) and (pointer: fine)').matches;
}

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, 3);
}

function getCardPositionState(idx: number, activeIndex: number): 'front' | 'side' | 'far' {
  let diff = modPositive(idx - activeIndex, CARD_COUNT);
  if (diff > 4) {
    diff -= CARD_COUNT;
  }
  const absDiff = Math.abs(diff);
  if (absDiff === 0) return 'front';
  if (absDiff === 1) return 'side';
  return 'far';
}

function toPhoneImageUrl(url: string): string {
  if (/([?&])w=\d+/.test(url)) {
    return url.replace(/([?&])w=\d+/, '$1w=400');
  }
  return url;
}

interface EthiopiaMapSvgProps {
  mapData: EthiopiaMapData;
  itemsBySlug: Record<OriginSlug, OriginRingCardItem>;
  activeSlug: OriginSlug;
  mapAriaLabel: string;
  focusOriginPrefix: string;
  onSelectOrigin: (slug: OriginSlug) => void;
  compact?: boolean;
}

function EthiopiaMapSvg({
  mapData,
  itemsBySlug,
  activeSlug,
  mapAriaLabel,
  focusOriginPrefix,
  onSelectOrigin,
  compact = false,
}: EthiopiaMapSvgProps) {
  return (
    <svg
      viewBox={mapData.viewBox}
      role="img"
      aria-label={mapAriaLabel}
      className="h-full w-full select-none overflow-visible"
    >
      <defs>
        <linearGradient id="ethiopia-continuous-fill" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#D4A24C" stopOpacity="0.92" />
          <stop offset="100%" stopColor="#2F6B3F" stopOpacity="0.92" />
        </linearGradient>
      </defs>

      <path
        d={mapData.pathD}
        fill="url(#ethiopia-continuous-fill)"
        stroke="rgba(247, 241, 232, 0.72)"
        strokeWidth={compact ? 2.5 : 2}
        strokeLinejoin="round"
      />

      {mapData.pins.map((pin) => {
        const isActive = pin.slug === activeSlug;
        const item = itemsBySlug[pin.slug];
        const label = item?.name ?? pin.slug;
        const placeLeft = pin.x > 240;

        return (
          <g
            key={pin.slug}
            transform={`translate(${pin.x}, ${pin.y})`}
            role="button"
            tabIndex={0}
            aria-label={`${focusOriginPrefix} ${label}`}
            aria-pressed={isActive}
            onClick={(e) => {
              e.stopPropagation();
              onSelectOrigin(pin.slug);
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                e.stopPropagation();
                onSelectOrigin(pin.slug);
              }
            }}
            className="cursor-pointer focus:outline-none"
          >
            {/* Transparent hit target */}
            <circle r={compact ? 16 : 13} fill="transparent" />

            {isActive && (
              <circle
                r={compact ? 11 : 10}
                fill="none"
                stroke="#D4A24C"
                strokeWidth={2}
                className="origins-pin-pulse"
              />
            )}

            <circle
              r={isActive ? (compact ? 6.5 : 6) : compact ? 4.5 : 4}
              fill={isActive ? '#D4A24C' : '#F7F1E8'}
              stroke="#1F130E"
              strokeWidth={1.5}
            />

            {isActive && (
              <g transform={`translate(${placeLeft ? -12 : 12}, 4)`}>
                <text
                  textAnchor={placeLeft ? 'end' : 'start'}
                  fill="#F7F1E8"
                  stroke="#1F130E"
                  strokeWidth={4}
                  paintOrder="stroke"
                  fontSize={compact ? 16 : 14}
                  fontWeight={700}
                  className="pointer-events-none select-none"
                >
                  {label}
                </text>
              </g>
            )}
          </g>
        );
      })}
    </svg>
  );
}

const DEFAULT_DESKTOP_METRICS = computeMetricsForViewport(1280);

export function OriginsRingClient({
  locale,
  isRtl,
  items,
  mapData,
  labels,
}: OriginsRingClientProps) {
  const count = items.length;
  const cardDir = isRtl ? -1 : 1;

  const reducedMotion = useSyncExternalStore(
    subscribeReducedMotion,
    getReducedMotionSnapshot,
    getReducedMotionServerSnapshot
  );

  const [isUserPaused, setIsUserPaused] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const [metrics, setMetrics] = useState<RingMetrics>(DEFAULT_DESKTOP_METRICS);

  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);

  const angleRef = useRef<number>(0);
  const lastWrittenAngleRef = useRef<number>(Number.NaN);
  const lastWrittenRadiusRef = useRef<number>(DEFAULT_DESKTOP_METRICS.radius);
  const activeIndexRef = useRef<number>(0);
  const radiusRef = useRef<number>(DEFAULT_DESKTOP_METRICS.radius);
  const reducedMotionRef = useRef<boolean>(reducedMotion);
  const isUserPausedRef = useRef<boolean>(false);

  const isVisibleRef = useRef<boolean>(true);
  const isTabVisibleRef = useRef<boolean>(true);
  const isCardHoveredRef = useRef<boolean>(false);
  const isFocusedRef = useRef<boolean>(false);
  const isDraggingRef = useRef<boolean>(false);
  const isTouchingRef = useRef<boolean>(false);

  const resumeAtRef = useRef<number>(0);
  const lastInteractionMsRef = useRef<number>(0);
  const wasAutoBlockedRef = useRef<boolean>(true);
  const rampStartMsRef = useRef<number>(0);

  const rafIdRef = useRef<number | null>(null);
  const lastFrameMsRef = useRef<number>(0);

  const tweenRef = useRef<{
    active: boolean;
    startMs: number;
    duration: number;
    fromAngle: number;
    toAngle: number;
  }>({
    active: false,
    startMs: 0,
    duration: STEP_EASE_MS,
    fromAngle: 0,
    toAngle: 0,
  });

  const dragRef = useRef<{
    active: boolean;
    captured: boolean;
    aborted: boolean;
    pointerId: number;
    startX: number;
    startY: number;
    startAngle: number;
  }>({
    active: false,
    captured: false,
    aborted: false,
    pointerId: -1,
    startX: 0,
    startY: 0,
    startAngle: 0,
  });

  const itemsBySlug = useMemo(() => {
    const map = {} as Record<OriginSlug, OriginRingCardItem>;
    for (const item of items) {
      map[item.slug] = item;
    }
    return map;
  }, [items]);

  // Single style write per frame updating ONLY the ring element's transform
  const writeRingTransform = useCallback((force = false) => {
    const ringEl = ringRef.current;
    if (!ringEl) return;
    const angle = angleRef.current;
    const radius = radiusRef.current;
    if (
      !force &&
      Math.abs(angle - lastWrittenAngleRef.current) < 0.001 &&
      radius === lastWrittenRadiusRef.current
    ) {
      return;
    }
    lastWrittenAngleRef.current = angle;
    lastWrittenRadiusRef.current = radius;
    ringEl.style.transform = `translateZ(-${radius}px) rotateX(-${RING_TILT_DEG}deg) rotateY(${angle.toFixed(
      3
    )}deg)`;
  }, []);

  const syncActiveIndexFromAngle = useCallback(
    (angleDeg: number) => {
      const nextIdx = modPositive(Math.round((-angleDeg * cardDir) / STEP_DEG), count);
      if (nextIdx !== activeIndexRef.current) {
        activeIndexRef.current = nextIdx;
        setActiveIndex(nextIdx);
      }
    },
    [cardDir, count]
  );

  // Compute responsive R & stage height on mount and resize
  useEffect(() => {
    const updateMetrics = () => {
      const next = computeMetricsForViewport(window.innerWidth);
      radiusRef.current = next.radius;
      writeRingTransform(true);
      setMetrics((prev) => {
        if (
          prev.mode === next.mode &&
          prev.cardWidth === next.cardWidth &&
          prev.cardHeight === next.cardHeight &&
          prev.radius === next.radius &&
          prev.stageHeight === next.stageHeight
        ) {
          return prev;
        }
        return next;
      });
    };

    const rafId = window.requestAnimationFrame(updateMetrics);
    window.addEventListener('resize', updateMetrics, { passive: true });
    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', updateMetrics);
    };
  }, [writeRingTransform]);

  // Keep orientation cleanly aligned when locale changes (LTR <-> RTL)
  useEffect(() => {
    const snapped = -activeIndexRef.current * cardDir * STEP_DEG;
    angleRef.current = snapped;
    tweenRef.current.active = false;
    writeRingTransform(true);
  }, [cardDir, writeRingTransform]);

  useEffect(() => {
    reducedMotionRef.current = reducedMotion;
    if (reducedMotion) {
      tweenRef.current.active = false;
    }
  }, [reducedMotion]);

  useEffect(() => {
    isUserPausedRef.current = isUserPaused;
  }, [isUserPaused]);

  const stopRafLoop = useCallback(() => {
    if (rafIdRef.current !== null) {
      window.cancelAnimationFrame(rafIdRef.current);
      rafIdRef.current = null;
    }
    lastFrameMsRef.current = 0;
  }, []);

  const startRafLoop = useCallback(() => {
    if (rafIdRef.current !== null) {
      return;
    }

    const tick = (now: number) => {
      if (!isVisibleRef.current || !isTabVisibleRef.current) {
        rafIdRef.current = null;
        lastFrameMsRef.current = 0;
        return;
      }

      const dt =
        lastFrameMsRef.current > 0
          ? Math.min(50, Math.max(0, now - lastFrameMsRef.current))
          : 16;
      lastFrameMsRef.current = now;

      // Interaction watchdog: if stuck in dragging/touching with no pointer event for 2500ms, force-resume
      if (
        (isDraggingRef.current || isTouchingRef.current) &&
        lastInteractionMsRef.current > 0 &&
        now - lastInteractionMsRef.current >= WATCHDOG_TIMEOUT_MS
      ) {
        isDraggingRef.current = false;
        isTouchingRef.current = false;
        dragRef.current.active = false;
        dragRef.current.captured = false;
        resumeAtRef.current = 0;
      } else if (
        resumeAtRef.current > now &&
        lastInteractionMsRef.current > 0 &&
        now - lastInteractionMsRef.current >= WATCHDOG_TIMEOUT_MS
      ) {
        resumeAtRef.current = 0;
      }

      if (tweenRef.current.active) {
        const elapsed = now - tweenRef.current.startMs;
        const t = Math.min(1, elapsed / tweenRef.current.duration);
        const eased = easeOutCubic(t);
        angleRef.current =
          tweenRef.current.fromAngle +
          (tweenRef.current.toAngle - tweenRef.current.fromAngle) * eased;

        if (t >= 1) {
          angleRef.current = tweenRef.current.toAngle;
          tweenRef.current.active = false;
        }
        writeRingTransform(false);
        syncActiveIndexFromAngle(angleRef.current);
      } else {
        const autoBlocked =
          reducedMotionRef.current ||
          isUserPausedRef.current ||
          isDraggingRef.current ||
          isTouchingRef.current ||
          isCardHoveredRef.current ||
          isFocusedRef.current ||
          now < resumeAtRef.current;

        if (autoBlocked) {
          wasAutoBlockedRef.current = true;
        } else {
          if (wasAutoBlockedRef.current) {
            wasAutoBlockedRef.current = false;
            rampStartMsRef.current = now;
          }
          const rampT = Math.min(1, Math.max(0, (now - rampStartMsRef.current) / RESUME_RAMP_MS));
          const speedScale = rampT * (2 - rampT);
          const deltaAngle = AUTOPLAY_DEG_PER_MS * dt * speedScale;
          angleRef.current -= deltaAngle * cardDir;
          writeRingTransform(false);
          syncActiveIndexFromAngle(angleRef.current);
        }
      }

      rafIdRef.current = window.requestAnimationFrame(tick);
    };

    rafIdRef.current = window.requestAnimationFrame(tick);
  }, [cardDir, syncActiveIndexFromAngle, writeRingTransform]);

  // Visibility & tab lifecycle: only run rAF when visible in viewport and tab active
  useEffect(() => {
    const sectionEl = sectionRef.current;
    if (!sectionEl) {
      return;
    }

    const syncRunState = () => {
      if (isVisibleRef.current && isTabVisibleRef.current) {
        startRafLoop();
      } else {
        wasAutoBlockedRef.current = true;
        stopRafLoop();
      }
    };

    // Initial bounding-rect check so first paint starts rotating immediately without waiting
    const rect = sectionEl.getBoundingClientRect();
    isVisibleRef.current = rect.bottom > 0 && rect.top < window.innerHeight;
    isTabVisibleRef.current = !document.hidden;
    syncRunState();

    const observer = new IntersectionObserver(
      (entries) => {
        isVisibleRef.current = Boolean(entries[0]?.isIntersecting);
        syncRunState();
      },
      { threshold: 0.01 }
    );
    observer.observe(sectionEl);

    const onVisChange = () => {
      isTabVisibleRef.current = !document.hidden;
      syncRunState();
    };
    document.addEventListener('visibilitychange', onVisChange);

    // Clear dragging/touching/hover safely on window blur so autoplay never stalls
    const onWindowBlur = () => {
      isDraggingRef.current = false;
      isTouchingRef.current = false;
      isCardHoveredRef.current = false;
      dragRef.current.active = false;
      dragRef.current.captured = false;
      resumeAtRef.current = performance.now() + RESUME_DELAY_MS;
    };
    window.addEventListener('blur', onWindowBlur);

    return () => {
      observer.disconnect();
      document.removeEventListener('visibilitychange', onVisChange);
      window.removeEventListener('blur', onWindowBlur);
      stopRafLoop();
    };
  }, [startRafLoop, stopRafLoop]);

  const schedulePostInteractionResume = useCallback(() => {
    const now = performance.now();
    lastInteractionMsRef.current = now;
    resumeAtRef.current = now + RESUME_DELAY_MS;
    wasAutoBlockedRef.current = true;
  }, []);

  const animateToAngle = useCallback(
    (targetAngle: number) => {
      isCardHoveredRef.current = false;
      schedulePostInteractionResume();
      if (reducedMotionRef.current) {
        tweenRef.current.active = false;
        angleRef.current = targetAngle;
        writeRingTransform(true);
        syncActiveIndexFromAngle(targetAngle);
        return;
      }

      tweenRef.current = {
        active: true,
        startMs: performance.now(),
        duration: STEP_EASE_MS,
        fromAngle: angleRef.current,
        toAngle: targetAngle,
      };
      if (isVisibleRef.current && isTabVisibleRef.current) {
        startRafLoop();
      }
    },
    [schedulePostInteractionResume, startRafLoop, syncActiveIndexFromAngle, writeRingTransform]
  );

  const stepBy = useCallback(
    (logicalDelta: -1 | 1) => {
      const currentBase = Math.round(angleRef.current / STEP_DEG) * STEP_DEG;
      const targetAngle = currentBase - logicalDelta * STEP_DEG * cardDir;
      animateToAngle(targetAngle);
    },
    [animateToAngle, cardDir]
  );

  const goToIndexShortest = useCallback(
    (targetIdx: number) => {
      const normalizedTarget = modPositive(targetIdx, count);
      const currentStep = Math.round((-angleRef.current * cardDir) / STEP_DEG);
      const currentActive = modPositive(currentStep, count);

      let diff = modPositive(normalizedTarget - currentActive, count);
      if (diff > count / 2) {
        diff -= count;
      }

      const nextStep = currentStep + diff;
      const targetAngle = -nextStep * cardDir * STEP_DEG;
      animateToAngle(targetAngle);
    },
    [animateToAngle, cardDir, count]
  );

  const handleSelectSlug = useCallback(
    (slug: OriginSlug) => {
      const idx = items.findIndex((item) => item.slug === slug);
      if (idx >= 0) {
        goToIndexShortest(idx);
      }
    },
    [goToIndexShortest, items]
  );

  const endInteractionAndResume = useCallback(() => {
    const drag = dragRef.current;
    drag.active = false;
    drag.captured = false;
    isDraggingRef.current = false;
    isTouchingRef.current = false;
    schedulePostInteractionResume();
  }, [schedulePostInteractionResume]);

  const handlePointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    const target = e.target as HTMLElement | null;
    if (target && target.closest('a, button, [role="button"]')) {
      return;
    }

    const now = performance.now();
    lastInteractionMsRef.current = now;
    tweenRef.current.active = false;

    if (e.pointerType === 'touch') {
      isTouchingRef.current = true;
    }
    isDraggingRef.current = true;
    wasAutoBlockedRef.current = true;

    dragRef.current = {
      active: true,
      captured: false,
      aborted: false,
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      startAngle: angleRef.current,
    };
  };

  const handlePointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag.active || drag.aborted || drag.pointerId !== e.pointerId) {
      return;
    }

    lastInteractionMsRef.current = performance.now();
    const dx = e.clientX - drag.startX;
    const dy = e.clientY - drag.startY;

    if (!drag.captured) {
      // Allow vertical page scroll when vertical intent dominates
      if (Math.abs(dy) > Math.abs(dx) + 4 && Math.abs(dy) > 8) {
        drag.aborted = true;
        endInteractionAndResume();
        return;
      }
      if (Math.abs(dx) > 6) {
        drag.captured = true;
        try {
          stageRef.current?.setPointerCapture(e.pointerId);
        } catch {
          // Ignore pointer capture restrictions
        }
      } else {
        return;
      }
    }

    const nextAngle = drag.startAngle + dx * DRAG_DEG_PER_PX;
    angleRef.current = nextAngle;
    writeRingTransform(false);
    syncActiveIndexFromAngle(nextAngle);
  };

  const handlePointerFinish = (e: ReactPointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (drag.captured) {
      try {
        if (stageRef.current?.hasPointerCapture(e.pointerId)) {
          stageRef.current.releasePointerCapture(e.pointerId);
        }
      } catch {
        // Ignore if not captured
      }
    }
    endInteractionAndResume();
  };

  const handleLostPointerCapture = () => {
    endInteractionAndResume();
  };

  const handleTouchStart = (e: ReactTouchEvent<HTMLDivElement>) => {
    const target = e.target as HTMLElement | null;
    if (target && target.closest('a, button, [role="button"]')) {
      return;
    }
    lastInteractionMsRef.current = performance.now();
    isTouchingRef.current = true;
    wasAutoBlockedRef.current = true;
  };

  const handleTouchMove = () => {
    lastInteractionMsRef.current = performance.now();
  };

  const handleTouchFinish = () => {
    endInteractionAndResume();
  };

  const handleKeyDown = (e: ReactKeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      stepBy(isRtl ? -1 : 1);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      stepBy(isRtl ? 1 : -1);
    }
  };

  const togglePlayPause = () => {
    setIsUserPaused((prev) => {
      const nextPaused = !prev;
      if (!nextPaused) {
        resumeAtRef.current = 0;
        wasAutoBlockedRef.current = true;
        if (isVisibleRef.current && isTabVisibleRef.current) {
          startRafLoop();
        }
      }
      return nextPaused;
    });
  };

  const activeOrigin = items[activeIndex] ?? items[0];

  return (
    <section
      ref={sectionRef}
      id="origins"
      aria-labelledby="origins-heading"
      className="relative w-full scroll-mt-20 overflow-x-clip overflow-y-visible border-y border-[rgba(212,162,76,0.35)] bg-espresso py-[36px] text-cream lg:py-[56px]"
    >
      {/* Subtle radial gold glow centered behind the front card */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 46% 52% at 50% 60%, rgba(212, 162, 76, 0.16) 0%, rgba(47, 107, 63, 0.08) 44%, rgba(31, 19, 14, 0) 76%)',
        }}
      />

      {/* Header row centered max-w 1280px */}
      <div className="relative z-10 mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-bold tracking-[0.14em] text-gold uppercase">
              {labels.eyebrow}
            </p>
            <h2
              id="origins-heading"
              className="font-display mt-1.5 text-[clamp(2rem,3.6vw,3rem)] leading-[1.12] text-cream"
            >
              {labels.heading}
            </h2>
          </div>

          <Link
            href={localizePath(locale, '/origins')}
            className="inline-flex min-h-[44px] shrink-0 items-center gap-2 text-base font-bold text-cream underline decoration-gold decoration-2 underline-offset-8 transition-colors duration-150 hover:text-gold focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold"
          >
            <span>{labels.allProfilesLink}</span>
            <ArrowRight className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
          </Link>
        </div>
      </div>

      {/* Accurate Ethiopia map floating above the ring */}
      <div className="relative z-10 mx-auto mt-3 flex justify-center px-4">
        <div className="h-[100px] w-full max-w-[210px] sm:h-[clamp(110px,20vh,200px)] sm:max-w-[290px]">
          <EthiopiaMapSvg
            mapData={mapData}
            itemsBySlug={itemsBySlug}
            activeSlug={activeOrigin.slug}
            mapAriaLabel={labels.mapAriaLabel}
            focusOriginPrefix={labels.focusOriginPrefix}
            onSelectOrigin={handleSelectSlug}
            compact={metrics.mode === 'phone'}
          />
        </div>
      </div>

      {/* Full-width 3D Ring Stage + Controls + Mobile/Tablet Details */}
      <div
        className="relative z-10 mt-2 w-full"
        onKeyDown={handleKeyDown}
        onFocusCapture={() => {
          isFocusedRef.current = true;
          wasAutoBlockedRef.current = true;
        }}
        onBlurCapture={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
            isFocusedRef.current = false;
            schedulePostInteractionResume();
          }
        }}
      >
        <div
          ref={stageRef}
          role="region"
          aria-roledescription="carousel"
          aria-label={labels.ringAriaLabel}
          tabIndex={0}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerFinish}
          onPointerCancel={handlePointerFinish}
          onPointerLeave={() => {
            if (isCardHoveredRef.current) {
              isCardHoveredRef.current = false;
              schedulePostInteractionResume();
            }
          }}
          onLostPointerCapture={handleLostPointerCapture}
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchFinish}
          onTouchCancel={handleTouchFinish}
          className="origins-3d-stage relative w-full select-none focus-visible:outline-2 focus-visible:outline-offset-[-4px] focus-visible:outline-gold"
          style={{
            touchAction: 'pan-y',
            height: `${metrics.stageHeight}px`,
          }}
        >
          {/* Left & Right edge fade overlays (separate from ring so 3D depth is preserved) */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-0 z-20 w-8 sm:w-[80px]"
            style={{
              background:
                'linear-gradient(to right, #1F130E 0%, rgba(31, 19, 14, 0.72) 45%, rgba(31, 19, 14, 0) 100%)',
            }}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 right-0 z-20 w-8 sm:w-[80px]"
            style={{
              background:
                'linear-gradient(to left, #1F130E 0%, rgba(31, 19, 14, 0.72) 45%, rgba(31, 19, 14, 0) 100%)',
            }}
          />

          {/* True 3D Cylinder Ring: ONE transform write per frame */}
          <div
            ref={ringRef}
            className="origins-3d-ring"
            style={{
              top: `${metrics.ringTop}px`,
            }}
          >
            {items.map((origin, idx) => {
              const dataPos = getCardPositionState(idx, activeIndex);
              const isFront = dataPos === 'front';
              const palette = CARD_ART_PALETTES[origin.slug];
              const showPhoto = Boolean(origin.imageUrl) && !failedImages[origin.slug];
              const cardAngle = idx * cardDir * STEP_DEG;
              const src700 = origin.imageUrl ?? '';
              const src400 = origin.imageUrl ? toPhoneImageUrl(origin.imageUrl) : '';

              return (
                <article
                  key={origin.slug}
                  data-pos={dataPos}
                  onPointerEnter={(e) => {
                    if (e.pointerType === 'mouse' && supportsFineHover()) {
                      isCardHoveredRef.current = true;
                      wasAutoBlockedRef.current = true;
                    }
                  }}
                  onPointerLeave={(e) => {
                    if (e.pointerType === 'mouse') {
                      isCardHoveredRef.current = false;
                      schedulePostInteractionResume();
                    }
                  }}
                  className={`origins-ring-card absolute flex h-[clamp(185px,53.2vw,238px)] w-[clamp(132px,38vw,170px)] flex-col justify-end overflow-hidden rounded-[18px] border shadow-[0_18px_44px_rgba(0,0,0,0.52)] sm:h-[320px] sm:w-[220px] sm:rounded-[20px] lg:h-[400px] lg:w-[300px] lg:rounded-[22px] ${
                    isFront ? 'border-gold/80' : 'border-cream/20'
                  }`}
                  style={{
                    transform: `translate(-50%, -50%) rotateY(${cardAngle}deg) translateZ(${metrics.radius}px)`,
                    backgroundColor: palette.base,
                  }}
                >
                  {/* Brand artwork fallback layer */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0"
                    style={{
                      backgroundColor: palette.base,
                      backgroundImage: `${palette.glowTop}, ${palette.glowMid}, ${palette.glowAccent}`,
                    }}
                  />

                  {/* Responsive photo: w=400 on phones, w=700 on tablet/desktop; eager first 3, lazy rest */}
                  {showPhoto && (
                    <img
                      src={src700}
                      srcSet={`${src400} 400w, ${src700} 700w`}
                      sizes="(max-width: 639px) 170px, 300px"
                      alt={origin.name}
                      width={300}
                      height={400}
                      loading={idx < 3 ? 'eager' : 'lazy'}
                      decoding="async"
                      referrerPolicy="no-referrer"
                      onError={() =>
                        setFailedImages((prev) =>
                          prev[origin.slug] ? prev : { ...prev, [origin.slug]: true }
                        )
                      }
                      className="pointer-events-none absolute inset-0 h-full w-full object-cover"
                    />
                  )}

                  {/* Bottom gradient scrim ONLY behind text */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 bottom-0 h-[62%]"
                    style={{
                      background:
                        'linear-gradient(to top, rgba(31, 19, 14, 0.97) 0%, rgba(31, 19, 14, 0.88) 58%, rgba(31, 19, 14, 0) 100%)',
                    }}
                  />

                  {/* Dim overlay driven purely by data-pos with 500ms CSS opacity transition */}
                  <div
                    aria-hidden="true"
                    className="origins-card-dim pointer-events-none absolute inset-0 z-20"
                  />

                  {/* Card content: compact on phones, full on tablet (14px) and desktop */}
                  <div className="relative z-10 flex w-full flex-col justify-end p-3.5 text-start sm:p-4 lg:p-[22px]">
                    <p className="text-[12px] font-bold tracking-[0.04em] text-gold lg:text-[13px]">
                      {origin.secondaryLabel}
                    </p>
                    <h3 className="font-display mt-0.5 text-[20px] leading-[1.1] text-cream lg:text-[24px]">
                      {origin.name}
                    </h3>

                    <p className="mt-1.5 hidden text-[14px] leading-[1.38] text-cream/95 sm:block lg:mt-2 lg:text-[15px] lg:leading-[1.42]">
                      {origin.oneLineFlavor}
                    </p>

                    <p className="mt-2 hidden border-t border-cream/20 pt-1.5 text-[14px] font-semibold text-cream/80 tabular-nums sm:block lg:mt-2.5 lg:pt-2">
                      {origin.altitude} - {origin.process}
                    </p>

                    <Link
                      href={localizePath(locale, `/origins/${origin.slug}`)}
                      tabIndex={isFront ? 0 : -1}
                      aria-hidden={!isFront}
                      className={`mt-2.5 hidden min-h-[42px] w-full items-center justify-center gap-2 rounded-full bg-gold px-4 text-[14px] font-extrabold text-espresso transition-colors duration-150 hover:bg-[#E2B35E] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cream sm:inline-flex lg:mt-3.5 lg:min-h-[48px] lg:px-5 ${
                        isFront ? 'pointer-events-auto' : 'pointer-events-none'
                      }`}
                    >
                      <span>{labels.viewOriginCta}</span>
                      <ArrowRight className="h-4 w-4 shrink-0 rtl:rotate-180" aria-hidden="true" />
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        </div>

        {/* Controls row: Prev arrow, 8 dots, Next arrow, Play/Pause button (44px), and active region tag */}
        <div className="mx-auto mt-3 flex max-w-[1280px] flex-col items-center justify-center gap-3 px-4">
          <div className="flex flex-wrap items-center justify-center gap-2.5 sm:gap-4">
            <button
              type="button"
              aria-label={labels.prevOriginAria}
              onClick={() => stepBy(-1)}
              className="inline-flex h-11 w-11 items-center justify-center rounded-full border-2 border-gold/80 bg-espresso/90 text-gold transition-colors duration-150 hover:bg-gold hover:text-espresso focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold sm:h-12 sm:w-12"
            >
              <ArrowLeft className="h-5 w-5 rtl:rotate-180" aria-hidden="true" />
            </button>

            <div
              role="tablist"
              aria-label={labels.ringAriaLabel}
              className="flex items-center gap-0.5 sm:gap-1"
            >
              {items.map((item, idx) => {
                const isActive = idx === activeIndex;
                return (
                  <button
                    key={item.slug}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    aria-label={`${labels.focusOriginPrefix} ${item.name}`}
                    onClick={() => goToIndexShortest(idx)}
                    className="inline-flex h-7 items-center justify-center px-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
                  >
                    <span
                      className={`block h-2.5 rounded-full transition-all duration-200 ${
                        isActive
                          ? 'w-6 bg-gold sm:w-7'
                          : 'w-2 bg-cream/35 hover:bg-cream/65 sm:w-2.5'
                      }`}
                    />
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              aria-label={labels.nextOriginAria}
              onClick={() => stepBy(1)}
              className="inline-flex h-11 w-11 items-center justify-center rounded-full border-2 border-gold/80 bg-espresso/90 text-gold transition-colors duration-150 hover:bg-gold hover:text-espresso focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold sm:h-12 sm:w-12"
            >
              <ArrowRight className="h-5 w-5 rtl:rotate-180" aria-hidden="true" />
            </button>

            <button
              type="button"
              aria-label={isUserPaused ? labels.playRotationAria : labels.pauseRotationAria}
              aria-pressed={isUserPaused}
              onClick={togglePlayPause}
              className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-cream/30 bg-espresso/90 text-cream transition-colors duration-150 hover:border-gold hover:text-gold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
            >
              {isUserPaused ? (
                <Play className="h-4 w-4 fill-current" aria-hidden="true" />
              ) : (
                <Pause className="h-4 w-4 fill-current" aria-hidden="true" />
              )}
            </button>
          </div>

          <p
            aria-live="polite"
            className="inline-flex items-center gap-2 rounded-full border border-gold/30 bg-espresso/90 px-4 py-1 text-center text-sm font-semibold text-cream"
          >
            <span className="h-2 w-2 shrink-0 rounded-full bg-gold" aria-hidden="true" />
            <span>
              {activeOrigin.name} - {activeOrigin.secondaryLabel}
            </span>
          </p>
        </div>

        {/* Phone & Tablet Details Panel (< 1024px) */}
        <div className="mx-auto mt-5 max-w-md px-4 lg:hidden">
          <div
            key={activeOrigin.slug}
            className="origins-details-fade rounded-[20px] border border-gold/30 bg-[#271812] p-5 text-start shadow-[0_14px_32px_rgba(0,0,0,0.35)]"
          >
            <p className="text-xs font-bold tracking-[0.06em] text-gold">
              {activeOrigin.secondaryLabel}
            </p>
            <h3 className="font-display mt-0.5 text-[28px] leading-[1.15] text-cream">
              {activeOrigin.name}
            </h3>
            <p className="mt-2 text-[16px] leading-[1.45] text-cream/95">
              {activeOrigin.oneLineFlavor}
            </p>
            <p className="mt-2.5 border-t border-cream/15 pt-2.5 text-[14px] font-semibold text-cream/80 tabular-nums">
              {activeOrigin.altitude} - {activeOrigin.process}
            </p>
            <Link
              href={localizePath(locale, `/origins/${activeOrigin.slug}`)}
              className="mt-4 inline-flex min-h-[52px] w-full items-center justify-center gap-2 rounded-full bg-gold px-5 text-[15px] font-extrabold text-espresso transition-colors duration-150 hover:bg-[#E2B35E] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cream"
            >
              <span>{labels.viewOriginCta}</span>
              <ArrowRight className="h-4 w-4 shrink-0 rtl:rotate-180" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>

      <style>{`
        .origins-3d-stage {
          perspective: 1600px;
          perspective-origin: 50% 45%;
        }

        .origins-3d-ring {
          position: absolute;
          left: 50%;
          width: 0;
          height: 0;
          z-index: 10;
          transform-style: preserve-3d;
          will-change: transform;
          transform: translateZ(-423px) rotateX(-6deg) rotateY(0deg);
        }

        .origins-ring-card {
          left: 0;
          top: 0;
          transform-style: preserve-3d;
          backface-visibility: hidden;
        }

        .origins-ring-card[data-pos='front'] {
          pointer-events: auto;
        }

        .origins-ring-card:not([data-pos='front']) {
          pointer-events: none;
        }

        .origins-card-dim {
          background-color: #0e0805;
          opacity: 0;
          transition: opacity 500ms ease;
        }

        .origins-ring-card[data-pos='front'] .origins-card-dim {
          opacity: 0;
        }

        .origins-ring-card[data-pos='side'] .origins-card-dim {
          opacity: 0.35;
        }

        .origins-ring-card[data-pos='far'] .origins-card-dim {
          opacity: 0.6;
        }

        @keyframes originsDetailsFade {
          from {
            opacity: 0.45;
            transform: translateY(4px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .origins-details-fade {
          animation: originsDetailsFade 240ms ease-out;
        }

        @keyframes originsPinPulse {
          0% {
            transform: scale(0.9);
            opacity: 0.9;
          }
          70% {
            transform: scale(1.9);
            opacity: 0;
          }
          100% {
            transform: scale(1.9);
            opacity: 0;
          }
        }

        .origins-pin-pulse {
          transform-box: fill-box;
          transform-origin: center;
          animation: originsPinPulse 2s cubic-bezier(0.22, 1, 0.36, 1) infinite;
        }

        @media (prefers-reduced-motion: reduce) {
          .origins-details-fade {
            animation: none !important;
          }
          .origins-pin-pulse {
            animation: none !important;
            opacity: 0.7;
          }
        }
      `}</style>
    </section>
  );
}
