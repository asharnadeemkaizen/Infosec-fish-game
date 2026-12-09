import { hasWon } from './report';

export type RankGrade = 'S' | 'A' | 'B' | 'C' | 'D';

export interface Rank {
  readonly grade: RankGrade;
  readonly title: string;
  readonly blurb: string;
}

/** Every rank, best first. */
export const RANK_ORDER: readonly RankGrade[] = ['S', 'A', 'B', 'C', 'D'];

export const RANKS: Readonly<Record<RankGrade, Omit<Rank, 'grade'>>> = {
  S: { title: 'Abyss legend', blurb: 'A perfect round. Nothing gets past you.' },
  A: { title: 'Reef guardian', blurb: 'Sharp eyes, one slip. Finn is in safe fins.' },
  B: { title: 'Sharp fin', blurb: 'You kept Finn safe. Tighten up the misses.' },
  C: { title: 'Curious guppy', blurb: 'Good instincts. Check senders and links more closely.' },
  D: { title: 'Bait taker', blurb: 'The hooks won this time. Review the tips and dive again.' },
};

/** Grades a finished round from how many emails were judged correctly and whether Finn survived. */
export function rankFor(correctCount: number, total: number, lives: number): Rank {
  const won = hasWon(lives, correctCount);
  let grade: RankGrade;
  if (won && total > 0 && correctCount >= total) grade = 'S';
  else if (won && correctCount >= total - 1) grade = 'A';
  else if (won) grade = 'B';
  else if (correctCount > 0 && correctCount >= Math.ceil(total / 2)) grade = 'C';
  else grade = 'D';
  return { grade, ...RANKS[grade] };
}
