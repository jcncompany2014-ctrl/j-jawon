'use client';

import Image from 'next/image';
import { useRef } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react';
import { COMPANY } from '@/lib/content';
import { PHOTOS } from '@/lib/images';
import { WeighIndicator } from './WeighIndicator';

export function Hero() {
  const ref = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] });
  // 스크롤하면 사진만 천천히 밀린다. 글자는 제자리.
  const y = useTransform(scrollYProgress, [0, 1], ['0%', reduced ? '0%' : '14%']);

  return (
    <section id="top" ref={ref} className="hero">
      <motion.div className="hero-photo" style={{ y }}>
        <Image
          src="/images/yard.webp"
          alt="인천 서구 본사 야드. 철스크랩 더미 사이로 상하차 크레인 여러 대가 서 있다."
          fill
          priority
          sizes="100vw"
          placeholder="blur"
          blurDataURL={PHOTOS.yard.blurDataURL}
          style={{ objectFit: 'cover', objectPosition: '50% 60%' }}
        />
      </motion.div>
      <div className="hero-scrim" aria-hidden="true" />

      <div className="shell hero-grid">
        <p className="hero-meta mono">
          <span>{COMPANY.partner}</span>
          <span>인천 서구</span>
          <span>Since {COMPANY.foundedYear}</span>
        </p>

        <div className="hero-gauge">
          <WeighIndicator
            value={COMPANY.annualTons}
            unit="t"
            label="연간 처리량"
            caption="철스크랩·비철·폐기물 합산 · 전량 전자계량"
          />
        </div>

        <div className="hero-copy">
          <h1 className="hero-title">
            고철을
            <br />
            원료로 되돌립니다
          </h1>
          <p className="hero-lede">
            발생처에서 직접 싣고, 직접 계량하고, 직접 가공해 제강사 전기로에 넣습니다.
            중간 유통이 없어서 계량대에서 찍힌 숫자가 정산까지 그대로 갑니다.
          </p>
          <div className="hero-actions">
            <a href="#inquiry" className="btn">
              <span>대량 수급 상담</span>
              <span className="arrow" aria-hidden="true">→</span>
            </a>
            <a href="#process" className="btn btn-line">
              <span>처리 과정 보기</span>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
