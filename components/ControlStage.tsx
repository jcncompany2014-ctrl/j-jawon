'use client';

import { useEffect, useRef, useState } from 'react';
import {
  AnimatePresence,
  animate,
  motion,
  useInView,
  useMotionValue,
  useReducedMotion,
  useTransform,
} from 'motion/react';
import { PHOTOS } from '@/lib/images';
import { EASE, EASE_OUT } from './motion-primitives';

/**
 * 관제 화면 예시 — 이 회사의 심장.
 *
 * 계량대에서 찍힌 순중량이 계량 기록에 한 줄씩 들어오고, 그 무게만큼 오늘 입고량·재고·
 * 14일 그래프의 오늘 막대가 같이 움직인다. 옆의 기사 휴대폰은 확인 → 상차 완료 → 하차 완료
 * 세 버튼으로 배차를 처리하고, 하차 완료를 누르면 그 차의 기록이 관제 화면에 들어온다.
 *
 * 전부 예시다. 화면 위에 "예시 화면"을 붙이고, 섹션 아래에도 실제 운영값이 아니라고 적는다.
 * "LIVE" 같은 말은 쓰지 않는다. 화면이 40% 이상 보일 때만 움직이고, 벗어나면 멈춘다.
 * 서버는 움직임이 한 바퀴 돈 뒤의 화면(REST)을 그린다 — 자바스크립트가 늦어도 빈 표가 아니다.
 */

type Dir = 'in' | 'out';
type RowState = '계량 완료' | '하차 완료' | '출고';
type RowData = { t: string; plate: string; item: string; kg: number; dir: Dir; state: RowState; own?: boolean };
type Row = RowData & { id: number };
type Ev = { wait: number; row?: RowData; phone?: 1 | 2 | 3 | 4; fleet?: [string, string][] };

/** 휴대폰을 든 기사의 차. 처리 과정 섹션이 따라간 그 한 차(14:29 · 24,380 kg)와 같다. */
const OWN = '인천90가33··';

const FLEET0: { plate: string; who: string; route: string; state: string }[] = [
  { plate: '경기81사77··', who: '조○○', route: '본사 야드 ↔ 남동공단', state: '운행중' },
  { plate: OWN, who: '최○○', route: '남동공단 발생처 → 본사 야드', state: '배차 수신' },
  { plate: '인천88바12··', who: '이○○', route: '본사 야드 → 제강사 하차장', state: '운행중' },
  { plate: '인천88바10··', who: '김○○', route: '오늘 2건 완료', state: '대기' },
];
const FLEET_PLATES = new Set(FLEET0.map((f) => f.plate));

const JOBS = [
  { from: '남동공단 발생처', meta: '철스크랩 · 예상 24톤', item: '중량 A', net: 24_380, linked: false },
  { from: '하차지 인근 발생처', meta: '3.2 km · 예상 18톤', item: '경량', net: 18_620, linked: true },
  { from: '서해구 공단 발생처', meta: '4.1 km · 예상 21톤', item: '중량 B', net: 21_140, linked: true },
  { from: '남동공단 발생처', meta: '5.6 km · 예상 16톤', item: '생철', net: 16_260, linked: true },
] as const;

const SEED: RowData[] = [
  { t: '14:02', plate: '인천88바10··', item: '중량 A', kg: 16_740, dir: 'in', state: '계량 완료' },
  { t: '14:09', plate: '서울82자41··', item: '선반설', kg: 9_860, dir: 'in', state: '계량 완료' },
  { t: '14:16', plate: '인천88바12··', item: '생철', kg: 23_120, dir: 'out', state: '출고' },
  { t: '14:22', plate: '경기81사77··', item: '경량', kg: 12_480, dir: 'in', state: '하차 완료' },
];

