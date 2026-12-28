import { lazy, Suspense, useEffect, useRef, useState, type CSSProperties } from 'react';
import { ContactDispatch } from './ContactDispatch';
import { MattedVideo } from './MattedVideo';
import { BriefNote, EndorsementModal, ModalLayer, ProjectCaseStudy } from './PortfolioModals';
import { RevealOnScroll } from './RevealOnScroll';
import { ScrollFillRule } from './ScrollFillRule';
import { WordReveal } from './WordReveal';
import {
  CREDENTIALS_LIST,
  CYCLIST_FRAMES,
  ENDORSEMENTS,
  MENU_LINKS,
  MILESTONES,
  PERSONAL_CARDS,
  PROJECTS,
  STAGE_CHAPTER_RANGES,
  STAGE_HIKER_FRAMES,
  type Endorsement,
  type Project,
  type StageChapter,
} from '../data/portfolio';
import { useScrollProgress } from '../hooks/useScrollProgress';
import { primeVideosForScrubbing } from '../lib/video';
import './ScrollytellingPortfolio.css';

const MoreToLifeExperience = lazy(() => (
  import('./MoreToLifeChapter').then((module) => ({ default: module.MoreToLifeExperience }))
));

/** Build a smooth C1-continuous 3D rollercoaster cycling S-curve passing centered under every milestone medallion. */
function buildRollercoasterPath(width: number, height: number, nodeYs: number[]) {
  const cx = width * 0.5;
  const swing = Math.max(30, Math.min(width * 0.34, 88));
  const ys = nodeYs.length > 0
    ? nodeYs
    : Array.from({ length: MILESTONES.length }, (_, i) => ((i + 0.5) / MILESTONES.length) * height);

  const firstGap = ys.length > 1 ? ys[1] - ys[0] : height / Math.max(1, ys.length);
  const entryX = cx + swing * 0.58;
  const entryY = -12;
  let d = `M${entryX.toFixed(1)} ${entryY.toFixed(1)} C${(cx + swing * 0.62).toFixed(1)} ${(ys[0] * 0.45).toFixed(1)} ${(cx + swing * 0.72).toFixed(1)} ${(ys[0] - firstGap * 0.08).toFixed(1)} ${cx.toFixed(1)} ${ys[0].toFixed(1)}`;

  for (let i = 0; i < ys.length - 1; i += 1) {
    const y0 = ys[i];
    const y1 = ys[i + 1];
    const dy = y1 - y0;
    const side = i % 2 === 0 ? -1 : 1;
    const bx = cx + side * swing;
    const by = (y0 + y1) * 0.5;

    d += ` C${(cx + side * swing * 0.72).toFixed(1)} ${(y0 + dy * 0.08).toFixed(1)} ${bx.toFixed(1)} ${(by - dy * 0.3).toFixed(1)} ${bx.toFixed(1)} ${by.toFixed(1)}`;
    d += ` C${bx.toFixed(1)} ${(by + dy * 0.3).toFixed(1)} ${(cx + side * swing * 0.72).toFixed(1)} ${(y1 - dy * 0.08).toFixed(1)} ${cx.toFixed(1)} ${y1.toFixed(1)}`;
  }

  const lastY = ys[ys.length - 1];
  const lastGap = ys.length > 1 ? ys[ys.length - 1] - ys[ys.length - 2] : firstGap;
  const exitSide = (ys.length - 1) % 2 === 0 ? -1 : 1;
  const exitY = height + 8;
  d += ` C${(cx + exitSide * swing * 0.72).toFixed(1)} ${(lastY + lastGap * 0.08).toFixed(1)} ${(cx + exitSide * swing * 0.46).toFixed(1)} ${(lastY + (exitY - lastY) * 0.65).toFixed(1)} ${cx.toFixed(1)} ${exitY.toFixed(1)}`;

  return d;
}

const DEFAULT_TRAIL_WIDTH = 220;
const DEFAULT_TRAIL_HEIGHT = 860;
const DEFAULT_TRAIL_PATH = buildRollercoasterPath(DEFAULT_TRAIL_WIDTH, DEFAULT_TRAIL_HEIGHT, []);

function getInitialProjectFromUrl(): Project | null {
  if (typeof window === 'undefined') return null;
  const projectId = new URLSearchParams(window.location.search).get('project');
  if (!projectId) return null;
  return PROJECTS.find((item) => item.id === projectId) ?? null;
}

function syncProjectUrl(projectId: string | null) {
  if (typeof window === 'undefined') return;
  const url = new URL(window.location.href);
  if (projectId) {
    url.searchParams.set('project', projectId);
  } else {
    url.searchParams.delete('project');
  }
  window.history.replaceState(null, '', `${url.pathname}${url.search}${url.hash}`);
}

const MOBILE_CHAPTER_LABELS: Record<StageChapter, string> = {
  hero: '00 INTRO',
  works: '01 WORKS',
  journey: '02 JOURNEY',
  personal: '03 PERSONAL',
  contact: '04 CONTACT',
};

