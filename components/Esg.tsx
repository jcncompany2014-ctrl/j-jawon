'use client';

import { ESG } from '@/lib/content';
import { Counter } from './motion-primitives';

/**
 * ESG — 발주처가 이 숫자를 지속가능경영보고서에 그대로 옮겨 쓸 수 있다는 게 요점이다.
 * 그래서 가장 큰 숫자(CO₂ 감축)를 하나만 크게, 나머지는 근거로 작게.
 */
export function Esg() {
  const [lead, ...rest] = ESG;
  return (
    <section id="esg" className="section esg">
      <div className="shell">
        <p className="kicker">ESG · 자원순환</p>

        <div className="esg-top">
          <h2 className="display esg-title">
            저희가 처리한 36만 톤은
            <br />
            고객사의 감축 실적입니다
          </h2>
          <div className="esg-lead">
            <p className="esg-lead-v num">
              <Counter to={lead.value} />
              <span className="esg-unit">{lead.unit}</span>
            </p>
            <p className="esg-lead-l">{lead.label}</p>
            <p className="esg-lead-n">{lead.note}</p>
          </div>
        </div>

        <dl className="esg-rest">
          {rest.map((e) => (
            <div key={e.label}>
              <dt>{e.label}</dt>
              <dd>
                <span className="esg-v num">
                  <Counter to={e.value} />
                  <small>{e.unit}</small>
                </span>
                <span className="esg-n">{e.note}</span>
              </dd>
            </div>
          ))}
        </dl>

        <div className="esg-foot">
          <p>월간 반출량 · 재활용률 · CO₂ 감축 환산량을 정리한 자원순환 리포트를 계약 고객사에 정기 발행합니다.</p>
          <a href="#inquiry" className="btn btn-white">
            <span>샘플 리포트 받기</span>
            <span className="arrow" aria-hidden="true">→</span>
          </a>
        </div>
      </div>
    </section>
  );
}
