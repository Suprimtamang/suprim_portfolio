import { lazy, Suspense, useEffect, useRef, useState, type CSSProperties, type ReactNode, type RefObject } from 'react';
import { MattedVideo } from './MattedVideo';
import { RevealOnScroll } from './RevealOnScroll';
import { ScrollFillRule } from './ScrollFillRule';
import { WordReveal } from './WordReveal';
import { useDialog } from '../hooks/useDialog';
import { useScrollProgress } from '../hooks/useScrollProgress';
import { primeVideosForScrubbing } from '../lib/video';
import './ScrollytellingPortfolio.css';

const MoreToLifeExperience = lazy(() => (
  import('./MoreToLifeChapter').then((module) => ({ default: module.MoreToLifeExperience }))
));

const MENU_LINKS = [
  { id: 'chapter-works', label: 'WORKS', number: '01', action: 'scroll' },
  { id: 'chapter-journey', label: 'TIMELINE', number: '02', action: 'scroll' },
  { id: 'chapter-personal', label: 'ABOUT ME', number: '03', action: 'scroll' },
  { id: 'chapter-contact', label: 'CONTACT', number: '04', action: 'scroll' },
  { id: 'more-to-life', label: 'THERE IS MORE TO LIFE', number: '05', action: 'more-to-life' },
] as const;

const PROJECTS = [
  {
    id: 'sajuro',
    title: 'Sajuro',
    summary: 'Helps security teams spot suspicious changes to Meta ad accounts and test how to block unauthorized access in a sandbox.',
    name: 'Sajuro — AdSecOps Sandbox',
    year: '2025',
    role: 'Security systems engineer',
    scope: 'Graph API anomaly detection and token quarantine',
    stack: 'Java · Spring Boot · React',
    highlight: 'AdSecOps · AES-256 + RLS',
    previewImage: '/img/sajuro-dashboard.webp',
    previewAlt: 'Sajuro Incident Response Portal dashboard preview',
    previewFit: 'cover' as const,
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
    title: 'Simplify',
    summary: 'Guides international students through university applications in Portugal, from preparing documents to arranging a visa.',
    name: 'Simplify — Portugal Admission Guide',
    year: '2024–present',
    role: 'Founder',
    scope: 'A practical roadmap for international university applicants',
    stack: 'Product design · Web · Admissions',
    highlight: '10+ Student Admissions',
    previewImage: '/img/simplify-roadmap.webp',
    previewAlt: 'Simplify Portugal admission roadmap preview',
    previewFit: 'cover' as const,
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
    id: 'nepalese-in-tech',
    title: 'Nepalese in Tech EU',
    summary: 'Co-founded and built on WordPress with a directory of 6 featured members, join requests, and a growing network of 20+ people across Europe.',
    name: 'Nepalese in Tech EU — Community Website',
    year: '2026–present',
    role: 'Co-Founder & Web Developer',
    scope: 'WordPress website, member directory & community onboarding',
    stack: 'WordPress · Member Directory · Community',
    highlight: '20+ Members · Europe',
    previewImage: '/img/nepalese-in-tech-home.webp',
    previewAlt: 'Nepalese in Tech Europe homepage preview',
    previewFit: 'cover' as const,
    brief:
      'Nepalese students, engineers, and founders across Europe need a shared home online. Build our first website on WordPress, showcase our founding members in a public directory, and let newcomers request to join the community...',
    description:
      'A community website built on WordPress for Nepalese technologists in Europe—featuring a public directory of 6 members, a request-to-join flow, and an active community of 20+ people.',
    architecture: [
      ['WordPress Website', 'Designed and launched the initial Nepalese in Tech EU site on WordPress as a public hub for the community.'],
      ['Member Directory', 'Added 6 featured member profiles highlighting students, engineers, analysts, and founders across Europe.'],
      ['Join Requests', 'Created a straightforward path for prospective members to request to join the community and get listed in the directory.'],
      ['Growing Network', 'Grew the community past 20+ members through peer connections, outreach, and practical tech initiatives.'],
    ],
  },
] as const;

