import { useCallback, useEffect, useRef, useState } from 'react';
import { isInstanceOf } from '../utils/guards';

// In Chrom(ium) for Android, there's a min/max aspect ratio, so don't go too extreme or it'll get distorted
const Width = 1600;
const Height = 900;
const FontSize = 250;

// Thanks, ChatGPT
function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number,
) {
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
  const initialY = Math.max(
    lineHeight,
    y - (lineHeight * (wrappedLines.length - 1)) / 2,
  );
  for (let i = 0; i < wrappedLines.length; i++) {
    ctx.fillText(wrappedLines[i], x, initialY + lineHeight * i);
  }
}

interface PipData {
  useDomPip: boolean;
  ctx?: CanvasRenderingContext2D;
  style: {
    bg: string;
    text: string;
  };
  track?: CanvasCaptureMediaStreamTrack;
  vid?: HTMLVideoElement;
  text?: string;
}

function drawText(data: PipData): void {
  if (data.useDomPip) {
    return; // do nothing
  }
  const ctx = data.ctx;
  if (!ctx) {
    console.warn('No drawing context!');
    return;
  }
  const text = data.text ?? 'error :(';
  if (!data.text) {
    console.warn('No text to draw!');
  }

  ctx.fillStyle = data.style.bg;
  ctx.fillRect(0, 0, Width, Height);
  ctx.fillStyle = data.style.text;
  wrapText(ctx, text, Width / 2, Height / 2, Width - 100, FontSize * 1.1);
  try {
    data.track?.requestFrame();
  } catch (err) {
    console.warn('Failed to request frame', err);
  }
}

const documentPictureInPicture = (window as any).documentPictureInPicture;

export function usePipMode(
  text: string | undefined,
  projectName: string | undefined,
  next?: () => void,
) {
  const ref = useRef<PipData>({
    useDomPip: !!documentPictureInPicture,
    style: {
      bg: 'white',
      text: 'black',
    },
  });

  const [pipActive, setActive] = useState(false);
  const [pipWindow, setPipWindow] = useState<Window | undefined>(undefined);

  useEffect(() => {
    const data = ref.current;
    if (data.useDomPip) {
      // no setup until startPip() is called
      return;
    }
    const canvas = document.createElement('canvas');
    canvas.style.display = 'none';
    // attempt to improve render quality
    canvas.style.width = `${Width}px`;
    canvas.style.height = `${Height}px`;
    canvas.width = Width;
    canvas.height = Height;
    document.body.appendChild(canvas);
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('getContext returned null');
    }
    data.ctx = ctx;

    // initialize styles
    const style = getComputedStyle(canvas);
    data.style = {
      bg: style.getPropertyValue('--color-bg-2'),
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
    data.track =
      stream.getTracks().find(isInstanceOf(CanvasCaptureMediaStreamTrack)) ??
      undefined;
    data.vid = vid;

    vid.onleavepictureinpicture = () => {
      vid.pause();
      setActive(false);
    };

    return () => {
      canvas.remove();
      vid.remove();
      data.ctx = undefined;
      data.track = undefined;
      data.vid = undefined;
      // Exit PIP if needed
      navigator.mediaSession.playbackState = 'none';
      if (document.pictureInPictureElement) {
        console.info('usePip unmounting, exiting PIP');
        document
          .exitPictureInPicture()
          .catch((err) => console.warn('Failed to exit PIP mode', err));
      }
    };
  }, []);

  useEffect(() => {
    if (next) {
      // https://googlechrome.github.io/samples/media-session/slides.html
      try {
        navigator.mediaSession.setActionHandler('nextslide' as any, () => {
          next();
        });
      } catch {
        console.warn('nextslide is not supported, falling back to nexttrack');
        navigator.mediaSession.setActionHandler('nexttrack', () => {
          next();
        });
      }
    }
    return () => {
      // Commented out because sometimes the button disappears and idk why
      // try {
      //   navigator.mediaSession.setActionHandler("nexttrack", null);
      //   navigator.mediaSession.setActionHandler("nextslide" as any, null);
      // } catch { }
    };
  }, [next]);

  const startPip = useCallback(
    (enabled: boolean = true) => {
      // experimental: Document PIP
      if (documentPictureInPicture) {
        if (enabled && !pipWindow) {
          documentPictureInPicture
            .requestWindow({})
            .then((pipWindow: Window) => {
              // Taken from https://developer.chrome.com/docs/web-platform/document-picture-in-picture/#copy-style-sheets-to-the-picture-in-picture-window

              // Copy style sheets over from the initial document
              // so that the player looks the same.
              [...document.styleSheets].forEach((styleSheet) => {
                try {
                  const cssRules = [...styleSheet.cssRules]
                    .map((rule) => rule.cssText)
                    .join('');
                  const style = document.createElement('style');

                  style.textContent = cssRules;
                  pipWindow.document.head.appendChild(style);
                } catch (e) {
                  const link = document.createElement('link');

                  link.rel = 'stylesheet';
                  link.media = String(styleSheet.media);
                  link.type = styleSheet.type;
                  link.href = styleSheet.href as string;
                  pipWindow.document.head.appendChild(link);
                }
              });
              // copy classes from <html>, e.g. DarkModeProvider
              pipWindow.document.documentElement.classList.add(
                ...document.documentElement.classList,
              );

              const meta = pipWindow.document.createElement('meta');
              pipWindow.document.head.appendChild(meta);
              meta.outerHTML = '<meta name="theme-color" content="#09819f" />';
              pipWindow.document.title = 'Trickle pop-out';

              setPipWindow(pipWindow);
              setActive(true);

              pipWindow.addEventListener('pagehide', () => {
                setPipWindow(undefined);
                setActive(false);
              });
            })
            .catch((err: unknown) =>
              console.warn('Failed to start domPIP mode', err),
            );
        } else if (!enabled && pipWindow) {
          try {
            pipWindow.close();
          } catch (err) {
            console.warn('Failed to close domPIP window', err);
          }
          setPipWindow(undefined);
          setActive(false);
        }
        return;
      }
      // normal: video PIP
      const vid = ref.current.vid;
      if (!vid) {
        return;
      }
      if (enabled) {
        drawText(ref.current);
        navigator.mediaSession.playbackState = 'playing';
        Promise.resolve()
          .then(() => ref.current.track?.requestFrame())
          .then(() => vid.play())
          .then(() => vid.requestPictureInPicture())
          .then(() => setActive(true))
          .catch((err) => console.warn('Failed to start PIP mode', err));
      } else {
        vid.pause();
        navigator.mediaSession.playbackState = 'none';
        if (document.pictureInPictureElement) {
          console.info('PIP turned off, exiting PIP');
          document
            .exitPictureInPicture()
            .catch((err) => console.warn('Failed to exit PIP mode', err));
        }
        setActive(false);
      }
    },
    [pipWindow],
  );

  useEffect(() => {
    const ctx = ref.current.ctx;
    if (!ctx) {
      // Document PIP
      if (text) {
        if (pipWindow) {
          pipWindow.document.title = text;
        }
      } else {
        startPip(false);
      }
      return;
    }

    console.log(`PIP text changed(?) to '${text}'`, { text });

    if (text) {
      ref.current.text = text;
      drawText(ref.current);
      try {
        navigator.mediaSession.metadata = new MediaMetadata({
          title: text,
          album: projectName,
          artist: 'Trickle',
        });
      } catch (err) {
        console.warn('Failed to set media metadata', err);
      }
    } else {
      startPip(false);
    }
  }, [projectName, startPip, text, pipWindow]);

  return {
    startPip,
    pipActive,
    pipWindow,
  };
}
