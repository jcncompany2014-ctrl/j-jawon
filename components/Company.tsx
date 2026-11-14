import { COMPANY, HISTORY, PROFILE } from '@/lib/content';
import { Reveal } from './motion-primitives';

/**
 * 숫자 카드 네 장 대신 한 문장. 수치만 진하게 두고 나머지는 흐리게 — 훑어도 숫자가
 * 읽히고, 읽으면 문장이 된다. 연혁은 실제로 시간 순서라 연도를 축으로 깐다.
 */
export function Company() {
  return (
    <section id="company" className="section company">
      <div className="shell">
        <p className="kicker">회사</p>

        <Reveal>
          <p className="statement">
            <b>{COMPANY.foundedYear}년</b>부터 인천 서구에서, 임직원 <b>{COMPANY.staff}명</b>이 직영으로
            연 <b>36만 톤</b>을 계량하고 가공합니다. 연매출 <b>1,500억 원</b>, <b>현대제철 협력사</b>입니다.
          </p>
        </Reveal>

        <dl className="profile">
          {PROFILE.map((row) => (
            <div key={row.k} className="profile-row">
              <dt className="mono">{row.k}</dt>
              <dd>{row.v}</dd>
            </div>
          ))}
        </dl>

        <div className="history">
          <h3 className="history-title mono">연혁 {HISTORY[0].year} — {HISTORY[HISTORY.length - 1].year}</h3>
          <ol className="history-track">
            {HISTORY.map((h) => (
              <li key={h.year} className="history-item">
                <span className="history-year num">{h.year}</span>
                <ul>
                  {h.items.map((it) => (
                    <li key={it}>{it}</li>
                  ))}
                </ul>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
