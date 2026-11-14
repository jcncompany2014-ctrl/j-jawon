import { Reveal } from './motion-primitives';

/**
 * 관제 — 계량대에서 찍힌 숫자가 본사 화면의 재고·배차로 그대로 이어진다는 것을
 * 화면 그림으로 보여준다. 발주처가 가장 궁금해하는 것("내 물량이 지금 어디 있나")에
 * 대한 답이고, 이 회사가 다른 고철상과 갈리는 지점이다.
 *
 * 화면 속 수치는 예시다. 실제 운영값처럼 보이지 않게 아래에 분명히 적는다.
 */

// 최근 14일 입고/출고(톤) — 그림용 예시값.
const FLOW: [number, number][] = [
  [412, 455], [468, 430], [390, 402], [0, 0], [505, 488], [472, 512], [436, 470],
  [498, 455], [521, 540], [0, 0], [463, 480], [488, 466], [512, 530], [506, 564],
];
const MAX = 600;

const FLEET = [
  { no: '경기81사77··', who: '조○○', state: '운행중', tone: 'run', route: '본사 야드 → 인천 1하차장' },
  { no: '인천90가33··', who: '최○○', state: '상차중', tone: 'load', route: '남동공단 발생처 → 본사 야드' },
  { no: '인천88바12··', who: '이○○', state: '운행중', tone: 'run', route: '본사 야드 → 당진 하차장' },
  { no: '인천88바10··', who: '김○○', state: '대기', tone: 'idle', route: '오늘 2건 완료 · 33.6t' },
] as const;

const POINTS = [
  {
    title: '계량 기록은 전부 남깁니다',
    body: '차량마다 총중량·공차중량·실중량과 시각이 찍힙니다. 발주처가 요청하면 그날 계량표를 그대로 드립니다.',
  },
  {
    title: '재고는 실사로 맞춥니다',
    body: '들어온 무게가 그대로 나가지 않습니다. 이물질·수분만큼 빠지는 양을 실사로 보정해, 장부가 아니라 실제 쌓인 양을 봅니다.',
  },
  {
    title: '빈 차로 돌아오지 않게',
    body: '납품을 끝낸 차를 그 근처 발생처에 바로 이어 붙입니다. 기사는 휴대폰 링크 하나로 배차를 받고 버튼 하나로 완료합니다.',
  },
];

export function Control() {
  return (
    <section id="control" className="section on-steel control">
      <div className="shell">
        <header className="section-head">
          <p className="kicker">관제</p>
          <h2 className="display">
            오늘 몇 톤이 들어왔고,
            <br />
            지금 몇 톤이 쌓여 있는지
          </h2>
          <p className="lede">
            계량대에서 찍힌 숫자가 그대로 본사 화면의 재고와 배차로 이어집니다. 누가 따로 집계하지 않아도 같은 숫자를 봅니다.
          </p>
        </header>

        <Reveal className="ctrl-stage">
          {/* 본사 화면 */}
          <div className="ctrl-screen" role="img" aria-label="관제 화면 예시: 오늘 입고 506.0톤, 오늘 출고 563.8톤, 현재 재고 2,453.9톤, 차량 4대의 운행 상태">
            <div className="ctrl-bar" aria-hidden="true">
              <span className="ctrl-dots"><i /><i /><i /></span>
              <span className="ctrl-bar-title">제이자원 관제 · 오늘</span>
              <span className="ctrl-bar-sync mono">● 계량대 연결됨</span>
            </div>

            <div className="ctrl-body" aria-hidden="true">
              <div className="ctrl-tiles">
                <div className="ctrl-tile">
                  <span className="ctrl-tile-l"><i className="sw-in" />오늘 입고</span>
                  <span className="ctrl-tile-v num">506.0<small>t</small></span>
                  <span className="ctrl-tile-s">37대</span>
                </div>
                <div className="ctrl-tile">
                  <span className="ctrl-tile-l"><i className="sw-out" />오늘 출고</span>
                  <span className="ctrl-tile-v num">563.8<small>t</small></span>
                  <span className="ctrl-tile-s">26대 · 순변동 −57.8t</span>
                </div>
                <div className="ctrl-tile is-key">
                  <span className="ctrl-tile-l">현재 재고</span>
                  <span className="ctrl-tile-v num">2,453.9<small>t</small></span>
                  <span className="ctrl-tile-s">11.10 실사 기준 · 감량 0.9% 반영</span>
                </div>
              </div>

              <div className="ctrl-row">
                <div className="ctrl-chart">
                  <div className="ctrl-sub">
                    <span>최근 14일 물동량</span>
                    <span className="ctrl-legend"><i className="sw-in" />입고 <i className="sw-out" />출고</span>
                  </div>
                  <div className="ctrl-bars">
                    {FLOW.map(([a, b], i) => (
                      <span key={i} className={`ctrl-day${i === FLOW.length - 1 ? ' is-today' : ''}`}>
                        <i className="bar-in" style={{ height: `${(a / MAX) * 100}%` }} />
                        <i className="bar-out" style={{ height: `${(b / MAX) * 100}%` }} />
                      </span>
                    ))}
                  </div>
                </div>

                <div className="ctrl-fleet">
                  <div className="ctrl-sub">
                    <span>차량</span>
                    <span>가동 3 / 4</span>
                  </div>
                  <ul>
                    {FLEET.map((f) => (
                      <li key={f.no}>
                        <span className="ctrl-car">
                          <b>{f.no}</b> {f.who}
                          <em>{f.route}</em>
                        </span>
                        <span className={`ctrl-chip is-${f.tone}`}>{f.state}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </div>

          {/* 기사 휴대폰 */}
          <div className="ctrl-phone" role="img" aria-label="기사 휴대폰 화면 예시: 수거 배차 한 건과 상차 완료 버튼">
            <div className="ctrl-phone-in" aria-hidden="true">
              <div className="ph-top">
                <b>인천90가33··</b>
                <span>최○○</span>
              </div>
              <div className="ph-card">
                <span className="ph-kind">수거</span>
                <div className="ph-stop">
                  <span>상차</span>
                  <b>남동공단 발생처</b>
                </div>
                <div className="ph-stop">
                  <span>하차</span>
                  <b>본사 야드</b>
                </div>
                <span className="ph-meta">예상 11톤</span>
                <span className="ph-btn">상차 완료</span>
              </div>
              <p className="ph-note">앱 설치 없이 링크로 열립니다</p>
            </div>
          </div>
        </Reveal>

        <ul className="ctrl-points">
          {POINTS.map((p) => (
            <li key={p.title}>
              <h3>{p.title}</h3>
              <p>{p.body}</p>
            </li>
          ))}
        </ul>

        <p className="ctrl-note mono">화면은 이해를 돕기 위한 예시이며, 표시된 수치와 차량 정보는 실제 운영값이 아닙니다.</p>
      </div>
    </section>
  );
}
