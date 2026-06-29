export type Province = string;

export type Track = "science" | "arts" | "physics" | "history";

export type ForeignLanguage = "英语" | "其他";

export type RecommendationBand = "冲" | "稳" | "保" | "不推荐";

export interface CandidateInput {
  province: Province;
  track: Track;
  score?: number;
  rank: number;
  foreignLanguage: ForeignLanguage;
  hasArtFoundation: boolean;
  obeyAdjustment: boolean;
  preferredPrograms: string[];
  excludedPrograms: string[];
}

export interface ScoreSegment {
  yearTag: "current" | "previous";
  province: Province;
  track: Track;
  score: number;
  sameScoreCount: number;
  cumulativeRank: number;
}

export interface ProgramAdmission {
  yearTag: "previous";
  schoolName: "西安建筑科技大学华清学院";
  province: Province;
  track: Track;
  batch: string;
  programCode?: string;
  programName: string;
  minScore: number;
  minRank: number;
  avgScore?: number;
  avgRank?: number;
  planCount?: number;
  sourceName: string;
  sourceUrl: string;
}

export interface ProgramPlan {
  yearTag: "current";
  province: Province;
  track: Track;
  programCode?: string;
  programName: string;
  planCount?: number;
  subjectRequirements?: string[];
  tuition?: number;
  campus?: string;
  constraints?: ProgramConstraint[];
}

export type ProgramConstraint =
  | {
      type: "foreignLanguage";
      required: "英语";
      severity: "hard";
      message: string;
    }
  | {
      type: "artFoundation";
      required: true;
      severity: "hard" | "warning";
      message: string;
    }
  | {
      type: "subjectRequirement";
      requiredSubjects: string[];
      severity: "hard";
      message: string;
    };

export interface ProgramRecommendation {
  programName: string;
  band: RecommendationBand;
  candidateRank: number;
  equivalentPreviousRank: number;
  equivalentPreviousScore?: number;
  previousMinRank: number;
  previousMinScore: number;
  rankDiff: number;
  rankDiffPercent: number;
  riskScore: number;
  reasons: string[];
  warnings: string[];
  isPreferred: boolean;
}

export interface RecommendationThresholds {
  rushMaxPercent: number;
  stableBetterMaxPercent: number;
  safeBetterMinPercent: number;
}

export interface DataSourceItem {
  name: string;
  url: string;
  usage: string;
}

export interface Metadata {
  school: string;
  province: Province;
  currentYearLabel: string;
  previousYearLabel: string;
  isSampleData: boolean;
  dataSources: DataSourceItem[];
  notes: string[];
}

export interface ProvincePlan {
  province: string;
  planCount: number;
}

export interface AdmissionProvince {
  province: string;
  slug: string;
  historicalScoreUrl: string;
  inCurrentPlan: boolean;
}

export interface AdmissionScoreLine {
  year: number;
  province: string;
  track: Track | "comprehensive" | "artHistory";
  trackLabel: string;
  maxScore?: number | null;
  minScore?: number | null;
  controlLine?: number | null;
  sourceName: string;
  sourceFile: string;
}
