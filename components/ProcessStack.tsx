'use client';

import Image from 'next/image';
import { useEffect, useRef } from 'react';
import { animate, motion, useInView, useMotionValue, useReducedMotion, useScroll } from 'motion/react';
import { PROCESS } from '@/lib/content';
import { PHOTOS } from '@/lib/images';
import { EASE, RevealText } from './motion-primitives';
import { GradeTags, WeighOverlay } from './ProcessFigures';
import { LOAD, ProcessScale, ProcessTicket } from './ProcessRecord';

/**
 * 처리 과정 — 폰·태블릿과 "동작 줄이기" 화면용. 고정 스크롤 없이 네 단계를 차례로 쌓는다.
 * 내용은 고정판과 같다(사진, 상태 칩, 계량 도면, 등급 표시, 계량증명서). 서버가 그린 HTML 에
 * 최종 숫자가 다 들어 있고, 움직임은 화면에 들어왔을 때 한 번만 덧입힌다.
 */
export function ProcessStack() {
  const listRef = useRef<HTMLOListElement>(null);
  // 진행선. 동작 줄이기면 CSS 가 꽉 찬 상태로 고정한다(서버·클라이언트 마크업을 같게 두려고).
  const { scrollYProgress: fill } = useScroll({ target: listRef, offset: ['start 72%', 'end 72%'] });

  return (
    <div className="shell">
      <header className="section-head">
        <p className="kicker">처리 과정</p>
        <RevealText as="h2" className="display" lines={['발생처에서 전기로까지,', '한 회사가 직접']} />
        <p className="lede">
          네 단계 중 어느 것도 밖에 맡기지 않습니다. 그래서 물량이 출렁여도 단가와 납기 부담을 저희가 집니다.
        </p>
      </header>

      <div className="ps-wrap">
        <span className="ps-rail" aria-hidden="true">
          <motion.span style={{ scaleY: fill }} />
        </span>
        <ol className="ps-list" ref={listRef}>
          {PROCESS.map((s, i) => (
            <StackStep key={s.no} i={i} />
          ))}
        </ol>
        <p className="ps-io mono" aria-hidden="true">
          <span>고철 IN</span>
          <i />
          <span>원료 OUT</span>
          <em>철은 다시 고철이 된다 ↺</em>
        </p>
      </div>
    </div>
  );
}

function StackStep({ i }: { i: number }) {
  const s = PROCESS[i];
  const reduced = useReducedMotion();
  const mediaRef = useRef<HTMLDivElement>(null);
  const inView = useInView(mediaRef, { once: true, amount: 0.55 });

  // 계량(02)·가공(03) 도면은 화면에 들어오면 한 번 그려진다. 동작 줄이기면 사진 위에 바로 다 그려 둔다.
  const scan = useMotionValue(0);
  const m1 = useMotionValue(0);
  const m2 = useMotionValue(0);
  const m3 = useMotionValue(0);
  const grade = useMotionValue(0);
  const net = useMotionValue<number>(LOAD.net);

  useEffect(() => {
    if (reduced) {
      [m1, m2, m3, grade].forEach((m) => m.set(1));
      return;
    }
    if (!inView) return;
    const runs = [
      animate(scan, 1, { duration: 1.3, ease: EASE, delay: 0.15 }),
      animate(m1, 1, { duration: 0.55, ease: EASE, delay: 1.2 }),
      animate(m2, 1, { duration: 0.55, ease: EASE, delay: 1.6 }),
      animate(m3, 1, { duration: 0.55, ease: EASE, delay: 2.0 }),
      animate(grade, 1, { duration: 1.4, ease: EASE, delay: 0.3 }),
    ];
    return () => runs.forEach((r) => r.stop());
  }, [inView, reduced, scan, m1, m2, m3, grade]);

  return (
    <li className={`ps-step is-${s.key}`}>
      <span className="ps-dot" aria-hidden="true" />
      <div className="ps-text">
        <p className="ps-meta mono">
          <span className="ps-no">{s.no}</span>
          <span>{s.node}</span>
        </p>
        <h3 className="ps-title">{s.title}</h3>
        <p className="ps-line">{s.line}</p>
        <p className="ps-desc">{s.desc}</p>
        <ul className="ps-spec">
          {s.spec.map((x) => (
            <li key={x}>{x}</li>
          ))}
        </ul>
      </div>

      <figure className="ps-fig">
        <div className="ps-media" ref={mediaRef} aria-hidden="true">
          <Image
            src={`/images/${s.key}.webp`}
            alt=""
            fill
            sizes="(min-width: 1024px) 50vw, 100vw"
            placeholder="blur"
            blurDataURL={PHOTOS[s.key].blurDataURL}
            style={{ objectFit: 'cover' }}
          />
          {i === 1 && (
            <WeighOverlay scan={scan} marks={[m1, m2, m3]} reading={net} sizes="(min-width: 1024px) 50vw, 100vw" />
          )}
          {i === 2 && <GradeTags reveal={grade} />}
        </div>
        {/* 상태 칩 — 사진 아래에 붙인다. 계량(02)은 바로 아래 계량 화면이 같은 값을 말하므로 뺀다 */}
        {i !== 1 && (
          <span className="pp-chip ps-chip mono">
            <i />
            {s.chip}
          </span>
        )}
        {i === 1 && (
          <div className="ps-record">
            <ProcessScale reading={net} phase="net" stable />
            <ProcessTicket animate={false} />
          </div>
        )}
      </figure>
    </li>
  );
}
