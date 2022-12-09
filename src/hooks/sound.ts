import { useEffect, useMemo } from "react";

export function useSoundEffect(
  url: string,
  loop: boolean = false,
): () => void {
  const audio = useMemo(() => new Audio(), []);

  useEffect(() => {
    audio.src = url;
    audio.load();
  }, [audio, url]);

  useEffect(() => {
    audio.loop = loop;
  }, [audio, loop]);

  return () => {
    audio.play();
  }
}
