import { isStringArray } from "@/lib/utils";

/**
 * Ranking by binary insertion: each item is placed into the ranked part of the
 * list with a binary search, so placing it among k ranked items takes at most
 * ceil(log2(k + 1)) comparisons instead of up to k.
 *
 * A session stores only the starting items and the user's answers; the ranking
 * is derived by replaying them. That keeps the saved state small and makes undo
 * a matter of dropping the last answer.
 */
export type RankingSession = {
  /** Items in starting order. The first `rankedCount` are already ranked, best first. */
  items: string[];
  rankedCount: number;
  /** One per comparison: true when the item being placed was preferred. */
  answers: boolean[];
};

export type RankingProgress = {
  /** Items ranked so far, best first. */
  ranked: string[];
  /** The next two items to compare, or null once every item is ranked. */
  pair: { candidate: string; opponent: string } | null;
  /** The most comparisons still needed. */
  remaining: number;
};

export function createSession(items: string[]): RankingSession {
  return { items, rankedCount: 1, answers: [] };
}

export function replaySession({
  items,
  rankedCount,
  answers,
}: RankingSession): RankingProgress {
  const ranked = items.slice(0, rankedCount);
  // The candidate, items[ranked.length], belongs at an index in [low, high] of `ranked`.
  let low = 0;
  let high = ranked.length;

  for (const preferCandidate of answers) {
    if (ranked.length === items.length) break;
    const middle = (low + high) >> 1;
    if (preferCandidate) high = middle;
    else low = middle + 1;
    if (low === high) {
      ranked.splice(low, 0, items[ranked.length]);
      low = 0;
      high = ranked.length;
    }
  }

  if (ranked.length === items.length) {
    return { ranked, pair: null, remaining: 0 };
  }

  let remaining = comparisonsToPlace(high - low + 1);
  for (let size = ranked.length + 1; size < items.length; size++) {
    remaining += comparisonsToPlace(size + 1);
  }

  return {
    ranked,
    pair: {
      candidate: items[ranked.length],
      opponent: ranked[(low + high) >> 1],
    },
    remaining,
  };
}

/** The most comparisons a binary search needs to pick one of `positions` places. */
function comparisonsToPlace(positions: number): number {
  return positions <= 1 ? 0 : 32 - Math.clz32(positions - 1);
}

/** A saved session, or null when the value is not a valid one. */
export function parseSession(value: unknown): RankingSession | null {
  if (typeof value !== "object" || value === null) return null;
  const { items, rankedCount, answers } = value as Record<string, unknown>;
  if (
    !isStringArray(items) ||
    items.length < 2 ||
    typeof rankedCount !== "number" ||
    !Number.isInteger(rankedCount) ||
    rankedCount < 1 ||
    rankedCount > items.length ||
    !Array.isArray(answers) ||
    !answers.every((answer) => typeof answer === "boolean")
  ) {
    return null;
  }
  return { items, rankedCount, answers };
}

/**
 * Converts a session saved before binary insertion, which kept the list with its
 * first `currentIndex` items ranked plus a full snapshot per step. The ranked
 * part carries over; the comparisons for the item being placed and the undo
 * history do not.
 */
export function migrateLegacySession(value: unknown): RankingSession | null {
  if (typeof value !== "object" || value === null) return null;
  const { items, currentIndex } = value as Record<string, unknown>;
  if (
    !isStringArray(items) ||
    items.length < 2 ||
    typeof currentIndex !== "number" ||
    !Number.isInteger(currentIndex) ||
    currentIndex < 1 ||
    currentIndex >= items.length
  ) {
    return null;
  }
  return { items, rankedCount: currentIndex, answers: [] };
}
