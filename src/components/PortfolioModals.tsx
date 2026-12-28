import { useEffect, useRef, useState, type ReactNode, type RefObject } from 'react';
import {
  COMMUNITY_MEMBERS,
  SAJURO_VIEWS,
  type Endorsement,
  type Project,
} from '../data/portfolio';
import { useDialog } from '../hooks/useDialog';

export function ModalLayer({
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

export function BriefNote({ project, onClose }: { project: Project; onClose: () => void }) {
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

export function EndorsementModal({
  endorsement,
  onClose,
}: {
  endorsement: Endorsement;
  onClose: () => void;
}) {
  return (
    <ModalLayer
      className="portfolio-overlay portfolio-overlay--endorsement"
      labelledBy="endorsement-dialog-title"
      onBackdrop={onClose}
    >
      <section className="endorsement-dialog">
        <button aria-label="Close recommendation" className="overlay-close" onClick={onClose} type="button">×</button>
        <p className="eyebrow">FULL RECOMMENDATION · {endorsement.date}</p>
        <h2 id="endorsement-dialog-title">{endorsement.name}</h2>
        <p className="endorsement-dialog__role">{endorsement.role}</p>
        <img
          alt={`Screenshot of the original recommendation from ${endorsement.name}`}
          decoding="async"
          loading="lazy"
          src={endorsement.image}
        />
        <blockquote>{endorsement.quote}</blockquote>
      </section>
    </ModalLayer>
  );
}

export function ProjectCaseStudy({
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
