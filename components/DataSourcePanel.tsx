import type { Metadata } from "../types/admission";

interface DataSourcePanelProps {
  metadata?: Metadata;
  dataErrors: string[];
}

export function DataSourcePanel({ metadata, dataErrors }: DataSourcePanelProps) {
  return (
    <section className="panel" aria-labelledby="data-source-title">
      <div className="panel-heading">
        <p className="eyebrow">数据说明</p>
        <h2 id="data-source-title">来源、换算方法和阈值</h2>
      </div>

      {metadata?.isSampleData && (
        <div className="alert alert-warning">
          当前为示例数据，只用于演示网站功能。正式使用前请替换为官方最新数据并人工校验。
        </div>
      )}

      {dataErrors.length > 0 && (
        <div className="alert alert-error">
          {dataErrors.map((error) => (
            <p key={error}>{error}</p>
          ))}
        </div>
      )}

      <div className="method-grid">
        <div>
          <h3>位次换算</h3>
          <p>
            若录入两年同科类总人数，可按比例换算等效去年位次；当前示例使用今年位次直接对照去年专业最低位次。
          </p>
        </div>
        <div>
          <h3>冲稳保阈值</h3>
          <p>
            低于去年最低位次但差距不超过 15% 为冲；优于或接近去年最低位次且优势不超过 10% 为稳；优势超过
            10% 为保。
          </p>
        </div>
      </div>

      {metadata && (
        <>
          <h3>数据来源</h3>
          <div className="source-list">
            {metadata.dataSources.map((source) => (
              <a href={source.url} target="_blank" rel="noreferrer" key={source.url}>
                <strong>{source.name}</strong>
                <span>{source.usage}</span>
              </a>
            ))}
          </div>

          <h3>备注</h3>
          <div className="note-list">
            {metadata.notes.map((note) => (
              <p key={note}>{note}</p>
            ))}
          </div>
        </>
      )}
    </section>
  );
}
