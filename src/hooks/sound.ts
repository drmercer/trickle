import { useCallback, useEffect, useRef } from "react";

export function useSoundEffect(
  url: string,
  loop: boolean = false,
): () => void {
  const audioRef = useRef<HTMLAudioElement>();

  const getAudio = useCallback((): HTMLAudioElement => {
    if (!audioRef.current) {
      audioRef.current = new Audio();
    }
    return audioRef.current;
  }, [])

  useEffect(() => {
    const audio = getAudio();
    audio.src = url;
    audio.load();
  }, [getAudio, url]);

  useEffect(() => {
    const audio = getAudio();
    audio.loop = loop;
  }, [getAudio, loop]);

  return () => {
    const audio = getAudio();
    audio.play();
  }
}
