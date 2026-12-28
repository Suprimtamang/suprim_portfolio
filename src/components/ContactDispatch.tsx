import { useEffect, useRef, useState } from 'react';
import { CONTACT_EMAIL } from '../data/portfolio';

function formatLisbonTime() {
  try {
    return new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Europe/Lisbon',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }).format(new Date());
  } catch {
    return '';
  }
}

export function ContactDispatch({ onJumpToCommunity }: { onJumpToCommunity: () => void }) {
  const [lisbonTime, setLisbonTime] = useState(formatLisbonTime);
  const [emailCopied, setEmailCopied] = useState(false);
  const [coffeeOpen, setCoffeeOpen] = useState(false);
  const copiedTimerRef = useRef<number | null>(null);

  useEffect(() => {
    const interval = window.setInterval(() => {
      setLisbonTime(formatLisbonTime());
    }, 30_000);
    return () => {
      window.clearInterval(interval);
      if (copiedTimerRef.current !== null) {
        window.clearTimeout(copiedTimerRef.current);
      }
    };
  }, []);

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(CONTACT_EMAIL);
      setEmailCopied(true);
      if (copiedTimerRef.current !== null) {
        window.clearTimeout(copiedTimerRef.current);
      }
      copiedTimerRef.current = window.setTimeout(() => {
        setEmailCopied(false);
        copiedTimerRef.current = null;
      }, 2200);
    } catch {
      window.location.href = `mailto:${CONTACT_EMAIL}`;
    }
  };

  return (
    <div className="contact-dispatch" id="contact-panel">
      <div className="contact-dispatch__status">
        <span className="contact-dispatch__availability">
          <span aria-hidden="true" className="contact-dispatch__pulse" />
          OPEN TO ROLES &amp; COLLABORATIONS
        </span>
        {lisbonTime && (
          <span className="contact-dispatch__clock">
            LISBON, PT · <strong>{lisbonTime}</strong>
          </span>
        )}
      </div>

      <div className="contact-dispatch__mail">
        <span className="contact-dispatch__label">DIRECT DISPATCH · MAIL ME</span>
        <div className="contact-dispatch__mail-row">
          <a className="contact-dispatch__email" href={`mailto:${CONTACT_EMAIL}`}>
            {CONTACT_EMAIL}
          </a>
          <div className="contact-dispatch__mail-actions">
            <button
              aria-live="polite"
              className={`dispatch-btn dispatch-btn--ghost ${emailCopied ? 'is-copied' : ''}`}
              onClick={() => void copyEmail()}
              type="button"
            >
              {emailCopied ? 'Copied ✓' : 'Copy'}
            </button>
            <a className="dispatch-btn dispatch-btn--ink" href={`mailto:${CONTACT_EMAIL}`}>
              Compose <span aria-hidden="true">↗</span>
            </a>
          </div>
        </div>
      </div>

      <div className="contact-dispatch__socials">
        <span className="contact-dispatch__label">OR FIND ME ELSEWHERE&nbsp;↗</span>
        <div className="contact-dispatch__social-grid">
          <a
            className="dispatch-social"
            href="https://www.linkedin.com/in/suprim-tamang-b864a9242"
            rel="noopener noreferrer"
            target="_blank"
          >
            <svg aria-hidden="true" fill="currentColor" height="15" viewBox="0 0 24 24" width="15">
              <path d="M6.94 8.5H3.56V19.5H6.94V8.5ZM5.25 3.5C4.14 3.5 3.25 4.39 3.25 5.5C3.25 6.6 4.14 7.5 5.25 7.5C6.35 7.5 7.25 6.6 7.25 5.5C7.25 4.39 6.35 3.5 5.25 3.5ZM20.44 13.02C20.44 9.88 18.76 8.22 16.16 8.22C14.37 8.22 13.48 9.2 13.02 9.93V8.5H9.65C9.7 9.48 9.65 19.5 9.65 19.5H13.02V13.36C13.02 13.02 13.05 12.69 13.15 12.45C13.42 11.78 14.03 11.09 15.07 11.09C16.41 11.09 17.06 12.11 17.06 13.6V19.5H20.44V13.02Z" />
            </svg>
            <span>LinkedIn</span>
            <i aria-hidden="true">↗</i>
          </a>

          <a
            className="dispatch-social"
            href="https://github.com/Suprimtamang"
            rel="noopener noreferrer"
            target="_blank"
          >
            <svg aria-hidden="true" fill="currentColor" height="15" viewBox="0 0 24 24" width="15">
              <path d="M12 2C6.48 2 2 6.58 2 12.23C2 16.75 4.87 20.58 8.84 21.93C9.34 22.02 9.52 21.71 9.52 21.44C9.52 21.2 9.51 20.4 9.51 19.55C7 20.02 6.35 18.92 6.15 18.35C6.04 18.06 5.55 17.17 5.12 16.93C4.77 16.74 4.27 16.27 5.11 16.26C5.9 16.25 6.47 17.01 6.66 17.32C7.57 18.88 9.02 18.44 9.6 18.17C9.69 17.5 9.95 17.05 10.24 16.79C8.02 16.53 5.69 15.65 5.69 11.74C5.69 10.63 6.08 9.71 6.72 9C6.62 8.74 6.27 7.69 6.82 6.28C6.82 6.28 7.66 6.01 9.57 7.33C10.37 7.1 11.22 6.99 12.07 6.99C12.92 6.99 13.77 7.1 14.57 7.33C16.48 6 17.32 6.28 17.32 6.28C17.87 7.69 17.52 8.74 17.42 9C18.06 9.71 18.45 10.62 18.45 11.74C18.45 15.66 16.11 16.53 13.88 16.79C14.25 17.11 14.57 17.73 14.57 18.7C14.57 20.08 14.56 21.09 14.56 21.44C14.56 21.71 14.74 22.03 15.25 21.93C19.21 20.58 22.08 16.74 22.08 12.23C22.08 6.58 17.57 2 12 2Z" />
            </svg>
            <span>GitHub</span>
            <i aria-hidden="true">↗</i>
          </a>

          <a
            className="dispatch-social"
            href="https://www.youtube.com/@suprimtamang3121"
            rel="noopener noreferrer"
            target="_blank"
          >
            <svg aria-hidden="true" fill="currentColor" height="15" viewBox="0 0 24 24" width="15">
              <path d="M21.58 7.19C21.35 6.33 20.67 5.65 19.81 5.42C18.25 5 12 5 12 5C12 5 5.75 5 4.19 5.42C3.33 5.65 2.65 6.33 2.42 7.19C2 8.75 2 12 2 12C2 12 2 15.25 2.42 16.81C2.65 17.67 3.33 18.35 4.19 18.58C5.75 19 12 19 12 19C12 19 18.25 19 19.81 18.58C20.67 18.35 21.35 17.67 21.58 16.81C22 15.25 22 12 22 12C22 12 22 8.75 21.58 7.19ZM10 15V9L15.2 12L10 15Z" />
            </svg>
            <span>YouTube</span>
            <i aria-hidden="true">↗</i>
          </a>

          <button
            className="dispatch-social"
            onClick={onJumpToCommunity}
            type="button"
          >
            <svg aria-hidden="true" fill="none" height="15" stroke="currentColor" strokeWidth="1.9" viewBox="0 0 24 24" width="15">
              <circle cx="12" cy="12" r="9" />
              <path d="M3.6 9H20.4M3.6 15H20.4M12 3C9.6 5.6 8.5 8.7 8.5 12C8.5 15.3 9.6 18.4 12 21C14.4 18.4 15.5 15.3 15.5 12C15.5 8.7 14.4 5.6 12 3Z" />
            </svg>
            <span>Nepalese in Tech</span>
            <i aria-hidden="true">↑</i>
          </button>
        </div>
      </div>

      <div className="contact-dispatch__footer">
        <button
          aria-expanded={coffeeOpen}
          className={`dispatch-coffee ${coffeeOpen ? 'is-open' : ''}`}
          onClick={() => setCoffeeOpen((open) => !open)}
          type="button"
        >
          <svg
            aria-hidden="true"
            className="dispatch-coffee__icon"
            fill="none"
            height="16"
            stroke="currentColor"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="1.9"
            viewBox="0 0 24 24"
            width="16"
          >
            <path d="M17 8h1.5a3.5 3.5 0 0 1 0 7H17" />
            <path d="M4 8h13v7a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5V8Z" />
            <path d="M7.5 4v1.5M10.5 3v2.5M13.5 4v1.5" />
          </svg>
          <span>
            {coffeeOpen
              ? 'Espressolab, Rossio — coffee’s on me!'
              : 'Let’s grab a coffee in Lisbon'}
          </span>
        </button>

        <a className="dispatch-resume" download href="/Suprim_Tamang_CV.pdf">
          <svg
            aria-hidden="true"
            className="dispatch-resume__icon"
            fill="none"
            height="15"
            stroke="currentColor"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="2"
            viewBox="0 0 24 24"
            width="15"
          >
            <path d="M12 3v12" />
            <path d="M7.5 10.5 12 15l4.5-4.5" />
            <path d="M4 17.5v1.5a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-1.5" />
          </svg>
          Download Resume (PDF)
        </a>
      </div>
    </div>
  );
}
