import type {
  AdmissionScoreLine,
  CandidateInput,
  ProgramRecommendation,
} from "../types/admission";
import { RiskBadge } from "./RiskBadge";

interface RecommendationTableProps {
  candidate: CandidateInput;
  recommendations: ProgramRecommendation[];
  admissionScoreLines: AdmissionScoreLine[];
}

export function RecommendationTable({
  candidate,
  recommendations,
  admissionScoreLines,
}: RecommendationTableProps) {
  const matchedScoreLines = admissionScoreLines
    .filter((line) => line.province === candidate.province)
    .filter((line) => isCompatibleTrack(candidate.track, line.track))
    .sort((a, b) => b.year - a.year);

  return (
    <section className="panel" aria-labelledby="recommendation-title">
      <div className="panel-heading">
        <p className="eyebrow">推荐结果</p>
        <h2 id="recommendation-title">冲稳保专业推荐</h2>
        <p>结果按冲、稳、保、不推荐分组，并展示位次差、推荐理由和历年录取线参考。</p>
      </div>

      {matchedScoreLines.length > 0 && (
        <div className="score-line-reference">
          <div>
            <h3>历年录取线参考</h3>
            <p>
              当前 Excel 未提供位次列，以下先展示最低分、省控线；如补充对应年份一分一段表，可继续换算最低位次。
            </p>
          </div>
          <div className="score-line-grid">
            {matchedScoreLines.map((line) => (
              <div
                className="score-line-card"
                key={`${line.province}-${line.track}-${line.year}`}
              >
                <strong>{line.year} 年 · {line.trackLabel}</strong>
                <span>最低分：{line.minScore ?? "未提供"}</span>
                <span>最高分：{line.maxScore ?? "未提供"}</span>
                <span>省控线：{line.controlLine ?? "未提供"}</span>
                <span>最低位次：未提供</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {recommendations.length === 0 ? (
        <div className="empty-state">
          未找到符合当前条件的专业，请检查位次、科类或专业限制。
        </div>
      ) : (
        <div className="recommendation-list">
          {recommendations.map((item) => (
            <article
              className={`recommendation-card recommendation-${item.band}`}
              key={`${item.programName}-${item.band}`}
            >
              <div className="card-topline">
                <div>
                  <h3>
                    {item.programName}
                    {item.isPreferred && <span className="preferred">偏好</span>}
                  </h3>
                  <p>
                    去年最低 {item.previousMinScore} 分，最低位次{" "}
                    {item.previousMinRank.toLocaleString("zh-CN")}
                  </p>
                </div>
                <RiskBadge band={item.band} />
              </div>

              <dl className="metric-grid">
                <div>
                  <dt>你的位次</dt>
                  <dd>{item.candidateRank.toLocaleString("zh-CN")}</dd>
                </div>
                <div>
                  <dt>等效去年位次</dt>
                  <dd>{item.equivalentPreviousRank.toLocaleString("zh-CN")}</dd>
                </div>
                <div>
                  <dt>等效去年分</dt>
                  <dd>{item.equivalentPreviousScore ?? "数据不足"}</dd>
                </div>
                <div>
                  <dt>位次差</dt>
                  <dd className={item.rankDiff <= 0 ? "positive" : "negative"}>
                    {item.rankDiff > 0 ? "+" : ""}
                    {item.rankDiff.toLocaleString("zh-CN")}
                  </dd>
                </div>
              </dl>

              <div className="reason-block">
                <h4>推荐理由</h4>
                {item.reasons.map((reason) => (
                  <p key={reason}>{reason}</p>
                ))}
              </div>

              {item.warnings.length > 0 && (
                <div className="warning-block">
                  <h4>风险提示</h4>
                  {item.warnings.map((warning) => (
                    <p key={warning}>{warning}</p>
                  ))}
                </div>
              )}
            </article>
          ))}
        </div>
      )}
    </section>
  );
}

function isCompatibleTrack(
  candidateTrack: CandidateInput["track"],
  lineTrack: AdmissionScoreLine["track"],
) {
  if (lineTrack === "comprehensive") {
    return true;
  }

  if (candidateTrack === "science") {
    return lineTrack === "science" || lineTrack === "physics";
  }

  if (candidateTrack === "arts") {
    return lineTrack === "arts" || lineTrack === "history" || lineTrack === "artHistory";
  }

  if (candidateTrack === "history") {
    return lineTrack === "history" || lineTrack === "artHistory";
  }

  return candidateTrack === lineTrack;
}
