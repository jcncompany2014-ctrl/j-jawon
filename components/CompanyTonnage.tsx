'use client';

import { useEffect, useRef } from 'react';
import { useMotionValueEvent, useReducedMotion, useScroll } from 'motion/react';
import { COMPANY, FIGURES } from '@/lib/content';

/**
 * 단위 도표 — "연 36만 톤"을 1칸 = 1,000 t 로 360칸에 채운다. 회사 섹션의 단 하나의 큰 장면.
 *
 * 100칸(10×10)짜리 블록 세 개와 60칸 블록 하나 — 블록 경계가 곧 10만 톤 눈금이라
 * 아래 축과 맞물려 읽힌다. 칸은 열 단위로 아래에서 위로 쌓인다(물량이 쌓이는 방향).
 *
 * 360칸을 React 로 다시 그리지 않는다: 스크롤 진행값을 도표의 CSS 변수(--n) 하나에 쓰면
 * 칸마다 자기 순번(--k)과 비교해 CSS 가 채운다. 숫자도 textContent 만 바꾼다.
 */

const UNIT = 1000;
const TOTAL = COMPANY.annualTons / UNIT; // 360
const BLOCK = 100;
const ROWS = 10;
// 막 채워진 칸이 몇 칸에 걸쳐 찍히듯 들어오는지(부드러운 경계). 끝까지 가면 모두 꽉 찬다.
const RAMP = 3;

const BLOCKS = Array.from({ length: Math.ceil(TOTAL / BLOCK) }, (_, b) => Math.min(BLOCK, TOTAL - b * BLOCK));

const fmt = (tons: number) => tons.toLocaleString('ko-KR');

/** 진행값(0–1)을 도표의 --n 과 숫자 글자에 쓴다. React 상태를 거치지 않는다. */
function paint(chart: HTMLElement | null, num: HTMLElement | null, p: number) {
  const n = p * (TOTAL + RAMP);
  chart?.style.setProperty('--n', n.toFixed(2));
  if (num) num.textContent = fmt(Math.min(TOTAL, Math.floor(n)) * UNIT);
}

export function CompanyTonnage() {
  const chartRef = useRef<HTMLDivElement>(null);
  const numRef = useRef<HTMLSpanElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: chartRef, offset: ['start 0.85', 'end 0.6'] });

  const write = (p: number) => paint(chartRef.current, numRef.current, p);

  useMotionValueEvent(scrollYProgress, 'change', (p) => {
    if (!reduced) write(p);
  });

  useEffect(() => {
    paint(chartRef.current, numRef.current, reduced ? 1 : scrollYProgress.get());
  }, [reduced, scrollYProgress]);

  return (
    <figure className="ton">
      <p className="figtag ton-tag">도표 01 — 연간 처리량</p>

      <div
        ref={chartRef}
        className="ton-chart"
        aria-hidden="true"
        style={{ '--total': TOTAL } as React.CSSProperties}
      >
        {BLOCKS.map((size, b) => {
          const cols = size / ROWS;
          const last = b === BLOCKS.length - 1;
          return (
            <div key={b} className="ton-block" style={{ '--cols': cols } as React.CSSProperties}>
              <div className="ton-cells">
                {Array.from({ length: size }, (_, j) => {
                  // DOM 은 열마다 위→아래. 채우는 순서는 열마다 아래→위.
                  const c = Math.floor(j / ROWS);
                  const r = j % ROWS;
                  const k = b * BLOCK + c * ROWS + (ROWS - 1 - r) + 1;
                  return <span key={j} style={{ '--k': k } as React.CSSProperties} />;
                })}
              </div>
              <Axis tons={b * BLOCK * UNIT} />
              {last && <Axis tons={COMPANY.annualTons} end />}
              {/* 범례 지시선 — 도표 오른쪽 위 칸에 닿는다. 데스크톱은 마지막 블록, 폰은 둘째 블록. */}
              {(last || b === 1) && (
                <span className={`ton-lead ${last ? 'ton-lead-d' : 'ton-lead-m'}`}>
                  <span className="ton-legend figtag">
                    <i /> = 1,000 t
                  </span>
                </span>
              )}
            </div>
          );
        })}
      </div>

      {/* 숫자는 도표 아래 — 칸이 다 차는 순간 도표와 숫자가 한 화면에 같이 보이게. */}
      <figcaption className="ton-foot">
        <p className="ton-figure">
          <span ref={numRef} className="ton-num num" aria-hidden="true">
            {fmt(COMPANY.annualTons)}
          </span>
          <span className="ton-unit" aria-hidden="true">t</span>
          <span className="sr-only">연간 처리량 약 {FIGURES.annual}. 한 칸이 {fmt(UNIT)}톤인 {TOTAL}칸 도표.</span>
        </p>
        <p className="ton-note">
          철스크랩 · 비철 · 폐기물을 합한 연평균 처리량. 한 칸이 1,000톤, 블록 하나가 10만 톤입니다.
        </p>
      </figcaption>
    </figure>
  );
}

/** 축 눈금 값 — 넓은 화면은 톤 단위 그대로, 좁은 화면은 "10만" 처럼 짧게. */
function Axis({ tons, end = false }: { tons: number; end?: boolean }) {
  const short = tons === 0 ? '0' : `${tons / 10_000}만`;
  return (
    <span className={`ton-axis num${end ? ' ton-axis-end' : ''}`}>
      <span className="ton-axis-long">{fmt(tons)}{end && ' t'}</span>
      <span className="ton-axis-short">{short}{end && ' t'}</span>
    </span>
  );
}