type Project = (typeof PROJECTS)[number];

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
    image: '/img/logo-nova-fct.png',
    imageAlt: 'NOVA FCT logo',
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
    id: 'homes',
    title: 'Kathmandu (1,400m) ➔ Lisbon (0m)',
    caption: 'Nepali · English · Portuguese · Hindi',
    style: 'personal-card--portrait',
    image: '/img/portrait.webp',
  },
  {
    id: 'youtube',
    title: 'Stories on YouTube',
    caption: 'Life in Portugal · Milestones · Guides',
    style: 'personal-card--youtube',
    image: '/img/youtube-channel.jpg',
  },
  {
    id: 'house',
    title: 'Off-Screen Builder.',
    caption: 'Bought my first house at 22.',
    style: 'personal-card--terracotta',
    image: '/img/home.webp',
  },
  {
    id: 'pitch',
    title: 'Pitching Simplify',
    caption: 'Fundação Aga Khan Portugal',
    style: 'personal-card--pitch',
    image: '/img/impulso-pitch.webp',
  },
  {
    id: 'magma',
    title: 'Talent & Community',
    caption: 'Magma Studio @ NOVA FCT',
    style: 'personal-card--magma',
    image: '/img/magma-event.webp',
  },
  {
    id: 'more-to-life',
    title: 'There Is More to Life.',
    caption: 'Himalayan bridge hike · 0:48 film · 4 memories',
    style: 'personal-card--more-to-life',
    image: '/img/himalayan-valley.jpg',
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

const CYCLIST_FRAMES = [
  '/img/cyclist/frame-1.png',
  '/img/cyclist/frame-2.png',
  '/img/cyclist/frame-3.png',
  '/img/cyclist/frame-4.png',
] as const;

const STAGE_HIKER_FRAMES = [
  '/img/hiker/frame-1.png',
  '/img/hiker/frame-2.png',
  '/img/hiker/frame-3.png',
  '/img/hiker/frame-4.png',
] as const;

type StageChapter = 'hero' | 'works' | 'journey' | 'personal' | 'contact';

const STAGE_CHAPTER_RANGES: Record<StageChapter, { from: number; to: number }> = {
  hero: { from: 0, to: 5.2 },
  works: { from: 6.2, to: 16.8 },
  journey: { from: 18.6, to: 29.6 },
  personal: { from: 31.8, to: 31.8 },
  contact: { from: 31.8, to: 45.8 },
};

// Traditional Nepali / Tibetan Lungta prayer flag 5-element sequence (Sky, Air, Fire, Water, Earth)
const HERO_FLAG_PALETTE = [
  { fill: '#35699A', ink: '#1B3B5A', border: 'rgba(27, 59, 90, 0.22)' },
  { fill: '#F6F1E4', ink: '#5B5247', border: 'rgba(27, 26, 23, 0.2)' },
  { fill: '#C64A32', ink: '#5E1D12', border: 'rgba(94, 29, 18, 0.22)' },
  { fill: '#387D5A', ink: '#18422C', border: 'rgba(24, 66, 44, 0.22)' },
  { fill: '#E3A93A', ink: '#6E4B0A', border: 'rgba(110, 75, 10, 0.22)' },
] as const;

const HERO_PRAYER_FLAGS = Array.from({ length: 13 }, (_, index) => {
  const t = 0.02 + (index / 12) * 0.96;
  // Quadratic Bezier cord anchored flush at top-left (0, 1) to top-right (600, 1)
  const mt = 1 - t;
  const x = 2 * mt * t * 300 + t * t * 600;
  const y = mt * mt * 1 + 2 * mt * t * 34 + t * t * 1;
  const dx = 2 * mt * 300 + 2 * t * 300;
  const dy = 2 * mt * 33 + 2 * t * -33;
  const angle = (Math.atan2(dy, dx) * 180) / Math.PI;
  const palette = HERO_FLAG_PALETTE[index % HERO_FLAG_PALETTE.length];
  return {
    x,
    y,
    angle,
    delay: ((index * 0.35) % 2.2).toFixed(2),
    ...palette,
  };
});

const DEFAULT_TRAIL_WIDTH = 220;
const DEFAULT_TRAIL_HEIGHT = 860;
const DEFAULT_TRAIL_PATH = buildRollercoasterPath(DEFAULT_TRAIL_WIDTH, DEFAULT_TRAIL_HEIGHT, []);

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

const COMMUNITY_MEMBERS = [
  {
    name: 'Deepak (Max) Pal Thakuri',
    role: 'Founder — DigiGurkhas, Byte.Media & Digital Loyalty Card',
    location: 'Lisbon',
  },
  {
    name: 'Suprim Tamang',
    role: 'Computer Science student at NOVA FCT',
    location: 'Lisbon',
  },
  {
    name: 'Bishwojeet Bhattarai',
    role: 'Data Analyst in BI & Analytics',
    location: 'Lisbon',
  },
  {
    name: 'Jangmu Sherpa',
    role: 'Intercultural Mediator at AIMA',
    location: 'Lisbon',
  },
  {
    name: 'Aradhya Thapa',
    role: 'BIM student in Business Administration',
    location: 'Portugal',
  },
  {
    name: 'Rushmita Shrestha',
    role: 'Telecommunications & Informatics Engineering student at ULisboa – IST',
    location: 'Lisbon',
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
  const [selectedMemberIndex, setSelectedMemberIndex] = useState(1);
  const [joinRequested, setJoinRequested] = useState(false);
  const stages = ['Discover', 'Prepare', 'Apply', 'Arrive'];
  const isSajuro = project.id === 'sajuro';
  const isSimplify = project.id === 'simplify';
  const isNepaleseInTech = project.id === 'nepalese-in-tech';
  const selectedMember = COMMUNITY_MEMBERS[selectedMemberIndex];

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

        {isNepaleseInTech && (
          <section aria-label="Nepalese in Tech EU live website" className="simplify-showcase community-showcase">
            <div className="project-preview__heading">
              <div className="community-showcase__brand">
                <img alt="Nepalese in Tech Europe logo" height={44} src="/img/logo-nepalese-in-tech.webp" width={44} />
                <div>
                  <p className="eyebrow">NEPALESE IN TECH EU · LIVE WEBSITE</p>
                  <span>WordPress community hub &amp; public member directory</span>
                </div>
              </div>
              <a
                className="simplify-showcase__link"
                href="https://nepaleseintecheu.com/members/"
                rel="noopener noreferrer"
                target="_blank"
              >
                Visit members page ↗
              </a>
            </div>
            <div className="community-showcase__stats">
              <div><strong>WordPress</strong><span>Initial website build</span></div>
              <div><strong>6 Profiles</strong><span>Featured on the site</span></div>
              <div><strong>20+ Members</strong><span>Growing EU community</span></div>
            </div>
          </section>
        )}

        <section aria-label="Interactive project preview" className="project-preview">
          <div className="project-preview__heading">
            <p className="eyebrow">INTERACTIVE PREVIEW</p>
            <span>{isNepaleseInTech ? 'Member directory & join flow' : 'Illustrative demo · no live data'}</span>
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
          {isNepaleseInTech && (
            <div className="simulator simulator--community">
              <div className="community-directory" aria-label="Featured community members">
                {COMMUNITY_MEMBERS.map((member, index) => (
                  <button
                    aria-pressed={index === selectedMemberIndex}
                    className={index === selectedMemberIndex ? 'is-selected' : ''}
                    key={member.name}
                    onClick={() => setSelectedMemberIndex(index)}
                    type="button"
                  >
                    <span>0{index + 1} · {member.location}</span>
                    <strong>{member.name}</strong>
                  </button>
                ))}
              </div>
              <p className="community-directory__detail">
                <strong>{selectedMember.name}</strong> — {selectedMember.role} ({selectedMember.location}).
              </p>
              <div className="community-directory__actions">
                <button
                  className={`pill-button ${joinRequested ? '' : 'pill-button--dark'}`}
                  onClick={() => setJoinRequested((value) => !value)}
                  type="button"
                >
                  {joinRequested ? 'Join request previewed ✓' : 'Preview join request →'}
                </button>
                <a
                  className="community-directory__external"
                  href="https://nepaleseintecheu.com/members/"
                  rel="noopener noreferrer"
                  target="_blank"
                >
                  Open nepaleseintecheu.com/members ↗
                </a>
              </div>
              <p className="simulator__note">
                {joinRequested
                  ? 'Request queued in this preview — on the live WordPress site, applicants join 20+ members across Europe.'
                  : 'Select any of the 6 featured members or preview the community join flow.'}
              </p>
            </div>
          )}
        </section>
      </article>
      <button className="back-to-works" onClick={onClose} type="button">← Back to Works</button>
    </ModalLayer>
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
  const [greetingVisible, setGreetingVisible] = useState(true);
  const [stageChapter, setStageChapter] = useState<StageChapter>('hero');
  const stageChapterRef = useRef<StageChapter>('hero');
  const stageHikerFrameRefs = useRef<Array<HTMLImageElement | null>>([]);
  const [hoveredMilestone, setHoveredMilestone] = useState<number | null>(null);
  const [runnerFacing, setRunnerFacing] = useState<'left' | 'right'>('right');
  const [briefProject, setBriefProject] = useState<Project | null>(null);
  const [activeProject, setActiveProject] = useState<Project | null>(null);
  const [selectedEndorsement, setSelectedEndorsement] = useState<(typeof ENDORSEMENTS)[number] | null>(null);
  const [frontCard, setFrontCard] = useState(0);
  const [orbitPaused, setOrbitPaused] = useState(false);
  const personalDeckRef = useRef<HTMLDivElement>(null);
  const personalCardRefs = useRef<Array<HTMLElement | null>>([]);
  const orbitAngleRef = useRef(0);
  const orbitTargetRef = useRef<number | null>(null);
  const orbitHoverRef = useRef(false);
  const orbitPausedRef = useRef(false);
  const frontCardRef = useRef(0);
  const [origin, setOrigin] = useState<'nepal' | 'portugal'>('nepal');
  const [moreToLifeOpen, setMoreToLifeOpen] = useState(false);
  const [heroVideoSrc] = useState(() => (
    window.matchMedia('(max-width: 640px)').matches ? '/media/clay-360-cream.mp4' : '/media/clay-720-cream.mp4'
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

    const updateTarget = () => {
      const stage = resolveStage(window.scrollY);
      const heroBounds = heroSectionRef.current?.getBoundingClientRect();
      if (!reducedMotion) {
        targetTimeRef.current = stage.time;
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
      setVideoPastHero(Boolean(heroBounds && heroBounds.bottom <= window.innerHeight * 0.36));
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

  useEffect(() => {
    orbitPausedRef.current = orbitPaused;
  }, [orbitPaused]);

  const focusPersonalCard = (index: number) => {
    const count = PERSONAL_CARDS.length;
    const step = (Math.PI * 2) / count;
    const current = orbitAngleRef.current;
    // Card `index` is at front when (index * step + angle) ≡ 0 (mod 2π)
    const desiredMod = -index * step;
    const diff = Math.atan2(Math.sin(desiredMod - current), Math.cos(desiredMod - current));
    orbitTargetRef.current = current + diff;
    frontCardRef.current = index;
    setFrontCard(index);
  };

  useEffect(() => {
    const deck = personalDeckRef.current;
    if (!deck) return;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const count = PERSONAL_CARDS.length;
    const step = (Math.PI * 2) / count;
    let rafId = 0;
    let lastTime = performance.now();

    const applyOrbit = (angle: number, nowSec: number) => {
      const deckWidth = deck.clientWidth || 520;
      const rx = Math.min(deckWidth * 0.36, 232);
      const rz = Math.min(deckWidth * 0.26, 165);
      let closestIdx = 0;
      let bestDepth = -Infinity;

      for (let i = 0; i < count; i += 1) {
        const el = personalCardRefs.current[i];
        if (!el) continue;
        const theta = i * step + angle;
        const sinT = Math.sin(theta);
        const cosT = Math.cos(theta);
        const depthNorm = (cosT + 1) * 0.5; // 0 (back) -> 1 (front)

        if (cosT > bestDepth) {
          bestDepth = cosT;
          closestIdx = i;
        }

        const x = sinT * rx;
        const z = cosT * rz;
        const floatY = reducedMotion ? 0 : Math.sin(nowSec * 2.2 + i * 1.3) * 5;
        const arcY = (1 - depthNorm) * -18 + floatY;
        const rotY = -sinT * 32;
        const rotZ = sinT * 3.5;
        const scale = 0.64 + depthNorm * 0.36;
        const zIndex = Math.round(depthNorm * 40) + 1;
        const brightness = 0.52 + depthNorm * 0.48;
        const opacity = 0.28 + Math.pow(depthNorm, 1.5) * 0.72;
        const blur = depthNorm < 0.55 ? (0.55 - depthNorm) * 4 : 0;

        el.style.transform = `translate3d(-50%, -50%, 0) translate3d(${x.toFixed(1)}px, ${arcY.toFixed(1)}px, ${z.toFixed(1)}px) rotateY(${rotY.toFixed(1)}deg) rotateZ(${rotZ.toFixed(1)}deg) scale(${scale.toFixed(3)})`;
        el.style.zIndex = String(zIndex);
        el.style.opacity = opacity.toFixed(3);
        el.style.filter = blur > 0.1
          ? `brightness(${brightness.toFixed(3)}) blur(${blur.toFixed(2)}px)`
          : `brightness(${brightness.toFixed(3)})`;
      }

      if (closestIdx !== frontCardRef.current) {
        frontCardRef.current = closestIdx;
        setFrontCard(closestIdx);
      }
    };

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      if (orbitTargetRef.current !== null) {
        const delta = orbitTargetRef.current - orbitAngleRef.current;
        if (Math.abs(delta) < 0.004) {
          orbitAngleRef.current = orbitTargetRef.current;
          orbitTargetRef.current = null;
        } else {
          orbitAngleRef.current += delta * Math.min(1, dt * 11);
        }
      } else if (!reducedMotion && !orbitHoverRef.current && !orbitPausedRef.current) {
        orbitAngleRef.current -= dt * 0.58;
      }

      applyOrbit(orbitAngleRef.current, now / 1000);
      rafId = window.requestAnimationFrame(tick);
    };

    applyOrbit(orbitAngleRef.current, lastTime / 1000);
    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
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
    <div className="floating-nav-controls">
      <a
        aria-label="Open Suprim Tamang CV PDF"
        className="nav-cv-link"
        href="/Suprim_Tamang_CV.pdf"
        rel="noreferrer"
        target="_blank"
      >
        CV <span aria-hidden="true">↗</span>
      </a>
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

  const goToChapter = (id: string) => {
    setMenuOpen(false);
    // Wait for the menu to unmount so the scroll lock is released first.
    window.requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' }));
  };

  const openMoreToLifeFromMenu = () => {
    setMenuOpen(false);
    window.requestAnimationFrame(() => setMoreToLifeOpen(true));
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
        <div aria-hidden="true" className="hero-prayer-flags">
          <svg className="hero-prayer-flags__svg" fill="none" viewBox="0 0 600 72">
            <path className="hero-prayer-flags__cord" d="M 0 1 Q 300 34 600 1" />
            {HERO_PRAYER_FLAGS.map((flag, index) => (
              <g
                key={index}
                transform={`translate(${flag.x.toFixed(1)}, ${flag.y.toFixed(1)}) rotate(${flag.angle.toFixed(1)})`}
              >
                <g
                  className="hero-prayer-flags__cloth"
                  style={{ '--flag-delay': `${flag.delay}s` } as CSSProperties}
                >
                  <path
                    d="M -15 0 L 15 0 L 14.1 29 Q 0 30.8 -14.5 28.4 Z"
                    fill={flag.fill}
                    stroke={flag.border}
                    strokeWidth="0.9"
                  />
                  {/* Woodblock Lungta border, four-dignity corner dots, wind-horse emblem & mantra lines */}
                  <rect
                    height="20"
                    opacity="0.24"
                    rx="1"
                    stroke={flag.ink}
                    strokeWidth="0.7"
                    width="22"
                    x="-11"
                    y="4.2"
                  />
                  <circle cx="-8.2" cy="7" fill={flag.ink} opacity="0.28" r="0.9" />
                  <circle cx="8.2" cy="7" fill={flag.ink} opacity="0.28" r="0.9" />
                  <circle cx="-8.2" cy="21.4" fill={flag.ink} opacity="0.28" r="0.9" />
                  <circle cx="8.2" cy="21.4" fill={flag.ink} opacity="0.28" r="0.9" />
                  <circle cx="0" cy="12" fill="none" opacity="0.3" r="3.2" stroke={flag.ink} strokeWidth="0.8" />
                  <path
                    d="M -6.5 17.6 H 6.5 M -5.2 20.2 H 5.2"
                    opacity="0.26"
                    stroke={flag.ink}
                    strokeLinecap="round"
                    strokeWidth="0.8"
                  />
                </g>
              </g>
            ))}
          </svg>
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
                loading="lazy"
                ref={(el) => {
                  stageHikerFrameRefs.current[index] = el;
                }}
                src={src}
                style={{ opacity: index === 0 ? 1 : 0 }}
              />
            ))}
          </div>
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
                    <button type="button" onClick={() => setActiveProject(project)}>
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
                    <button type="button" aria-label={`View case study for ${project.title}`} onClick={() => setActiveProject(project)}>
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
                  onClick={() => setActiveProject(project)}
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
              sourceSrc="/media/parachute-red.mp4"
            />
            <div className="credentials" ref={credentialsRef}>
              <span className="section-glow-sweep">CREDENTIALS &amp; STACK</span>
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
          <div
            aria-label="Personal cards orbiting in 3D; hover to pause or activate a card to bring it forward"
            className={`personal-deck ${orbitPaused ? 'is-paused' : ''}`}
            onBlur={() => {
              orbitHoverRef.current = false;
            }}
            onFocus={() => {
              orbitHoverRef.current = true;
            }}
            onMouseEnter={() => {
              orbitHoverRef.current = true;
            }}
            onMouseLeave={() => {
              orbitHoverRef.current = false;
            }}
            ref={personalDeckRef}
          >
            {/* Subtle Doctor Strange golden-amber arcane orbital ring */}
            <div aria-hidden="true" className="personal-deck__portal">
              <svg className="personal-deck__rune personal-deck__rune--outer" fill="none" viewBox="0 0 360 360">
                <circle cx="180" cy="180" r="168" stroke="rgba(229, 152, 56, 0.34)" strokeWidth="1.2" />
                <circle cx="180" cy="180" r="154" stroke="rgba(229, 152, 56, 0.24)" strokeDasharray="6 8" strokeWidth="1.2" />
                <rect x="61" y="61" width="238" height="238" stroke="rgba(229, 152, 56, 0.22)" strokeWidth="1" />
                <rect x="61" y="61" width="238" height="238" stroke="rgba(229, 152, 56, 0.22)" strokeWidth="1" transform="rotate(45 180 180)" />
              </svg>
              <svg className="personal-deck__rune personal-deck__rune--inner" fill="none" viewBox="0 0 360 360">
                <circle cx="180" cy="180" r="118" stroke="rgba(229, 152, 56, 0.3)" strokeDasharray="2 7" strokeWidth="1.4" />
                <circle cx="180" cy="180" r="96" stroke="rgba(229, 152, 56, 0.18)" strokeWidth="1" />
              </svg>
            </div>
            {PERSONAL_CARDS.map((card, index) => {
              const offset = (index - frontCard + PERSONAL_CARDS.length) % PERSONAL_CARDS.length;
              const isFront = offset === 0;
              const isMoreToLife = card.id === 'more-to-life';
              const isHouse = card.id === 'house';
              const isYouTube = card.id === 'youtube';
              return (
                <article
                  aria-label={card.title}
                  className={`personal-card ${card.style} ${isFront ? 'is-front' : ''}`}
                  data-offset={offset}
                  key={card.id}
                  onClick={() => {
                    if (!isFront) focusPersonalCard(index);
                    else if (isMoreToLife) setMoreToLifeOpen(true);
                  }}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter' || event.key === ' ') {
                      if (!isFront) {
                        event.preventDefault();
                        focusPersonalCard(index);
                      } else if (isMoreToLife) {
                        event.preventDefault();
                        setMoreToLifeOpen(true);
                      }
                    }
                  }}
                  ref={(el) => {
                    personalCardRefs.current[index] = el;
                  }}
                  role={!isFront || isMoreToLife ? 'button' : undefined}
                  tabIndex={!isFront || isMoreToLife ? 0 : undefined}
                >
                  <img alt="" decoding="async" loading="lazy" src={card.image} />
                  {!isFront && (
                    <span className="personal-card__activate">
                      0{index + 1} / 0{PERSONAL_CARDS.length}<br />
                      <span>{isMoreToLife ? 'MORE TO LIFE ↗' : isYouTube ? 'YOUTUBE ↗' : 'BRING FORWARD ↗'}</span>
                    </span>
                  )}
                  {isFront && (
                    <div className={`personal-card__content ${isHouse ? 'personal-card__content--home' : ''}`}>
                      {!isHouse && <span className="personal-card__number">0{index + 1} / 0{PERSONAL_CARDS.length}</span>}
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
                          <span className="passport-languages">NEPALI · ENGLISH<br />PORTUGUESE · HINDI</span>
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
                      )}
                      {!isHouse && (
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
          <div className="deck-controls">
            <p className="deck-hint">3D ORBIT · HOVER TO PAUSE · CLICK ANY CARD TO SUMMON</p>
            <button
              aria-pressed={orbitPaused}
              className="deck-orbit-toggle"
              onClick={() => setOrbitPaused((paused) => !paused)}
              type="button"
            >
              {orbitPaused ? 'Resume orbit ↻' : 'Pause orbit ⏸'}
            </button>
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
            <img alt={`Screenshot of the original recommendation from ${selectedEndorsement.name}`} decoding="async" loading="lazy" src={selectedEndorsement.image} />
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
      {moreToLifeOpen && (
        <Suspense fallback={null}>
          <MoreToLifeExperience onClose={() => setMoreToLifeOpen(false)} />
        </Suspense>
      )}
    </div>
  );
}
