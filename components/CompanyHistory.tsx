'use client';

import { useRef } from 'react';
import { HISTORY } from '@/lib/content';
import { useRevealed } from './motion-primitives';

/**
 * 연혁 — 실제 축척의 연도 자(1눈금 = 1년) 위에 사건을 찍고, 지시선으로 같은 폭의 칸에
 * 풀어 적는다. 2020 · 2024 · 2026 처럼 몰린 해도 글은 넉넉한 칸에서 읽히고, 간격은 자에서
 * 그대로 보인다. 들어오면 자가 왼쪽에서 그려지고 지시선이 내려온다.
 *
 * 좁은 화면(1100px 아래)에서는 자와 지시선을 빼고 세로 목록으로 — 왼쪽 기준선이 위에서
 * 아래로 그려진다.
 *
 * 동작 줄이기는 CSS(@media prefers-reduced-motion)가 처음부터 완성 상태로 둔다 — 렌더에서
 * 갈라지면 서버(설정을 모름)와 첫 클라이언트 렌더가 어긋난다.
 *
 * 서버 HTML 은 완성된 모습(data-in="true")이다. 자바스크립트가 돌고, 아직 화면 아래에 있을 때만
 * "false" 로 접어 두었다가 들어오면 편다 — 자바스크립트가 안 돌아도, 인쇄해도 연혁이 보인다.
 */

const FIRST = Number(HISTORY[0].year);
const LAST = Number(HISTORY[HISTORY.length - 1].year);
const SPAN = LAST - FIRST;
const YEARS = Array.from({ length: SPAN + 1 }, (_, i) => FIRST + i);
const at = (y: number) => ((y - FIRST) / SPAN) * 100;

export function CompanyHistory() {
  const ref = useRef<HTMLDivElement>(null);
  const seen = useRevealed(ref, { amount: 0.3 });
  const n = HISTORY.length;

  return (
    <div ref={ref} className="co-hist" data-in={seen ? 'true' : 'false'}>
      <div className="co-hist-head">
        {/* 회사 섹션의 제목(h2) 아래 소제목 */}
        <h3 className="figtag co-hist-title">
          연혁 {FIRST} — {LAST}
        </h3>
        <p className="figtag co-hist-scale" aria-hidden="true">
          축척 1눈금 = 1년
        </p>
      </div>

      {/* 실제 축척 자 + 지시선. 같은 내용이 아래 목록에 있으므로 읽기 보조기에는 숨긴다. */}
      <div className="co-hist-ruler" aria-hidden="true">
        <div className="co-hist-line" />
        {YEARS.map((y) => (
          <span
            key={y}
            className={`co-hist-tick${y % 5 === 0 ? ' is-5' : ''}`}
            style={{ left: `${at(y)}%` }}
          >
            {y % 10 === 0 && <span className="co-hist-tick-label num">{y}</span>}
          </span>
        ))}
        {HISTORY.map((h, i) => (
          <span
            key={h.year}
            className={`co-hist-mark${i === n - 1 ? ' is-now' : ''}`}
            style={{ left: `${at(Number(h.year))}%`, '--i': i } as React.CSSProperties}
          />
        ))}
      </div>
      <svg className="co-hist-fan" viewBox="0 0 1000 100" preserveAspectRatio="none" aria-hidden="true">
        {HISTORY.map((h, i) => (
          <line
            key={h.year}
            x1={at(Number(h.year)) * 10}
            y1={0}
            x2={(i / n) * 1000}
            y2={100}
            vectorEffect="non-scaling-stroke"
          />
        ))}
      </svg>

      <ol className="co-hist-list" style={{ '--n': n } as React.CSSProperties}>
        {HISTORY.map((h, i) => (
          <li
            key={h.year}
            className={`co-hist-item${i === n - 1 ? ' is-now' : ''}`}
            style={{ '--i': i } as React.CSSProperties}
          >
            <span className="co-hist-year num">{h.year}</span>
            <ul>
              {h.items.map((it) => (
                <li key={it}>{it}</li>
              ))}
            </ul>
          </li>
        ))}
      </ol>
    </div>
  );
}
