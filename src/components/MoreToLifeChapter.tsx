import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { createPortal } from 'react-dom';
import { useDialog } from '../hooks/useDialog';
import './MoreToLifeChapter.css';

interface MemoryCard {
  id: string;
  caption: string;
  timestamp: string;
  startTime: number;
  image: string;
  imagePosition?: string;
}

const HIKER_FRAMES = [
  '/img/hiker/frame-1.png',
  '/img/hiker/frame-2.png',
  '/img/hiker/frame-3.png',
  '/img/hiker/frame-4.png',
] as const;

const MEMORIES: readonly MemoryCard[] = [
  {
    id: 'scenic-route',
    caption: 'The scenic route',
    timestamp: '0:21',
    startTime: 21,
    image: '/img/memories/trail-bike.jpg',
    imagePosition: 'center 35%',
  },
  {
    id: 'birthday',
    caption: 'Birthday sparklers',
    timestamp: '0:03',
    startTime: 3,
    image: '/img/memories/birthday-sparklers.jpg',
    imagePosition: 'center 26%',
  },
  {
    id: 'taekwondo',
    caption: 'On the mat',
    timestamp: '0:43',
    startTime: 43,
    image: '/img/memories/taekwondo.jpg',
    imagePosition: 'center 46%',
  },
  {
    id: 'ocean-horizon',
    caption: 'A moment to breathe',
    timestamp: '0:45',
    startTime: 45,
    image: '/img/memories/ocean-horizon.jpg',
    imagePosition: 'center 58%',
  },
] as const;

const PRAYER_FLAG_COLORS = ['#2b6cb0', '#f7f3e8', '#d64531', '#2f855a', '#eab308'] as const;
const FILM_SRC = '/media/more-to-life.mp4';

const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value));
const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);
const easeInOutSine = (t: number) => -(Math.cos(Math.PI * t) - 1) / 2;

/** Quadratic Bezier catenary Y coordinate (in viewBox 0..320) for the bridge deck at x = t * 1000. */
function bridgeDeckY(t: number) {
  return 148 + 244 * t * (1 - t);
}

/** Quadratic Bezier catenary Y coordinate for the upper suspension cable at x = t * 1000. */
function bridgeTopCableY(t: number) {
  return 88 + 252 * t * (1 - t);
}

interface BridgeGeometry {
  hangers: Array<{ x: number; y1: number; y2: number }>;
  flags: Array<{ x: number; y: number; color: string; angle: number; delay: number }>;
  planks: Array<{ x: number; y: number; angle: number }>;
}

function buildBridgeGeometry(): BridgeGeometry {
  const hangers: BridgeGeometry['hangers'] = [];
  const flags: BridgeGeometry['flags'] = [];
  const planks: BridgeGeometry['planks'] = [];

  const hangerCount = 38;
  for (let i = 1; i < hangerCount; i += 1) {
    const t = i / hangerCount;
    const x = t * 1000;
    hangers.push({ x, y1: bridgeTopCableY(t), y2: bridgeDeckY(t) });
  }

  const flagCount = 40;
  for (let i = 1; i < flagCount; i += 1) {
    const t = i / flagCount;
    const x = t * 1000;
    const y = bridgeTopCableY(t);
    const slope = (252 * (1 - 2 * t)) / 1000;
    const angle = (Math.atan(slope) * 180) / Math.PI;
    flags.push({
      x,
      y,
      color: PRAYER_FLAG_COLORS[(i - 1) % PRAYER_FLAG_COLORS.length],
      angle,
      delay: ((i * 137) % 100) / 30,
    });
  }

  const plankCount = 64;
  for (let i = 0; i <= plankCount; i += 1) {
    const t = i / plankCount;
    const x = t * 1000;
    const y = bridgeDeckY(t);
    const slope = (244 * (1 - 2 * t)) / 1000;
    const angle = (Math.atan(slope) * 180) / Math.PI;
    planks.push({ x, y, angle });
  }

  return { hangers, flags, planks };
}

