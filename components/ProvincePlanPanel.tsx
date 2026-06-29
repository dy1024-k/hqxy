import type { AdmissionProvince, ProvincePlan } from "../types/admission";

interface ProvincePlanPanelProps {
  plans: ProvincePlan[];
  admissionProvinces: AdmissionProvince[];
}

export function ProvincePlanPanel({
  plans,
  admissionProvinces,
}: ProvincePlanPanelProps) {
  const total = plans.find((item) => item.province === "合计");
  const planByProvince = new Map(
    plans
      .filter((item) => item.province !== "合计")
      .map((item) => [item.province, item.planCount]),
  );
  const provincePlans = admissionProvinces
    .map((item) => ({
      ...item,
      planCount: planByProvince.get(item.province),
    }))
    .sort((a, b) => {
      const countDiff = (b.planCount ?? -1) - (a.planCount ?? -1);
      return countDiff || a.province.localeCompare(b.province, "zh-CN");
    });

  return (
    <section className="panel" aria-labelledby="province-plan-title">
      <div className="panel-heading">
        <p className="eyebrow">招生计划</p>
        <h2 id="province-plan-title">招生省份与各省计划</h2>
        <p>
          根据学校招生网整理招生省份入口，并展示已识别的 2026 年各省总计划。
        </p>
      </div>

      {total && (
        <div className="plan-summary">
          <span>总计划</span>
          <strong>{total.planCount.toLocaleString("zh-CN")} 人</strong>
          <em>学校招生网发布页显示面向全国 29 个省级地区招生；历年录取分数栏目含 30 个省级地区入口。</em>
        </div>
      )}

      <div className="province-plan-grid">
        {provincePlans.map((item) => (
          <a
            href={item.historicalScoreUrl}
            target="_blank"
            rel="noreferrer"
            className={`province-plan-card ${
              item.province === "陕西" ? "province-plan-card-primary" : ""
            }`}
            key={item.province}
          >
            <span>{item.province}</span>
            <strong>
              {item.planCount === undefined
                ? "历年入口"
                : item.planCount.toLocaleString("zh-CN")}
            </strong>
            <small>{item.planCount === undefined ? "未列入当前计划表" : "人"}</small>
          </a>
        ))}
      </div>
    </section>
  );
}
