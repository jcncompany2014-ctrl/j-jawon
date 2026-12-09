'use client';

import Image from 'next/image';
import { useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useScroll,
  useSpring,
  useTransform,
} from 'motion/react';
import { PROCESS } from '@/lib/content';
import { PHOTOS } from '@/lib/images';
import { EASE, EASE_OUT, RevealText } from './motion-primitives';
import { GradeTags, WeighOverlay } from './ProcessFigures';
import { LOAD, ProcessScale, ProcessTicket, TICKET, TICKET_TEXT, type ScalePhase } from './ProcessRecord';

/**
 * 처리 과정 — 넓은 화면(1024px 이상, 동작 줄이기 꺼짐)용 고정 스크롤판.
 *
 * 짐 한 차를 따라간다. 화면은 세 칸이다: 왼쪽은 단계 목록(이야기), 가운데는 사진(현장),
 * 오른쪽은 계량 표시기와 계량증명서(기록). 스크롤은 브라우저 것 그대로 쓰고(sticky),
 * 진행률로 단계·숫자·도면을 정한다. 휠을 가로채지 않는다.
 */

// 스크롤 진행(0–1)에서 각 단계가 시작하는 곳. 계량(02)이 가장 길다 — 사진이 기록이 되는 순간.
const START = [0, 0.2, 0.58, 0.8] as const;
const stepAt = (v: number) => (v >= START[3] ? 3 : v >= START[2] ? 2 : v >= START[1] ? 1 : 0);
// 단계 버튼을 누르면 그 단계가 다 그려진 지점으로 간다.
const FOCUS = [0.1, 0.54, 0.72, 0.95];
// 계량증명서가 한 줄씩 찍히는 지점: 입차 시각 / 총중량 / 공차중량 / 실중량 / 등급 판정 / 출하처
const STAMP = [0.05, 0.31, 0.42, 0.5, 0.67, 0.85];
// 표시기가 읽는 값이 바뀌는 지점: 0 → 총중량 → 공차중량 → 실중량
const READ = [0.235, 0.385, 0.46] as const;
const phaseAt = (v: number): ScalePhase =>
  v < READ[0] ? 'zero' : v < READ[1] ? 'gross' : v < READ[2] ? 'tare' : 'net';
const VALUE: Record<ScalePhase, number> = { zero: 0, gross: LOAD.gross, tare: LOAD.tare, net: LOAD.net };

const SIZES = '(min-width: 1280px) 46vw, 56vw';

type Lenis = { scrollTo: (y: number, o?: { duration?: number }) => void };

