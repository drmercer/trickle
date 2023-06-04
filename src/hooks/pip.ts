import { useCallback, useEffect, useRef, useState } from "react";
import { isInstanceOf } from "../utils/guards";

// In Chrom(ium) for Android, there's a min/max aspect ratio, so don't go too extreme or it'll get distorted
const Width = 1600;
const Height = 900;
const FontSize = 250;

// Thanks, ChatGPT
function wrapText(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, maxWidth: number, lineHeight: number) {
  const words = text.split(' ');
  let line = '';
  let wrappedLines = [];

  for (let i = 0; i < words.length; i++) {
    const word = words[i];
    const metrics = ctx.measureText(line + word);
    const testWidth = metrics.width;

    if (testWidth > maxWidth && i > 0) {
      wrappedLines.push(line);
      line = word + ' ';
    } else {
      line += word + ' ';
    }
  }

  wrappedLines.push(line); // Push the last line

  // Draw each line of wrapped text
  const initialY = Math.max(lineHeight, y - (lineHeight * (wrappedLines.length - 1) / 2))
  for (let i = 0; i < wrappedLines.length; i++) {
    ctx.fillText(wrappedLines[i], x, initialY + (lineHeight * i));
  }
}

export function usePipMode(text: string | undefined, next?: () => void) {
  const ctxRef = useRef<CanvasRenderingContext2D | null>(null)
  const styleRef = useRef({
    bg: 'white',
    text: 'black',
  })
  const trackRef = useRef<CanvasCaptureMediaStreamTrack | null>(null);
  const vidRef = useRef<HTMLVideoElement | null>(null)

  const [pipActive, setActive] = useState(false);

  useEffect(() => {
    const canvas = document.createElement('canvas');
    canvas.style.display = 'none';
    // attempt to improve render quality
    canvas.style.width = `${Width / window.devicePixelRatio}px`;
    canvas.style.height = `${Height / window.devicePixelRatio}px`;
    canvas.width = Width;
    canvas.height = Height;
    document.body.appendChild(canvas);
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('getContext returned null');
    }
    ctxRef.current = ctx;

    // initialize styles
    const style = getComputedStyle(canvas);
    styleRef.current = {
      bg: style.getPropertyValue('--color-bg-3'),
      text: style.getPropertyValue('--color-text'),
    };
    ctx.font = `${FontSize}px ${style.getPropertyValue('font-family')}`;
    ctx.textAlign = 'center';
    // attempt to reduce text aliasing
    ctx.imageSmoothingEnabled = false;
    (ctx as any).textRendering = 'optimizeLegibility';

    const vid = document.createElement('video');
    vid.style.display = 'none';
    document.body.appendChild(vid);
    const stream = canvas.captureStream();
    vid.srcObject = stream;
    trackRef.current = stream.getTracks().find(isInstanceOf(CanvasCaptureMediaStreamTrack)) ?? null;
    vidRef.current = vid;

    vid.onleavepictureinpicture = () => {
      vid.pause();
      setActive(false);
    }

    return () => {
      canvas.remove();
      vid.remove();
      ctxRef.current = null;
      trackRef.current = null;
      vidRef.current = null;
      // Exit PIP if needed
      navigator.mediaSession.playbackState = 'none';
      if (document.pictureInPictureElement) {
        console.info('usePip unmounting, exiting PIP');
        document.exitPictureInPicture()
          .catch(err => console.warn('Failed to exit PIP mode', err));
      }
    }
  }, []);

  useEffect(() => {
    if (next) {
      // https://googlechrome.github.io/samples/media-session/slides.html
      try {
        navigator.mediaSession.setActionHandler("nextslide" as any, () => {
          next();
        });
      } catch {
        console.warn('nextslide is not supported, falling back to nexttrack');
        navigator.mediaSession.setActionHandler("nexttrack", () => {
          next();
        });
      }
    }
    return () => {
      try {
        navigator.mediaSession.setActionHandler("nexttrack", null);
        navigator.mediaSession.setActionHandler("nextslide" as any, null);
      } catch { }
    }
  }, [next]);

  const startPip = useCallback((enabled: boolean = true) => {
    const vid = vidRef.current;
    if (!vid) {
      return;
    }
    if (enabled) {
      navigator.mediaSession.playbackState = 'playing';
      Promise.resolve()
        .then(() => trackRef.current?.requestFrame())
        .then(() => vid.play())
        .then(() => vid.requestPictureInPicture())
        .then(() => setActive(true))
        .catch(err => console.warn('Failed to start PIP mode', err));
    } else {
      vid.pause();
      navigator.mediaSession.playbackState = 'none';
      if (document.pictureInPictureElement) {
        console.info('PIP turned off, exiting PIP');
        document.exitPictureInPicture()
          .catch(err => console.warn('Failed to exit PIP mode', err));
      }
      setActive(false);
    }
  }, []);

  useEffect(() => {
    const ctx = ctxRef.current;
    if (!ctx) {
      return;
    }

    console.log(`PIP text changed(?) to '${text}'`, { text });

    if (text) {
      ctx.fillStyle = styleRef.current.bg;
      ctx.fillRect(0, 0, Width, Height);
      ctx.fillStyle = styleRef.current.text;
      wrapText(ctx, text, Width / 2, Height / 2, Width - 100, FontSize * 1.1);
    } else {
      startPip(false);
    }

  }, [startPip, text])

  return {
    startPip,
    pipActive,
  };
}