function FilmModal({
  initialStartTime,
  onClose,
}: {
  initialStartTime: number;
  onClose: () => void;
}) {
  const modalRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  useDialog(modalRef);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.stopPropagation();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, [onClose]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    let cancelled = false;
    let hasSeeked = initialStartTime <= 0;

    const startPlayback = () => {
      if (cancelled) return;
      void video.play().catch(() => {
        // Fallback if browser requires explicit click on controls for unmuted playback.
      });
    };

    const applySeek = () => {
      if (cancelled) return;
      if (
        !hasSeeked
        && Number.isFinite(video.duration)
        && initialStartTime > 0
        && initialStartTime < video.duration
      ) {
        if (Math.abs(video.currentTime - initialStartTime) > 0.75) {
          const onSeeked = () => {
            hasSeeked = true;
            startPlayback();
          };
          video.addEventListener('seeked', onSeeked, { once: true });
          try {
            video.currentTime = initialStartTime;
          } catch {
            video.removeEventListener('seeked', onSeeked);
            startPlayback();
          }
          return;
        }
        hasSeeked = true;
      }
      startPlayback();
    };

    const onPlayGuard = () => {
      if (
        !hasSeeked
        && Number.isFinite(video.duration)
        && initialStartTime > 0
        && initialStartTime < video.duration
        && Math.abs(video.currentTime - initialStartTime) > 1.5
      ) {
        hasSeeked = true;
        video.currentTime = initialStartTime;
      }
    };

    video.addEventListener('play', onPlayGuard);

    if (video.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA) {
      applySeek();
    } else {
      video.addEventListener('loadeddata', applySeek, { once: true });
      video.addEventListener('canplay', applySeek, { once: true });
    }

    return () => {
      cancelled = true;
      video.removeEventListener('play', onPlayGuard);
      video.removeEventListener('loadeddata', applySeek);
      video.removeEventListener('canplay', applySeek);
    };
  }, [initialStartTime]);

  return createPortal(
    <div
      aria-labelledby="mtl-film-title"
      aria-modal="true"
      className="mtl-film-overlay"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
      ref={modalRef}
      role="dialog"
      tabIndex={-1}
    >
      <h2 className="sr-only" id="mtl-film-title">More to life — Personal film</h2>
      <button aria-label="Close film" className="mtl-film-close" onClick={onClose} type="button">
        ×
      </button>

      <div className="mtl-film-frame">
        <video
          className="mtl-film-video"
          controls
          playsInline
          preload="auto"
          ref={videoRef}
          src={initialStartTime > 0 ? `${FILM_SRC}#t=${initialStartTime}` : FILM_SRC}
        />
      </div>
    </div>,
    document.body,
  );
}

interface MoreToLifeExperienceProps {
  onClose: () => void;
}

