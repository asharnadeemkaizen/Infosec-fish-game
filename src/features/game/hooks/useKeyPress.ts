import { useEffect, useEffectEvent } from 'react';

/** Runs `handler` when `key` (a `KeyboardEvent.key` value) is pressed, ignoring auto-repeat. */
export function useKeyPress(key: string, handler: () => void, enabled = true): void {
  const onPress = useEffectEvent(handler);

  useEffect(() => {
    if (!enabled) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== key) return;
      event.preventDefault();
      if (!event.repeat) onPress();
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [key, enabled]);
}
