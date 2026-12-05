import { useEffect, useRef, useState, type CSSProperties, type ReactNode, type RefObject } from 'react';
import { RevealOnScroll } from './RevealOnScroll';
import { ScrollFillRule } from './ScrollFillRule';
import { WordReveal } from './WordReveal';
import { useDialog } from '../hooks/useDialog';
import { useScrollProgress } from '../hooks/useScrollProgress';
import { primeVideosForScrubbing } from '../lib/video';
import './ScrollytellingPortfolio.css';

const MENU_LINKS = [
  { id: 'chapter-works', label: 'WORKS', number: '01' },
  { id: 'chapter-journey', label: 'TIMELINE', number: '02' },
  { id: 'chapter-personal', label: 'ABOUT ME', number: '03' },
  { id: 'chapter-contact', label: 'CONTACT', number: '04' },
] as const;

const PROJECTS = [
  {
    id: 'sajuro',
    name: 'Sajuro — AdSecOps Sandbox',
    year: '2025',
    role: 'Security systems engineer',
    scope: 'Graph API anomaly detection and token quarantine',
    stack: 'Java · Spring Boot · React',
    brief:
      'Hey Suprim, rogue Graph API tokens and unauthorized permission mutations are hitting enterprise ad accounts. Build us an automated AdSecOps sentinel that detects anomalies and quarantines tokens in real time...',
    description:
      'An interactive AdSecOps sandbox for inspecting suspicious Graph API activity and demonstrating how an anomalous token can be isolated.',
    architecture: [
      ['Perimeter Monitor', '@Scheduled 60s anomaly polling and webhook ingest for Meta Graph API v20.'],
      ['Meta API Service', 'Rate-limited Graph API access and token lifecycle coordination.'],
      ['Token Vault', 'AES-256-GCM encrypted token storage with automatic refresh.'],
      ['Auth / JWT', 'Authenticated requests carry tenant context through the application.'],
      ['PostgreSQL 16', 'Row-Level Security (RLS) scopes tenant data at the database layer.'],
    ],
  },
  {
    id: 'simplify',
    name: 'Simplify — Portugal Admission Guide',
    year: '2024–present',
    role: 'Founder',
    scope: 'A practical roadmap for international university applicants',
    stack: 'Product design · Web · Admissions',
    brief:
      "International students applying to Portuguese universities are getting lost in DGES equivalences, visas, and NIF paperwork. Let's turn our 10+ successful MVP student admissions into a step-by-step interactive roadmap...",
    description:
      'A clearer route through the Portuguese university application process, informed by more than ten successful MVP student admissions.',
    architecture: [
      ['Discover', 'Understand goals, application windows, and target programs.'],
      ['Prepare', 'Collect documents and map equivalence requirements.'],
      ['Apply', 'Track submissions and university-specific next steps.'],
      ['Arrive', 'Keep visa, NIF, and relocation actions in one roadmap.'],
    ],
  },
  {
    id: 'vfs',
    name: 'POSIX Virtual File System (C Kernel)',
    year: '2025',
    role: 'Systems engineer',
    scope: 'A low-level filesystem simulation built from first principles',
    stack: 'C · POSIX concepts · Inodes',
    brief:
      'Design a custom low-level file system simulation in C from scratch—managing superblocks, inode tables, block bitmaps, and fs_ls / fs_write syscalls...',
    description:
      'A compact virtual filesystem exploring the structures and operations beneath familiar file and directory commands.',
    architecture: [
      ['Superblock', 'Stores filesystem-wide capacity and layout information.'],
      ['Inodes', 'Track file metadata and references to allocated data blocks.'],
      ['Bitmaps', 'Represent available and allocated inode and data-block slots.'],
      ['Syscalls', 'Exercise the filesystem through fs_ls and fs_write operations.'],
    ],
  },
  {
    id: 'ocaml',
    name: 'OCaml Functional Interpreter',
    year: '2025',
    role: 'Language tooling engineer',
    scope: 'A functional interpreter with static type inference',
    stack: 'OCaml · AST · Hindley–Milner',
    brief:
      'Engineer a type-safe functional language interpreter and Hindley-Milner static type-checker from first principles in OCaml...',
    description:
      'A small language implementation that connects expression parsing, evaluation, and type inference into one readable pipeline.',
    architecture: [
      ['Syntax', 'Represent expressions as a compact abstract syntax tree.'],
      ['Evaluate', 'Interpret expressions in an environment of bound values.'],
      ['Infer', 'Unify type variables to derive Hindley–Milner type judgments.'],
    ],
  },
] as const;

type Project = (typeof PROJECTS)[number];
type ProjectId = Project['id'];

const MILESTONES = [
  {
    image: '/img/logo-quidgest.webp',
    imageAlt: 'Quidgest logo',
    imageFit: 'cover',
    date: 'Dec 2026 — Present',
    organization: 'Quidgest',
    role: 'Brand Ambassador',
    detail: 'Representing Quidgest and its Genio low-code platform to students and new talent.',
  },
  {
    id: 'nepalese-in-tech',
    image: '/img/logo-nepalese-in-tech.webp',
    imageAlt: 'Nepalese in Tech Europe logo',
    date: 'June 2026 — Present',
    organization: 'Nepalese in Tech Europe',
    role: 'Co-Founder & Community Builder',
    detail: 'Building practical programs and AI for Everyone.',
  },
  {
    monogram: 'S',
    date: 'April 2025',
    organization: 'Simplify',
    role: 'Developer',
    detail: 'Guided 10+ university admissions in the MVP.',
  },
  {
    image: '/img/logo-teleperformance.webp',
    imageAlt: 'Teleperformance logo',
    date: 'Jul 2025 – Present',
    organization: 'Teleperformance',
    role: 'Tier-2 Enterprise Technical Support',
    detail: 'Top performer resolving Meta Ads, Pixel and API issues for enterprise advertisers.',
  },
  
   {
    image: '/img/logo-quidgest.webp',
    imageAlt: 'Quidgest logo',
    imageFit: 'cover',
    date: 'Aug 2024',
    organization: 'Quidgest',
    role: 'Full stack trainee',
    detail: 'Worked with the Genio low-code platform.',
  },
  {
    date: 'Feb 2024 – Present',
    organization: 'NOVA FCT',
    role: 'BSc Computer Science & Engineering',
    detail: 'Studying in Lisbon, Portugal.',
  },
 
] as const;

