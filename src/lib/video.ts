/**
 * iOS Safari (and some Android browsers) ignore `preload="auto"` and will not
 * decode or paint frames for a video that has never been played. Videos that
 * are only ever scrubbed via `currentTime` therefore stay blank on phones.
 * A muted play() immediately followed by pause() "unlocks" them.
 */
export function primeVideo(video: HTMLVideoElement): Promise<boolean> {
  if (video.dataset.primed === 'true') return Promise.resolve(true);
  video.muted = true;
  // No currentTime restore: the scroll scrubbers own playback position and
  // correct it on their next frame, so restoring here would only fight them.
  return video.play().then(
    () => {
      video.pause();
      video.dataset.primed = 'true';
      return true;
    },
    () => false,
  );
}

const GESTURE_EVENTS = ['touchend', 'pointerup', 'click', 'keydown'] as const;

/**
 * Primes videos right away, and again on the first user gesture for browsers
 * that block even muted playback until the visitor interacts (e.g. iOS Low
 * Power Mode). Returns a cleanup function.
 */
export function primeVideosForScrubbing(videos: HTMLVideoElement[]): () => void {
  let done = false;

  const retry = () => {
    void Promise.all(videos.map(primeVideo)).then((results) => {
      if (results.every(Boolean)) detach();
    });
  };

  const detach = () => {
    if (done) return;
    done = true;
    GESTURE_EVENTS.forEach((type) => window.removeEventListener(type, retry, true));
  };

  GESTURE_EVENTS.forEach((type) => window.addEventListener(type, retry, { capture: true, passive: true }));
  retry();
  return detach;
}
