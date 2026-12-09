'use client';

import Image from 'next/image';
import { useRef } from 'react';
import { motion, useScroll, useTransform } from 'motion/react';
import type { BUSINESS } from '@/lib/content';
import { COMPANY } from '@/lib/content';
import { PHOTOS } from '@/lib/images';
import { Reveal, RevealImage } from './motion-primitives';

type Biz = (typeof BUSINESS)[number];

/**
 * 사업 카드 한 장 = 도판 한 장. 사진은 걷히며 들어오고(RevealImage), 카드 안에서 스크롤에
 * 따라 아주 조금 어긋난다(시차). 마우스를 올리거나 키보드로 들어오면 뷰파인더 모서리가
 * 조여 들고 태그가 차분히 올라온다. 터치 기기는 태그가 처음부터 보인다.
 *
 * 카드 전체가 견적 문의로 가는 링크다(제목 링크를 카드 크기로 늘림) — 그래서 키보드로도
 * 닿고, 포커스가 들어오면 호버와 같은 상태가 된다.
 */
export function BusinessCard({ b, index }: { b: Biz; index: number }) {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  // 동작 줄이기에서는 CSS 가 이 이동을 끈다(.biz-par transform: none) — 렌더 값은 서버와 같게.
  const y = useTransform(scrollYProgress, [0, 1], ['-4.5%', '4.5%']);
  const plate = String(index + 1).padStart(2, '0');
  const big = b.key === 'steel';
  const delay = Math.min(index, 3) * 0.08;

  return (
    <article ref={ref} className={`biz biz-${b.key} vf${b.photo ? '' : ' biz-text'}`}>
      {b.photo ? (
        <RevealImage className="biz-media" delay={delay}>
          <motion.div className="biz-par" style={{ y }}>
            <Image
              src={`/images/${b.photo}.webp`}
              alt=""
              fill
              sizes={big ? '(max-width: 960px) 100vw, 62vw' : '(max-width: 640px) 100vw, (max-width: 960px) 50vw, 31vw'}
              placeholder="blur"
              blurDataURL={PHOTOS[b.photo].blurDataURL}
              className="biz-img"
              style={{ objectFit: 'cover' }}
            />
            {big && <BusinessGrades />}
          </motion.div>
        </RevealImage>
      ) : (
        <div className="biz-figure" aria-hidden="true">
          <p className="biz-figure-num num">
            {COMPANY.vehicles}
            <span>대+</span>
          </p>
          {/* 1눈금 = 차량 1대. 회사 섹션 단위 도표와 같은 문법을 작게. */}
          <div className="biz-fleet">
            {Array.from({ length: COMPANY.vehicles }, (_, i) => (
              <i key={i} style={{ '--i': i } as React.CSSProperties} />
            ))}
            <b>+</b>
          </div>
        </div>
      )}

      <div className="biz-shade" aria-hidden="true" />

      <p className="biz-plate figtag" aria-hidden="true">
        <span>
          도판 {plate} · {b.en}
        </span>
        {big && <span className="biz-plate-note">등급 표기는 예시</span>}
      </p>
      <span className="biz-cta figtag" aria-hidden="true">
        문의 <span className="biz-cta-arrow">→</span>
      </span>

      <Reveal className="biz-body" delay={delay + 0.12}>
        <h3 className="biz-title">
          <a
            className="biz-link"
            href="#inquiry"
            onClick={() => window.dispatchEvent(new CustomEvent('jj:inquiry', { detail: { material: b.key } }))}
          >
            {b.title}
            <span className="sr-only"> — 견적 문의하기</span>
          </a>
        </h3>
        <p className="biz-desc">{b.desc}</p>
        <div className="biz-more">
          <ul className="biz-tags figtag">
            {b.tags.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
        </div>
      </Reveal>
    </article>
  );
}

/**
 * 철스크랩 카드에만 — 사진 위에 등급 윤곽과 지시선. 사진 좌표(원본 2048×1365 px)로 적고,
 * CSS 가 object-fit: cover 와 같은 계산으로 사진 위에 정확히 얹는다(컨테이너 단위).
 * 사진(grapple.webp)을 바꾸면 이 좌표도 다시 잡아야 한다.
 * 장식 — 같은 정보(등급별 선별)는 태그에 있다. 마우스가 있는 넓은 화면에서만 보인다.
 */
const GRADE_SRC = { w: 2048, h: 1365 };
const GRADES = [
  // box: [x, y, w, h] 원본 픽셀. side: 지시선이 상자의 어느 위 모서리에서 하늘 쪽으로 올라가나.
  { label: '중량 A', note: '파이프', box: [506, 556, 504, 296], side: 'left' },
  { label: '경량 B', note: '판재 · 철근', box: [1036, 478, 360, 380], side: 'right' },
] as const;

function BusinessGrades() {
  const pct = (v: number, of: number) => `${(v / of) * 100}%`;
  return (
    <div className="biz-grades" aria-hidden="true">
      {GRADES.map((g, i) => (
        <div
          key={g.label}
          className={`biz-grade biz-grade-${g.side}`}
          style={
            {
              left: pct(g.box[0], GRADE_SRC.w),
              top: pct(g.box[1], GRADE_SRC.h),
              width: pct(g.box[2], GRADE_SRC.w),
              height: pct(g.box[3], GRADE_SRC.h),
              '--i': i,
            } as React.CSSProperties
          }
        >
          <svg className="biz-grade-box">
            <rect x="0" y="0" width="100%" height="100%" pathLength={1} />
          </svg>
          <span className="biz-grade-lead" />
          <span className="biz-grade-label figtag">
            {g.label}
            <small>{g.note}</small>
          </span>
        </div>
      ))}
    </div>
  );
}