const OTHERS: [RowData, RowData][] = [
  [
    { t: '14:24', plate: '경기93아18··', item: '중량 B', kg: 14_980, dir: 'in', state: '계량 완료' },
    { t: '14:27', plate: '인천88바12··', item: '생철', kg: 22_760, dir: 'out', state: '출고' },
  ],
  [
    { t: '14:35', plate: '서울82자41··', item: '경량', kg: 8_940, dir: 'in', state: '계량 완료' },
    { t: '14:41', plate: '경기81사77··', item: '선반설', kg: 10_420, dir: 'in', state: '하차 완료' },
  ],
  [
    { t: '14:55', plate: '인천88바10··', item: '생철', kg: 23_540, dir: 'out', state: '출고' },
    { t: '15:01', plate: '경기93아18··', item: '중량 A', kg: 15_300, dir: 'in', state: '계량 완료' },
  ],
];
const OWN_T = ['14:29', '14:48', '15:09'];

const fleetFor = (r: RowData): [string, string][] =>
  FLEET_PLATES.has(r.plate) ? [[r.plate, r.dir === 'out' ? '운행중' : '하차 완료']] : [];

/** 진입 때 4줄은 ~350ms 간격으로, 그다음은 4–6초마다 한 줄. 휴대폰 버튼은 그 사이사이에. */
const EVENTS: Ev[] = (() => {
  const ev: Ev[] = SEED.map((row, i) => ({ wait: i === 0 ? 250 : 350, row, fleet: fleetFor(row) }));
  OTHERS.forEach(([a, b], c) => {
    ev.push({ wait: c === 0 ? 1400 : 2200, phone: 1, fleet: [[OWN, '상차중']] }); // 확인
    ev.push({ wait: 2000, row: a, fleet: fleetFor(a) });
    ev.push({ wait: 2600, phone: 2, fleet: [[OWN, '운행중']] }); // 상차 완료
    ev.push({ wait: 2400, row: b, fleet: fleetFor(b) });
    ev.push({ wait: 4200, phone: 3 }); // 하차 완료(누름)
    const own: RowData = { t: OWN_T[c], plate: OWN, item: JOBS[c].item, kg: JOBS[c].net, dir: 'in', state: '하차 완료', own: true };
    ev.push({ wait: 650, row: own, fleet: [[OWN, '하차 완료']] }); // → 관제 화면에 바로
    ev.push({ wait: 2600, phone: 4, fleet: [[OWN, '빈차 연계']] }); // 내린 곳 근처의 다음 짐
  });
  return ev;
})();

type State = {
  rows: Row[];
  fleet: Record<string, string>;
  job: number;
  step: number; // 0 확인 전 · 1 확인 · 2 상차 완료 · 3 하차 완료
  inKg: number;
  outKg: number;
  inCnt: number;
  outCnt: number;
  clock: string;
};

const EMPTY: State = {
  rows: [],
  fleet: Object.fromEntries(FLEET0.map((f) => [f.plate, f.state])),
  job: 0,
  step: 0,
  inKg: 0,
  outKg: 0,
  inCnt: 0,
  outCnt: 0,
  clock: '13:58',
};

const MAX_ROWS = 6;

function apply(s: State, e: Ev, id: number): State {
  const n: State = { ...s, fleet: { ...s.fleet } };
  if (e.row) {
    const r = e.row;
    n.rows = [{ ...r, id }, ...s.rows].slice(0, MAX_ROWS);
    n.clock = r.t;
    if (r.dir === 'in') {
      n.inKg += r.kg;
      n.inCnt += 1;
    } else {
      n.outKg += r.kg;
      n.outCnt += 1;
    }
  }
  if (e.phone) {
    if (e.phone === 4) {
      n.job = Math.min(s.job + 1, JOBS.length - 1);
      n.step = 0;
    } else n.step = e.phone;
  }
  e.fleet?.forEach(([p, st]) => (n.fleet[p] = st));
  return n;
}

const fold = (upto: number) => EVENTS.slice(0, upto).reduce((s, e, i) => apply(s, e, i), EMPTY);
/** 첫 바퀴가 끝난 화면 — 서버 HTML 과 "동작 줄이기"는 이 상태를 그대로 보여준다. */
const REST_AT = SEED.length + 7;
const REST = fold(REST_AT);

// 그날 오후 두 시 전까지 쌓인 양(예시). 표의 줄이 들어올 때마다 여기에 더해진다.
const BASE = { inT: 318.4, inCnt: 24, outT: 402.6, outCnt: 17, stockT: 2_412.7 };
const totals = (s: State) => ({
  in: BASE.inT + s.inKg / 1000,
  out: BASE.outT + s.outKg / 1000,
  stock: BASE.stockT + (s.inKg - s.outKg) / 1000,
});

