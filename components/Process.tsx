'use client';

import Image from 'next/image';
import { useRef } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react';
import { PROCESS } from '@/lib/content';
import { PHOTOS } from '@/lib/images';

/**
 * 처리 과정 — 실제로 이 순서로 일어나므로 번호를 달고 왼쪽에서 오른쪽으로 흐르게 한다.
 * 위의 레일은 스크롤에 따라 채워진다. "전 과정 직영"이라는 주장을 그림으로 보여주는 장치다.
 */
export function Process() {
  const ref = useRef<HTMLOListElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 85%', 'end 60%'] });
  const fill = useTransform(scrollYProgress, [0, 1], [reduced ? 1 : 0, 1]);

  return (
    <section id="process" className="section on-zinc">
      <div className="shell">
        <header className="section-head">
          <p className="kicker">처리 과정</p>
          <h2 className="display">
            발생처에서 전기로까지,
            <br />
            한 회사가 직접
          </h2>
          <p className="lede">
            네 단계 중 어느 것도 밖에 맡기지 않습니다. 그래서 물량이 출렁여도 단가와 납기 부담을 저희가 집니다.
          </p>
        </header>

        <ol className="steps" ref={ref}>
          <li className="steps-rail" aria-hidden="true">
            <motion.span className="steps-rail-fill" style={{ scaleX: fill }} />
          </li>
          {PROCESS.map((s) => (
            <li key={s.no} className="step">
              <div className="step-head">
                <span className="step-no mono">{s.no}</span>
                <h3 className="step-title">{s.title}</h3>
              </div>
              <div className="step-photo">
                <Image
                  src={`/images/${s.key}.webp`}
                  alt=""
                  fill
                  sizes="(max-width: 860px) 100vw, 25vw"
                  placeholder="blur"
                  blurDataURL={PHOTOS[s.key].blurDataURL}
                  style={{ objectFit: 'cover' }}
                />
              </div>
              <p className="step-line">{s.line}</p>
              <p className="step-desc">{s.desc}</p>
              <ul className="step-spec mono">
                {s.spec.map((x) => (
                  <li key={x}>{x}</li>
                ))}
              </ul>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