const MILESTONE_QUIPS = [
  'Back where my first full-stack steps began.',
  'Growing the community, one connection at a time.',
  'Calm under pressure; pixels in their place.',
  'Making the next step easier to find.',
  'Still learning, still shipping.',
  'First full-stack steps, built to last.',
] as const;

const PERSONAL_CARDS = [
  {
    title: 'Kathmandu (1,400m) ➔ Lisbon (0m)',
    caption: 'Nepali · English · Portuguese · Hindi',
    style: 'personal-card--portrait',
  },
  {
    title: 'Talent & Community',
    caption: 'Magma Studio @ NOVA FCT',
    style: 'personal-card--magma',
  },
  {
    title: 'Off-Screen Builder.',
    caption: 'Bought my first house at 22.',
    style: 'personal-card--terracotta',
  },
  {
    title: 'Pitching Simplify',
    caption: 'Fundação Aga Khan Portugal',
    style: 'personal-card--pitch',
  },
] as const;

const ENDORSEMENTS = [
  {
    name: 'Joana Bogalho',
    role: 'Operations Supervisor · Team Leader at Teleperformance',
    date: 'April 20, 2026',
    image: '/img/rec-joana-bogalho.webp',
    quote:
      'I had the pleasure of supervising Suprim for a significant period... He is a remarkably fast learner—curious, proactive, and always eager to refine his abilities... He developed strong expertise with Meta Pixel, Meta Ads, and the troubleshooting of complex advertising-related technical issues... calm problem-solving that makes him incredibly reliable in high-pressure situations.',
  },
  {
    name: 'Alexandre Batalha',
    role: 'Instructional Designer · Mentor at Quidgest',
    date: 'January 26, 2025',
    image: '/img/rec-alexandre-batalha.webp',
    quote:
      'Had the pleasure to deliver a Full-Stack Development training to Suprim... I was impressed by his enthusiasm and commitment to every task he undertook. Suprim is an exceptionally quick learner with a proactive, hands-on approach to problem-solving.',
  },
  {
    name: 'Deepak Pal Thakuri',
    role: 'Co-Founder · Digigurkhas, Byte.Media & Digital Loyalty Card.io',
    date: 'November 1, 2026',
    image: '/img/rec-deepak-pal-thakuri.webp',
    preview:
      'I highly recommend Suprim for any technical or operations-focused role. He is an exceptionally fast learner who consistently demonstrates a proactive, hands-on approach to problem-solving.',
    quote:
      'I highly recommend Suprim for any technical or operations-focused role. He is an exceptionally fast learner who consistently demonstrates a proactive, hands-on approach to problem-solving. Whether navigating CRM platforms, Help Desk software, or engaging with Full-Stack Development tasks, he masters new tools much faster than expected.\n\nSuprim is naturally curious and never hesitates to ask insightful questions or seek out knowledge from documentation and peers to continuously refine his abilities. His enthusiasm, commitment, and professional attitude make him a standout team member who elevates the work of those around him. With his proven adaptability across various environments—from technical support to digital marketing tools like Meta Ads—Suprim will undoubtedly be an invaluable asset to any organization fortunate enough to bring him on board.',
  },
] as const;

/** Zig-zag rail through one node per milestone; the last node sits centred. */
function milestoneNodeX(index: number, count: number) {
  if (index === count - 1) return 50;
  return index % 2 === 0 ? 38 : 62;
}

function buildJourneyPath(count: number) {
  const step = 100 / count;
  const ys = Array.from({ length: count }, (_, index) => (index + 0.5) * step);
  const xs = ys.map((_, index) => milestoneNodeX(index, count));
  let d = `M50 0 C50 ${(ys[0] * 0.6).toFixed(2)} ${xs[0]} ${(ys[0] * 0.8).toFixed(2)} ${xs[0]} ${ys[0].toFixed(2)}`;
  for (let index = 1; index < count; index += 1) {
    d += ` S${xs[index]} ${(ys[index] - step * 0.3).toFixed(2)} ${xs[index]} ${ys[index].toFixed(2)}`;
  }
  return `${d} S50 ${(100 - step * 0.2).toFixed(2)} 50 100`;
}

const JOURNEY_PATH = buildJourneyPath(MILESTONES.length);

const mapHeroWidth = (progress: number) => 92 - 10 * Math.sin(Math.PI * progress);

const SAJURO_VIEWS = [
  {
    id: 'identity',
    label: 'Identity Points of Compromise',
    detail: 'Investigate suspicious identities and the signals surrounding a compromise.',
  },
  {
    id: 'audit',
    label: 'Ad Infrastructure Audit',
    detail: 'Review advertising infrastructure, identify risk, and track containment.',
  },
  {
    id: 'appeals',
    label: 'Automated Client Communication & Appeals Pack',
    detail: 'Prepare a clear client update and supporting appeal materials.',
  },
] as const;

function getVideoTime(progress: number) {
  const ranges = [
    { start: 0, end: 0.18, from: 0, to: 6.2 },
    { start: 0.18, end: 0.42, from: 6.2, to: 18.5 },
    { start: 0.42, end: 0.66, from: 18.5, to: 31 },
    { start: 0.66, end: 0.82, from: 31, to: 36.5 },
    { start: 0.82, end: 1, from: 36.5, to: 47.5 },
  ];
  const range = ranges.find((item) => progress <= item.end) ?? ranges[ranges.length - 1];
  const amount = Math.max(0, Math.min(1, (progress - range.start) / (range.end - range.start)));
  return range.from + (range.to - range.from) * amount;
}

