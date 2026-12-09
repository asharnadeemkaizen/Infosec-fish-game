import { describe, expect, it } from 'vitest';
import { ZERO_VECTOR } from '@/lib/geometry';
import { constantRandom, seededRandom } from '@/test/seededRandom';
import { EMAIL_BOUNDS, FISH_BOUNDS, MOVEMENT } from '../config';
import { EMAIL_POOL } from '../data/emails';
import type { Fish, FloatingEmail } from '../types';
import { driftEmail, findBiteTarget, mouthPosition, setSwimTarget, stepFish } from './movement';

const fishAt = (x: number, y: number, facing: Fish['facing'] = 'left'): Fish => ({
  position: { x, y },
  facing,
  target: null,
});

const floatingAt = (index: number, x: number, y: number): FloatingEmail => ({
  email: EMAIL_POOL[index]!,
  position: { x, y },
  velocity: ZERO_VECTOR,
});

describe('stepFish', () => {
  it('moves at fishSpeed and turns to face the direction of travel', () => {
    const fish = stepFish(fishAt(100, 100), { x: 1, y: 0 }, 0.5);
    expect(fish.position).toEqual({ x: 100 + MOVEMENT.fishSpeed * 0.5, y: 100 });
    expect(fish.facing).toBe('right');
  });

  it('normalises diagonal movement', () => {
    const fish = stepFish(fishAt(100, 100), { x: 1, y: 1 }, 0.1);
    const travelled = Math.hypot(fish.position.x - 100, fish.position.y - 100);
    expect(travelled).toBeCloseTo(MOVEMENT.fishSpeed * 0.1);
  });

  it('stays inside the sea', () => {
    const fish = stepFish(fishAt(FISH_BOUNDS.minX, FISH_BOUNDS.minY), { x: -1, y: -1 }, 1);
    expect(fish.position).toEqual({ x: FISH_BOUNDS.minX, y: FISH_BOUNDS.minY });
  });

  it('swims to a tap so its mouth, not its centre, ends on the tapped point', () => {
    const tap = { x: 200, y: 100 };
    let fish = setSwimTarget(fishAt(100, 100), tap);
    expect(fish.facing).toBe('right');
    fish = stepFish(fish, ZERO_VECTOR, 1);
    expect(fish.target).toBeNull();
    expect(mouthPosition(fish)).toEqual(tap);
  });

  it('puts the mouth on the tap when swimming left too', () => {
    const tap = { x: 100, y: 120 };
    const fish = stepFish(setSwimTarget(fishAt(300, 100, 'right'), tap), ZERO_VECTOR, 2);
    expect(fish.facing).toBe('left');
    expect(mouthPosition(fish)).toEqual(tap);
  });

  it('lets manual steering cancel a tap target', () => {
    const fish = stepFish(setSwimTarget(fishAt(100, 100), { x: 300, y: 100 }), { x: 0, y: 1 }, 0.1);
    expect(fish.target).toBeNull();
  });
});

describe('mouthPosition', () => {
  it('is in front of the fish on the side it faces', () => {
    expect(mouthPosition(fishAt(100, 50, 'left')).x).toBe(100 - MOVEMENT.mouthOffset);
    expect(mouthPosition(fishAt(100, 50, 'right')).x).toBe(100 + MOVEMENT.mouthOffset);
  });
});

describe('findBiteTarget', () => {
  const fish = fishAt(100, 100, 'left'); // mouth at (80, 100)

  it('picks the closest email within range', () => {
    const emails = [floatingAt(0, 90, 100), floatingAt(1, 81, 100)];
    expect(findBiteTarget(emails, fish, new Set())).toBe(EMAIL_POOL[1]!.id);
  });

  it('can bite an email touching the body or behind the head', () => {
    const behindHead = floatingAt(0, 100 + MOVEMENT.bodyReach - 1, 100);
    const belowBody = floatingAt(1, 100, 100 + MOVEMENT.bodyReach - 1);
    expect(findBiteTarget([behindHead], fish, new Set())).toBe(behindHead.email.id);
    expect(findBiteTarget([belowBody], fish, new Set())).toBe(belowBody.email.id);
  });

  it('prefers the email closest to the mouth', () => {
    const behind = floatingAt(0, 130, 100);
    const front = floatingAt(1, 70, 100);
    expect(findBiteTarget([behind, front], fish, new Set())).toBe(front.email.id);
  });

  it('ignores emails that are out of range or unavailable', () => {
    const far = floatingAt(0, 200, 200);
    const answered = floatingAt(1, 80, 100);
    expect(findBiteTarget([far, answered], fish, new Set([answered.email.id]))).toBeNull();
  });
});

describe('driftEmail', () => {
  it('never exceeds the max speed or leaves the bounds', () => {
    let floating: FloatingEmail = { ...floatingAt(0, 200, 100), velocity: { x: 100, y: 100 } };
    const random = seededRandom(3);
    for (let frame = 0; frame < 600; frame++) {
      floating = driftEmail(floating, 1 / 60, random);
      expect(Math.hypot(floating.velocity.x, floating.velocity.y)).toBeLessThanOrEqual(
        MOVEMENT.emailMaxSpeed + 1e-9,
      );
      expect(floating.position.x).toBeGreaterThanOrEqual(EMAIL_BOUNDS.minX);
      expect(floating.position.x).toBeLessThanOrEqual(EMAIL_BOUNDS.maxX);
      expect(floating.position.y).toBeGreaterThanOrEqual(EMAIL_BOUNDS.minY);
      expect(floating.position.y).toBeLessThanOrEqual(EMAIL_BOUNDS.maxY);
    }
  });

  it('bounces off a wall', () => {
    const atWall: FloatingEmail = {
      ...floatingAt(0, EMAIL_BOUNDS.maxX, 100),
      velocity: { x: 10, y: 0 },
    };
    expect(driftEmail(atWall, 0.1, constantRandom(0.5)).velocity.x).toBe(-10);
  });
});
