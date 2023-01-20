import { useCallback, useEffect, useRef } from "react";

export function useSoundEffect(
  url: string,
  loop: number = 1,
): () => void {
  const audioRef = useRef<HTMLAudioElement>();

  const getAudio = useCallback((): HTMLAudioElement => {
    if (!audioRef.current) {
      const audio = new Audio();
      audioRef.current = audio;
      audio.ontimeupdate = () => {

        const currentTime = audio.currentTime;
        const previousTime = Number(audio.dataset.tricklePreviousTime) || 0;
        audio.dataset.tricklePreviousTime = String(currentTime);
        console.log('time', { currentTime, previousTime });

        if (currentTime < previousTime) {
          const loopCount = 1 + (Number(audio.dataset.trickleLoopCount) || 1);
          audio.dataset.trickleLoopCount = String(loopCount);
          console.log('looped!', { loopCount });

          const loopMax = (Number(audio.dataset.trickleLoopMax) || Number.POSITIVE_INFINITY);
          if (loopCount >= loopMax) {
            audio.loop = false;
            audio.dataset.trickleLoopCount = String(1);
          }
        }
      };
      audio.onended = () => {
        audio.dataset.tricklePreviousTime = String(0);
      }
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
    audio.dataset.trickleLoopMax = String(loop);
  }, [getAudio, loop]);

  return useCallback(() => {
    try {
      const audio = getAudio();
      const loopMax = (Number(audio.dataset.trickleLoopMax) || Number.POSITIVE_INFINITY);
      console.log('starting to loop', loopMax > 1);
      audio.loop = loopMax > 1;
      audio.play();
    } catch (err) {
      // e.g. if user hasn't interacted with page yet, play() will throw
      console.warn('Failed to play sound', err);
    }
  }, [getAudio])
}