function ModalLayer({
  children,
  className,
  extraFocusRefs,
  labelledBy,
  onBackdrop,
  onScroll,
}: {
  children: ReactNode;
  className: string;
  labelledBy: string;
  extraFocusRefs?: ReadonlyArray<RefObject<HTMLElement | null>>;
  onBackdrop?: () => void;
  onScroll?: (scrollTop: number) => void;
}) {
  const layerRef = useRef<HTMLDivElement>(null);
  useDialog(layerRef, extraFocusRefs);
  return (
    <div
      aria-labelledby={labelledBy}
      aria-modal="true"
      className={className}
      onMouseDown={onBackdrop ? (event) => { if (event.target === event.currentTarget) onBackdrop(); } : undefined}
      onScroll={onScroll ? (event) => onScroll(event.currentTarget.scrollTop) : undefined}
      ref={layerRef}
      role="dialog"
      tabIndex={-1}
    >
      {children}
    </div>
  );
}

function BriefNote({ project, onClose }: { project: Project; onClose: () => void }) {
  const [typedBrief, setTypedBrief] = useState(() => (
    window.matchMedia('(prefers-reduced-motion: reduce)').matches ? project.brief : ''
  ));

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let index = 0;
    const timer = window.setInterval(() => {
      index += 1;
      setTypedBrief(project.brief.slice(0, index));
      if (index >= project.brief.length) window.clearInterval(timer);
    }, 22);
    return () => window.clearInterval(timer);
  }, [project.brief]);

  return (
    <ModalLayer className="portfolio-overlay portfolio-overlay--paper" labelledBy="brief-title" onBackdrop={onClose}>
      <section className="brief-note">
        <button aria-label="Close brief" className="overlay-close" onClick={onClose} type="button">
          ×
        </button>
        <span className="brief-note__eyebrow">INCOMING BRIEF · {project.year}</span>
        <h2 id="brief-title">{project.name}</h2>
        <p className="brief-note__copy">
          {typedBrief}
          <span aria-hidden="true" className="typing-caret" />
        </p>
        <span className="brief-note__signature">— The brief</span>
      </section>
    </ModalLayer>
  );
}

function ProjectCaseStudy({
  project,
  onClose,
  onVideoScroll,
}: {
  project: Project;
  onClose: () => void;
  onVideoScroll: (scrollTop: number) => void;
}) {
  const [quarantined, setQuarantined] = useState(false);
  const [admissionStage, setAdmissionStage] = useState(0);
  const [allocatedBlocks, setAllocatedBlocks] = useState<number[]>([]);
  const [showTyped, setShowTyped] = useState(false);
  const stages = ['Discover', 'Prepare', 'Apply', 'Arrive'];
  const isSajuro = project.id === 'sajuro';
  const isSimplify = project.id === 'simplify';
  const isVfs = project.id === 'vfs';

  return (
    <ModalLayer className="portfolio-overlay portfolio-overlay--case" labelledBy="case-title" onScroll={onVideoScroll}>
      <article className="case-study">
        <div className="case-study__topline">
          <span>SELECTED WORK / {project.year}</span>
          <button aria-label="Close case study" className="overlay-close" onClick={onClose} type="button">
            ×
          </button>
        </div>
        <p className="eyebrow">CASE STUDY · {project.stack}</p>
        <h1 id="case-title">{project.name}</h1>
        <p className="case-study__intro">{project.description}</p>

        <div className="case-meta">
          <div><span>ROLE</span><strong>{project.role}</strong></div>
          <div><span>SCOPE</span><strong>{project.scope}</strong></div>
          <div><span>YEAR</span><strong>{project.year}</strong></div>
        </div>

        <section className="case-section">
          <p className="eyebrow">{isSajuro ? 'SYSTEM ARCHITECTURE' : 'HOW IT WORKS'}</p>
          {isSajuro && (
            <figure className="sajuro-architecture">
              <img alt="Sajuro architecture: React dashboard connected to Spring Boot 3.3 sajuro-core, Meta Graph API v20, and PostgreSQL 16 with row-level security." src="/img/sajuro-architecture.webp" decoding="async" loading="lazy" />
              <figcaption>SAJURO-CORE · SPRING BOOT 3.3 · TENANT-AWARE DEFENSE IN DEPTH</figcaption>
            </figure>
          )}
          <div className="architecture-list">
            {project.architecture.map(([label, detail], index) => (
              <article className="architecture-step" key={label}>
                <span>0{index + 1}</span>
                <div><h2>{label}</h2><p>{detail}</p></div>
              </article>
            ))}
          </div>
        </section>

        {isSajuro && (
          <section aria-label="Sajuro dashboard views" className="sajuro-dashboard">
            <div className="project-preview__heading">
              <div>
                <p className="eyebrow">SAJURO INCIDENT RESPONSE PORTAL</p>
                <span>Three response workspaces in one portal</span>
              </div>
            </div>
            <img
              alt="Sajuro Incident Response Portal showing the identity compromise, ad infrastructure audit and client appeals workspaces."
              className="sajuro-dashboard__image"
              decoding="async"
              height={996}
              loading="lazy"
              src="/img/sajuro-dashboard.webp"
              width={1800}
            />
            <ol className="sajuro-dashboard__views">
              {SAJURO_VIEWS.map((view) => (
                <li key={view.id}><strong>{view.label}</strong><span>{view.detail}</span></li>
              ))}
            </ol>
          </section>
        )}

        {isSimplify && (
          <section aria-label="Simplify website screenshots and live app" className="simplify-showcase">
            <div className="project-preview__heading">
              <div>
                <p className="eyebrow">SIMPLIFY · PORTUGAL ADMISSION GUIDE</p>
                <span>Product screenshots</span>
              </div>
              <a
                className="simplify-showcase__link"
                href="https://portugal-admission-guide-app-production-y4byxb.laravel.cloud"
                rel="noopener noreferrer"
                target="_blank"
              >
                Visit the live app ↗
              </a>
            </div>
            <div className="simplify-showcase__gallery">
              <figure>
                <img alt="Simplify Portugal Admission Guide page presenting its student guidance features." src="/img/simplify-guide.webp" decoding="async" loading="lazy" />
                <figcaption>Portugal Admission Guide</figcaption>
              </figure>
              <figure>
                <img alt="Simplify applicant roadmap interface with route eligibility guidance and application steps." src="/img/simplify-roadmap.webp" decoding="async" loading="lazy" />
                <figcaption>Applicant roadmap</figcaption>
              </figure>
            </div>
          </section>
        )}

        <section aria-label="Interactive project preview" className="project-preview">
          <div className="project-preview__heading">
            <p className="eyebrow">INTERACTIVE PREVIEW</p>
            <span>Illustrative demo · no live data</span>
          </div>
          {isSajuro && (
            <div className="simulator simulator--security">
              <div><span className="status-dot" /> GRAPH API TOKEN <b>{quarantined ? 'QUARANTINED' : 'ANOMALY DETECTED'}</b></div>
              <pre>{`Scope:     ads_management\nSource IP: unauthorized\nMutation:  permission change`}</pre>
              <button className="pill-button pill-button--dark" onClick={() => setQuarantined((value) => !value)} type="button">
                {quarantined ? 'Restore demo token' : 'Quarantine demo token'}
              </button>
            </div>
          )}
          {isSimplify && (
            <div className="simulator simulator--admission">
              <div className="admission-track">
                {stages.map((stage, index) => (
                  <button
                    aria-current={index === admissionStage ? 'step' : undefined}
                    className={index <= admissionStage ? 'is-complete' : ''}
                    key={stage}
                    onClick={() => setAdmissionStage(index)}
                    type="button"
                  >
                    <span>0{index + 1}</span>{stage}
                  </button>
                ))}
              </div>
              <p><strong>{stages[admissionStage]}.</strong> Your next step is clearer when every requirement has a place.</p>
              <button className="pill-button" onClick={() => setAdmissionStage((stage) => (stage + 1) % stages.length)} type="button">
                Next stage →
              </button>
              <p className="simulator__note">Impulso Local pitch: make Portugal’s admissions journey easier to understand and act on.</p>
            </div>
          )}
          {isVfs && (
            <div className="simulator simulator--allocator">
              <div className="inode-grid" aria-label="Inode block allocator">
                {Array.from({ length: 20 }, (_, index) => (
                  <button
                    aria-label={`Block ${index + 1}${allocatedBlocks.includes(index) ? ', allocated' : ', free'}`}
                    aria-pressed={allocatedBlocks.includes(index)}
                    className={allocatedBlocks.includes(index) ? 'is-allocated' : ''}
                    key={index}
                    onClick={() => setAllocatedBlocks((blocks) => (
                      blocks.includes(index) ? blocks.filter((block) => block !== index) : [...blocks, index]
                    ))}
                    type="button"
                  />
                ))}
              </div>
              <p>{allocatedBlocks.length} / 20 data blocks allocated · click a block to toggle it</p>
            </div>
          )}
          {!isSajuro && !isSimplify && !isVfs && (
            <div className="simulator simulator--interpreter">
              <pre>{`let compose f g x = f (g x)\ncompose : ('b -> 'c) -> ('a -> 'b) -> 'a -> 'c`}</pre>
              <button className="pill-button" onClick={() => setShowTyped((value) => !value)} type="button">
                {showTyped ? 'Hide type inference' : 'Infer expression type'}
              </button>
              {showTyped && <p className="inferred-type">Type inferred: <code>(&apos;b → &apos;c) → (&apos;a → &apos;b) → &apos;a → &apos;c</code></p>}
            </div>
          )}
        </section>
      </article>
      <button className="back-to-works" onClick={onClose} type="button">← Back to Works</button>
    </ModalLayer>
  );
}

