import { useEffect, useState } from "react";

export function useNow(interval = 15 * 1000) {
  const [time, setTime] = useState(() => Date.now());

  useEffect(() => {
    const handle = setInterval(() => {
      setTime(Date.now());
    }, interval);
    return () => clearInterval(handle);
  }, [setTime, interval]);

  return time;
}
