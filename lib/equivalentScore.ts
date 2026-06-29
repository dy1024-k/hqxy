import type { ScoreSegment, Track } from "../types/admission";

export function getEquivalentPreviousRank(params: {
  candidateRank: number;
  currentTotalCandidates?: number;
  previousTotalCandidates?: number;
}): number {
  const { candidateRank, currentTotalCandidates, previousTotalCandidates } =
    params;

  if (!Number.isFinite(candidateRank) || candidateRank <= 0) {
    throw new Error("考生位次必须为正整数");
  }

  if (currentTotalCandidates && previousTotalCandidates) {
    return Math.max(
      1,
      Math.round((candidateRank / currentTotalCandidates) * previousTotalCandidates),
    );
  }

  return Math.round(candidateRank);
}

export function findEquivalentPreviousScore(
  equivalentRank: number,
  previousSegments: ScoreSegment[],
): number | undefined {
  if (!previousSegments.length || !Number.isFinite(equivalentRank)) {
    return undefined;
  }

  const sorted = [...previousSegments].sort(
    (a, b) => a.cumulativeRank - b.cumulativeRank,
  );

  return sorted.reduce((best, segment) => {
    const currentGap = Math.abs(segment.cumulativeRank - equivalentRank);
    const bestGap = Math.abs(best.cumulativeRank - equivalentRank);
    return currentGap < bestGap ? segment : best;
  }, sorted[0]).score;
}

export function filterSegmentsByTrack(
  segments: ScoreSegment[],
  track: Track,
): ScoreSegment[] {
  return segments.filter((segment) => segment.track === track);
}
