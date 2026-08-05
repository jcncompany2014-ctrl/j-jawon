'use client';

import { ESG } from '@/lib/content';
import { Counter, LineReveal, Reveal } from './motion-primitives';

export function Esg() {
  return (
    <section id="esg" className="band bay esg">
      {/* 계량 눈금을 연상시키는 배경 격자 */}
      <div className="esg-grid" aria-hidden="true" />

      <div className="shell esg-inner">
        <div className="esg-head">
          <div className="eyebrow esg-eyebrow">06 &nbsp;ESG · 자원순환 성과</div>
          <h2 className="h2 esg-title">
            <LineReveal lines={['우리가 처리한 36만 톤은', '고객사의 감축 실적입니다']} />
          </h2>
          <p className="esg-lede">
            철스크랩 1톤을 전기로에 재투입하면 철광석 기반 생산 대비 약 1.5톤의 CO₂가 절감됩니다.
            연간 처리량을 근거로 고객사별 재활용·감축 데이터를 산출해, 지속가능경영보고서에 그대로
            쓸 수 있는 형태로 드립니다.
          </p>
        </div>

        <dl className="esg-grid-stats">
          {ESG.map((e, i) => (
            <Reveal key={e.label} delay={i * 0.08}>
              <div className="esg-stat">
                <dt className="sr-only">{e.label}</dt>
                <dd className="esg-stat-body">
                  <span className="esg-value">
                    <Counter to={e.value} />
                    <span className="esg-unit">{e.unit}</span>
                  </span>
                  <span className="esg-label">{e.label}</span>
                  <span className="esg-note">{e.note}</span>
                </dd>
              </div>
            </Reveal>
          ))}
        </dl>

        <div className="esg-foot">
          <p className="esg-foot-text">
            월간 반출량·재활용률·CO₂ 감축 환산량을 정리한 자원순환 리포트를 계약 고객사에 정기
            발행합니다.
          </p>
          <a href="#inquiry" className="btn btn-light">
            <span>샘플 리포트 받기</span>
            <span className="arrow" aria-hidden="true">
              →
            </span>
          </a>
        </div>
      </div>
    </section>
  );
}
