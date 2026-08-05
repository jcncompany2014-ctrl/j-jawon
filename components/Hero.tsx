'use client';

import Image from 'next/image';
import { useRef } from 'react';
import { motion, useScroll, useTransform } from 'motion/react';
import { COMPANY } from '@/lib/content';
import { PHOTOS } from '@/lib/images';
import { LineReveal, useParallax } from './motion-primitives';

export function Hero() {
  const frameRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: frameRef,
    offset: ['start end', 'end start'],
  });
  const y = useParallax(scrollYProgress, 56);
  // 스크롤할수록 사진이 살짝 가라앉는다.
  const overlay = useTransform(scrollYProgress, [0.35, 1], [0, 0.35]);

  return (
    <section id="top" className="band">
      <div className="shell">
        <div className="hero">
          <div className="hero-copy">
            <div className="hero-stack">
              <div className="hero-meta">
                <span>EST. {COMPANY.founded}</span>
                <span className="hero-meta-flag">현대제철 협력사</span>
                <span>INCHEON, KR</span>
              </div>

              <h1 className="hero-title">
                <LineReveal
                  lines={[
                    '고철을',
                    '원료로',
                    '되돌리는',
                    <span key="years" className="hero-title-accent">
                      28년
                    </span>,
                  ]}
                />
              </h1>

              <p className="hero-lede">
                연 {COMPANY.throughput}만 톤. 철스크랩·비철금속·사업장폐기물을 직접 수거하고 직접
                가공해 제강사와 실수요처에 넣습니다. 중간 유통 없음, 계량 기록 전량 보관.
              </p>
            </div>

            <div className="hero-actions">
              <a href="#inquiry" className="btn">
                <span>대량 수급 상담</span>
                <span className="arrow" aria-hidden="true">
                  →
                </span>
              </a>
              <a href="#facility" className="btn btn-ghost">
                <span>설비 명세 보기</span>
              </a>
            </div>
          </div>

          <div className="hero-frame" ref={frameRef}>
            <div className="hero-figure">
              <motion.div className="hero-figure-inner" style={{ y }}>
                <Image
                  src="/images/yard.webp"
                  alt="인천 서구 본사 야드에 등급별로 쌓인 철스크랩과 상하차용 크레인"
                  fill
                  priority
                  sizes="(max-width: 780px) 100vw, 50vw"
                  placeholder="blur"
                  blurDataURL={PHOTOS.yard.blurDataURL}
                  style={{ objectFit: 'cover' }}
                />
              </motion.div>
              <motion.div className="hero-scrim" style={{ opacity: overlay }} aria-hidden="true" />
            </div>

            <figcaption className="hero-caption">
              <span>도판 01 — 인천 서구 본사 야드</span>
              <span className="hero-caption-flag">PHOTO REQUIRED</span>
            </figcaption>
          </div>
        </div>
      </div>
    </section>
  );
}