export function ScrollytellingPortfolio() {
  const videoStageRef = useRef<HTMLElement>(null);
  const heroSectionRef = useRef<HTMLElement>(null);
  const heroGreetingRef = useRef<HTMLParagraphElement>(null);
  const worksSectionRef = useRef<HTMLElement>(null);
  const journeySectionRef = useRef<HTMLElement>(null);
  const personalSectionRef = useRef<HTMLElement>(null);
  const contactSectionRef = useRef<HTMLElement>(null);
  const contactAsideRef = useRef<HTMLParagraphElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const targetTimeRef = useRef(0);
  const smoothedTimeRef = useRef(0);
  const journeyStageRef = useRef<HTMLDivElement>(null);
  const journeyListRef = useRef<HTMLDivElement>(null);
  const journeyRailRef = useRef<HTMLDivElement>(null);
  const milestoneDotRefs = useRef<Array<HTMLSpanElement | null>>([]);
  const journeyPathRef = useRef<SVGPathElement>(null);
  const [trailGeometry, setTrailGeometry] = useState({
    width: DEFAULT_TRAIL_WIDTH,
    height: DEFAULT_TRAIL_HEIGHT,
    d: DEFAULT_TRAIL_PATH,
  });
  const runnerRef = useRef<HTMLDivElement>(null);
  const runnerShadowRef = useRef<HTMLSpanElement>(null);
  const cyclistFrameRefs = useRef<Array<HTMLImageElement | null>>([]);
  const parachuteRef = useRef<HTMLVideoElement>(null);
  const parachuteMatteRef = useRef<HTMLVideoElement>(null);
  const parachuteCanvasRef = useRef<HTMLCanvasElement>(null);
  const credentialsRef = useRef<HTMLDivElement>(null);
  const runnerPositionRef = useRef({ x: 0, y: 0 });
  const [menuOpen, setMenuOpen] = useState(false);
  const menuToggleRef = useRef<HTMLButtonElement>(null);
  const [menuToggleRefs] = useState(() => [menuToggleRef]);
  const [videoPastHero, setVideoPastHero] = useState(false);
  const [mobileCompanionDocked, setMobileCompanionDocked] = useState(false);
  const [mobileCompanionMinimized, setMobileCompanionMinimized] = useState(false);
  const [greetingVisible, setGreetingVisible] = useState(true);
  const [stageChapter, setStageChapter] = useState<StageChapter>('hero');
  const stageChapterRef = useRef<StageChapter>('hero');
  const stageHikerFrameRefs = useRef<Array<HTMLImageElement | null>>([]);
  const [hoveredMilestone, setHoveredMilestone] = useState<number | null>(null);
  const [runnerFacing, setRunnerFacing] = useState<'left' | 'right'>('right');
  const [briefProject, setBriefProject] = useState<Project | null>(null);
  const [activeProject, setActiveProject] = useState<Project | null>(getInitialProjectFromUrl);
  const [selectedEndorsement, setSelectedEndorsement] = useState<Endorsement | null>(null);
  const [origin, setOrigin] = useState<'nepal' | 'portugal'>('nepal');
  const [moreToLifeOpen, setMoreToLifeOpen] = useState(false);
  const [heroVideoSrc] = useState(() => (
    window.matchMedia('(max-width: 640px)').matches ? '/media/clay-hd-cream.mp4' : '/media/clay-uhd-cream.mp4'
  ));
  const scheduleScrubRef = useRef<(() => void) | null>(null);
  const resolveStageRef = useRef<((scrollY: number) => { chapter: StageChapter; localProgress: number; time: number }) | null>(null);

  useScrollProgress(heroSectionRef, { progressMode: 'section' });
  useScrollProgress(worksSectionRef);
  useScrollProgress(personalSectionRef);
  useScrollProgress(contactSectionRef);

  useEffect(() => {
    const aside = contactAsideRef.current;
    if (!aside || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const observer = new IntersectionObserver(([entry]) => {
      aside.classList.toggle('is-typing', entry.isIntersecting);
    }, { threshold: 0.35 });

    observer.observe(aside);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const greeting = heroGreetingRef.current;
    if (!greeting || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const observer = new IntersectionObserver(([entry]) => {
      greeting.classList.toggle('is-in-view', entry.isIntersecting);
    }, { threshold: 0.1 });

    observer.observe(greeting);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const targets = Array.from(document.querySelectorAll<HTMLElement>('.section-glow-sweep'));
    if (targets.length === 0) return;

    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        entry.target.classList.toggle('is-sweeping', entry.isIntersecting);
      }
    }, { threshold: 0.25 });

    for (const target of targets) observer.observe(target);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    return primeVideosForScrubbing([video]);
  }, []);

  useEffect(() => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const resolveStage = (scrollY: number) => {
      const vh = window.innerHeight || 900;
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - vh);
      const clampedScroll = Math.max(0, Math.min(maxScroll, scrollY));
      const triggerOffset = vh * 0.42;

      const sectionStart = (el: HTMLElement | null, fallbackRatio: number) => {
        if (!el) return maxScroll * fallbackRatio;
        return Math.max(0, el.getBoundingClientRect().top + window.scrollY - triggerOffset);
      };

      const y0 = 0;
      const y1 = Math.max(y0 + 1, sectionStart(worksSectionRef.current, 0.16));
      const y2 = Math.max(y1 + 1, sectionStart(journeySectionRef.current, 0.38));
      const y3 = Math.max(y2 + 1, sectionStart(personalSectionRef.current, 0.64));
      const y4 = Math.max(y3 + 1, sectionStart(contactSectionRef.current, 0.82));
      const y5 = Math.max(y4 + 1, maxScroll);

      const segments: ReadonlyArray<{ chapter: StageChapter; start: number; end: number }> = [
        { chapter: 'hero', start: y0, end: y1 },
        { chapter: 'works', start: y1, end: y2 },
        { chapter: 'journey', start: y2, end: y3 },
        { chapter: 'personal', start: y3, end: y4 },
        { chapter: 'contact', start: y4, end: y5 },
      ];

      const active = segments.find((seg) => clampedScroll <= seg.end) ?? segments[segments.length - 1];
      const localProgress = Math.max(
        0,
        Math.min(1, (clampedScroll - active.start) / Math.max(1, active.end - active.start)),
      );
      const range = STAGE_CHAPTER_RANGES[active.chapter];
      return {
        chapter: active.chapter,
        localProgress,
        time: range.from + (range.to - range.from) * localProgress,
      };
    };

    resolveStageRef.current = resolveStage;

    let frame = 0;
    let initialized = false;
    let lastTimestamp = 0;

    const scrub = (timestamp: number) => {
      frame = 0;
      const video = videoRef.current;
      if (reducedMotion || !video) return;

      if (video.readyState < HTMLMediaElement.HAVE_METADATA) {
        frame = window.requestAnimationFrame(scrub);
        return;
      }

      const availableTime = Math.max(0, video.duration - 0.01);
      const desiredTime = Math.min(targetTimeRef.current, availableTime);
      if (!initialized) {
        smoothedTimeRef.current = desiredTime;
        lastTimestamp = timestamp;
        initialized = true;
      }

      const dt = Math.min(0.05, Math.max(0.001, (timestamp - lastTimestamp) / 1000));
      lastTimestamp = timestamp;
      const alpha = 1 - Math.exp(-dt * 11);
      smoothedTimeRef.current += (desiredTime - smoothedTimeRef.current) * alpha;

      const remaining = Math.abs(desiredTime - smoothedTimeRef.current);
      if (remaining < 0.004) {
        smoothedTimeRef.current = desiredTime;
      }

      if (!video.seeking && Math.abs(smoothedTimeRef.current - video.currentTime) > 0.016) {
        video.currentTime = smoothedTimeRef.current;
      }

      if (remaining >= 0.004 || Math.abs(desiredTime - video.currentTime) > 0.018) {
        frame = window.requestAnimationFrame(scrub);
      }
    };

    const scheduleScrub = () => {
      if (reducedMotion || frame !== 0) return;
      lastTimestamp = performance.now();
      frame = window.requestAnimationFrame(scrub);
    };

    scheduleScrubRef.current = scheduleScrub;

    const updateTarget = () => {
      const stage = resolveStage(window.scrollY);
      const heroBounds = heroSectionRef.current?.getBoundingClientRect();
      if (!reducedMotion) {
        targetTimeRef.current = stage.time;
        scheduleScrub();
      }
      if (stage.chapter !== stageChapterRef.current) {
        stageChapterRef.current = stage.chapter;
        setStageChapter(stage.chapter);
      }
      const activeHikerFrame = reducedMotion
        ? 0
        : Math.floor(stage.localProgress * 10) % STAGE_HIKER_FRAMES.length;
      stageHikerFrameRefs.current.forEach((img, index) => {
        if (img) img.style.opacity = index === activeHikerFrame ? '1' : '0';
      });
      const stageBounds = videoStageRef.current?.getBoundingClientRect();
      setVideoPastHero(Boolean(heroBounds && heroBounds.bottom <= window.innerHeight * 0.36));
      setMobileCompanionDocked(Boolean(stageBounds && stageBounds.bottom <= -12));
      setGreetingVisible(Boolean(heroBounds && heroBounds.bottom > 0));
    };

    const videoEl = videoRef.current;
    const onVideoReady = () => scheduleScrub();

    updateTarget();
    window.addEventListener('scroll', updateTarget, { passive: true });
    window.addEventListener('resize', updateTarget);
    videoEl?.addEventListener('loadedmetadata', onVideoReady);
    videoEl?.addEventListener('seeked', onVideoReady);
    return () => {
      scheduleScrubRef.current = null;
      resolveStageRef.current = null;
      window.removeEventListener('scroll', updateTarget);
      window.removeEventListener('resize', updateTarget);
      videoEl?.removeEventListener('loadedmetadata', onVideoReady);
      videoEl?.removeEventListener('seeked', onVideoReady);
      if (frame !== 0) window.cancelAnimationFrame(frame);
    };
  }, []);

  useEffect(() => {
    const rail = journeyRailRef.current;
    const journeyList = journeyListRef.current;
    if (!rail || !journeyList) return;

    const measureTrail = () => {
      const railRect = rail.getBoundingClientRect();
      if (railRect.width < 10 || railRect.height < 10) return;
      const nodeYs = milestoneDotRefs.current
        .map((dot) => {
          if (!dot) return null;
          const rect = dot.getBoundingClientRect();
          return rect.top + rect.height * 0.5 - railRect.top;
        })
        .filter((y): y is number => y !== null);

      const width = Math.round(railRect.width);
      const height = Math.round(railRect.height);
      const d = buildRollercoasterPath(width, height, nodeYs);
      setTrailGeometry((prev) => (
        prev.width === width && prev.height === height && prev.d === d
          ? prev
          : { width, height, d }
      ));
    };

    const resizeObserver = new ResizeObserver(measureTrail);
    resizeObserver.observe(rail);
    resizeObserver.observe(journeyList);
    window.addEventListener('resize', measureTrail);
    measureTrail();
    return () => {
      resizeObserver.disconnect();
      window.removeEventListener('resize', measureTrail);
    };
  }, []);

  useEffect(() => {
    const journeySection = journeySectionRef.current;
    const journeyStage = journeyStageRef.current;
    const journeyList = journeyListRef.current;
    const path = journeyPathRef.current;
    const runner = runnerRef.current;
    const runnerShadow = runnerShadowRef.current;
    const parachute = parachuteRef.current;
    const parachuteMatte = parachuteMatteRef.current;
    const parachuteCanvas = parachuteCanvasRef.current;
    const credentials = credentialsRef.current;
    if (!journeySection || !journeyStage || !journeyList || !path || !runner || !parachute || !parachuteMatte || !parachuteCanvas || !credentials) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let frame = 0;
    let trailDir: 'left' | 'right' = 'left';
    let lastFacing: 'left' | 'right' = 'left';

    const getScrollProgress = () => {
      const bounds = journeyList.getBoundingClientRect();
      const readingPosition = window.innerHeight * 0.52;
      return bounds.height > 0
        ? Math.max(0, Math.min(1, (readingPosition - bounds.top) / bounds.height))
        : 0;
    };

    const seekToProgress = (video: HTMLVideoElement, targetProgress: number) => {
      if (
        video.readyState < HTMLMediaElement.HAVE_METADATA
        || video.seeking
        || !Number.isFinite(video.duration)
      ) return;
      const targetTime = Math.max(0, video.duration - 0.01) * targetProgress;
      if (Math.abs(video.currentTime - targetTime) > 0.04) {
        video.currentTime = targetTime;
      }
    };

    const updateCharacters = () => {
      frame = 0;
      const listBounds = journeyList.getBoundingClientRect();
      const readingPosition = window.innerHeight * 0.52;
      const progress = getScrollProgress();
      const stageBounds = journeyStage.getBoundingClientRect();
      const pathBounds = path.ownerSVGElement?.getBoundingClientRect();
      const credentialsBounds = credentials.getBoundingClientRect();
      const pathLength = path.getTotalLength();
      if (!pathBounds || pathBounds.width === 0 || pathBounds.height === 0 || stageBounds.width === 0 || pathLength <= 0) return;

      const scaleX = pathBounds.width / Math.max(1, trailGeometry.width);
      const scaleY = pathBounds.height / Math.max(1, trailGeometry.height);

      const entryPt = path.getPointAtLength(0);
      const entryNextPt = path.getPointAtLength(Math.min(18, pathLength * 0.025));
      const trailStartX = pathBounds.left - stageBounds.left + entryPt.x * scaleX;
      const trailStartY = pathBounds.top - stageBounds.top + entryPt.y * scaleY;
      const entryDxPx = (entryNextPt.x - entryPt.x) * scaleX;
      const entryDyPx = (entryNextPt.y - entryPt.y) * scaleY;
      const entryDir: 'left' | 'right' = entryDxPx < 0 ? 'left' : 'right';
      const entrySlopeDeg = Math.max(-22, Math.min(22, Math.atan2(entryDyPx, Math.max(24, Math.abs(entryDxPx))) * (180 / Math.PI) * 0.36)) * (entryDir === 'right' ? 1 : -1);
      const engineeringWord = journeySection.querySelector<HTMLElement>('[data-word="Engineering"]');

      // True projectile launch from "ing" of "Engineering" onto the first trail curve:
      // x(t) = x0 + dx * t,  y(t) = y0 + vy0 * t + 0.5 * g * t^2
      if (!reducedMotion && engineeringWord && readingPosition < listBounds.top) {
        const engRect = engineeringWord.getBoundingClientRect();
        const launchX = engRect.left + engRect.width * 0.86 - stageBounds.left;
        const launchY = engRect.top + engRect.height * 0.25 - stageBounds.top;
        const launchTriggerY = engRect.top + engRect.height * 0.42;
        const jumpSpan = Math.max(120, listBounds.top - launchTriggerY);
        const t = Math.max(0, Math.min(1, (readingPosition - launchTriggerY) / jumpSpan));

        const dx = trailStartX - launchX;
        const dy = trailStartY - launchY;
        const jumpDir: 'left' | 'right' = dx >= 0 ? 'right' : 'left';
        const dirSign = jumpDir === 'right' ? 1 : -1;

        trailDir = jumpDir;
        if (trailDir !== lastFacing) {
          lastFacing = trailDir;
          setRunnerFacing(trailDir);
        }

        // Initial upward bunny-hop impulse vy0 (< 0 is up), with constant downward gravity g = 2*(dy - vy0)
        const vy0 = -Math.max(38, Math.min(72, Math.abs(dx) * 0.36));
        const halfG = dy - vy0;
        const x = launchX + dx * t;
        const y = launchY + vy0 * t + halfG * t * t;

        // Instantaneous velocity vector (vx, vy) along the parabola
        const vx = Math.max(45, Math.abs(dx));
        const vy = vy0 + 2 * halfG * t;
        const flightAngleDeg = Math.max(-16, Math.min(24, Math.atan2(vy, vx) * (180 / Math.PI) * 0.44)) * dirSign;

        // Blend smoothly from level perch (0 deg at t=0) -> velocity tangent -> trail entry slope at t=1
        const takeoffBlend = Math.min(1, t / 0.12);
        const landingBlend = t > 0.82 ? (t - 0.82) / 0.18 : 0;
        const smoothedLanding = landingBlend * landingBlend * (3 - 2 * landingBlend);
        const rawPitch = flightAngleDeg * takeoffBlend;
        const targetLandingPitch = jumpDir === entryDir ? entrySlopeDeg : Math.abs(entrySlopeDeg) * dirSign;
        const pitchDeg = rawPitch + (targetLandingPitch - rawPitch) * smoothedLanding;

        const airFrame = t <= 0.01
          ? 0
          : Math.floor(t * CYCLIST_FRAMES.length) % CYCLIST_FRAMES.length;
        cyclistFrameRefs.current.forEach((img, idx) => {
          if (img) img.style.opacity = idx === airFrame ? '1' : '0';
        });

        // Shadow lifts away smoothly while airborne (0 -> peak -> 1)
        const airHeightNorm = Math.sin(Math.PI * t);
        runnerPositionRef.current = { x, y };
        path.style.strokeDashoffset = '1';
        runner.style.opacity = '1';
        runner.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) translate(-50%, -91%) rotateZ(${pitchDeg.toFixed(1)}deg)`;
        if (runnerShadow) {
          runnerShadow.style.opacity = String(Math.max(0, 1 - airHeightNorm * 1.15).toFixed(2));
          runnerShadow.style.transform = `translateX(-50%) scale(${(1 - airHeightNorm * 0.55).toFixed(2)})`;
        }
        parachuteCanvas.style.opacity = '0';
        return;
      }

      if (runnerShadow) {
        runnerShadow.style.opacity = '1';
        runnerShadow.style.transform = 'translateX(-50%) scale(1)';
      }

      path.style.strokeDashoffset = String(1 - progress);
      const dist = progress * pathLength;
      const lookahead = Math.min(14, pathLength * 0.015);
      const point = path.getPointAtLength(dist);
      const prevPt = path.getPointAtLength(Math.max(0, dist - lookahead));
      const nextPt = path.getPointAtLength(Math.min(pathLength, dist + lookahead));

      const x = pathBounds.left - stageBounds.left + point.x * scaleX;
      const y = pathBounds.top - stageBounds.top + point.y * scaleY;
      runnerPositionRef.current = { x, y };

      // Follow exact screen-space 3D rollercoaster curve tangent for facing & banking
      const dxPx = (nextPt.x - prevPt.x) * scaleX;
      const dyPx = (nextPt.y - prevPt.y) * scaleY;
      if (Math.abs(dxPx) > 1.5) {
        trailDir = dxPx < 0 ? 'left' : 'right';
      }
      if (trailDir !== lastFacing) {
        lastFacing = trailDir;
        setRunnerFacing(trailDir);
      }

      // Sync 4-frame pedaling directly to trail distance traveled
      const pedalIndex = Math.floor(progress * 42) % CYCLIST_FRAMES.length;
      cyclistFrameRefs.current.forEach((img, idx) => {
        if (img) img.style.opacity = idx === pedalIndex ? '1' : '0';
      });

      const horizRatio = Math.max(-1, Math.min(1, dxPx / Math.max(1, Math.hypot(dxPx, dyPx))));
      const turnY = (1 - Math.abs(horizRatio)) * (trailDir === 'right' ? 20 : -20);
      const rawSlopeDeg = Math.atan2(dyPx, Math.max(24, Math.abs(dxPx))) * (180 / Math.PI);
      const slopeLean = Math.max(-22, Math.min(22, rawSlopeDeg * 0.36)) * (trailDir === 'right' ? 1 : -1);
      const trailBounce = reducedMotion ? 0 : Math.abs(Math.sin(progress * Math.PI * 26)) * -2;
      const landU = progress / 0.045;
      const landSquash = !reducedMotion && progress < 0.045
        ? Math.sin(landU * Math.PI) * (1 - landU * 0.4) * 0.11
        : 0;
      const scaleTransform = landSquash > 0.001
        ? ` scale(${(1 + landSquash * 0.6).toFixed(3)}, ${(1 - landSquash).toFixed(3)})`
        : '';

      runner.style.transform = `translate3d(${x.toFixed(1)}px, ${(y + trailBounce).toFixed(1)}px, 0) translate(-50%, -91%) perspective(520px) rotateY(${turnY.toFixed(1)}deg) rotateZ(${slopeLean.toFixed(1)}deg)${scaleTransform}`;

      if (reducedMotion) {
        runner.style.opacity = '1';
        parachuteCanvas.style.opacity = '0';
        return;
      }

      const pathEnd = path.getPointAtLength(pathLength);
      const pathEndY = pathBounds.top - stageBounds.top + pathEnd.y * scaleY;
      const credentialsLineY = credentialsBounds.top - stageBounds.top;
      const parachuteStartY = pathEndY + 18;
      const parachuteEndY = credentialsLineY - parachuteCanvas.getBoundingClientRect().height / 2;
      const absoluteStartY = stageBounds.top + parachuteStartY;
      const absoluteEndY = stageBounds.top + parachuteEndY;
      const distance = Math.max(1, absoluteEndY - absoluteStartY);
      const rawParachuteProgress = (readingPosition - absoluteStartY) / distance;
      const parachuteProgress = Math.max(0, Math.min(1, rawParachuteProgress));
      const parachuteY = parachuteStartY + (parachuteEndY - parachuteStartY) * parachuteProgress;
      const handoffProgress = Math.max(0, Math.min(1, rawParachuteProgress / 0.05));

      parachuteCanvas.style.transform = `translate3d(${x}px, ${parachuteY}px, 0) translate(-50%, -50%)`;
      parachuteCanvas.style.opacity = rawParachuteProgress >= 0 && rawParachuteProgress <= 1
        ? String(handoffProgress)
        : '0';
      runner.style.opacity = rawParachuteProgress >= 0
        ? String(1 - handoffProgress)
        : '1';
      seekToProgress(parachute, parachuteProgress);
      seekToProgress(parachuteMatte, parachuteProgress);
    };

    const scheduleUpdate = () => {
      if (frame === 0) frame = window.requestAnimationFrame(updateCharacters);
    };

    const resizeObserver = new ResizeObserver(scheduleUpdate);
    resizeObserver.observe(journeyStage);
    resizeObserver.observe(journeyList);
    resizeObserver.observe(credentials);
    window.addEventListener('scroll', scheduleUpdate, { passive: true });
    window.addEventListener('resize', scheduleUpdate);
    parachute.addEventListener('seeked', scheduleUpdate);
    parachuteMatte.addEventListener('seeked', scheduleUpdate);
    parachute.addEventListener('loadedmetadata', scheduleUpdate);
    parachuteMatte.addEventListener('loadedmetadata', scheduleUpdate);
    updateCharacters();
    return () => {
      resizeObserver.disconnect();
      window.removeEventListener('scroll', scheduleUpdate);
      window.removeEventListener('resize', scheduleUpdate);
      parachute.removeEventListener('seeked', scheduleUpdate);
      parachuteMatte.removeEventListener('seeked', scheduleUpdate);
      parachute.removeEventListener('loadedmetadata', scheduleUpdate);
      parachuteMatte.removeEventListener('loadedmetadata', scheduleUpdate);
      if (frame !== 0) window.cancelAnimationFrame(frame);
    };
  }, [trailGeometry]);

  const openProject = (project: Project) => {
    setActiveProject(project);
    syncProjectUrl(project.id);
  };

  const closeProject = () => {
    setActiveProject(null);
    syncProjectUrl(null);
    const stage = resolveStageRef.current?.(window.scrollY);
    if (stage) {
      targetTimeRef.current = stage.time;
      scheduleScrubRef.current?.();
    }
  };

  useEffect(() => {
    if (!menuOpen && !briefProject && !activeProject && !selectedEndorsement) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMenuOpen(false);
        setBriefProject(null);
        if (activeProject) {
          setActiveProject(null);
          syncProjectUrl(null);
        }
        setSelectedEndorsement(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [menuOpen, briefProject, activeProject, selectedEndorsement]);

  const menuToggle = (
    <div className="floating-nav-controls">
      {!menuOpen && (
        <a
          aria-label="Open Suprim Tamang CV PDF"
          className="nav-cv-link"
          href="/Suprim_Tamang_CV.pdf"
          rel="noreferrer"
          target="_blank"
        >
          CV <span aria-hidden="true">↗</span>
        </a>
      )}
      <button
        ref={menuToggleRef}
        aria-expanded={menuOpen}
        aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
        className={`menu-toggle ${menuOpen ? 'is-open' : ''}`}
        onClick={() => setMenuOpen((open) => !open)}
        type="button"
      >
        <span /><span />
      </button>
    </div>
  );

  const goToChapter = (id: string, block: ScrollLogicalPosition = 'start') => {
    setMenuOpen(false);
    // Wait for the menu to unmount so the scroll lock is released first.
    window.requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block }));
  };

  const openMoreToLifeFromMenu = () => {
    setMenuOpen(false);
    window.requestAnimationFrame(() => setMoreToLifeOpen(true));
  };

  const syncVideoToProjectScroll = (scrollTop: number) => {
    const worksRange = STAGE_CHAPTER_RANGES.works;
    const ratio = Math.max(0, Math.min(1, scrollTop / Math.max(1, window.innerHeight * 2.2)));
    targetTimeRef.current = worksRange.from + (worksRange.to - worksRange.from) * ratio;
    scheduleScrubRef.current?.();
  };

  const engageMilestone = (index: number, element: HTMLElement) => {
    setHoveredMilestone(index);
    const stageBounds = journeyStageRef.current?.getBoundingClientRect();
    if (!stageBounds) return;
    const milestoneBounds = element.getBoundingClientRect();
    const milestoneCenter = milestoneBounds.left + milestoneBounds.width / 2;
    const runnerCenter = stageBounds.left + runnerPositionRef.current.x;
    setRunnerFacing(milestoneCenter < runnerCenter ? 'left' : 'right');
  };

  const releaseMilestone = () => {
    setHoveredMilestone(null);
  };

  const hasOpenOverlay = Boolean(menuOpen || briefProject || activeProject || selectedEndorsement || moreToLifeOpen);

  return (
    <div className="portfolio-shell">
      <aside aria-label="Claymation video" className={`video-stage ${videoPastHero ? 'is-scrolled' : ''} ${greetingVisible ? '' : 'is-greeting-hidden'}`} ref={videoStageRef}>
        <div aria-hidden="true" className="hero-prayer-flags">
          <img
            alt=""
            className="hero-prayer-flags__img"
            decoding="async"
            fetchPriority="high"
            src="/img/hero-prayer-flags.png"
          />
        </div>
        <div className="hero-welcome">
          <img
            alt=""
            aria-hidden="true"
            className="hero-mountain__img"
            decoding="async"
            fetchPriority="high"
            src="/img/hero-himalaya.png"
          />
          <p aria-label="Hi, Namaste, Olá" className="hero-greeting video-stage__greeting" ref={heroGreetingRef}>
            <span className="hero-greeting__word hero-greeting__word--hi">
              <span className="hero-greeting__text">Hi</span>
              <span aria-hidden="true" className="hero-greeting__meta">EN</span>
            </span>
            <span aria-hidden="true" className="hero-greeting__sep">✦</span>
            <span className="hero-greeting__word hero-greeting__word--namaste">
              <span className="hero-greeting__text">Namaste</span>
              <span aria-hidden="true" className="hero-greeting__meta">नमस्ते</span>
            </span>
            <span aria-hidden="true" className="hero-greeting__sep">✦</span>
            <span className="hero-greeting__word hero-greeting__word--ola">
              <span className="hero-greeting__text">Olá</span>
              <span aria-hidden="true" className="hero-greeting__meta">PT</span>
            </span>
          </p>
        </div>
        <div
          className={`video-stage__actor ${mobileCompanionDocked ? 'is-docked' : ''} ${mobileCompanionMinimized ? 'is-minimized' : ''} ${hasOpenOverlay ? 'is-modal-hidden' : ''}`}
        >
          <video
            aria-label="Clay animation of Suprim"
            className={`video-stage__video ${stageChapter === 'personal' ? 'is-dimmed' : ''}`}
            disablePictureInPicture
            disableRemotePlayback
            muted
            playsInline
            poster="/media/clay-poster-cream.jpg"
            preload="auto"
            ref={videoRef}
            src={heroVideoSrc}
          />
          <div
            aria-hidden={stageChapter !== 'personal'}
            className={`video-stage__hiker ${stageChapter === 'personal' ? 'is-active' : ''}`}
          >
            <svg aria-hidden="true" className="video-stage__hiker-ridge" fill="none" viewBox="0 0 420 120">
              <path
                d="M16 106 L82 46 L128 74 L198 18 L266 68 L322 36 L404 106"
                stroke="rgba(203, 120, 29, 0.22)"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
              />
              <path
                d="M52 106 L124 58 L168 82 L242 32 L308 78 L368 106"
                fill="rgba(229, 152, 56, 0.08)"
              />
            </svg>
            <span aria-hidden="true" className="video-stage__hiker-shadow" />
            <div className="video-stage__hiker-sprite">
              {STAGE_HIKER_FRAMES.map((src, index) => (
                <img
                  alt={index === 0 ? 'Claymation Suprim wearing a trekking backpack and holding a walking stick' : ''}
                  className="video-stage__hiker-frame"
                  decoding="async"
                  key={src}
                  loading={stageChapter === 'journey' || stageChapter === 'personal' ? 'eager' : 'lazy'}
                  ref={(el) => {
                    stageHikerFrameRefs.current[index] = el;
                  }}
                  src={src}
                  style={{ opacity: index === 0 ? 1 : 0 }}
                />
              ))}
            </div>
          </div>
          {mobileCompanionDocked && !mobileCompanionMinimized && (
            <>
              <button
                aria-label="Minimize clay companion"
                className="video-stage__companion-toggle"
                onClick={() => setMobileCompanionMinimized(true)}
                type="button"
              >
                <svg aria-hidden="true" fill="none" height="10" stroke="currentColor" strokeLinecap="round" strokeWidth="2.2" viewBox="0 0 12 12" width="10">
                  <path d="M2.5 6h7" />
                </svg>
              </button>
              <span aria-hidden="true" className="video-stage__companion-badge">
                {MOBILE_CHAPTER_LABELS[stageChapter]}
              </span>
            </>
          )}
          {mobileCompanionDocked && mobileCompanionMinimized && (
            <button
              aria-label="Expand clay companion"
              className="video-stage__companion-expand"
              onClick={() => setMobileCompanionMinimized(false)}
              type="button"
            />
          )}
        </div>
        <span className="video-stage__caption">A SMALL CLAY SELF-PORTRAIT <i /> LISBON, PT</span>
      </aside>

      <main className="portfolio-story">
        <section className="story-section story-hero" id="chapter-hero" ref={heroSectionRef}>
          <div className="section-index"><strong className="hero-wordmark hero-section-wordmark">Suprim Tamang</strong><span>SCROLL TO EXPLORE ↓</span></div>
          <div className="hero-copy">
            <div className="hero-introduction">
              <div className="hero-main-copy">
                <h1><span>I love to <em>engineer</em></span><span><em>secure</em> systems &amp;</span><span>build tools people</span><span>actually <em>use.</em></span></h1>
                <ScrollFillRule />
                <p className="hero-subtitle">
                  CS &amp; systems engineer in Lisbon — crafting AdSecOps tooling, admissions platforms, and community products.
                </p>
                <div className="hero-cta-row">
                  <button
                    className="hero-cta hero-cta--primary"
                    onClick={() => goToChapter('chapter-works')}
                    type="button"
                  >
                    Selected Work <span aria-hidden="true">↓</span>
                  </button>
                  <button
                    className="hero-cta hero-cta--ghost"
                    onClick={() => goToChapter('contact-panel', 'end')}
                    type="button"
                  >
                    Get in Touch <span aria-hidden="true">→</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="story-section story-works" id="chapter-works" ref={worksSectionRef}>
          <WordReveal className="section-title" text="Works" suffix="." />
          <ScrollFillRule />
          <div className="section-index"><span className="section-glow-sweep">01 / SELECTED WORK</span><span>{String(PROJECTS.length).padStart(2, '0')} PROJECTS</span></div>
          <div className="project-list">
            {PROJECTS.map((project) => (
              <article className="project-row" key={project.id}>
                <div className="project-row__body">
                  <div className="project-row__meta">
                    <span className="project-row__badge">{project.highlight}</span>
                    <span className="project-row__year">{project.year}</span>
                  </div>
                  <h3>
                    <button type="button" onClick={() => openProject(project)}>
                      <svg aria-hidden="true" width="27" height="22" viewBox="0 0 27 22">
                        <path fill="#cb781d" d="M1 4Q1 1 4 1H10L14 5H23Q26 5 26 8V18Q26 21 23 21H4Q1 21 1 18Z" />
                        <rect x="3" y="6" width="21" height="12" rx="1" fill="#fff5df" />
                        <rect x="1" y="8" width="25" height="13" rx="3" fill="var(--clay-amber)" />
                      </svg>
                      {project.title}
                    </button>
                  </h3>
                  <p>{project.summary}</p>
                  <span className="project-row__stack">{project.stack}</span>
                  <div className="project-actions">
                    <button type="button" aria-label={`View case study for ${project.title}`} onClick={() => openProject(project)}>
                      View case study <span aria-hidden="true">↗</span>
                    </button>
                    <button type="button" aria-label={`Read brief for ${project.title}`} onClick={() => setBriefProject(project)}>
                      Read brief
                    </button>
                  </div>
                </div>
                <button
                  aria-label={`Open ${project.title} case study preview`}
                  className={`project-row__thumb project-row__thumb--${project.previewFit}`}
                  onClick={() => openProject(project)}
                  type="button"
                >
                  <img
                    alt={project.previewAlt}
                    decoding="async"
                    loading="lazy"
                    src={project.previewImage}
                  />
                </button>
              </article>
            ))}
          </div>
        </section>

        <section className="story-section story-journey" id="chapter-journey" ref={journeySectionRef}>
          <div className="section-index"><span className="section-glow-sweep">02 / THE LONG WAY ROUND</span><span>NEPAL ↔ PORTUGAL</span></div>
          <WordReveal className="section-title" text={'The Engineering\nJourney'} suffix="." />
          <ScrollFillRule />
          <div className="journey-stage" ref={journeyStageRef}>
            <div
              className="journey-list"
              ref={journeyListRef}
              style={{ '--milestone-count': MILESTONES.length } as CSSProperties}
            >
              <div aria-hidden="true" className="journey-rail" ref={journeyRailRef}>
                <svg
                  className="journey-list__path"
                  fill="none"
                  overflow="visible"
                  viewBox={`0 0 ${trailGeometry.width} ${trailGeometry.height}`}
                >
                  <defs>
                    <filter id="clay-trail-shadow" x="-30%" y="-10%" width="160%" height="120%">
                      <feGaussianBlur stdDeviation="5.5" />
                    </filter>
                    <linearGradient id="clay-trail-wall" x1="0%" y1="0%" x2="100%" y2="0%">
                      <stop offset="0%" stopColor="#5a2e11" />
                      <stop offset="50%" stopColor="#80471f" />
                      <stop offset="100%" stopColor="#552a0e" />
                    </linearGradient>
                    <linearGradient id="clay-trail-rim" x1="0%" y1="0%" x2="100%" y2="0%">
                      <stop offset="0%" stopColor="#df8c42" />
                      <stop offset="50%" stopColor="#ca7229" />
                      <stop offset="100%" stopColor="#e8a15c" />
                    </linearGradient>
                    <linearGradient id="clay-trail-bed" x1="0%" y1="0%" x2="100%" y2="0%">
                      <stop offset="0%" stopColor="#c97a37" />
                      <stop offset="50%" stopColor="#dd9754" />
                      <stop offset="100%" stopColor="#ba6c2b" />
                    </linearGradient>
                    <linearGradient id="clay-trail-glow" x1="0%" y1="0%" x2="0%" y2="100%">
                      <stop offset="0%" stopColor="#fff3dc" />
                      <stop offset="100%" stopColor="#f9cf8d" />
                    </linearGradient>
                  </defs>
                  {/* 1. Ambient cast shadow on warm cream paper */}
                  <path
                    className="journey-list__shadow"
                    d={trailGeometry.d}
                    filter="url(#clay-trail-shadow)"
                    transform="translate(4, 14)"
                  />
                  {/* 2. Deep 3D extruded walnut/clay underside wall */}
                  <path
                    className="journey-list__wall-deep"
                    d={trailGeometry.d}
                    stroke="url(#clay-trail-wall)"
                    transform="translate(0, 9)"
                  />
                  {/* 3. Mid terracotta extrusion bevel */}
                  <path
                    className="journey-list__wall-mid"
                    d={trailGeometry.d}
                    transform="translate(0, 4.5)"
                  />
                  {/* 4. Sculpted outer raised clay berms */}
                  <path
                    className="journey-list__rim"
                    d={trailGeometry.d}
                    stroke="url(#clay-trail-rim)"
                  />
                  {/* 5. Top clay specular edge highlight */}
                  <path
                    className="journey-list__rim-specular"
                    d={trailGeometry.d}
                    transform="translate(0, -1)"
                  />
                  {/* 6. Recessed U-channel inner shadow */}
                  <path
                    className="journey-list__trough"
                    d={trailGeometry.d}
                    transform="translate(0, 1.5)"
                  />
                  {/* 7. Smooth sculpted clay cycling track bed */}
                  <path
                    className="journey-list__bed"
                    d={trailGeometry.d}
                    stroke="url(#clay-trail-bed)"
                  />
                  {/* 8. Subtle wheel-path tread groove */}
                  <path
                    className="journey-list__groove"
                    d={trailGeometry.d}
                  />
                  {/* 9. Live scroll-progress tire ribbon */}
                  <path
                    className="journey-list__active"
                    d={trailGeometry.d}
                    pathLength="1"
                    ref={journeyPathRef}
                    stroke="url(#clay-trail-glow)"
                  />
                </svg>
              </div>
              <div
                aria-label="Claymation Suprim cycling along the engineering journey trail"
                className={`journey-runner journey-runner--${runnerFacing} ${hoveredMilestone !== null ? 'is-paused' : ''}`}
                ref={runnerRef}
                role="img"
              >
                <span aria-hidden="true" className="journey-runner__shadow" ref={runnerShadowRef} />
                <div className="journey-runner__sprite">
                  {CYCLIST_FRAMES.map((src, index) => (
                    <img
                      alt=""
                      className="journey-runner__frame"
                      decoding="async"
                      key={src}
                      loading="lazy"
                      ref={(el) => {
                        cyclistFrameRefs.current[index] = el;
                      }}
                      src={src}
                      style={{ opacity: index === 0 ? 1 : 0 }}
                    />
                  ))}
                </div>
              </div>
              {MILESTONES.map((milestone, index) => (
                <RevealOnScroll
                  as="article"
                  className={`milestone ${'imageFit' in milestone ? 'milestone--cover' : ''}`}
                  delay={index * 60}
                  id={'id' in milestone ? milestone.id : undefined}
                  key={`${milestone.organization}-${milestone.role}`}
                  onBlur={releaseMilestone}
                  onFocus={(event) => engageMilestone(index, event.currentTarget)}
                  onMouseEnter={(event) => engageMilestone(index, event.currentTarget)}
                  onMouseLeave={releaseMilestone}
                  style={{
                    gridRow: index + 1,
                  } as CSSProperties}
                  tabIndex={0}
                >
                  <span className="milestone__node">
                    <span
                      className="milestone__dot"
                      ref={(el) => {
                        milestoneDotRefs.current[index] = el;
                      }}
                    >
                      <span className="milestone__dot-inner">
                        {'image' in milestone
                          ? <img alt={milestone.imageAlt} decoding="async" loading="lazy" src={milestone.image} />
                          : 'monogram' in milestone
                            ? <span className="milestone__monogram">{milestone.monogram}</span>
                            : String(index + 1).padStart(2, '0')}
                      </span>
                    </span>
                  </span>
                  <div className="milestone__content">
                    <div className="milestone__meta">
                      <span className="milestone__date">{milestone.date}</span>
                      <span aria-hidden="true" className="milestone__meta-sep">·</span>
                      <span className="milestone__location">{milestone.location}</span>
                    </div>
                    <h3>{milestone.organization}</h3>
                    <p className="milestone__role">{milestone.role}</p>
                    <p>{milestone.detail}</p>
                    {hoveredMilestone === index && (
                      <span className="milestone__quip" role="status">
                        {milestone.quip}
                      </span>
                    )}
                  </div>
                </RevealOnScroll>
              ))}
            </div>
            <div aria-hidden="true" className="journey-parachute-runway" />
            <MattedVideo
              ariaLabel="Clay Suprim floating by parachute from the journey curve to the credentials divider"
              className="journey-parachute"
              canvasRef={parachuteCanvasRef}
              matteRef={parachuteMatteRef}
              matteSrc="/media/parachute-matte.mp4"
              sourceRef={parachuteRef}
              sourceSrc="/media/parachute-red.mp4"
            />
            <div className="credentials" ref={credentialsRef}>
              <span className="section-glow-sweep">CREDENTIALS &amp; STACK</span>
              <div className="credentials__badges">
                {CREDENTIALS_LIST.map((technology) => <span key={technology}>{technology}</span>)}
              </div>
            </div>
          </div>
        </section>

        <section className="story-section story-personal" id="chapter-personal" ref={personalSectionRef}>
          <div className="section-index"><span className="section-glow-sweep">03 / OUTSIDE THE TERMINAL</span><span>THE HUMAN BIT</span></div>
          <WordReveal className="section-title" redactedWord="Personal" text={'This Is Where It\nGets Personal'} />
          <div className="personal-tagline">
            <button
              className="personal-tagline__trigger"
              onClick={() => setMoreToLifeOpen(true)}
              type="button"
            >
              <span>As There Is More to Life</span>
              <span aria-hidden="true" className="personal-tagline__arrow">→</span>
            </button>
          </div>
          <div aria-label="Personal story highlights" className="personal-bento">
            {PERSONAL_CARDS.map((card, index) => {
              const isMoreToLife = card.id === 'more-to-life';
              const isHouse = card.id === 'house';
              return (
                <RevealOnScroll
                  aria-label={card.title}
                  as="article"
                  className={`personal-card ${card.style}`}
                  delay={index * 55}
                  key={card.id}
                  onClick={isMoreToLife ? () => setMoreToLifeOpen(true) : undefined}
                  onKeyDown={isMoreToLife ? (event) => {
                    if (event.key === 'Enter' || event.key === ' ') {
                      event.preventDefault();
                      setMoreToLifeOpen(true);
                    }
                  } : undefined}
                  role={isMoreToLife ? 'button' : undefined}
                  tabIndex={isMoreToLife ? 0 : undefined}
                >
                  <img alt="" decoding="async" loading="lazy" src={card.image} />
                  <div className={`personal-card__content ${isHouse ? 'personal-card__content--home' : ''}`}>
                    {!isHouse && (
                      <span className="personal-card__number">
                        0{index + 1} / 0{PERSONAL_CARDS.length}
                      </span>
                    )}
                    {card.id === 'homes' && (
                      <div className="personal-experience personal-experience--passport">
                        <span className="experience-kicker">SAME BUILDER, TWO HOMES</span>
                        <button
                          aria-label="Toggle between Nepal and Portugal"
                          aria-pressed={origin === 'portugal'}
                          className="passport-toggle"
                          onClick={() => setOrigin((place) => (place === 'nepal' ? 'portugal' : 'nepal'))}
                          type="button"
                        >
                          {origin === 'nepal' ? '🇳🇵 Dhading / Kathmandu' : '🇵🇹 Amadora / Lisbon'}
                        </button>
                        <span className="passport-languages">NEPALI · ENGLISH · PORTUGUESE · HINDI</span>
                      </div>
                    )}
                    {card.id === 'youtube' && (
                      <div className="personal-experience personal-experience--youtube">
                        <span className="personal-card__pill personal-card__pill--youtube">
                          <span aria-hidden="true" className="youtube-dot">▶</span> @suprimtamang3121
                        </span>
                        <div className="youtube-card__preview">
                          <img alt="Suprim Tamang YouTube channel featuring videos on buying a house in Portugal at 22 and studying in Portugal" decoding="async" loading="lazy" src="/img/youtube-channel.jpg" />
                        </div>
                        <a
                          className="youtube-card__cta"
                          href="https://www.youtube.com/@suprimtamang3121"
                          onClick={(event) => event.stopPropagation()}
                          rel="noopener noreferrer"
                          target="_blank"
                        >
                          Watch on YouTube ↗
                        </a>
                      </div>
                    )}
                    {card.id === 'magma' && (
                      <div className="personal-experience personal-experience--magma">
                        <span className="experience-kicker">TALENT &amp; COMMUNITY</span>
                        <span className="magma-card-label">Magma Studio<br />NOVA FCT</span>
                      </div>
                    )}
                    {isHouse && (
                      <div className="personal-card__copy--home">
                        <span className="personal-card__pill">PHYSICAL CRAFTSMANSHIP</span>
                        <span className="personal-card__title">{card.title}</span>
                        <span className="personal-card__caption">{card.caption}</span>
                      </div>
                    )}
                    {isMoreToLife && (
                      <div className="personal-experience personal-experience--more-to-life">
                        <span className="personal-card__pill personal-card__pill--warm">INTERACTIVE CHAPTER · 0:48 FILM</span>
                        <div className="more-to-life-card__row">
                          <span aria-hidden="true" className="more-to-life-card__avatars">
                            <img alt="" decoding="async" loading="lazy" src="/img/memories/trail-bike.jpg" />
                            <img alt="" decoding="async" loading="lazy" src="/img/memories/ocean-horizon.jpg" />
                            <img alt="" decoding="async" loading="lazy" src="/img/memories/birthday-sparklers.jpg" />
                          </span>
                          <button
                            className="more-to-life-card__cta"
                            onClick={(event) => {
                              event.stopPropagation();
                              setMoreToLifeOpen(true);
                            }}
                            type="button"
                          >
                            Step outside the terminal →
                          </button>
                        </div>
                      </div>
                    )}
                    {!isHouse && (
                      <>
                        <span className="personal-card__title">{card.title}</span>
                        <span className="personal-card__caption">{card.caption}</span>
                      </>
                    )}
                  </div>
                </RevealOnScroll>
              );
            })}
          </div>
        </section>

        <section className="story-section story-contact" id="chapter-contact" ref={contactSectionRef}>
          <div className="contact-heading">
            <p className="eyebrow">That’s the short version.</p>
            <WordReveal as="h2" className="contact-heading__title" text={"You've Reached\nThe End"} suffix="." />
            <ScrollFillRule />
            <p aria-label="> Or The Beginning ^_^" className="contact-heading__aside" ref={contactAsideRef}>
              <span aria-hidden="true">&gt; Or The Beginning <span className="contact-heading__emoticon">^_^</span></span>
            </p>
          </div>
          <section aria-labelledby="endorsements-title" className="endorsements">
            <div className="endorsements__heading">
              <p className="eyebrow section-glow-sweep">WORDS FROM PEOPLE I’VE WORKED WITH</p>
              <WordReveal as="h3" className="endorsements__title" id="endorsements-title" text="Endorsements" suffix="." />
            </div>
            <div className="endorsement-grid">
              {ENDORSEMENTS.map((endorsement) => (
                <article
                  className="endorsement-card"
                  key={endorsement.name}
                  onClick={() => setSelectedEndorsement(endorsement)}
                >
                  <header className="endorsement-card__header">
                    <div className="endorsement-card__avatar">
                      <img alt={endorsement.name} decoding="async" height={44} src={endorsement.avatar} width={44} />
                    </div>
                    <div>
                      <h4>{endorsement.name}</h4>
                      <p>{endorsement.role}</p>
                      <time>{endorsement.date}</time>
                    </div>
                    <span aria-hidden="true" className="endorsement-card__quote-mark">“</span>
                  </header>
                  <blockquote>{'preview' in endorsement ? endorsement.preview : endorsement.quote}</blockquote>
                  <button
                    aria-label={`Open full recommendation from ${endorsement.name}`}
                    className="endorsement-card__prompt"
                    onClick={(event) => {
                      event.stopPropagation();
                      setSelectedEndorsement(endorsement);
                    }}
                    type="button"
                  >
                    OPEN FULL RECOMMENDATION ↗
                  </button>
                </article>
              ))}
            </div>
          </section>
          <ContactDispatch onJumpToCommunity={() => goToChapter('nepalese-in-tech', 'center')} />
          <footer className="contact-footer">
            <span>BUILT BETWEEN LISBON &amp; KATHMANDU</span>
            <span className="contact-colophon">
              Layout &amp; scrollytelling format inspired by{' '}
              Anurag Bandyopadhyay
              {' '}· Claymation stop-motion &amp; engineering widgets crafted by Suprim Tamang with Google Flow.
            </span>
            <span>© Suprim Tamang 2026</span>
          </footer>
        </section>
      </main>

      {menuToggle}

      {menuOpen && (
        <ModalLayer className="menu-overlay" extraFocusRefs={menuToggleRefs} labelledBy="menu-brand">
          <span className="menu-overlay__brand" id="menu-brand">SUPRIM TAMANG <i>®</i></span>
          <nav aria-label="Main navigation">
            {MENU_LINKS.map((chapter) => (
              <button
                className={chapter.action === 'more-to-life' ? 'menu-overlay__link--feature' : undefined}
                key={chapter.id}
                onClick={() => (
                  chapter.action === 'more-to-life'
                    ? openMoreToLifeFromMenu()
                    : goToChapter(chapter.id)
                )}
                type="button"
              >
                <span>{chapter.number}</span>{chapter.label}<i>↗</i>
              </button>
            ))}
          </nav>
          <div className="menu-overlay__bottom">
            <span className="menu-overlay__footer">COMPUTER SCIENCE &amp; SYSTEMS ENGINEER · LISBON, PT</span>
            <a className="menu-overlay__cv" download href="/Suprim_Tamang_CV.pdf">Download CV ↗</a>
          </div>
        </ModalLayer>
      )}

      {briefProject && <BriefNote key={briefProject.id} onClose={() => setBriefProject(null)} project={briefProject} />}
      {selectedEndorsement && (
        <EndorsementModal
          endorsement={selectedEndorsement}
          onClose={() => setSelectedEndorsement(null)}
        />
      )}
      {activeProject && (
        <ProjectCaseStudy
          onClose={closeProject}
          onVideoScroll={syncVideoToProjectScroll}
          project={activeProject}
        />
      )}
      {moreToLifeOpen && (
        <Suspense fallback={null}>
          <MoreToLifeExperience onClose={() => setMoreToLifeOpen(false)} />
        </Suspense>
      )}
    </div>
  );
}
