import { CERTS, CLIENTS, RECORDS } from '@/lib/content';
import { Reveal } from './motion-primitives';

/**
 * 허가·실적 — 구매 심사 담당자가 확인하는 순서대로. 허가가 먼저, 그다음 해 본 일,
 * 그다음 거래 관계. "준비중"은 숨기지 않고 다르게 표시한다 — 보유와 섞어 쓰면
 * 심사에서 한 번 걸리는 순간 나머지도 의심받는다.
 */
export function Proof() {
  return (
    <section id="proof" className="section on-paper proof">
      <div className="shell">
        <header className="section-head">
          <p className="kicker">허가 · 실적</p>
          <h2 className="display">
            폐기물은 발주처의
            <br />
            법적 리스크입니다
          </h2>
          <div className="proof-lede">
            <p className="lede">
              그래서 허가 범위와 처리 실적을 문서로 관리합니다. 구매 심사·입찰에 필요한 증빙은 요청 당일 제출합니다.
            </p>
            <a href="#inquiry" className="btn btn-line dark">
              <span>증빙 서류 요청</span>
              <span className="arrow" aria-hidden="true">→</span>
            </a>
          </div>
        </header>

        <div className="proof-grid">
          <div>
            <h3 className="proof-sub mono">허가 및 등록</h3>
            <ul className="certs">
              {CERTS.map((c) => (
                <li key={c.name} className="cert">
                  <span className="cert-name">
                    <b>{c.name}</b>
                    <span>{c.org}</span>
                  </span>
                  <span className={`cert-status${c.status === '준비중' ? ' is-pending' : ''}`}>{c.status}</span>
                </li>
              ))}
            </ul>
            <p className="proof-foot mono">허가번호·유효기간이 적힌 증서 사본으로 교체 예정</p>
          </div>

          <div>
            <h3 className="proof-sub mono">해 온 일</h3>
            <ul className="records">
              {RECORDS.map((r, i) => (
                <Reveal as="li" key={r.title} delay={i * 0.06} className="record">
                  <span className="record-tag mono">{r.tag}</span>
                  <h4>{r.title}</h4>
                  <p>{r.desc}</p>
                </Reveal>
              ))}
            </ul>
          </div>
        </div>

        <div className="clients">
          <h3 className="proof-sub mono">거래처 <span>로고 제공 시 교체</span></h3>
          <ul className="clients-grid">
            {CLIENTS.map((c) => (
              <li key={c}>{c}</li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
