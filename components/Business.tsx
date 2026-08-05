import { BUSINESS } from '@/lib/content';
import { LineReveal, Reveal } from './motion-primitives';

export function Business() {
  return (
    <section id="business" className="band bay">
      <div className="shell">
        <div className="section-head section-head-split">
          <div className="section-head-title">
            <div className="eyebrow">03 &nbsp;사업 영역</div>
            <h2 className="h2">
              <LineReveal lines={['여섯 개 사업, 한 곳의 책임']} />
            </h2>
          </div>
          <p className="section-head-note">
            업체를 나누지 않아도 됩니다. 수거부터 정산까지 담당자 한 명으로 끝납니다.
          </p>
        </div>

        <ol className="biz">
          {BUSINESS.map((b, i) => (
            <Reveal as="li" key={b.no} delay={Math.min(i, 4) * 0.06}>
              <div className="biz-row">
                <div className="biz-no">{b.no}</div>
                <div className="biz-name">
                  <h3 className="biz-title">{b.title}</h3>
                  <div className="biz-en">{b.en}</div>
                </div>
                <p className="biz-desc">{b.desc}</p>
                <ul className="biz-tags">
                  {b.tags.map((t) => (
                    <li key={t}>{t}</li>
                  ))}
                </ul>
              </div>
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  );
}
