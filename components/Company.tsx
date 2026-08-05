import { PRINCIPLES, PROFILE } from '@/lib/content';
import { LineReveal, Reveal } from './motion-primitives';

export function Company() {
  return (
    <section id="company" className="band">
      <div className="shell">
        <div className="split">
          <div className="split-left">
            <div className="eyebrow">01 &nbsp;회사 개요</div>
            <h2 className="h2">
              <LineReveal
                lines={['트럭 한 대에서', '연 1,500억 규모의', '자원순환 인프라로']}
              />
            </h2>
            <p className="lede">
              1998년 인천에서 철스크랩 수집으로 시작했습니다. 지금은 비철금속, 사업장·지정폐기물,
              산업 부산물 재자원화, 공장 철거·설비 매입, 자체 운송까지 전 과정을 직접 수행합니다.
            </p>
            <p className="lede">
              직접 수거·직접 가공 체계라서 발생처의 물량 변동과 단가 리스크를 우리가 흡수합니다.
              계량은 전자계량대에서, 정산은 정해진 날짜에, 증빙은 요청 즉시 제출합니다.
            </p>

            <ol className="principles">
              {PRINCIPLES.map((p, i) => (
                <Reveal as="li" key={p.no} delay={i * 0.08}>
                  <span className="principle-no">{p.no}</span>
                  <span className="principle-text">{p.text}</span>
                </Reveal>
              ))}
            </ol>
          </div>

          <div className="split-right">
            <div className="label table-caption">표 01 — 회사 개요</div>
            <dl className="dl">
              {PROFILE.map((row) => (
                <div className="dl-row" key={row.k}>
                  <dt>{row.k}</dt>
                  <dd>{row.v}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </div>
    </section>
  );
}