export function MoreToLifeExperience({ onClose }: MoreToLifeExperienceProps) {
  const scrollerRef = useRef<HTMLDivElement>(null);
  const runwayRef = useRef<HTMLDivElement>(null);
  const hikerWrapRef = useRef<HTMLDivElement>(null);
  const hikerFrameRefs = useRef<Array<HTMLImageElement | null>>([]);
  const landscapeRef = useRef<HTMLDivElement>(null);
  const bridgeStageRef = useRef<HTMLDivElement>(null);
  const introHeaderRef = useRef<HTMLDivElement>(null);
  const hudRef = useRef<HTMLDivElement>(null);
  const mistRef = useRef<HTMLDivElement>(null);
  const windRef = useRef<HTMLDivElement>(null);
  const deckStageRef = useRef<HTMLDivElement>(null);
  const deckHeaderRef = useRef<HTMLDivElement>(null);
  const polaroidRefs = useRef<Array<HTMLElement | null>>([]);
  const polaroidFanRef = useRef<HTMLDivElement>(null);
  const navRef = useRef<HTMLDivElement>(null);

  const [activeIndex, setActiveIndex] = useState(0);
  const [filmModal, setFilmModal] = useState<{ open: boolean; startTime: number }>({
    open: false,
    startTime: 0,
  });

  const touchStartXRef = useRef<number | null>(null);
  const activeIndexRef = useRef(activeIndex);
  const syncCardsRef = useRef<(() => void) | null>(null);

  useDialog(scrollerRef);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !filmModal.open) {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [filmModal.open, onClose]);

  useEffect(() => {
    activeIndexRef.current = activeIndex;
    syncCardsRef.current?.();
  }, [activeIndex]);

  const bridge = useMemo(() => buildBridgeGeometry(), []);

  const openFilm = useCallback((startTime = 0) => {
    setFilmModal({ open: true, startTime });
  }, []);

  const stepCard = useCallback((delta: number) => {
    setActiveIndex((current) => (current + delta + MEMORIES.length) % MEMORIES.length);
  }, []);

  useEffect(() => {
    const scroller = scrollerRef.current;
    const runway = runwayRef.current;
    if (!scroller || !runway) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) return;

    let rafId = 0;
    let targetProgress = 0;
    let smoothedProgress = 0;

    const readProgress = () => {
      const scrollable = Math.max(1, runway.offsetHeight - scroller.clientHeight);
      return clamp(scroller.scrollTop / scrollable, 0, 1);
    };

    const setHikerPose = (frameIndex: number) => {
      hikerFrameRefs.current.forEach((img, index) => {
        if (img) img.style.opacity = index === frameIndex ? '1' : '0';
      });
    };

    const positionPolaroids = (cardRisePhase: number, fanOutPhase: number) => {
      const riseEase = easeOutCubic(cardRisePhase);
      const fanEase = easeOutCubic(fanOutPhase);
      const current = activeIndexRef.current;
      const isWide = scroller.clientWidth >= 760;
      const spreadStep = isWide ? 156 : 106;
      const farSpread = isWide ? 260 : 155;

      if (polaroidFanRef.current) {
        polaroidFanRef.current.classList.toggle('is-interactive', fanOutPhase > 0.92);
      }

      polaroidRefs.current.forEach((el, idx) => {
        if (!el) return;
        const total = MEMORIES.length;
        let rel = idx - current;
        if (rel > total / 2) rel -= total;
        if (rel < -total / 2) rel += total;

        const isCenter = rel === 0;
        const absRel = Math.abs(rel);

        if (isCenter) {
          const y = (1 - riseEase) * 84;
          const s = 0.78 + riseEase * 0.22;
          const rot = (1 - riseEase) * -5;
          el.style.opacity = riseEase.toFixed(3);
          el.style.transform = `translate3d(-50%, calc(-50% + ${y.toFixed(1)}px), 0) rotate(${rot.toFixed(2)}deg) scale(${s.toFixed(3)})`;
          el.style.zIndex = '10';
        } else if (absRel === 1) {
          const dir = rel > 0 ? 1 : -1;
          const spreadX = dir * fanEase * spreadStep;
          const y = (1 - riseEase) * 90 + fanEase * 14;
          const rot = dir * fanEase * 10;
          const s = 0.76 + fanEase * 0.14;
          const opacity = clamp(fanEase * 1.1, 0, 1);
          el.style.opacity = opacity.toFixed(3);
          el.style.transform = `translate3d(calc(-50% + ${spreadX.toFixed(1)}px), calc(-50% + ${y.toFixed(1)}px), 0) rotate(${rot.toFixed(2)}deg) scale(${s.toFixed(3)})`;
          el.style.zIndex = '6';
        } else {
          const dir = rel > 0 ? 1 : -1;
          const spreadX = dir * fanEase * farSpread;
          const y = (1 - riseEase) * 96 + fanEase * 24;
          const rot = dir * fanEase * 15;
          const s = 0.72 + fanEase * 0.08;
          const opacity = fanEase * 0.45;
          el.style.opacity = opacity.toFixed(3);
          el.style.transform = `translate3d(calc(-50% + ${spreadX.toFixed(1)}px), calc(-50% + ${y.toFixed(1)}px), 0) rotate(${rot.toFixed(2)}deg) scale(${s.toFixed(3)})`;
          el.style.zIndex = '2';
        }
      });
    };

    const render = () => {
      smoothedProgress += (targetProgress - smoothedProgress) * 0.13;
      if (Math.abs(targetProgress - smoothedProgress) < 0.0004) {
        smoothedProgress = targetProgress;
      }

      const p = smoothedProgress;

      // Act boundaries:
      // 0.00 -> 0.50 : Hiker Suprim treks across the Nepali suspension bridge with backpack & trekking pole
      // 0.50 -> 0.74 : Trail crest leap into golden Himalayan mist
      // 0.58 -> 1.00 : Morph into real Suprim's 4 Polaroid memories & 0:48 film
      const hikePhase = clamp(p / 0.50, 0, 1);
      const leapPhase = clamp((p - 0.50) / 0.24, 0, 1);
      const dissolvePhase = clamp((p - 0.52) / 0.22, 0, 1);
      const cardRisePhase = clamp((p - 0.58) / 0.20, 0, 1);
      const fanOutPhase = clamp((p - 0.74) / 0.18, 0, 1);

      if (landscapeRef.current) {
        const zoom = 1 + hikePhase * 0.06 + easeInOutSine(dissolvePhase) * 0.22;
        const panY = hikePhase * -10 + dissolvePhase * 28;
        const opacity = 1 - easeInOutSine(dissolvePhase);
        const blur = dissolvePhase * 7;
        landscapeRef.current.style.transform = `translate3d(0, ${panY.toFixed(1)}px, 0) scale(${zoom.toFixed(4)})`;
        landscapeRef.current.style.opacity = opacity.toFixed(3);
        landscapeRef.current.style.filter = blur > 0.2 ? `blur(${blur.toFixed(2)}px)` : 'none';
      }

      if (bridgeStageRef.current) {
        const bridgeSway = p < 0.50 ? Math.sin(hikePhase * Math.PI * 12) * 1.6 : 0;
        const bridgeZoom = 1 + easeInOutSine(dissolvePhase) * 0.18;
        const bridgeDrop = easeInOutSine(dissolvePhase) * 44;
        const bridgeOpacity = 1 - easeInOutSine(clamp((p - 0.54) / 0.18, 0, 1));
        bridgeStageRef.current.style.transform = `translate3d(0, ${(bridgeSway + bridgeDrop).toFixed(1)}px, 0) scale(${bridgeZoom.toFixed(4)})`;
        bridgeStageRef.current.style.opacity = bridgeOpacity.toFixed(3);
      }

      if (hikerWrapRef.current) {
        let t: number;
        let offsetY = 0;
        let tiltDeg = 0;
        let scale = 1;
        let opacity = 1;

        if (p < 0.50) {
          // Steady purposeful mountain hike along the catenary suspension bridge planks
          t = 0.08 + hikePhase * 0.56;
          // 14 crisp stop-motion stride steps synced directly to distance walked
          const stepCycle = Math.floor(hikePhase * 18) % HIKER_FRAMES.length;
          setHikerPose(stepCycle);

          const bootBob = Math.abs(Math.sin(hikePhase * Math.PI * 9)) * -4.2;
          const slopeDeg = (Math.atan((244 * (1 - 2 * t)) / 1000) * 180) / Math.PI;
          offsetY = bootBob;
          tiltDeg = slopeDeg * 0.55;
          scale = 0.96 + hikePhase * 0.1;
        } else {
          // Hold open stride pose (frame 1) as he steps & leaps joyously off the Himalayan crest into the clouds
          setHikerPose(0);
          const hangtime = leapPhase < 0.55
            ? easeOutCubic(leapPhase / 0.55) * 0.55
            : 0.55 + Math.pow((leapPhase - 0.55) / 0.45, 1.35) * 0.45;
          t = 0.64 + easeOutCubic(leapPhase) * 0.12;
          const lift = Math.sin(clamp(hangtime / 0.72, 0, 1) * Math.PI) * -128;
          const dive = leapPhase > 0.48 ? Math.pow((leapPhase - 0.48) / 0.52, 2) * 118 : 0;
          offsetY = lift + dive;
          tiltDeg = leapPhase < 0.42
            ? -8 * Math.sin((leapPhase / 0.42) * Math.PI * 0.5)
            : -8 + ((leapPhase - 0.42) / 0.58) * 18;
          scale = 1.06 + easeInOutSine(leapPhase) * 0.44;
          const fadeOut = clamp((p - 0.58) / 0.18, 0, 1);
          opacity = 1 - easeInOutSine(fadeOut);
        }

        const deckPercentY = (bridgeDeckY(t) / 320) * 100;
        hikerWrapRef.current.style.left = `${(t * 100).toFixed(2)}%`;
        hikerWrapRef.current.style.top = `${deckPercentY.toFixed(2)}%`;
        hikerWrapRef.current.style.transform = `translate3d(-50%, calc(-92% + ${offsetY.toFixed(1)}px), 0) rotate(${tiltDeg.toFixed(2)}deg) scale(${scale.toFixed(3)})`;
        hikerWrapRef.current.style.opacity = opacity.toFixed(3);
      }

      if (introHeaderRef.current) {
        const fadeOut = clamp((p - 0.34) / 0.16, 0, 1);
        const rise = easeInOutSine(fadeOut) * -42;
        introHeaderRef.current.style.opacity = (1 - easeInOutSine(fadeOut)).toFixed(3);
        introHeaderRef.current.style.transform = `translate3d(0, ${rise.toFixed(1)}px, 0)`;
      }

      if (hudRef.current) {
        const hudFade = clamp((p - 0.42) / 0.14, 0, 1);
        hudRef.current.style.opacity = (1 - easeInOutSine(hudFade)).toFixed(3);
        hudRef.current.style.pointerEvents = hudFade > 0.65 ? 'none' : 'auto';
      }

      if (mistRef.current) {
        const mistPeak = Math.sin(clamp((p - 0.48) / 0.30, 0, 1) * Math.PI);
        mistRef.current.style.opacity = (mistPeak * 0.85).toFixed(3);
      }
      if (windRef.current) {
        const windPeak = Math.sin(clamp((p - 0.46) / 0.28, 0, 1) * Math.PI);
        windRef.current.style.opacity = (windPeak * 0.5).toFixed(3);
      }

      if (deckStageRef.current) {
        deckStageRef.current.style.pointerEvents = cardRisePhase > 0.5 ? 'auto' : 'none';
      }
      if (deckHeaderRef.current) {
        const headReveal = easeOutCubic(clamp((p - 0.70) / 0.16, 0, 1));
        deckHeaderRef.current.style.opacity = headReveal.toFixed(3);
        deckHeaderRef.current.style.transform = `translate3d(0, ${((1 - headReveal) * 26).toFixed(1)}px, 0)`;
      }
      if (navRef.current) {
        const navReveal = easeOutCubic(clamp((p - 0.78) / 0.14, 0, 1));
        navRef.current.style.opacity = navReveal.toFixed(3);
        navRef.current.style.transform = `translate3d(0, ${((1 - navReveal) * 16).toFixed(1)}px, 0)`;
      }

      positionPolaroids(cardRisePhase, fanOutPhase);

      if (Math.abs(targetProgress - smoothedProgress) > 0.0005) {
        rafId = window.requestAnimationFrame(render);
      } else {
        rafId = 0;
      }
    };

    syncCardsRef.current = () => {
      const p = smoothedProgress;
      positionPolaroids(clamp((p - 0.58) / 0.20, 0, 1), clamp((p - 0.74) / 0.18, 0, 1));
    };

    const schedule = () => {
      targetProgress = readProgress();
      if (rafId === 0) {
        rafId = window.requestAnimationFrame(render);
      }
    };

    schedule();
    scroller.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    return () => {
      syncCardsRef.current = null;
      scroller.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      if (rafId !== 0) window.cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <div
      aria-labelledby="mtl-chapter-title"
      aria-modal="true"
      className={`more-to-life-overlay ${filmModal.open ? 'is-film-open' : ''}`}
      ref={scrollerRef}
      role="dialog"
      tabIndex={-1}
    >
      <div className="mtl-topbar">
        <button className="mtl-back-pill" onClick={onClose} type="button">
          ← Back to Portfolio
        </button>
        <button aria-label="Close More to life" className="mtl-close-circle" onClick={onClose} type="button">
          ×
        </button>
      </div>

      <div className="more-to-life__runway" ref={runwayRef}>
        <div className="more-to-life__sticky">
          <div className="mtl-landscape" ref={landscapeRef}>
            <div className="mtl-sun-glow" aria-hidden="true" />
            <img
              alt=""
              aria-hidden="true"
              className="mtl-landscape__art"
              decoding="async"
              src="/img/himalayan-valley.jpg"
            />
          </div>

          <div className="mtl-intro-header" ref={introHeaderRef}>
            <p className="mtl-eyebrow">
              <span aria-hidden="true" className="mtl-eyebrow__rule" />
              OUTSIDE THE TERMINAL
              <span aria-hidden="true" className="mtl-eyebrow__rule" />
            </p>
            <h2 className="mtl-heading" id="mtl-chapter-title">
              There is more to <span className="mtl-heading__script">life.</span>
            </h2>
          </div>

          <div className="mtl-bridge-stage" ref={bridgeStageRef}>
            <svg
              aria-hidden="true"
              className="mtl-bridge-svg"
              fill="none"
              preserveAspectRatio="none"
              viewBox="0 0 1000 320"
            >
              <g className="mtl-bridge-hangers">
                {bridge.hangers.map((hanger, index) => (
                  <line
                    key={index}
                    stroke="#3b2f24"
                    strokeOpacity="0.65"
                    strokeWidth="1.25"
                    x1={hanger.x}
                    x2={hanger.x}
                    y1={hanger.y1}
                    y2={hanger.y2}
                  />
                ))}
              </g>

              <g className="mtl-prayer-flags">
                {bridge.flags.map((flag, index) => (
                  <g
                    key={index}
                    transform={`translate(${flag.x.toFixed(1)}, ${flag.y.toFixed(1)}) rotate(${flag.angle.toFixed(1)})`}
                  >
                    <path
                      className="mtl-prayer-flag"
                      d="M -7 0 L 7 0 L 6 19 L -8 18 Z"
                      fill={flag.color}
                      style={{ '--flag-delay': `${flag.delay.toFixed(2)}s` } as CSSProperties}
                    />
                  </g>
                ))}
              </g>

              <path d="M -12 88 Q 500 214 1012 88" stroke="#241c15" strokeWidth="2.8" />
              <path d="M -12 96 Q 500 222 1012 96" stroke="#3a2d22" strokeOpacity="0.7" strokeWidth="1.4" />

              <path d="M -12 148 Q 500 270 1012 148" stroke="#1e1712" strokeWidth="7.5" />
              <path d="M -12 145 Q 500 267 1012 145" stroke="#c97b2c" strokeWidth="2.2" />
              <g className="mtl-bridge-planks">
                {bridge.planks.map((plank, index) => (
                  <line
                    key={index}
                    stroke="#f4c98b"
                    strokeOpacity="0.55"
                    strokeWidth="1.5"
                    transform={`translate(${plank.x.toFixed(1)}, ${plank.y.toFixed(1)}) rotate(${plank.angle.toFixed(1)})`}
                    x1="0"
                    x2="0"
                    y1="-2.5"
                    y2="2.5"
                  />
                ))}
              </g>
            </svg>
          </div>

          <div className="mtl-runner-layer">
            <div
              aria-label="Claymation hiker Suprim with trekking backpack and walking stick crossing the Himalayan suspension bridge"
              className="mtl-hiker"
              ref={hikerWrapRef}
              role="img"
            >
              <span aria-hidden="true" className="mtl-hiker__shadow" />
              {HIKER_FRAMES.map((src, index) => (
                <img
                  alt=""
                  className="mtl-hiker__frame"
                  decoding="async"
                  key={src}
                  ref={(el) => {
                    hikerFrameRefs.current[index] = el;
                  }}
                  src={src}
                  style={{ opacity: index === 0 ? 1 : 0 }}
                />
              ))}
            </div>
          </div>

          <div aria-hidden="true" className="mtl-wind-lines" ref={windRef}>
            <span /><span /><span /><span /><span />
          </div>
          <div aria-hidden="true" className="mtl-golden-mist" ref={mistRef} />

          <div className="mtl-hud" ref={hudRef}>
            <span className="mtl-scroll-cue">
              <span aria-hidden="true" className="mtl-scroll-mouse">
                <i />
              </span>
              SCROLL TO HIKE THE TRAIL
            </span>
            <button
              className="mtl-play-pill mtl-play-pill--glass"
              onClick={() => openFilm(0)}
              type="button"
            >
              <span aria-hidden="true" className="mtl-play-icon">▶</span>
              Play film
              <span className="mtl-play-divider" aria-hidden="true" />
              <span className="mtl-play-duration">0:48</span>
            </button>
          </div>

          <div className="mtl-deck-stage" ref={deckStageRef}>
            <div className="mtl-deck-header" ref={deckHeaderRef}>
              <h3 className="mtl-heading mtl-heading--compact">
                More to <span className="mtl-heading__script">life.</span>
              </h3>
              <p className="mtl-deck-subtitle">
                Anyway, I&rsquo;m Suprim. This is what happens when I close my laptop.
              </p>
              <button
                className="mtl-play-pill mtl-play-pill--dark"
                onClick={() => openFilm(0)}
                type="button"
              >
                <span aria-hidden="true" className="mtl-play-icon">▶</span>
                Play film
                <span className="mtl-play-divider" aria-hidden="true" />
                <span className="mtl-play-duration">0:48</span>
              </button>
            </div>

            <div
              aria-label="Personal memory Polaroids from Suprim's film"
              className="mtl-polaroid-fan"
              onTouchEnd={(event) => {
                if (touchStartXRef.current === null) return;
                const delta = event.changedTouches[0].clientX - touchStartXRef.current;
                touchStartXRef.current = null;
                if (Math.abs(delta) > 40) stepCard(delta < 0 ? 1 : -1);
              }}
              onTouchStart={(event) => {
                touchStartXRef.current = event.touches[0].clientX;
              }}
              ref={polaroidFanRef}
            >
              {MEMORIES.map((memory, index) => {
                const isCurrent = index === activeIndex;
                return (
                  <article
                    aria-current={isCurrent ? 'true' : undefined}
                    className={`mtl-polaroid ${isCurrent ? 'is-center' : ''}`}
                    key={memory.id}
                    onClick={() => {
                      if (isCurrent) {
                        openFilm(memory.startTime);
                      } else {
                        setActiveIndex(index);
                      }
                    }}
                    onKeyDown={(event) => {
                      if (event.key === 'Enter' || event.key === ' ') {
                        event.preventDefault();
                        if (isCurrent) openFilm(memory.startTime);
                        else setActiveIndex(index);
                      } else if (event.key === 'ArrowRight') {
                        stepCard(1);
                      } else if (event.key === 'ArrowLeft') {
                        stepCard(-1);
                      }
                    }}
                    ref={(el) => {
                      polaroidRefs.current[index] = el;
                    }}
                    role="button"
                    tabIndex={0}
                  >
                    <div className="mtl-polaroid__photo">
                      <img
                        alt={memory.caption}
                        decoding="async"
                        loading="lazy"
                        src={memory.image}
                        style={{ objectPosition: memory.imagePosition ?? 'center' }}
                      />
                      <span className="mtl-polaroid__badge">
                        <span aria-hidden="true">▶</span> {memory.timestamp}
                      </span>
                    </div>
                    <p className="mtl-polaroid__caption">{memory.caption}</p>
                  </article>
                );
              })}
            </div>

            <div className="mtl-deck-nav" ref={navRef}>
              <button
                aria-label="Previous memory"
                className="mtl-nav-circle"
                onClick={() => stepCard(-1)}
                type="button"
              >
                ‹
              </button>
              <span aria-live="polite" className="mtl-nav-counter">
                {activeIndex + 1} / {MEMORIES.length}
              </span>
              <button
                aria-label="Next memory"
                className="mtl-nav-circle"
                onClick={() => stepCard(1)}
                type="button"
              >
                ›
              </button>
            </div>
          </div>
        </div>
      </div>

      {filmModal.open && (
        <FilmModal
          initialStartTime={filmModal.startTime}
          onClose={() => setFilmModal((prev) => ({ ...prev, open: false }))}
        />
      )}
    </div>
  );
}