interface MattedVideoProps {
  ariaLabel: string;
  autoPlay?: boolean;
  canvasRef?: RefObject<HTMLCanvasElement | null>;
  className: string;
  loop?: boolean;
  loopUntil?: number;
  matteRef: RefObject<HTMLVideoElement | null>;
  matteSrc: string;
  paused?: boolean;
  sourceRef: RefObject<HTMLVideoElement | null>;
  sourceSrc: string;
}

function MattedVideo({
  ariaLabel,
  autoPlay = false,
  canvasRef: externalCanvasRef,
  className,
  loop = false,
  loopUntil,
  matteRef,
  matteSrc,
  paused = false,
  sourceRef,
  sourceSrc,
}: MattedVideoProps) {
  const internalCanvasRef = useRef<HTMLCanvasElement>(null);
  const canvasRef = externalCanvasRef ?? internalCanvasRef;

  useEffect(() => {
    const source = sourceRef.current;
    const matte = matteRef.current;
    const canvas = canvasRef.current;
    const context = canvas?.getContext('2d', { willReadFrequently: true });
    const matteCanvas = document.createElement('canvas');
    const matteContext = matteCanvas.getContext('2d', { willReadFrequently: true });

    if (!source || !matte || !canvas || !context || !matteContext) {
      console.error('Unable to initialize the transparent clay video canvas.');
      return;
    }

    let frame = 0;
    let visible = false;
    let lastRenderedSourceTime = -1;
    let lastRenderedMatteTime = -1;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

    const syncPlayback = () => {
      if (!autoPlay) return;
      if (!visible || paused || reducedMotion.matches) {
        source.pause();
        matte.pause();
        return;
      }

      const playResults = [source.play(), matte.play()];
      void Promise.allSettled(playResults).then((results) => {
        results.forEach((result, index) => {
          if (result.status === 'rejected' && visible && !paused && !reducedMotion.matches) {
            const label = index === 0 ? 'running video' : 'running video matte';
            console.error(`Unable to play the ${label} in the journey tracker.`, result.reason);
          }
        });
      });
    };

    const draw = () => {
      frame = 0;
      if (!visible) return;

      if (
        source.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA
        && matte.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA
        && !source.seeking
        && !matte.seeking
        && Number.isFinite(source.duration)
        && Number.isFinite(matte.duration)
        && source.duration > 0
        && matte.duration > 0
        && Math.abs(source.currentTime / source.duration - matte.currentTime / matte.duration) < 0.025
        && (
          Math.abs(source.currentTime - lastRenderedSourceTime) > 0.001
          || Math.abs(matte.currentTime - lastRenderedMatteTime) > 0.001
        )
      ) {
        const width = matte.videoWidth;
        const height = matte.videoHeight;
        if (width > 0 && height > 0) {
          if (canvas.width !== width || canvas.height !== height) {
            canvas.width = matteCanvas.width = width;
            canvas.height = matteCanvas.height = height;
          }

          context.drawImage(source, 0, 0, width, height);
          const image = context.getImageData(0, 0, width, height);
          matteContext.drawImage(matte, 0, 0, width, height);
          const alpha = matteContext.getImageData(0, 0, width, height).data;
          for (let pixel = 0; pixel < image.data.length; pixel += 4) {
            image.data[pixel + 3] = alpha[pixel];
          }
          context.putImageData(image, 0, 0);
          lastRenderedSourceTime = source.currentTime;
          lastRenderedMatteTime = matte.currentTime;
        }
      }

      frame = window.requestAnimationFrame(draw);
    };

    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible && frame === 0) {
        frame = window.requestAnimationFrame(draw);
      } else if (!visible && frame !== 0) {
        window.cancelAnimationFrame(frame);
        frame = 0;
      }
      syncPlayback();
    });
    observer.observe(canvas);
    reducedMotion.addEventListener('change', syncPlayback);

    return () => {
      observer.disconnect();
      reducedMotion.removeEventListener('change', syncPlayback);
      if (autoPlay) {
        source.pause();
        matte.pause();
      }
      if (frame !== 0) window.cancelAnimationFrame(frame);
    };
  }, [autoPlay, canvasRef, matteRef, paused, sourceRef]);

  useEffect(() => {
    if (autoPlay) return;
    const source = sourceRef.current;
    const matte = matteRef.current;
    if (!source || !matte) return;
    return primeVideosForScrubbing([source, matte]);
  }, [autoPlay, matteRef, sourceRef]);

  useEffect(() => {
    if (!autoPlay) return;
    const source = sourceRef.current;
    const matte = matteRef.current;
    if (!source || !matte) return;

    const synchronizeMatte = () => {
      if (
        loopUntil !== undefined
        && source.readyState >= HTMLMediaElement.HAVE_METADATA
        && source.currentTime >= loopUntil
      ) {
        source.currentTime = 0;
        if (matte.readyState >= HTMLMediaElement.HAVE_METADATA) {
          matte.currentTime = 0;
        }
        return;
      }

      if (
        source.readyState < HTMLMediaElement.HAVE_METADATA
        || matte.readyState < HTMLMediaElement.HAVE_METADATA
        || source.seeking
        || matte.seeking
        || !Number.isFinite(source.duration)
        || !Number.isFinite(matte.duration)
        || source.duration <= 0
        || matte.duration <= 0
      ) return;

      const progress = source.currentTime / source.duration;
      const targetTime = progress * matte.duration;
      if (Math.abs(matte.currentTime - targetTime) > 0.08) {
        matte.currentTime = targetTime;
      }
    };

    source.addEventListener('timeupdate', synchronizeMatte);
    source.addEventListener('seeked', synchronizeMatte);
    source.addEventListener('loadedmetadata', synchronizeMatte);
    matte.addEventListener('loadedmetadata', synchronizeMatte);
    synchronizeMatte();

    return () => {
      source.removeEventListener('timeupdate', synchronizeMatte);
      source.removeEventListener('seeked', synchronizeMatte);
      source.removeEventListener('loadedmetadata', synchronizeMatte);
      matte.removeEventListener('loadedmetadata', synchronizeMatte);
    };
  }, [autoPlay, loopUntil, matteRef, sourceRef]);

  return (
    <>
      <canvas aria-label={ariaLabel} className={className} ref={canvasRef} role="img" />
      <video
        aria-hidden="true"
        className="journey-media-source"
        loop={loop}
        muted
        playsInline
        preload="auto"
        ref={sourceRef}
        src={sourceSrc}
      />
      <video
        aria-hidden="true"
        className="journey-media-source"
        loop={loop}
        muted
        playsInline
        preload="auto"
        ref={matteRef}
        src={matteSrc}
      />
    </>
  );
}

