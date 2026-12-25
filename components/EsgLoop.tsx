'use client';

import { Fragment, useRef, useEffect, useState } from 'react';
import { motion, useMotionValue, useReducedMotion, useScroll, useTransform, type MotionValue } from 'motion/react';
import { ESG_LOOP } from '@/lib/content';
import { Counter } from './motion-primitives';

/**
 * 자원순환 고리. 점선 원이 스크롤에 맞춰 시계 방향으로 그려지고, 제이자원이 직접 맡는
 * 구간(수거·계량 → 선별·가공)만 실선으로 진하게 그린다. 가운데에는 이 고리가 만든
 * 감축량(ESG 첫 수치)을 크게 둔다.
 *
 * 그림은 장식(aria-hidden)이고, 같은 내용을 순서 목록(<ol>)으로 함께 둔다 — 넓은 화면에서는
 * 목록이 고리 위 마디 옆에 붙고, 폰에서는 고리 아래로 내려와 한 줄 흐름이 된다.
 */

const S = 600; // viewBox 한 변
const C = S / 2;
const R = 236;
const N = ESG_LOOP.length;

/** 맨 위(-90°)에서 시작해 시계 방향으로 i번째 마디의 각도(도) */
const angle = (i: number) => -90 + (360 / N) * i;
const pt = (deg: number, r = R) => {
  const a = (deg * Math.PI) / 180;
  return [C + r * Math.cos(a), C + r * Math.sin(a)] as const;
};

const RING = `M ${C} ${C - R} A ${R} ${R} 0 0 1 ${C} ${C + R} A ${R} ${R} 0 0 1 ${C} ${C - R}`;

// 제이자원 구간 — mine 이 이어지는 첫 마디부터 마지막 마디까지
const mineFrom = ESG_LOOP.findIndex((n) => n.mine);
const mineTo = ESG_LOOP.length - 1 - [...ESG_LOOP].reverse().findIndex((n) => n.mine);
const [mx0, my0] = pt(angle(mineFrom));
const [mx1, my1] = pt(angle(mineTo));
const MINE_ARC = `M ${mx0} ${my0} A ${R} ${R} 0 0 1 ${mx1} ${my1}`;
const MINE_START = mineFrom / N;
const MINE_END = mineTo / N;

export function EsgLoop({ value, unit, label }: { value: number; unit: string; label: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 0.9', 'center 0.5'] });
  const full = useMotionValue(1);
  // 첫 렌더는 서버와 같아야 한다. 동작 줄이기는 마운트 뒤에 반영해 원을 처음부터 다 그려 둔다.
  const [still, setStill] = useState(false);
  // eslint-disable-next-line react-hooks/set-state-in-effect -- 기기 설정(동작 줄이기)이라는 바깥 값을 마운트 뒤에 한 번 맞춘다. 렌더에서 가르면 서버 HTML 과 어긋난다.
  useEffect(() => setStill(!!reduced), [reduced]);
  const progress = still ? full : scrollYProgress;
  const mine = useTransform(progress, [MINE_START, MINE_END], [0, 1]);

  return (
    <div className="loop" ref={ref}>
      <div className="loop-stage">
        <div className="loop-fig">
          <svg viewBox={`0 0 ${S} ${S}`} className="loop-svg" aria-hidden="true" focusable="false">
            <defs>
              <mask id="esg-loop-reveal" maskUnits="userSpaceOnUse" x="0" y="0" width={S} height={S}>
                <motion.path d={RING} fill="none" stroke="#fff" strokeWidth="14" style={{ pathLength: progress }} />
              </mask>
            </defs>

            {/* 바탕 — 아주 흐린 전체 원(어디로 이어질지 미리 보인다) */}
            <circle cx={C} cy={C} r={R} fill="none" stroke="rgba(255,255,255,0.14)" strokeWidth="1" />
            {/* 점선 흐름 — 스크롤에 맞춰 드러난다 */}
            <path
              d={RING}
              fill="none"
              stroke="rgba(255,255,255,0.78)"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeDasharray="0.1 9"
              mask="url(#esg-loop-reveal)"
            />
            {/* 제이자원 구간 — 실선 */}
            <motion.path d={MINE_ARC} fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" style={{ pathLength: mine }} />

            {/* 마디 사이 방향 표시 */}
            {ESG_LOOP.map((n, i) => (
              <Chevron key={`c${i}`} index={i} progress={progress} strong={n.mine && ESG_LOOP[(i + 1) % N].mine} />
            ))}
            {/* 마디 */}
            {ESG_LOOP.map((n, i) => (
              <Node key={n.label} index={i} progress={progress} mine={n.mine} />
            ))}
          </svg>

          <div className="loop-center" aria-hidden="true">
            <p className="loop-big num">
              <Counter to={value} />
            </p>
            <p className="loop-unit">{unit}</p>
          </div>
        </div>

        <ol className="loop-list" aria-label="자원순환 고리 — 시계 방향">
          {ESG_LOOP.map((n, i) => {
            const [x, y] = pt(angle(i), R * 0.72);
            return (
              <li
                key={n.label}
                className={n.mine ? 'is-mine' : undefined}
                style={{ '--x': `${(x / S) * 100}%`, '--y': `${(y / S) * 100}%` } as React.CSSProperties}
              >
                {/* 단어 단위로만 줄을 바꾼다("수거·계량"이 가운뎃점에서 끊기지 않게) */}
                {n.label.split(' ').map((w, wi) => (
                  <Fragment key={wi}>
                    {wi > 0 && ' '}
                    <span className="loop-w">{w}</span>
                  </Fragment>
                ))}
              </li>
            );
          })}
        </ol>
      </div>

      <p className="loop-cap">
        <span className="sr-only">
          {value}
          {unit} —{' '}
        </span>
        {label}
      </p>
      <p className="loop-legend figtag" aria-hidden="true">
        <span>
          <i className="loop-sw is-mine" />제이자원 직접 처리
        </span>
        <span>
          <i className="loop-sw" />이어지는 흐름
        </span>
      </p>
    </div>
  );
}

function Node({ index, progress, mine }: { index: number; progress: MotionValue<number>; mine: boolean }) {
  const at = index / N;
  const opacity = useTransform(progress, [Math.max(0, at - 0.04), at + 0.02], [0.25, 1]);
  const [x, y] = pt(angle(index));
  return (
    <motion.g style={{ opacity }}>
      <circle cx={x} cy={y} r={mine ? 9 : 6.5} fill={mine ? '#fff' : 'var(--jblue)'} stroke="#fff" strokeWidth="2" />
    </motion.g>
  );
}

function Chevron({ index, progress, strong }: { index: number; progress: MotionValue<number>; strong: boolean }) {
  const at = (index + 0.5) / N;
  const opacity = useTransform(progress, [at - 0.03, at + 0.03], [0, strong ? 1 : 0.8]);
  const a = angle(index + 0.5);
  const [x, y] = pt(a);
  return (
    <motion.path
      d="M -5 -6 L 3 0 L -5 6"
      fill="none"
      stroke="#fff"
      strokeWidth={strong ? 2.6 : 1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      transform={`translate(${x} ${y}) rotate(${a + 90})`}
      style={{ opacity }}
    />
  );
}
