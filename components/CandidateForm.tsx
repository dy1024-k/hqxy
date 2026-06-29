import type {
  AdmissionProvince,
  CandidateInput,
  ForeignLanguage,
  Track,
} from "../types/admission";

interface CandidateFormProps {
  value: CandidateInput;
  errors: string[];
  provinceOptions: AdmissionProvince[];
  onChange: (value: CandidateInput) => void;
}

const tracks: Array<{ value: Track; label: string }> = [
  { value: "science", label: "理科" },
  { value: "arts", label: "文科" },
  { value: "physics", label: "物理类" },
  { value: "history", label: "历史类" },
];

export function CandidateForm({
  value,
  errors,
  provinceOptions,
  onChange,
}: CandidateFormProps) {
  function update(patch: Partial<CandidateInput>) {
    onChange({ ...value, ...patch });
  }

  function updateList(field: "preferredPrograms" | "excludedPrograms", text: string) {
    update({
      [field]: text
        .split(/[,，、\n]/)
        .map((item) => item.trim())
        .filter(Boolean),
    });
  }

  return (
    <section className="panel form-panel" aria-labelledby="candidate-form-title">
      <div className="panel-heading">
        <p className="eyebrow">考生信息</p>
        <h2 id="candidate-form-title">输入分数和位次</h2>
        <p>首版以位次为核心依据，分数用于展示和辅助核验。</p>
      </div>

      {errors.length > 0 && (
        <div className="alert alert-error">
          {errors.map((error) => (
            <p key={error}>{error}</p>
          ))}
        </div>
      )}

      <div className="form-grid">
        <label>
          生源省份
          <select
            value={value.province}
            onChange={(event) => update({ province: event.target.value })}
          >
            {(provinceOptions.length > 0
              ? provinceOptions
              : [{ province: "陕西", slug: "shaanxi", historicalScoreUrl: "", inCurrentPlan: true }]
            ).map((province) => (
              <option key={province.province} value={province.province}>
                {province.province}
                {province.inCurrentPlan ? "" : "（历年入口）"}
              </option>
            ))}
          </select>
        </label>

        <label>
          今年分数
          <input
            type="number"
            min="1"
            value={value.score ?? ""}
            placeholder="例如 428"
            onChange={(event) =>
              update({
                score: event.target.value
                  ? Number.parseInt(event.target.value, 10)
                  : undefined,
              })
            }
          />
        </label>

        <label>
          今年位次
          <input
            type="number"
            min="1"
            value={value.rank || ""}
            placeholder="例如 95000"
            onChange={(event) =>
              update({ rank: Number.parseInt(event.target.value || "0", 10) })
            }
            required
          />
        </label>

        <label>
          科类/选科
          <select
            value={value.track}
            onChange={(event) => update({ track: event.target.value as Track })}
          >
            {tracks.map((track) => (
              <option key={track.value} value={track.value}>
                {track.label}
              </option>
            ))}
          </select>
        </label>

        <label>
          外语语种
          <select
            value={value.foreignLanguage}
            onChange={(event) =>
              update({ foreignLanguage: event.target.value as ForeignLanguage })
            }
          >
            <option value="英语">英语</option>
            <option value="其他">其他</option>
          </select>
        </label>
      </div>

      <div className="check-row">
        <label>
          <input
            type="checkbox"
            checked={value.hasArtFoundation}
            onChange={(event) => update({ hasArtFoundation: event.target.checked })}
          />
          有一定美术基础
        </label>
        <label>
          <input
            type="checkbox"
            checked={value.obeyAdjustment}
            onChange={(event) => update({ obeyAdjustment: event.target.checked })}
          />
          服从专业调剂
        </label>
      </div>

      <div className="form-grid">
        <label>
          偏好专业
          <textarea
            rows={3}
            value={value.preferredPrograms.join("，")}
            placeholder="例如 计算机科学与技术，建筑学"
            onChange={(event) => updateList("preferredPrograms", event.target.value)}
          />
        </label>

        <label>
          排除专业
          <textarea
            rows={3}
            value={value.excludedPrograms.join("，")}
            placeholder="例如 土木工程"
            onChange={(event) => updateList("excludedPrograms", event.target.value)}
          />
        </label>
      </div>
    </section>
  );
}
