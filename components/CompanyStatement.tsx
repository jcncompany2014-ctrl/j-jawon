'use client';

import { Fragment, useEffect, useRef } from 'react';
import { useMotionValueEvent, useReducedMotion, useScroll } from 'motion/react';
import { COMPANY, FIGURES } from '@/lib/content';

/**
 * 회사 한 문장 — 스크롤하는 만큼 읽는 순서대로 단어가 밝아진다(.18 → 1).
 * 수치(굵은 글자)는 끝에 완전한 먹색, 나머지는 한 단계 옅은 회색으로 남는다 — 훑어도
 * 숫자가 읽히고, 읽으면 문장이 된다.
 *
 * 리렌더 없이 움직인다: 스크롤 진행값을 문단의 CSS 변수(--p) 하나에 쓰고, 단어마다
 * 자기 순번(--i)으로 밝기를 CSS 에서 계산한다. 한국어는 띄어쓰기 단위로 자른다.
 * JS 가 없거나 동작 줄이기면 --p 가 1 — 처음부터 다 읽힌다.
 */

// **굵게** 표시가 수치. 문구는 COMPANY 값에서 만든다(숫자가 두 곳에서 어긋나지 않게).
// 숫자와 단위 사이는 줄바꿈 없는 공백(\u00a0) — "36만 / 톤" 처럼 갈라지지 않고 한 단어로 밝아진다.
const tight = (s: string) => s.replace(/ /g, '\u00a0');
const SOURCE =
  `**${COMPANY.foundedYear}년**부터 인천 ${COMPANY.addressParts.locality}에서, 임직원 **${FIGURES.staff}**이 직영으로 ` +
  `연 **${tight(FIGURES.annual)}**을 계량하고 가공합니다. 연매출 **${tight(FIGURES.revenue)}**, **${COMPANY.partner}**입니다.`;

type Seg = { t: string; b: boolean };

/** 굵게 구간을 지키면서 띄어쓰기로 단어를 나눈다. "36만 톤" 같은 굵은 구간도 두 단어가 된다. */
function toWords(src: string): Seg[][] {
  const words: Seg[][] = [[]];
  src.split('**').forEach((chunk, ci) => {
    const b = ci % 2 === 1;
    chunk.split(' ').forEach((piece, pi) => {
      if (pi > 0) words.push([]);
      if (piece) words[words.length - 1].push({ t: piece, b });
    });
  });
  return words.filter((w) => w.length > 0);
}

const WORDS = toWords(SOURCE);
// 앞쪽 30% 단어만 살짝 흐렸다가 선명해진다 — 문장 전체가 흐리면 읽기를 방해한다.
const BLUR_UNTIL = Math.ceil(WORDS.length * 0.3);

export function CompanyStatement() {
  const ref = useRef<HTMLParagraphElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 0.85', 'end 0.5'] });

  const write = (v: number) => ref.current?.style.setProperty('--p', v.toFixed(4));

  useMotionValueEvent(scrollYProgress, 'change', (v) => {
    if (!reduced) write(v);
  });

  useEffect(() => {
    write(reduced ? 1 : scrollYProgress.get());
  }, [reduced, scrollYProgress]);

  return (
    <p
      ref={ref}
      className="statement"
      style={{ '--count': WORDS.length } as React.CSSProperties}
    >
      {WORDS.map((segs, i) => (
        <Fragment key={i}>
          {i > 0 && ' '}
          <span
            className={i < BLUR_UNTIL ? 'co-word co-word-blur' : 'co-word'}
            style={{ '--i': i } as React.CSSProperties}
          >
            {segs.map((s, j) => (s.b ? <b key={j}>{s.t}</b> : <span key={j}>{s.t}</span>))}
          </span>
        </Fragment>
      ))}
    </p>
  );
}
