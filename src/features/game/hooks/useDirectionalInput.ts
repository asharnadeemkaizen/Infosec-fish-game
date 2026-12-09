import { useCallback, useEffect, useRef } from 'react';
import { ZERO_VECTOR, type Vector } from '@/lib/geometry';

export type Direction = 'up' | 'down' | 'left' | 'right';

const KEY_TO_DIRECTION: Readonly<Record<string, Direction>> = {
  ArrowUp: 'up',
  ArrowDown: 'down',
  ArrowLeft: 'left',
  ArrowRight: 'right',
  w: 'up',
  s: 'down',
  a: 'left',
  d: 'right',
};

export interface DirectionalInput {
  /** Current steering vector, each axis -1, 0 or 1. Read it inside the game loop. */
  readDirection: () => Vector;
  /** For on-screen controls. */
  press: (direction: Direction) => void;
  release: (direction: Direction) => void;
}

/** Tracks held arrow / WASD keys and on-screen d-pad presses. */
export function useDirectionalInput(enabled: boolean): DirectionalInput {
  const held = useRef(new Set<Direction>());

  useEffect(() => {
    const pressed = held.current;
    if (!enabled) {
      pressed.clear();
      return;
    }

    const onKeyDown = (event: KeyboardEvent) => {
      const direction = KEY_TO_DIRECTION[event.key] ?? KEY_TO_DIRECTION[event.key.toLowerCase()];
      if (!direction) return;
      event.preventDefault();
      pressed.add(direction);
    };
    const onKeyUp = (event: KeyboardEvent) => {
      const direction = KEY_TO_DIRECTION[event.key] ?? KEY_TO_DIRECTION[event.key.toLowerCase()];
      if (direction) pressed.delete(direction);
    };
    const clearAll = () => pressed.clear();

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', clearAll);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', clearAll);
      pressed.clear();
    };
  }, [enabled]);

  const readDirection = useCallback((): Vector => {
    const pressed = held.current;
    if (pressed.size === 0) return ZERO_VECTOR;
    return {
      x: (pressed.has('right') ? 1 : 0) - (pressed.has('left') ? 1 : 0),
      y: (pressed.has('down') ? 1 : 0) - (pressed.has('up') ? 1 : 0),
    };
  }, []);

  const press = useCallback((direction: Direction) => held.current.add(direction), []);
  const release = useCallback((direction: Direction) => held.current.delete(direction), []);

  return { readDirection, press, release };
}
