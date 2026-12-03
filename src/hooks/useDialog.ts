import { useEffect, type RefObject } from 'react';

const NO_EXTRAS: ReadonlyArray<RefObject<HTMLElement | null>> = [];
const FOCUSABLE = 'a[href], button:not([disabled]), textarea, input, select, [tabindex]:not([tabindex="-1"])';

/**
 * Modal behaviour for an overlay: moves focus inside, keeps Tab cycling within
 * it, locks page scroll, and returns focus to the trigger when it closes.
 */
export function useDialog(
  containerRef: RefObject<HTMLElement | null>,
  /** Controls outside the container that belong to the dialog (e.g. a persistent close toggle). */
  extraRefs: ReadonlyArray<RefObject<HTMLElement | null>> = NO_EXTRAS,
) {
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const previouslyFocused = document.activeElement as HTMLElement | null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    // getClientRects() (unlike offsetParent) also counts position: fixed controls as visible.
    const focusables = () => [
      ...extraRefs.map((ref) => ref.current).filter((element): element is HTMLElement => Boolean(element)),
      ...container.querySelectorAll<HTMLElement>(FOCUSABLE),
    ].filter((element) => element.getClientRects().length > 0);

    (focusables()[0] ?? container).focus({ preventScroll: true });

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Tab') return;
      const items = focusables();
      if (items.length === 0) {
        event.preventDefault();
        return;
      }
      const first = items[0];
      const last = items[items.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = previousOverflow;
      previouslyFocused?.focus?.({ preventScroll: true });
    };
  }, [containerRef, extraRefs]);
}
