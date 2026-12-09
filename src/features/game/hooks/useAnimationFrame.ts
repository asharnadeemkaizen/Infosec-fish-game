import { useEffect, useEffectEvent } from 'react';

/**
 * Calls `onFrame(dtSeconds)` once per display frame while `active` is true.
 * The callback always sees the latest props/state without restarting the loop.
 */
export function useAnimationFrame(onFrame: (dtSeconds: number) => void, active: boolean): void {
  const handleFrame = useEffectEvent(onFrame);

  useEffect(() => {
    if (!active) return;

    let frameId = 0;
    let previous: number | null = null;

    const loop = (now: number) => {
      if (previous !== null) handleFrame((now - previous) / 1000);
      previous = now;
      frameId = requestAnimationFrame(loop);
    };

    frameId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(frameId);
  }, [active]);
}
