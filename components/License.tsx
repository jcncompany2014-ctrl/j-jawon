import { CERTS } from '@/lib/content';
import { LineReveal, Reveal } from './motion-primitives';

export function License() {
  return (
    <section id="license" className="band bay tint">
      <div className="shell">
        <div className="duo">
          <div className="duo-left">
            <div className="eyebrow">05 &nbsp;허가 · 인증</div>
            <h2 className="h2">
              <LineReveal lines={['폐기물은 발주처의', '법적 리스크입니다']} />
            </h2>
            <p className="lede">
              그래서 허가 범위와 처리 실적을 문서로 관리합니다. 구매 심사·입찰에 필요한 증빙은 요청
              당일 제출합니다.
            </p>
            <a href="#inquiry" className="btn btn-ghost duo-cta">
              <span>증빙 서류 요청</span>
              <span className="arrow" aria-hidden="true">
                →
              </span>
            </a>
          </div>

          <div className="duo-right">
            <div className="label table-caption">표 02 — 허가 및 등록 현황</div>
            <ul className="certs">
              {CERTS.map((c, i) => (
                <Reveal as="li" key={c.name} delay={Math.min(i, 5) * 0.06}>
                  <div className="cert">
                    <div className="cert-name">
                      <span className="cert-title">{c.name}</span>
                      <span className="cert-org">{c.org}</span>
                    </div>
                    <span
                      className={`cert-status${c.status === '준비중' ? ' is-pending' : ''}`}
                    >
                      {c.status}
                    </span>
                  </div>
                </Reveal>
              ))}
            </ul>
            <p className="footnote">※ 허가번호·유효기간 포함 실제 증서 스캔본으로 교체 예정</p>
          </div>
        </div>
      </div>
    </section>
  );
}