export function ScrollytellingPortfolio() {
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
  const journeyPathRef = useRef<SVGPathElement>(null);
  const runnerRef = useRef<HTMLDivElement>(null);
  const runnerVideoRef = useRef<HTMLVideoElement>(null);
  const runnerMatteRef = useRef<HTMLVideoElement>(null);
  const parachuteRef = useRef<HTMLVideoElement>(null);
  const parachuteMatteRef = useRef<HTMLVideoElement>(null);
  const parachuteCanvasRef = useRef<HTMLCanvasElement>(null);
  const credentialsRef = useRef<HTMLDivElement>(null);
  const runnerPositionRef = useRef({ x: 0, y: 0 });
  const [menuOpen, setMenuOpen] = useState(false);
  const menuToggleRef = useRef<HTMLButtonElement>(null);
  const [menuToggleRefs] = useState(() => [menuToggleRef]);
  const [videoPastHero, setVideoPastHero] = useState(false);
  const [greetingVisible, setGreetingVisible] = useState(true);
  const [hoveredMilestone, setHoveredMilestone] = useState<number | null>(null);
  const [runnerFacing, setRunnerFacing] = useState<'left' | 'right'>('right');
  const [expandedFolders, setExpandedFolders] = useState<Record<ProjectId, boolean>>({
    sajuro: false,
    simplify: false,
    vfs: false,
    ocaml: false,
  });
  const [briefProject, setBriefProject] = useState<Project | null>(null);
  const [activeProject, setActiveProject] = useState<Project | null>(null);
  const [selectedEndorsement, setSelectedEndorsement] = useState<(typeof ENDORSEMENTS)[number] | null>(null);
  const [frontCard, setFrontCard] = useState(0);
  const [origin, setOrigin] = useState<'nepal' | 'portugal'>('nepal');
  const [heroVideoSrc] = useState(() => (
    window.matchMedia('(max-width: 640px)').matches ? '/media/clay-360.mp4' : '/media/clay-720.mp4'
  ));

  useScrollProgress(heroSectionRef, {
    cssVariable: '--hero-width',
    mapProgress: mapHeroWidth,
    progressMode: 'section',
  });
  useScrollProgress(worksSectionRef);
  useScrollProgress(personalSectionRef);
  useScrollProgress(contactSectionRef);

  useEffect(() => {
    const aside = contactAsideRef.current;
    if (!aside || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      aside.classList.add('is-typing');
      observer.unobserve(aside);
    }, { threshold: 0.6 });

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
    const video = videoRef.current;
    if (!video) return;
    return primeVideosForScrubbing([video]);
  }, []);

  useEffect(() => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const updateTarget = () => {
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      const progress = maxScroll > 0 ? window.scrollY / maxScroll : 0;
      const heroBounds = heroSectionRef.current?.getBoundingClientRect();
      if (!reducedMotion) {
        targetTimeRef.current = getVideoTime(Math.max(0, Math.min(1, progress)));
      }
      setVideoPastHero(progress >= 0.18);
      setGreetingVisible(Boolean(heroBounds && heroBounds.bottom > 0));
    };

    let frame = 0;
    let initialized = false;
    const scrub = () => {
      const video = videoRef.current;
      if (!reducedMotion && video && video.readyState >= HTMLMediaElement.HAVE_METADATA) {
        const availableTime = Math.max(0, video.duration - 0.01);
        const desiredTime = Math.min(targetTimeRef.current, availableTime);
        if (!initialized) {
          smoothedTimeRef.current = video.currentTime;
          initialized = true;
        }
        smoothedTimeRef.current += (desiredTime - smoothedTimeRef.current) * 0.12;
        if (!video.seeking && Math.abs(smoothedTimeRef.current - video.currentTime) > 0.04) {
          video.currentTime = smoothedTimeRef.current;
        }
      }
      if (!reducedMotion) frame = window.requestAnimationFrame(scrub);
    };
    updateTarget();
    window.addEventListener('scroll', updateTarget, { passive: true });
    window.addEventListener('resize', updateTarget);
    if (!reducedMotion) frame = window.requestAnimationFrame(scrub);
    return () => {
      window.removeEventListener('scroll', updateTarget);
      window.removeEventListener('resize', updateTarget);
      window.cancelAnimationFrame(frame);
    };
  }, []);

  useEffect(() => {
    const journeyStage = journeyStageRef.current;
    const journeyList = journeyListRef.current;
    const path = journeyPathRef.current;
    const runner = runnerRef.current;
    const parachute = parachuteRef.current;
    const parachuteMatte = parachuteMatteRef.current;
    const parachuteCanvas = parachuteCanvasRef.current;
    const credentials = credentialsRef.current;
    if (!journeyStage || !journeyList || !path || !runner || !parachute || !parachuteMatte || !parachuteCanvas || !credentials) return;

    const pathLength = path.getTotalLength();
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let frame = 0;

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
      const progress = getScrollProgress();
      const stageBounds = journeyStage.getBoundingClientRect();
      const pathBounds = path.ownerSVGElement?.getBoundingClientRect();
      const credentialsBounds = credentials.getBoundingClientRect();
      if (!pathBounds || pathBounds.width === 0 || pathBounds.height === 0 || stageBounds.width === 0) return;

      path.style.strokeDashoffset = String(1 - progress);
      const point = path.getPointAtLength(progress * pathLength);
      const x = pathBounds.left - stageBounds.left + (point.x / 100) * pathBounds.width;
      const y = pathBounds.top - stageBounds.top + (point.y / 100) * pathBounds.height;
      runnerPositionRef.current = { x, y };
      runner.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%)`;

      if (reducedMotion) {
        runner.style.opacity = '1';
        parachuteCanvas.style.opacity = '0';
        return;
      }

      const pathEnd = path.getPointAtLength(pathLength);
      const pathEndY = pathBounds.top - stageBounds.top + (pathEnd.y / 100) * pathBounds.height;
      const credentialsLineY = credentialsBounds.top - stageBounds.top;
      const parachuteStartY = pathEndY + 18;
      const parachuteEndY = credentialsLineY - parachuteCanvas.getBoundingClientRect().height / 2;
      const readingPosition = window.innerHeight * 0.52;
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
  }, []);

  useEffect(() => {
    if (!menuOpen && !briefProject && !activeProject && !selectedEndorsement) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMenuOpen(false);
        setBriefProject(null);
        setActiveProject(null);
        setSelectedEndorsement(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [menuOpen, briefProject, activeProject, selectedEndorsement]);

  const menuToggle = (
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
  );

  const goToChapter = (id: string) => {
    setMenuOpen(false);
    // Wait for the menu to unmount so the scroll lock is released first.
    window.requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' }));
  };

  const closeProject = () => {
    setActiveProject(null);
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    const progress = maxScroll > 0 ? window.scrollY / maxScroll : 0;
    targetTimeRef.current = getVideoTime(Math.max(0, Math.min(1, progress)));
  };

  const syncVideoToProjectScroll = (scrollTop: number) => {
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    const progress = maxScroll > 0 ? (window.scrollY + scrollTop) / maxScroll : 0;
    targetTimeRef.current = getVideoTime(Math.max(0, Math.min(1, progress)));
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

  return (
    <div className="portfolio-shell">
      <aside aria-label="Claymation video" className={`video-stage ${videoPastHero ? 'is-scrolled' : ''} ${greetingVisible ? '' : 'is-greeting-hidden'}`}>
        <p aria-label="Hi, Namaste, Olá" className="hero-greeting video-stage__greeting" ref={heroGreetingRef}>
          <span>Hi</span>
          <span>Namaste</span>
          <span>Olá</span>
        </p>
        <video
          aria-label="Clay animation of Suprim"
          className="video-stage__video"
          disablePictureInPicture
          disableRemotePlayback
          muted
          playsInline
          poster="/media/clay-poster.webp"
          preload="auto"
          ref={videoRef}
          src={heroVideoSrc}
        />
        <span className="video-stage__caption">A SMALL CLAY SELF-PORTRAIT <i /> LISBON, PT</span>
      </aside>

      <main className="portfolio-story">
        <section className="story-section story-hero" id="chapter-hero" ref={heroSectionRef}>
          <div className="section-index"><strong className="hero-wordmark hero-section-wordmark">Suprim Tamang</strong><span>SCROLL TO EXPLORE ↓</span></div>
          <div className="hero-copy">
            <div className="hero-introduction">
              <div className="hero-main-copy">
                <h1><span>I <em>engineer</em></span><span><em>secure</em> systems &amp;</span><span>bridge gaps with</span><span><em>technology.</em></span></h1>
                <ScrollFillRule />
              </div>
            </div>
          </div>
        </section>

        <section className="story-section story-works" id="chapter-works" ref={worksSectionRef}>
          <WordReveal className="section-title" text="Works" suffix="." />
          <ScrollFillRule />
          <p className="section-intro">A few systems, ideas, and useful things built from the ground up.</p>
          <div className="section-index"><span>01 / SELECTED WORK</span><span>OPEN A FILE ↗</span></div>
          <div aria-label="Project file tree" className="file-tree">
            {PROJECTS.map((project, index) => (
              <RevealOnScroll
                className={`file-tree__folder ${expandedFolders[project.id] ? 'is-open' : ''}`}
                delay={index * 60}
                key={project.id}
              >
                <button
                  aria-expanded={expandedFolders[project.id]}
                  className="file-tree__folder-button"
                  onClick={() => setExpandedFolders((folders) => ({ ...folders, [project.id]: !folders[project.id] }))}
                  type="button"
                >
                  <span className="file-tree__icon" aria-hidden="true">📁</span>
                  <span className="file-tree__folder-name">{project.name}</span>
                  <span className="file-tree__number">0{index + 1}</span>
                  <span aria-hidden="true" className="file-tree__chevron">↗</span>
                </button>
                {expandedFolders[project.id] && (
                  <div className="file-tree__children">
                    <button onClick={() => setBriefProject(project)} type="button">
                      <span className="file-tree__icon" aria-hidden="true">📄</span> brief
                    </button>
                    <button onClick={() => setActiveProject(project)} type="button">
                      <span className="file-tree__icon" aria-hidden="true">📄</span> Project
                    </button>
                  </div>
                )}
              </RevealOnScroll>
            ))}
          </div>
          <p className="file-tree__hint">CLICK ANY FOLDER TO EXPLORE ITS FILES</p>
        </section>

        <section className="story-section story-journey" id="chapter-journey" ref={journeySectionRef}>
          <div className="section-index"><span>02 / THE LONG WAY ROUND</span><span>NEPAL ↔ PORTUGAL</span></div>
          <WordReveal className="section-title" text={'The Engineering\nJourney'} suffix="." />
          <ScrollFillRule />
          <div className="journey-stage" ref={journeyStageRef}>
            <div
              className="journey-list"
              ref={journeyListRef}
              style={{ '--milestone-count': MILESTONES.length } as CSSProperties}
            >
              <div aria-hidden="true" className="journey-rail">
                <svg className="journey-list__path" fill="none" preserveAspectRatio="none" viewBox="0 0 100 100">
                  <path d={JOURNEY_PATH} pathLength="1" ref={journeyPathRef} />
                </svg>
              </div>
              <div
                className={`journey-runner journey-runner--${runnerFacing} ${hoveredMilestone !== null ? 'is-paused' : ''}`}
                ref={runnerRef}
              >
                <MattedVideo
                  ariaLabel="Suprim running along the engineering journey"
                  autoPlay
                  className="journey-runner__video"
                  loopUntil={6}
                  matteRef={runnerMatteRef}
                  matteSrc="/media/running-matte.mp4"
                  paused={hoveredMilestone !== null}
                  sourceRef={runnerVideoRef}
                  sourceSrc="/media/running.mp4"
                />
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
                    '--milestone-node-offset': `${milestoneNodeX(index, MILESTONES.length) - 50}%`,
                  } as CSSProperties}
                  tabIndex={0}
                >
                  <span className="milestone__node">
                    <span className="milestone__dot">
                      {'image' in milestone
                        ? <img alt={milestone.imageAlt} src={milestone.image} />
                        : 'monogram' in milestone
                          ? <span className="milestone__monogram">{milestone.monogram}</span>
                          : String(index + 1).padStart(2, '0')}
                    </span>
                  </span>
                  <div className="milestone__content">
                    <span className="milestone__date">{milestone.date}</span>
                    <h3>{milestone.organization}</h3>
                    <p className="milestone__role">{milestone.role}</p>
                    <p>{milestone.detail}</p>
                    {hoveredMilestone === index && (
                      <span className="milestone__quip" role="status">
                        {MILESTONE_QUIPS[index]}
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
              sourceSrc="/media/parachute.mp4"
            />
            <div className="credentials" ref={credentialsRef}>
              <span>CREDENTIALS &amp; STACK</span>
              <div className="credentials__badges">
                {[
                  'Google Cloud Cybersecurity',
                  'NOVA FCT',
                  'Quidgest Genio',
                  'SQL',
                  'C / OCaml',
                  'Java',
                  'Linux / Bash',
                  'REST APIs',
                  'React',
                  'Firebase',
                  'Cloudflare',
                  'API Security',
                  'Docker',
                  'Flutter',
                ].map((technology) => <span key={technology}>{technology}</span>)}
              </div>
            </div>
          </div>
        </section>

        <section className="story-section story-personal" id="chapter-personal" ref={personalSectionRef}>
          <div className="section-index"><span>03 / OUTSIDE THE TERMINAL</span><span>THE HUMAN BIT</span></div>
          <WordReveal className="section-title" redactedWord="Personal" text={'This Is Where It\nGets Personal'} suffix="." />
          <ScrollFillRule />
          <div aria-label="Personal cards; activate a card to bring it to the front" className="personal-deck">
            {PERSONAL_CARDS.map((card, index) => {
              const offset = (index - frontCard + PERSONAL_CARDS.length) % PERSONAL_CARDS.length;
              const isFront = offset === 0;
              return (
                <article
                  aria-label={card.title}
                  className={`personal-card ${card.style} ${isFront ? 'is-front' : ''}`}
                  data-offset={offset}
                  key={card.title}
                  onClick={() => {
                    if (!isFront) setFrontCard(index);
                  }}
                  onKeyDown={(event) => {
                    if (!isFront && (event.key === 'Enter' || event.key === ' ')) {
                      event.preventDefault();
                      setFrontCard(index);
                    }
                  }}
                  role={isFront ? undefined : 'button'}
                  style={{
                    zIndex: PERSONAL_CARDS.length - offset,
                  }}
                  tabIndex={isFront ? undefined : 0}
                >
                  {index === 0 && <img alt="" decoding="async" loading="lazy" src="/img/portrait.webp" />}
                  {index === 1 && <img alt="" decoding="async" loading="lazy" src="/img/magma-event.webp" />}
                  {index === 2 && <img alt="" decoding="async" loading="lazy" src="/img/home.webp" />}
                  {index === 3 && <img alt="" decoding="async" loading="lazy" src="/img/impulso-pitch.webp" />}
                  {!isFront && (
                    <span className="personal-card__activate">
                      0{index + 1} / 04<br /><span>BRING FORWARD ↗</span>
                    </span>
                  )}
                  {isFront && (
                    <div className={`personal-card__content ${index === 2 ? 'personal-card__content--home' : ''}`}>
                      {index !== 2 && <span className="personal-card__number">0{index + 1} / 04</span>}
                      {index === 0 && (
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
                          <span className="passport-languages">NEPALI · ENGLISH<br />PORTUGUESE · HINDI</span>
                        </div>
                      )}
                      {index === 1 && (
                        <div className="personal-experience personal-experience--magma">
                          <span className="experience-kicker">TALENT &amp; COMMUNITY</span>
                          <span className="magma-card-label">Magma Studio<br />NOVA FCT</span>
                        </div>
                      )}
                      {index === 2 && (
                        <div className="personal-card__copy--home">
                          <span className="personal-card__pill">PHYSICAL CRAFTSMANSHIP</span>
                          <span className="personal-card__title">{card.title}</span>
                          <span className="personal-card__caption">{card.caption}</span>
                        </div>
                      )}
                      {index !== 2 && (
                        <>
                          <span className="personal-card__title">{card.title}</span>
                          <span className="personal-card__caption">{card.caption}</span>
                        </>
                      )}
                    </div>
                  )}
                </article>
              );
            })}
          </div>
          <p className="deck-hint">TAP A CARD TO BRING IT FORWARD ↗</p>
        </section>

        <section className="story-section story-contact" id="chapter-contact" ref={contactSectionRef}>
          <div className="section-index"><span>04 / YOUR TURN</span><span>THE NEXT CHAPTER</span></div>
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
              <p className="eyebrow">WORDS FROM PEOPLE I’VE WORKED WITH</p>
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
                    <div className={`endorsement-card__avatar endorsement-card__avatar--${endorsement.name === 'Joana Bogalho' ? 'joana' : endorsement.name === 'Alexandre Batalha' ? 'alexandre' : 'deepak'}`}>
                      <img alt="" decoding="async" loading="lazy" src={endorsement.image} />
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
          <div className="contact-panel">
            <div className="contact-links">
              <a className="contact-link" href="mailto:s.tamang@campus.fct.unl.pt">
                <span>MAIL ME</span><strong>s.tamang@campus.fct.unl.pt</strong><i>↗</i>
              </a>
              <div className="contact-link">
                <span>LET’S GRAB A COFFEE IN</span><strong>Lisbon, Portugal</strong><i>♨</i>
              </div>
            </div>
            <div className="social-block">
              <span>OR FIND ME ELSEWHERE ↗</span>
              <div className="social-buttons">
                <a aria-label="LinkedIn" href="https://www.linkedin.com/in/suprim-tamang-b864a9242" rel="noreferrer" target="_blank"><b>in</b></a>
                <a aria-label="GitHub" href="https://github.com/Suprimtamang" rel="noreferrer" target="_blank"><b>GH</b></a>
                <a aria-label="Email" href="mailto:s.tamang@campus.fct.unl.pt"><b>@</b></a>
                <button aria-label="Nepalese in Tech Europe timeline" onClick={() => goToChapter('nepalese-in-tech')} type="button"><b>NT</b></button>
              </div>
            </div>
            <a className="resume-button" download href="/Suprim_Tamang_CV.pdf">⬇&nbsp; Download Resume</a>
          </div>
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
              <button key={chapter.id} onClick={() => goToChapter(chapter.id)} type="button">
                <span>{chapter.number}</span>{chapter.label}<i>↗</i>
              </button>
            ))}
          </nav>
          <span className="menu-overlay__footer">COMPUTER SCIENCE &amp; SYSTEMS ENGINEER · LISBON, PT</span>
        </ModalLayer>
      )}

      {briefProject && <BriefNote key={briefProject.id} onClose={() => setBriefProject(null)} project={briefProject} />}
      {selectedEndorsement && (
        <ModalLayer
          className="portfolio-overlay portfolio-overlay--endorsement"
          labelledBy="endorsement-dialog-title"
          onBackdrop={() => setSelectedEndorsement(null)}
        >
          <section className="endorsement-dialog">
            <button aria-label="Close recommendation" className="overlay-close" onClick={() => setSelectedEndorsement(null)} type="button">×</button>
            <p className="eyebrow">FULL RECOMMENDATION · {selectedEndorsement.date}</p>
            <h2 id="endorsement-dialog-title">{selectedEndorsement.name}</h2>
            <p className="endorsement-dialog__role">{selectedEndorsement.role}</p>
            <img alt={`Screenshot of the original recommendation from ${selectedEndorsement.name}`} src={selectedEndorsement.image} />
            <blockquote>{selectedEndorsement.quote}</blockquote>
          </section>
        </ModalLayer>
      )}
      {activeProject && (
        <ProjectCaseStudy
          onClose={closeProject}
          onVideoScroll={syncVideoToProjectScroll}
          project={activeProject}
        />
      )}
    </div>
  );
}
