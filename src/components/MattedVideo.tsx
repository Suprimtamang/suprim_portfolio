import { useEffect, useRef, useState, type RefObject } from 'react';
import { primeVideosForScrubbing } from '../lib/video';

export interface MattedVideoProps {
  ariaLabel: string;
  autoPlay?: boolean;
  canvasRef?: RefObject<HTMLCanvasElement | null>;
  className: string;
  loop?: boolean;
  loopStart?: number;
  loopUntil?: number;
  matteRef: RefObject<HTMLVideoElement | null>;
  matteSrc: string;
  paused?: boolean;
  playbackRate?: number;
  sourceRef: RefObject<HTMLVideoElement | null>;
  sourceSrc: string;
}

export function MattedVideo({
  ariaLabel,
  autoPlay = false,
  canvasRef: externalCanvasRef,
  className,
  loop = false,
  loopStart = 0,
  loopUntil,
  matteRef,
  matteSrc,
  paused = false,
  playbackRate = 1,
  sourceRef,
  sourceSrc,
}: MattedVideoProps) {
  const internalCanvasRef = useRef<HTMLCanvasElement>(null);
  const canvasRef = externalCanvasRef ?? internalCanvasRef;
  const [shouldPreload, setShouldPreload] = useState(autoPlay);

  useEffect(() => {
    if (shouldPreload) return;
    const canvas = canvasRef.current;
    if (!canvas) return;

    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      setShouldPreload(true);
      observer.disconnect();
    }, { rootMargin: '500px 0px' });

    observer.observe(canvas);
    return () => observer.disconnect();
  }, [canvasRef, shouldPreload]);

  useEffect(() => {
    const source = sourceRef.current;
    const matte = matteRef.current;
    if (!source || !matte) return;
    source.playbackRate = playbackRate;
    matte.playbackRate = playbackRate;
  }, [matteRef, playbackRate, sourceRef]);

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
            console.error(`Unable to play the ${label}.`, result.reason);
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
        && Math.abs(source.currentTime / source.duration - matte.currentTime / matte.duration) < 0.03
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
            const rawAlpha = alpha[pixel];
            // Tighten matte ramp to remove milky semi-transparency and bright white halo fringe
            if (rawAlpha <= 26) {
              image.data[pixel + 3] = 0;
            } else if (rawAlpha >= 175) {
              image.data[pixel + 3] = 255;
            } else {
              const normalized = (rawAlpha - 26) / (175 - 26);
              image.data[pixel + 3] = Math.round(normalized * 255);
              // De-fringe white backdrop spill on soft edges
              const unmix = 1 / Math.max(0.35, normalized);
              image.data[pixel] = Math.max(0, Math.min(255, Math.round((image.data[pixel] - 255 * (1 - normalized)) * unmix)));
              image.data[pixel + 1] = Math.max(0, Math.min(255, Math.round((image.data[pixel + 1] - 255 * (1 - normalized)) * unmix)));
              image.data[pixel + 2] = Math.max(0, Math.min(255, Math.round((image.data[pixel + 2] - 255 * (1 - normalized)) * unmix)));
            }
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
        && (source.currentTime >= loopUntil || source.currentTime < loopStart)
      ) {
        source.currentTime = loopStart;
        if (matte.readyState >= HTMLMediaElement.HAVE_METADATA) {
          matte.currentTime = loopStart;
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
  }, [autoPlay, loopStart, loopUntil, matteRef, sourceRef]);

  return (
    <>
      <canvas aria-label={ariaLabel} className={className} ref={canvasRef} role="img" />
      <video
        aria-hidden="true"
        className="journey-media-source"
        loop={loop}
        muted
        playsInline
        preload={shouldPreload ? 'auto' : 'metadata'}
        ref={sourceRef}
        src={sourceSrc}
      />
      <video
        aria-hidden="true"
        className="journey-media-source"
        loop={loop}
        muted
        playsInline
        preload={shouldPreload ? 'auto' : 'metadata'}
        ref={matteRef}
        src={matteSrc}
      />
    </>
  );
}
