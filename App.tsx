import { useEffect, useMemo, useState } from "react";
import { CandidateForm } from "./components/CandidateForm";
import { DataSourcePanel } from "./components/DataSourcePanel";
import { Disclaimer } from "./components/Disclaimer";
import { ProvincePlanPanel } from "./components/ProvincePlanPanel";
import { RecommendationTable } from "./components/RecommendationTable";
import { generateRecommendations } from "./lib/recommendation";
import {
  validateAdmissionsData,
  validateCandidateInput,
} from "./lib/dataValidation";
import type {
  AdmissionProvince,
  AdmissionScoreLine,
  CandidateInput,
  Metadata,
  ProvincePlan,
  ProgramAdmission,
  ProgramPlan,
  ScoreSegment,
} from "./types/admission";

interface AdmissionData {
  currentSegments: ScoreSegment[];
  previousSegments: ScoreSegment[];
  admissions: ProgramAdmission[];
  plans: ProgramPlan[];
  provincePlans: ProvincePlan[];
  admissionProvinces: AdmissionProvince[];
  admissionScoreLines: AdmissionScoreLine[];
  metadata?: Metadata;
}

const initialCandidate: CandidateInput = {
  province: "陕西",
  track: "physics",
  score: 428,
  rank: 115372,
  foreignLanguage: "英语",
  hasArtFoundation: false,
  obeyAdjustment: true,
  preferredPrograms: ["计算机科学与技术"],
  excludedPrograms: [],
};

async function loadJson<T>(path: string): Promise<T> {
  const response = await fetch(path);
  if (!response.ok) {
    throw new Error(`无法加载数据文件：${path}`);
  }
  return response.json() as Promise<T>;
}

function getRankFromScore(
  segments: ScoreSegment[],
  candidate: CandidateInput,
): number | undefined {
  if (!candidate.score) {
    return undefined;
  }

  const compatibleTracks =
    candidate.track === "science"
      ? ["science", "physics"]
      : candidate.track === "arts"
        ? ["arts", "history"]
        : [candidate.track];

  const matchedSegments = segments
    .filter(
      (segment) =>
        segment.province === candidate.province &&
        compatibleTracks.includes(segment.track),
    )
    .sort((a, b) => b.score - a.score);

  if (matchedSegments.length === 0) {
    return undefined;
  }

  const exact = matchedSegments.find((segment) => segment.score === candidate.score);
  if (exact) {
    return exact.cumulativeRank;
  }

  const higherScoreSegments = matchedSegments.filter(
    (segment) => segment.score > candidate.score!,
  );
  const nearestHigherScore = higherScoreSegments[higherScoreSegments.length - 1];
  if (nearestHigherScore) {
    return nearestHigherScore.cumulativeRank;
  }

  return matchedSegments[matchedSegments.length - 1].cumulativeRank;
}

export default function App() {
  const [candidate, setCandidate] = useState<CandidateInput>(initialCandidate);
  const [data, setData] = useState<AdmissionData>({
    currentSegments: [],
    previousSegments: [],
    admissions: [],
    plans: [],
    provincePlans: [],
    admissionProvinces: [],
    admissionScoreLines: [],
  });
  const [loadError, setLoadError] = useState("");

  function handleCandidateChange(nextCandidate: CandidateInput) {
    const shouldAutoUpdateRank =
      nextCandidate.score !== candidate.score ||
      nextCandidate.track !== candidate.track ||
      nextCandidate.province !== candidate.province;
    const autoRank = shouldAutoUpdateRank
      ? getRankFromScore(data.currentSegments, nextCandidate)
      : undefined;

    setCandidate({
      ...nextCandidate,
      rank: autoRank ?? nextCandidate.rank,
    });
  }

  useEffect(() => {
    Promise.all([
      loadJson<ScoreSegment[]>("/data/score-segments-current.json"),
      loadJson<ScoreSegment[]>("/data/score-segments-previous.json"),
      loadJson<ProgramAdmission[]>("/data/program-admissions-previous.json"),
      loadJson<ProgramPlan[]>("/data/program-plans-current.json"),
      loadJson<ProvincePlan[]>("/data/province-plans-current.json"),
      loadJson<AdmissionProvince[]>("/data/admission-provinces.json"),
      loadJson<AdmissionScoreLine[]>("/data/admission-score-lines.json"),
      loadJson<Metadata>("/data/metadata.json"),
    ])
      .then(
        ([
          currentSegments,
          previousSegments,
          admissions,
          plans,
          provincePlans,
          admissionProvinces,
          admissionScoreLines,
          metadata,
        ]) => {
          setData({
            currentSegments,
            previousSegments,
            admissions,
            plans,
            provincePlans,
            admissionProvinces,
            admissionScoreLines,
            metadata,
          });
        },
      )
      .catch((error: unknown) => {
        setLoadError(error instanceof Error ? error.message : "数据加载失败。");
      });
  }, []);

  const inputErrors = useMemo(
    () => validateCandidateInput(candidate),
    [candidate],
  );

  const dataErrors = useMemo(
    () => validateAdmissionsData(data.admissions, data.plans),
    [data.admissions, data.plans],
  );

  const recommendations = useMemo(() => {
    if (inputErrors.length > 0 || loadError) {
      return [];
    }

    try {
      return generateRecommendations({
        candidate,
        admissions: data.admissions,
        plans: data.plans,
        previousSegments: data.previousSegments,
      });
    } catch {
      return [];
    }
  }, [candidate, data.admissions, data.plans, data.previousSegments, inputErrors, loadError]);

  return (
    <main className="page-shell">
      <header className="hero">
        <div>
          <p className="eyebrow">位次优先 · 冲稳保推荐 · 数据可替换</p>
          <h1>西安建筑科技大学华清学院高考志愿填报助手</h1>
          <p className="hero-lead">
            根据今年分数和位次，对照去年一分一段表及专业最低录取位次，生成面向本校专业的冲、稳、保推荐。
          </p>
        </div>
        <div className="hero-card">
          <strong>首版范围</strong>
          <span>陕西普通类本科</span>
          <span>西安建筑科技大学华清学院</span>
          <span>专业最低录取位次对照</span>
        </div>
      </header>

      {loadError && <div className="alert alert-error">{loadError}</div>}

      <div className="layout-grid">
        <CandidateForm
          value={candidate}
          errors={inputErrors}
          provinceOptions={data.admissionProvinces}
          onChange={handleCandidateChange}
        />
        <RecommendationTable
          candidate={candidate}
          recommendations={recommendations}
          admissionScoreLines={data.admissionScoreLines}
        />
      </div>

      <DataSourcePanel metadata={data.metadata} dataErrors={dataErrors} />
      <ProvincePlanPanel
        plans={data.provincePlans}
        admissionProvinces={data.admissionProvinces}
      />
      <Disclaimer />
    </main>
  );
}
