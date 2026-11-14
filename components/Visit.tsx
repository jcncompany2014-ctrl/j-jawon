import { ACCESS, COMPANY, JOBS } from '@/lib/content';

/**
 * 오시는 길 + 채용. 지도는 키 없이 쓸 수 있는 구글 지도 임베드 — 국내 도로명 주소를
 * 지오코딩한다. 길 안내는 국내에서 실제로 쓰는 네이버·카카오로 넘긴다.
 */
export function Visit() {
  const q = encodeURIComponent(COMPANY.address);
  return (
    <section id="visit" className="section on-zinc visit">
      <div className="shell">
        <div className="visit-grid">
          <div className="visit-side">
            <p className="kicker">오시는 길</p>
            <h2 className="display visit-title">
              인천광역시 서구
              <br />
              봉수대로 245
            </h2>
            <dl className="visit-list">
              {ACCESS.map((a) => (
                <div key={a.k}>
                  <dt className="mono">{a.k}</dt>
                  <dd>{a.v}</dd>
                </div>
              ))}
            </dl>
            <div className="visit-links">
              <a className="btn btn-line dark" href={`https://map.naver.com/p/search/${q}`} target="_blank" rel="noopener noreferrer">
                <span>네이버 지도</span>
                <span className="arrow" aria-hidden="true">↗</span>
              </a>
              <a className="btn btn-line dark" href={`https://map.kakao.com/?q=${q}`} target="_blank" rel="noopener noreferrer">
                <span>카카오맵</span>
                <span className="arrow" aria-hidden="true">↗</span>
              </a>
            </div>
          </div>

          <div className="visit-map">
            <iframe
              title={`${COMPANY.nameKo} 위치 지도`}
              src={`https://maps.google.com/maps?q=${q}&hl=ko&z=15&output=embed`}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>
        </div>

        <div id="recruit" className="recruit">
          <div className="recruit-head">
            <p className="kicker">채용</p>
            <h3>현장을 아는 사람과 오래 일합니다</h3>
            <p>
              경력은 우대하되, 처음이어도 사수를 붙여 단계별로 가르칩니다. 지원은{' '}
              <a href={`mailto:${COMPANY.recruitEmail}`}>{COMPANY.recruitEmail}</a>
            </p>
          </div>
          <ul className="jobs">
            {JOBS.map((j) => (
              <li key={j.title}>
                <a href={`mailto:${COMPANY.recruitEmail}?subject=${encodeURIComponent(`[지원] ${j.title}`)}`}>
                  <span className="job-t">{j.title}</span>
                  <span className="job-m">{j.meta}</span>
                  <span className="job-type mono">{j.type} ↗</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