export function ProcessPinned() {
  const trackRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress: p } = useScroll({ target: trackRef, offset: ['start start', 'end end'] });

  const [active, setActive] = useState(0);
  const [stamped, setStamped] = useState(0);
  const [phase, setPhase] = useState<ScalePhase>('zero');
  const [stable, setStable] = useState(false);

  // 표시기: 스크롤이 목표값을 정하고, 스프링이 실제 저울처럼 넘쳤다가 출렁이며 멈춘다.
  const target = useTransform(p, (v) => VALUE[phaseAt(v)]);
  const reading = useSpring(target, { stiffness: 150, damping: 13, mass: 1 });

  useMotionValueEvent(p, 'change', (v) => {
    setActive(stepAt(v));
    setPhase(phaseAt(v));
    setStamped(STAMP.filter((s) => v >= s).length);
  });
  useMotionValueEvent(reading, 'change', (v) => {
    const t = target.get();
    setStable(t > 0 && Math.abs(v - t) < 12 && Math.abs(reading.getVelocity()) < 60);
  });

  // 02 계량: 사진 → 선화, 그리고 GROSS · TARE · NET 지시선
  const scan = useTransform(p, [0.255, 0.34], [0, 1]);
  const mGross = useTransform(p, [0.3, 0.35], [0, 1]);
  const mTare = useTransform(p, [0.39, 0.435], [0, 1]);
  const mNet = useTransform(p, [0.465, 0.515], [0, 1]);
  // 03 가공: 등급 상자
  const grade = useTransform(p, [0.61, 0.71], [0, 1]);
  // 아래 흐름선의 트럭 — 각 단계 한가운데에서 그 지점에 선다.
  const travel = useTransform(p, [0, 0.1, 0.39, 0.69, 0.9, 1], [0, 0, 1 / 3, 2 / 3, 1, 1]);
  const markerX = useTransform(travel, (v) => `${(v * 100).toFixed(3)}%`);
  const runClip = useTransform(travel, (v) => `inset(-6px ${(100 - v * 100).toFixed(3)}% -6px 0)`);
  // 마지막: 전기로에서 발생처로 되돌아가는 고리
  const loopR = useTransform(p, [0.9, 0.915], [0, 1]);
  const loopH = useTransform(p, [0.915, 0.955], [0, 1]);
  const loopL = useTransform(p, [0.955, 0.97], [0, 1]);
  const loopCap = useTransform(p, [0.93, 0.96], [0, 1]);
  // 둥근 끝(linecap)은 길이 0 에서도 점을 찍는다 — 그리기 전엔 숨긴다.
  const loopRO = useTransform(loopR, (v) => (v > 0.001 ? 1 : 0));
  const loopLO = useTransform(loopL, (v) => (v > 0.001 ? 1 : 0));
  const loopBox = useTransform(loopH, (v) => (v >= 0.5 ? 1 : 0));

  const go = (i: number) => {
    const el = trackRef.current;
    if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY;
    const y = top + FOCUS[i] * (el.offsetHeight - window.innerHeight);
    const lenis = (window as unknown as { __lenis?: Lenis }).__lenis;
    if (lenis) lenis.scrollTo(y, { duration: 1.4 });
    else window.scrollTo({ top: y, behavior: 'smooth' });
  };

  const s = PROCESS[active];
  // 02 의 칩은 표시기가 실중량에서 멈춘 뒤에야 STABLE 을 말한다 — 그 전엔 계량 중.
  const chip = active === 1 && phase !== 'net' ? `계량 중 · ${phase === 'tare' ? 'TARE' : 'GROSS'}` : s.chip;
  const chipKey = active === 1 && phase !== 'net' ? `1-${phase}` : String(active);

  return (
    <div className="pp-track" ref={trackRef}>
      <div className="pp-frame">
        <div className="shell pp-grid">
          {/* 왼쪽 — 이야기 */}
          <div className="pp-copy">
            <p className="kicker">처리 과정</p>
            <RevealText as="h2" className="display pp-title" lines={['발생처에서', '전기로까지,', '한 회사가 직접']} />
            <p className="pp-lede">
              네 단계 중 어느 것도 밖에 맡기지 않습니다. 그래서 물량이 출렁여도 단가와 납기 부담을 저희가 집니다.
            </p>
            <ol className="pp-steps">
              {PROCESS.map((st, i) => {
                const on = i === active;
                return (
                  <li key={st.no}>
                    <button
                      type="button"
                      className={`pp-step${on ? ' is-active' : ''}${i < active ? ' is-done' : ''}`}
                      aria-current={on ? 'step' : undefined}
                      onClick={() => go(i)}
                    >
                      {on && (
                        <motion.span
                          layoutId="pp-bar"
                          className="pp-bar"
                          transition={{ type: 'spring', stiffness: 420, damping: 38 }}
                        />
                      )}
                      <span className="pp-no mono">{st.no}</span>
                      <span className="pp-name">{st.title}</span>
                      <span className="pp-line">{st.line}</span>
                      <span className="sr-only">
                        {st.desc} {st.spec.join(', ')}.{i === 1 ? ` ${TICKET_TEXT}.` : ''}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ol>
          </div>

          {/* 가운데 — 현장 */}
          <figure className="pp-card" aria-hidden="true">
            <div className="pp-media">
              {PROCESS.map((st, i) => (
                <motion.div
                  key={st.key}
                  className="pp-layer"
                  initial={false}
                  animate={{ clipPath: i <= active ? 'inset(0% 0% 0% 0%)' : 'inset(100% 0% 0% 0%)' }}
                  transition={{ duration: 0.95, ease: EASE_OUT }}
                >
                  <motion.div
                    className="pp-img"
                    initial={false}
                    animate={{ scale: i === active ? 1 : 1.07 }}
                    transition={{ duration: 1.4, ease: EASE_OUT }}
                  >
                    <Image
                      src={`/images/${st.key}.webp`}
                      alt=""
                      fill
                      sizes={SIZES}
                      placeholder="blur"
                      blurDataURL={PHOTOS[st.key].blurDataURL}
                      style={{ objectFit: 'cover' }}
                    />
                    {i === 1 && <WeighOverlay scan={scan} marks={[mGross, mTare, mNet]} sizes={SIZES} />}
                    {i === 2 && <GradeTags reveal={grade} />}
                  </motion.div>
                </motion.div>
              ))}

              <div className="pp-hud">
                <AnimatePresence mode="popLayout" initial={false}>
                  <motion.span
                    key={chipKey}
                    className="pp-chip mono"
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 8 }}
                    transition={{ duration: 0.4, ease: EASE }}
                  >
                    <i />
                    {chip}
                  </motion.span>
                </AnimatePresence>
              </div>
            </div>

            <figcaption className="pp-strip">
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={active}
                  className="pp-strip-in"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.3, ease: EASE }}
                >
                  <span className="pp-strip-no figtag">
                    FIG. {s.no}
                    {active === 1 && <em> · 예시 계량값</em>}
                  </span>
                  <p className="pp-strip-desc">{s.desc}</p>
                  <ul className="pp-strip-spec">
                    {s.spec.map((x) => (
                      <li key={x}>{x}</li>
                    ))}
                  </ul>
                </motion.div>
              </AnimatePresence>
            </figcaption>
          </figure>

          {/* 오른쪽 — 기록 */}
          <div className="pp-record" aria-hidden="true">
            <p className="pp-record-cap">
              <span>짐 한 차의 기록 · 예시</span>
              <span className="num">
                {stamped}/{TICKET.length}
              </span>
            </p>
            <ProcessScale reading={reading} phase={phase} stable={stable} />
            <ProcessTicket stamped={stamped} hidden />
          </div>
        </div>

        {/* 아래 — 고철 IN ——— 원료 OUT */}
        <div className="shell pp-flow" aria-hidden="true">
          <span className="pp-flow-end mono">고철 IN</span>
          <div className="pp-flow-track">
            <span className="pp-flow-base" />
            <motion.span className="pp-flow-run" style={{ clipPath: runClip }}>
              <span className="pp-flow-dash" />
            </motion.span>
            {PROCESS.map((st, i) => (
              <span
                key={st.no}
                className={`pp-node${i <= active ? ' is-on' : ''}${i === active ? ' is-here' : ''}`}
                style={{ left: `${(i / 3) * 100}%` }}
              >
                <i />
                <em className="mono">{st.node}</em>
              </span>
            ))}
            <motion.span className="pp-marker-rail" style={{ x: markerX }}>
              <span className="pp-marker">
                <TruckGlyph />
              </span>
            </motion.span>
            {/* 마지막 — 전기로에서 발생처로 되돌아가는 고리. 모서리 둘은 고정 크기 SVG, 가운데는 scaleX 선 */}
            <span className="pp-loop">
              <svg className="pp-loop-r" viewBox="0 0 28 28" width="28" height="28">
                <motion.path d="M27 0 V6 A21 21 0 0 1 6 27 H0" style={{ pathLength: loopR, opacity: loopRO }} />
              </svg>
              <motion.span className="pp-loop-h" style={{ scaleX: loopH }} />
              <svg className="pp-loop-l" viewBox="0 0 28 28" width="28" height="28">
                <motion.path d="M28 27 H22 A21 21 0 0 1 1 6 V0" style={{ pathLength: loopL, opacity: loopLO }} />
                <motion.path d="M-3.5 4.5 L1 0 L5.5 4.5" style={{ opacity: loopCap }} />
              </svg>
              {/* 글자 바탕은 선이 가운데를 지날 때 바로 깔고(선 위 치수 글자처럼), 글자만 서서히 */}
              <motion.span className="pp-loop-cap" style={{ opacity: loopBox }}>
                <motion.span style={{ opacity: loopCap }}>철은 다시 고철이 된다</motion.span>
              </motion.span>
            </span>
          </div>
          <span className="pp-flow-end mono">원료 OUT</span>
        </div>
      </div>
    </div>
  );
}

/** 흐름선 위를 달리는 작은 트럭(덤프). */
function TruckGlyph() {
  return (
    <svg viewBox="0 0 34 18" width="34" height="18">
      <path d="M1 3h19v9H1z" fill="currentColor" opacity="0.28" />
      <path d="M1 3h19v9H1zM20 6h7l4 4v2H20z" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" />
      <circle cx="7" cy="14.5" r="2.3" fill="currentColor" />
      <circle cx="25" cy="14.5" r="2.3" fill="currentColor" />
    </svg>
  );
}