// 최근 13일 입고/출고(톤) + 오늘. 그림용 예시값. 0 은 휴무일.
const FLOW: [number, number][] = [
  [412, 455], [468, 430], [390, 402], [0, 0], [505, 488], [472, 512], [436, 470],
  [498, 455], [521, 540], [0, 0], [463, 480], [488, 466], [512, 530],
];
const MAX = 600;

const t1 = (v: number) => v.toLocaleString('ko-KR', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const kgText = (v: number) => v.toLocaleString('ko-KR');

const CALLOUTS = [
  { tag: 'A', text: '계량대에서 바로 들어온 숫자' },
  { tag: 'B', text: '실사 기준 재고' },
  { tag: 'C', text: '빈 차 연계 배차' },
] as const;

export function ControlStage() {
  const reduced = useReducedMotion();
  const stageRef = useRef<HTMLDivElement>(null);
  const screenRef = useRef<HTMLDivElement>(null);
  const tileA = useRef<HTMLDivElement>(null);
  const tileB = useRef<HTMLDivElement>(null);
  const phoneRef = useRef<HTMLDivElement>(null);

  const inView = useInView(screenRef, { amount: 0.4 });
  const drawn = useInView(stageRef, { once: true, amount: 0.3 });
  const [paused, setPaused] = useState(false);
  const [s, setS] = useState<State>(REST);
  const nRef = useRef(REST_AT);
  const jumpRef = useRef(false);

  const t0 = totals(REST);
  const inMV = useMotionValue(t0.in);
  const outMV = useMotionValue(t0.out);
  const stockMV = useMotionValue(t0.stock);

  // 화면 밖에서 시작했으면 빈 표로 돌려 두었다가, 들어오면 처음부터 흘린다.
  useEffect(() => {
    if (reduced !== false) return;
    const r = screenRef.current?.getBoundingClientRect();
    if (!r) return;
    const visible = Math.min(r.bottom, window.innerHeight) - Math.max(r.top, 0);
    if (visible < r.height * 0.4) {
      jumpRef.current = true;
      nRef.current = 0;
      setS(EMPTY);
    }
  }, [reduced]);

  const running = inView && !paused && reduced === false;
  useEffect(() => {
    if (!running) return;
    let timer = 0;
    const next = () => {
      const n = nRef.current;
      if (n >= EVENTS.length) return;
      timer = window.setTimeout(() => {
        nRef.current = n + 1;
        setS((prev) => apply(prev, EVENTS[n], n));
        next();
      }, EVENTS[n].wait);
    };
    next();
    return () => window.clearTimeout(timer);
  }, [running]);

  // 타일 숫자는 줄이 들어온 무게만큼 올라간다.
  useEffect(() => {
    const t = totals(s);
    if (reduced || jumpRef.current) {
      jumpRef.current = false;
      inMV.set(t.in);
      outMV.set(t.out);
      stockMV.set(t.stock);
      return;
    }
    const o = { duration: 1.1, ease: EASE_OUT };
    const runs = [animate(inMV, t.in, o), animate(outMV, t.out, o), animate(stockMV, t.stock, o)];
    return () => runs.forEach((r) => r.stop());
  }, [s, reduced, inMV, outMV, stockMV]);

  // 지시선 — 실제 타일·휴대폰 위치를 재서 긋는다(넓은 화면에서만 보인다).
  const [geo, setGeo] = useState<{ x: number; y: number }[] | null>(null);
  useEffect(() => {
    const st = stageRef.current;
    if (!st) return;
    const measure = () => {
      const b = st.getBoundingClientRect();
      const pt = (el: HTMLElement | null, dx: number, dy: number) => {
        const r = el?.getBoundingClientRect();
        return r ? { x: Math.round(r.left - b.left + dx), y: Math.round(r.top - b.top + dy) } : { x: 0, y: 0 };
      };
      setGeo([pt(tileA.current, 30, 0), pt(tileB.current, 30, 0), pt(phoneRef.current, 52, 0)]);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(st);
    return () => ro.disconnect();
  }, []);

  const tIn = useTransform(inMV, t1);
  const tOut = useTransform(outMV, t1);
  const tStock = useTransform(stockMV, t1);
  const todayIn = useTransform(inMV, (v) => v / MAX);
  const todayOut = useTransform(outMV, (v) => v / MAX);

  const job = JOBS[s.job];
  const moving = Object.values(s.fleet).filter((v) => v !== '대기').length;

  return (
    <div className="ctrl-stage" ref={stageRef}>
      <div className="ctrl-matte" aria-hidden="true">
        <span style={{ backgroundImage: `url(${PHOTOS.aerial.blurDataURL})` }} />
      </div>

      <p className="sr-only">
        관제 화면 예시입니다. 계량대에서 찍힌 순중량이 계량 기록에 한 줄씩 쌓이고, 그 무게만큼 오늘 입고량과 현재 재고,
        14일 물동량 그래프의 오늘 막대가 함께 바뀝니다. 기사는 휴대폰 링크에서 확인, 상차 완료, 하차 완료 세 버튼으로
        배차를 처리하고, 하차를 마친 차에는 근처 발생처의 다음 짐이 이어 붙습니다. 화면의 수치와 차량 정보는 예시입니다.
      </p>

      <div className="ctrl-rig" aria-hidden="true">
        {/* 본사 관제 화면 */}
        <div className="ctrl-screen" ref={screenRef}>
          <div className="ctrl-bar">
            <span className="ctrl-dots">
              <i />
              <i />
              <i />
            </span>
            <span className="ctrl-bar-title">제이자원 관제 · 오늘</span>
            <span className="ctrl-ex">예시 화면</span>
            <span className="ctrl-bar-sync mono">
              <i />
              계량대 연결
            </span>
          </div>

          <div className="ctrl-body">
            <div className="ctrl-tiles">
              <div className="ctrl-tile is-in" ref={tileA}>
                <div className="ctrl-tile-txt">
                  <span className="ctrl-tile-l">
                    <i className="sw-in" />
                    오늘 입고
                  </span>
                  <span className="ctrl-tile-v num">
                    <motion.span>{tIn}</motion.span>
                    <small>t</small>
                  </span>
                  <span className="ctrl-tile-s">{BASE.inCnt + s.inCnt}대 · 계량대 자동 집계</span>
                </div>
                {/* 최근 14일 — 오늘 막대가 입고 숫자와 같이 자란다 */}
                <div className="ctrl-chart">
                  <div className="ctrl-bars">
                    {FLOW.map(([a, b], i) => (
                      <span key={i} className="ctrl-day">
                        <i className="bar-in" style={{ transform: `scaleY(${a / MAX})` }} />
                        <i className="bar-out" style={{ transform: `scaleY(${b / MAX})` }} />
                      </span>
                    ))}
                    <span className="ctrl-day is-today">
                      <motion.i className="bar-in" style={{ scaleY: todayIn }} />
                      <motion.i className="bar-out" style={{ scaleY: todayOut }} />
                    </span>
                  </div>
                  <div className="ctrl-axis">
                    <span>최근 14일</span>
                    <span className="ctrl-legend">
                      <i className="sw-in" />
                      입고
                      <i className="sw-out" />
                      출고
                    </span>
                  </div>
                </div>
                <b className="ctrl-badge">A</b>
              </div>
              <div className="ctrl-tile">
                <span className="ctrl-tile-l">
                  <i className="sw-out" />
                  오늘 출고
                </span>
                <span className="ctrl-tile-v num">
                  <motion.span>{tOut}</motion.span>
                  <small>t</small>
                </span>
                <span className="ctrl-tile-s">{BASE.outCnt + s.outCnt}대 · 제강사 납품</span>
              </div>
              <div className="ctrl-tile is-key" ref={tileB}>
                <span className="ctrl-tile-l">현재 재고</span>
                <span className="ctrl-tile-v num">
                  <motion.span>{tStock}</motion.span>
                  <small>t</small>
                </span>
                <span className="ctrl-tile-s">주간 실사 기준 · 이후 계량 반영</span>
                <b className="ctrl-badge">B</b>
              </div>
            </div>

            <div className="ctrl-main">
              <div className="ctrl-log">
                <div className="ctrl-sub">
                  <span>계량 기록</span>
                  <span className="mono">최근 {MAX_ROWS}건</span>
                </div>
                <div className="ctrl-th">
                  <span>시각</span>
                  <span>차량</span>
                  <span className="c-item">품목</span>
                  <span className="r">순중량</span>
                  <span>상태</span>
                </div>
                <div className="ctrl-tbody">
                  <AnimatePresence initial={false} mode="popLayout">
                    {s.rows.map((r) => (
                      <motion.div
                        key={r.id}
                        layout="position"
                        className={`ctrl-tr${r.own ? ' is-own' : ''}`}
                        initial={{ opacity: 0, y: -16 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, transition: { duration: 0.25 } }}
                        transition={{ duration: 0.5, ease: EASE_OUT }}
                      >
                        <motion.span
                          className="ctrl-flash"
                          initial={{ opacity: 1 }}
                          animate={{ opacity: 0 }}
                          transition={{ duration: r.own ? 2.2 : 1.3, delay: 0.2, ease: 'easeOut' }}
                        />
                        <span className="mono">{r.t}</span>
                        <span className="mono">{r.plate}</span>
                        <span className="c-item">{r.item}</span>
                        <span className="mono num r">
                          {kgText(r.kg)}
                          <small> kg</small>
                        </span>
                        <span>
                          <em className={`ctrl-st is-${r.dir}${r.state === '하차 완료' ? ' is-done' : ''}`}>{r.state}</em>
                        </span>
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </div>
              </div>

              <div className="ctrl-fleet">
                <div className="ctrl-sub">
                  <span>차량</span>
                  <span className="mono">가동 {moving} / {FLEET0.length}</span>
                </div>
                <ul>
                  {FLEET0.map((f) => (
                    <li key={f.plate} className={f.plate === OWN ? 'is-own' : undefined}>
                      <span className="ctrl-car">
                        <b className="mono">{f.plate}</b> {f.who}
                        <em>{f.plate === OWN ? `${job.from} → 본사 야드` : f.route}</em>
                      </span>
                      <span className="ctrl-chip-slot">
                        <AnimatePresence initial={false} mode="popLayout">
                          <motion.span
                            key={s.fleet[f.plate]}
                            className={`ctrl-chip is-${tone(s.fleet[f.plate])}`}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -10 }}
                            transition={{ duration: 0.35, ease: EASE }}
                          >
                            {s.fleet[f.plate]}
                          </motion.span>
                        </AnimatePresence>
                      </span>
                    </li>
                  ))}
                </ul>
                <p className="ctrl-fleet-foot">
                  <span>오늘 배차 {21 + s.job}건</span>
                  <span>빈 차 연계 {7 + s.job}건</span>
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* 기사 휴대폰 */}
        <div className="ctrl-phone" ref={phoneRef}>
          <div className="ctrl-phone-in">
            <div className="ph-status mono">
              <span>{s.clock}</span>
              <span className="ph-sig">
                <i />
                <i />
                <i />
              </span>
            </div>
            <div className="ph-top">
              <b className="mono">{OWN}</b>
              <span>최○○ 기사</span>
            </div>
            <div className="ph-stack">
              <AnimatePresence initial={false} mode="popLayout">
                <motion.div
                  key={s.job}
                  className="ph-card"
                  initial={{ x: '108%' }}
                  animate={{ x: 0 }}
                  exit={{ x: '-108%', opacity: 0 }}
                  transition={{ duration: 0.6, ease: EASE_OUT }}
                >
                  <div className="ph-tags">
                    <span>수거</span>
                    {job.linked && <span className="is-link">빈 차 연계</span>}
                  </div>
                  <div className="ph-stop">
                    <span>상차</span>
                    <b>{job.from}</b>
                  </div>
                  <div className="ph-stop">
                    <span>하차</span>
                    <b>본사 야드 · 계량대</b>
                  </div>
                  <span className="ph-meta">{job.meta}</span>
                  <PhoneSteps step={s.step} />
                  <PhoneButton step={s.step} net={job.net} />
                </motion.div>
              </AnimatePresence>
              <b className="ctrl-badge is-phone">C</b>
            </div>
            <p className="ph-note">앱 설치 없이 링크로 열립니다</p>
          </div>
        </div>

        {/* 지시선 A · B · C (넓은 화면) */}
        {geo && (
          <div className="ctrl-callouts">
            <svg className="ctrl-leaders" width="100%" height="100%">
              {geo.map((g, i) => (
                <g key={CALLOUTS[i].tag}>
                  <motion.path
                    d={`M${g.x} 58 V${g.y}`}
                    initial={reduced ? false : { pathLength: 0 }}
                    animate={drawn ? { pathLength: 1 } : undefined}
                    transition={{ duration: 0.7, delay: 0.3 + i * 0.25, ease: EASE }}
                  />
                  <motion.circle
                    cx={g.x}
                    cy={g.y}
                    r="3.5"
                    initial={reduced ? false : { opacity: 0 }}
                    animate={drawn ? { opacity: 1 } : undefined}
                    transition={{ duration: 0.3, delay: 0.95 + i * 0.25 }}
                  />
                </g>
              ))}
            </svg>
            {geo.map((g, i) => (
              <motion.span
                key={CALLOUTS[i].tag}
                className="ctrl-callout"
                style={{ left: g.x - 12 }}
                initial={reduced ? false : { opacity: 0, y: 6 }}
                animate={drawn ? { opacity: 1, y: 0 } : undefined}
                transition={{ duration: 0.5, delay: 0.15 + i * 0.25, ease: EASE }}
              >
                <b>{CALLOUTS[i].tag}</b>
                {CALLOUTS[i].text}
              </motion.span>
            ))}
          </div>
        )}
      </div>

      {/* 저절로 바뀌는 화면이니 멈출 수 있어야 한다(WCAG 2.2.2). 동작 줄이기면 CSS 로 숨긴다. */}
      <button type="button" className="ctrl-pause" aria-pressed={paused} onClick={() => setPaused((v) => !v)}>
        <span aria-hidden="true" className={`ctrl-pause-i${paused ? ' is-paused' : ''}`} />
        {paused ? '예시 화면 다시 움직이기' : '예시 화면 멈추기'}
      </button>
    </div>
  );
}

function tone(state: string) {
  if (state === '운행중' || state === '상차중') return 'run';
  if (state === '하차 완료') return 'done';
  if (state === '빈차 연계' || state === '배차 수신') return 'link';
  return 'idle';
}

const STEPS = ['확인', '상차 완료', '하차 완료'] as const;

function PhoneSteps({ step }: { step: number }) {
  return (
    <ol className="ph-steps">
      {STEPS.map((l, i) => (
        <li key={l} className={i < step ? 'is-done' : i === step ? 'is-now' : undefined}>
          <i>{i < step ? '✓' : i + 1}</i>
          <span>{l}</span>
        </li>
      ))}
    </ol>
  );
}

/** 큰 버튼 하나. 눌리면 손가락 자국이 번지고 다음 버튼으로 바뀐다. */
function PhoneButton({ step, net }: { step: number; net: number }) {
  return (
    <div className="ph-action">
      <AnimatePresence initial={false} mode="popLayout">
        {step < 3 ? (
          <motion.span
            key={step}
            className={`ph-btn${step === 2 ? ' is-final' : ''}`}
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.96 }}
            transition={{ duration: 0.3, ease: EASE }}
          >
            {STEPS[step]}
          </motion.span>
        ) : (
          <motion.span
            key="done"
            className="ph-done"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, ease: EASE }}
          >
            <b>하차 완료 ✓</b>
            <span className="mono">{kgText(net)} kg · 관제로 전송</span>
          </motion.span>
        )}
      </AnimatePresence>
      {step > 0 && (
        <motion.span
          key={`tap-${step}`}
          className="ph-tap"
          initial={{ opacity: 0.55, scale: 0.3 }}
          animate={{ opacity: 0, scale: 1.8 }}
          transition={{ duration: 0.7, ease: EASE_OUT }}
        />
      )}
    </div>
  );
}

