import type {
  CandidateInput,
  ProgramAdmission,
  ProgramPlan,
  ProgramRecommendation,
  RecommendationBand,
  RecommendationThresholds,
  ScoreSegment,
} from "../types/admission";
import {
  filterSegmentsByTrack,
  findEquivalentPreviousScore,
  getEquivalentPreviousRank,
} from "./equivalentScore";
import { checkProgramConstraints } from "./dataValidation";

export const defaultThresholds: RecommendationThresholds = {
  rushMaxPercent: 0.15,
  stableBetterMaxPercent: 0.1,
  safeBetterMinPercent: 0.1,
};

const bandOrder: Record<RecommendationBand, number> = {
  冲: 1,
  稳: 2,
  保: 3,
  不推荐: 4,
};

export function classifyBand(params: {
  equivalentPreviousRank: number;
  previousMinRank: number;
  thresholds?: RecommendationThresholds;
  hasHardFailure?: boolean;
}): RecommendationBand {
  const thresholds = params.thresholds ?? defaultThresholds;

  if (
    params.hasHardFailure ||
    params.equivalentPreviousRank <= 0 ||
    params.previousMinRank <= 0
  ) {
    return "不推荐";
  }

  const rankDiff = params.equivalentPreviousRank - params.previousMinRank;
  const rankDiffPercent = rankDiff / params.previousMinRank;

  if (rankDiffPercent > 0 && rankDiffPercent <= thresholds.rushMaxPercent) {
    return "冲";
  }

  if (
    rankDiffPercent <= 0 &&
    Math.abs(rankDiffPercent) <= thresholds.stableBetterMaxPercent
  ) {
    return "稳";
  }

  if (rankDiffPercent < -thresholds.safeBetterMinPercent) {
    return "保";
  }

  return "不推荐";
}

export function generateRecommendations(params: {
  candidate: CandidateInput;
  admissions: ProgramAdmission[];
  plans: ProgramPlan[];
  previousSegments: ScoreSegment[];
  thresholds?: RecommendationThresholds;
  currentTotalCandidates?: number;
  previousTotalCandidates?: number;
}): ProgramRecommendation[] {
  const {
    candidate,
    admissions,
    plans,
    previousSegments,
    thresholds,
    currentTotalCandidates,
    previousTotalCandidates,
  } = params;

  const equivalentPreviousRank = getEquivalentPreviousRank({
    candidateRank: candidate.rank,
    currentTotalCandidates,
    previousTotalCandidates,
  });

  const equivalentPreviousScore = findEquivalentPreviousScore(
    equivalentPreviousRank,
    filterSegmentsByTrack(previousSegments, candidate.track),
  );

  const excluded = new Set(
    candidate.excludedPrograms.map((program) => program.trim()).filter(Boolean),
  );
  const preferred = new Set(
    candidate.preferredPrograms.map((program) => program.trim()).filter(Boolean),
  );

  return admissions
    .filter((admission) => isCompatibleTrack(candidate.track, admission.track))
    .filter((admission) => !excluded.has(admission.programName))
    .map((admission) => {
      const plan = plans.find(
        (item) =>
          isCompatibleTrack(admission.track, item.track) &&
          item.programName === admission.programName,
      );
      const constraintResult = checkProgramConstraints(candidate, plan);
      const rankDiff = equivalentPreviousRank - admission.minRank;
      const rankDiffPercent = rankDiff / admission.minRank;
      const band = classifyBand({
        equivalentPreviousRank,
        previousMinRank: admission.minRank,
        thresholds,
        hasHardFailure: constraintResult.hardFailures.length > 0,
      });
      const warnings = [
        ...constraintResult.hardFailures,
        ...constraintResult.warnings,
      ];
      const reasons = buildReasons({
        band,
        admission,
        equivalentPreviousRank,
        equivalentPreviousScore,
        rankDiff,
        hardFailures: constraintResult.hardFailures,
      });

      return {
        programName: admission.programName,
        band,
        candidateRank: candidate.rank,
        equivalentPreviousRank,
        equivalentPreviousScore,
        previousMinRank: admission.minRank,
        previousMinScore: admission.minScore,
        rankDiff,
        rankDiffPercent,
        riskScore: calculateRiskScore(rankDiffPercent, band),
        reasons,
        warnings,
        isPreferred: preferred.has(admission.programName),
      };
    })
    .sort((a, b) => {
      if (a.band !== b.band) {
        return bandOrder[a.band] - bandOrder[b.band];
      }

      if (a.isPreferred !== b.isPreferred) {
        return a.isPreferred ? -1 : 1;
      }

      return a.riskScore - b.riskScore;
    });
}

function isCompatibleTrack(
  candidateTrack: CandidateInput["track"],
  dataTrack: ProgramAdmission["track"] | ProgramPlan["track"],
) {
  if (candidateTrack === dataTrack) {
    return true;
  }

  if (candidateTrack === "science") {
    return dataTrack === "physics";
  }

  if (candidateTrack === "arts") {
    return dataTrack === "history";
  }

  return false;
}

function buildReasons(params: {
  band: RecommendationBand;
  admission: ProgramAdmission;
  equivalentPreviousRank: number;
  equivalentPreviousScore?: number;
  rankDiff: number;
  hardFailures: string[];
}): string[] {
  const {
    band,
    admission,
    equivalentPreviousRank,
    equivalentPreviousScore,
    rankDiff,
    hardFailures,
  } = params;

  if (hardFailures.length > 0) {
    return [
      `该专业存在硬性限制：${hardFailures.join("；")}`,
      "未满足硬性要求时，不建议作为冲稳保专业填报。",
    ];
  }

  const rankDescription =
    rankDiff < 0
      ? `你的等效去年位次优于该专业去年最低录取位次约 ${Math.abs(rankDiff).toLocaleString("zh-CN")} 名。`
      : rankDiff > 0
        ? `你的等效去年位次低于该专业去年最低录取位次约 ${rankDiff.toLocaleString("zh-CN")} 名。`
        : "你的等效去年位次与该专业去年最低录取位次基本一致。";

  const scoreDescription =
    equivalentPreviousScore === undefined
      ? "当前去年一分一段表数据不足，无法估算等效去年分。"
      : `按已录入一分一段表示例数据，等效去年分约为 ${equivalentPreviousScore} 分。`;

  const bandDescription: Record<RecommendationBand, string> = {
    冲: "该专业属于冲刺区间，有机会但风险较高。",
    稳: "该专业属于稳妥区间，位次匹配度较高。",
    保: "该专业属于保底区间，位次优势相对明显。",
    不推荐: "该专业与当前位次差距较大或数据不足，暂不建议作为主要推荐。",
  };

  return [
    rankDescription,
    scoreDescription,
    `${admission.programName} 去年最低录取分为 ${admission.minScore} 分，最低位次为 ${admission.minRank.toLocaleString("zh-CN")}。`,
    bandDescription[band],
  ];
}

function calculateRiskScore(
  rankDiffPercent: number,
  band: RecommendationBand,
): number {
  if (band === "不推荐") {
    return 100;
  }

  const normalized = Math.max(0, Math.min(100, 50 + rankDiffPercent * 300));
  return Math.round(normalized);
}
