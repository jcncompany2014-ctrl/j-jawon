import { CERTS, CLIENTS, RECORDS } from '@/lib/content';
import { Reveal } from './motion-primitives';
import { InquiryLink } from './InquiryLink';

/**
 * 허가·실적 — 구매 심사 담당자가 확인하는 순서대로. 허가가 먼저, 그다음 해 본 일,
 * 그다음 거래 관계. 도면의 표제란처럼 칸을 긋고, 칸마다 무엇인지 라벨을 단다.
 *
 * "준비중"은 숨기지 않고 빗금으로 다르게 그린다 — 보유와 섞어 쓰면 심사에서 한 번
 * 걸리는 순간 나머지도 의심받는다. 번호를 확인하지 못한 허가는 지어 넣지 않고 "요청 시 제출"로 적는다.
 */
export function Proof() {
  const pending = CERTS.filter((c) => c.status === '준비중').length;
  const held = CERTS.length - pending;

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
            {/* 문의 양식이 "증빙 서류 요청" 주제로 열린다 */}
            <InquiryLink topic="docs" className="btn btn-line dark">
              <span>증빙 서류 요청</span>
              <span className="arrow" aria-hidden="true">→</span>
            </InquiryLink>
          </div>
        </header>

        <div className="sheet">
          {/* ── 허가 및 등록 — 표제란 ── */}
          <div className="sheet-band">
            <div className="sheet-label">
              <h3 className="figtag">허가 · 신고 · 등록 · 인증</h3>
              <p className="num">
                보유·신고·등록·인증 {held} <span aria-hidden="true">/</span> 준비중 {pending}
              </p>
            </div>

            <Reveal className="tb xmarks">
              <div className="tb-cols figtag" aria-hidden="true">
                <span>허가 · 신고 · 등록 · 인증</span>
                <span>발급 기관</span>
                <span>상태</span>
                <span>번호</span>
              </div>
              <ul className="tb-rows">
                {CERTS.map((c) => {
                  const isPending = c.status === '준비중';
                  return (
                    <li key={c.name} className={`tb-row${isPending ? ' is-pending' : ''}`}>
                      <span className="tb-name">{c.name}</span>
                      <span className="tb-cell">
                        <span className="tb-k figtag">발급 기관</span>
                        <span className="tb-org">{c.org}</span>
                      </span>
                      <span className="tb-cell">
                        <span className="tb-k figtag">상태</span>
                        <span className="tb-status">{c.status}</span>
                      </span>
                      <span className="tb-cell">
                        <span className="tb-k figtag">번호</span>
                        <span className={`tb-no${c.no ? ' num' : ''}`}>
                          {c.no ?? (isPending ? '취득 후 기재' : '요청 시 제출')}
                        </span>
                      </span>
                    </li>
                  );
                })}
              </ul>
              <div className="tb-legend">
                <span className="tb-key">
                  <i className="sw sw-held" aria-hidden="true" />
                  보유 · 신고 · 등록 · 인증 · 완비
                </span>
                <span className="tb-key">
                  <i className="sw sw-pending" aria-hidden="true" />
                  준비중 — 아직 보유하지 않음
                </span>
                <span className="tb-legend-note">허가증·신고증명서·인증서 사본은 요청 시 제출합니다</span>
              </div>
            </Reveal>
          </div>

          {/* ── 해 온 일 ── */}
          <div className="sheet-band">
            <div className="sheet-label">
              <h3 className="figtag">해 온 일</h3>
              <p>대표 실적</p>
            </div>
            <ul className="records">
              {RECORDS.map((r, i) => (
                <Reveal as="li" key={r.title} delay={i * 0.07} className="record">
                  <p className="record-tag figtag">{r.tag}</p>
                  <h4>{r.title}</h4>
                  <p className="record-desc">{r.desc}</p>
                </Reveal>
              ))}
            </ul>
          </div>

          {/* ── 거래처 — 십자 격자 로고 벽 ── */}
          <div className="sheet-band">
            <div className="sheet-label">
              <h3 className="figtag">거래처</h3>
              <p>업종별</p>
            </div>
            <div className="logo-wall">
              <ul className="logo-grid">
                {CLIENTS.map((c) => (
                  <li key={c}>
                    <span>{c}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
