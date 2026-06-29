import type { RecommendationBand } from "../types/admission";

interface RiskBadgeProps {
  band: RecommendationBand;
}

const labels: Record<RecommendationBand, string> = {
  冲: "冲刺",
  稳: "稳妥",
  保: "保底",
  不推荐: "不推荐",
};

export function RiskBadge({ band }: RiskBadgeProps) {
  return <span className={`risk-badge risk-badge-${band}`}>{labels[band]}</span>;
}
