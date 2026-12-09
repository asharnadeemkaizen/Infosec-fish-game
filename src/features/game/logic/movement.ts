import { clamp, clampToBounds, distance, isZero, type Vector } from '@/lib/geometry';
import type { RandomSource } from '@/lib/random';
import { EMAIL_BOUNDS, FISH_BOUNDS, MOVEMENT } from '../config';
import type { Facing, Fish, FloatingEmail } from '../types';

function facingFor(dx: number, current: Facing): Facing {
  if (dx > 0) return 'right';
  if (dx < 0) return 'left';
  return current;
}

/** Where the fish bites from: just in front of its head. */
export function mouthPosition(fish: Fish): Vector {
  const offset = fish.facing === 'left' ? -MOVEMENT.mouthOffset : MOVEMENT.mouthOffset;
  return { x: fish.position.x + offset, y: fish.position.y };
}

/**
 * Starts the fish swimming towards a tapped point. The fish turns towards the point and
 * stops with its *mouth* on it, so tapping an email puts the fish in bite range.
 */
export function setSwimTarget(fish: Fish, point: Vector): Fish {
  const facing = facingFor(point.x - fish.position.x, fish.facing);
  const mouthOffset = facing === 'left' ? -MOVEMENT.mouthOffset : MOVEMENT.mouthOffset;
  return {
    ...fish,
    facing,
    target: clampToBounds({ x: point.x - mouthOffset, y: point.y }, FISH_BOUNDS),
  };
}

/** Turns the fish to face a point (used when it bites something beside or behind it). */
export function faceTowards(fish: Fish, point: Vector): Fish {
  const facing = facingFor(point.x - fish.position.x, fish.facing);
  return facing === fish.facing ? fish : { ...fish, facing };
}

/**
 * Advances the fish by `dt` seconds. Manual steering (`direction`, each axis -1..1)
 * wins over a tap target and cancels it.
 */
export function stepFish(fish: Fish, direction: Vector, dt: number): Fish {
  if (!isZero(direction)) {
    const length = Math.hypot(direction.x, direction.y);
    const step = (MOVEMENT.fishSpeed * dt) / length;
    return {
      position: clampToBounds(
        { x: fish.position.x + direction.x * step, y: fish.position.y + direction.y * step },
        FISH_BOUNDS,
      ),
      facing: facingFor(direction.x, fish.facing),
      target: null,
    };
  }

  if (!fish.target) return fish;

  const remaining = distance(fish.position, fish.target);
  const step = MOVEMENT.fishSeekSpeed * dt;
  if (remaining <= step) {
    return { ...fish, position: fish.target, target: null };
  }

  const ratio = step / remaining;
  return {
    ...fish,
    position: {
      x: fish.position.x + (fish.target.x - fish.position.x) * ratio,
      y: fish.position.y + (fish.target.y - fish.position.y) * ratio,
    },
  };
}

/**
 * Random-walk drift for one email over `dt` seconds. Velocity jitter is scaled by
 * √(dt / jitterInterval) so the motion looks the same at any frame rate.
 */
export function driftEmail(
  floating: FloatingEmail,
  dt: number,
  random: RandomSource,
): FloatingEmail {
  const jitter = MOVEMENT.emailJitter * Math.sqrt(dt / MOVEMENT.jitterInterval);
  let vx = floating.velocity.x + (random() - 0.5) * jitter;
  let vy = floating.velocity.y + (random() - 0.5) * jitter;

  const speed = Math.hypot(vx, vy);
  if (speed > MOVEMENT.emailMaxSpeed) {
    vx *= MOVEMENT.emailMaxSpeed / speed;
    vy *= MOVEMENT.emailMaxSpeed / speed;
  }

  const x = floating.position.x + vx * dt;
  const y = floating.position.y + vy * dt;
  if (x < EMAIL_BOUNDS.minX || x > EMAIL_BOUNDS.maxX) vx = -vx;
  if (y < EMAIL_BOUNDS.minY || y > EMAIL_BOUNDS.maxY) vy = -vy;

  return {
    ...floating,
    position: {
      x: clamp(x, EMAIL_BOUNDS.minX, EMAIL_BOUNDS.maxX),
      y: clamp(y, EMAIL_BOUNDS.minY, EMAIL_BOUNDS.maxY),
    },
    velocity: { x: vx, y: vy },
  };
}

/** An email is in reach if it's near the mouth or touching the fish's body. */
function isInBiteRange(fish: Fish, mouth: Vector, point: Vector): boolean {
  return (
    distance(point, mouth) <= MOVEMENT.mouthReach ||
    distance(point, fish.position) <= MOVEMENT.bodyReach
  );
}

/**
 * The id of the free email the fish would bite right now, or `null`. Of all emails in
 * reach, the one closest to the mouth wins.
 */
export function findBiteTarget(
  emails: readonly FloatingEmail[],
  fish: Fish,
  unavailableIds: ReadonlySet<string>,
): string | null {
  const mouth = mouthPosition(fish);
  let closestId: string | null = null;
  let closestDistance = Infinity;

  for (const floating of emails) {
    if (unavailableIds.has(floating.email.id)) continue;
    if (!isInBiteRange(fish, mouth, floating.position)) continue;
    const d = distance(floating.position, mouth);
    if (d < closestDistance) {
      closestDistance = d;
      closestId = floating.email.id;
    }
  }
  return closestId;
}
