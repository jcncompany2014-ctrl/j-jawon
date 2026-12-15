'use client';

import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion, type MotionValue } from 'motion/react';
import * as IMG from '@/lib/images';
import { EASE, EASE_OUT } from './motion-primitives';

type HeroVideo = {
  mp4?: string | null;
  webm?: string | null;
  mobile?: string | null;
  poster?: string | null;
};

/**
 * 히어로 영상은 미디어 에이전트가 만드는 중이라 lib/images.ts 에 아직 없을 수 있다.
 * 이름으로 찾아서, 없으면 야드 사진만 쓴다 — 생기는 순간 코드 수정 없이 영상으로 바뀐다.
 * (정적 import 로 받으면 export 가 없을 때 빌드가 깨진다.)
 */
const HERO_VIDEO = (Object.entries(IMG).find(([k]) => k === 'HERO_VIDEO')?.[1] ?? null) as HeroVideo | null;
const HAS_VIDEO = !!(HERO_VIDEO && (HERO_VIDEO.mp4 || HERO_VIDEO.webm || HERO_VIDEO.mobile));
const STILL = HERO_VIDEO?.poster || '/images/yard.webp';
const STILL_IS_YARD = STILL === '/images/yard.webp';

/**
 * 히어로 바탕(사진 또는 영상)과 글자 대비를 지키는 막.
 * - 첫 장면: 살짝 확대된 채 어둡게 시작해 제자리·제 밝기로 내려앉는다(숫자판이 올라가는 동안).
 * - 빠질 때: 부모가 넘겨준 값으로 아주 조금 커지고 어두워진다.
 * - 영상: 동작 줄이기·데이터 절약이면 틀지 않고 정지 화면만. 화면 밖이면 멈춘다.
 */
export function HeroMedia({
  exitScale,
  exitY,
  exitDim,
}: {
  exitScale: MotionValue<number>;
  exitY: MotionValue<string>;
  exitDim: MotionValue<number>;
}) {
  const reduced = useReducedMotion();
  const videoRef = useRef<HTMLVideoElement>(null);
  const [videoOn, setVideoOn] = useState(false);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    if (!HAS_VIDEO) return;
    const rm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const conn = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    if (!rm && !conn?.saveData) setVideoOn(true);
  }, []);

  // 화면 밖에서는 영상을 멈춰 배터리·CPU 를 아낀다.
  useEffect(() => {
    const v = videoRef.current;
    if (!videoOn || !v) return;
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) v.play().catch(() => {});
      else v.pause();
    });
    io.observe(v);
    return () => io.disconnect();
  }, [videoOn]);

  const instant = { duration: 0 };

  return (
    <>
      <motion.div className="hero-media" style={{ scale: exitScale, y: exitY }}>
        <motion.div
          className="hero-media-inner"
          data-intro="settle"
          initial={{ scale: 1.08 }}
          animate={{ scale: 1 }}
          transition={reduced ? instant : { duration: 2.6, ease: EASE_OUT }}
        >
          <Image
            src={STILL}
            alt={STILL_IS_YARD ? '인천 서해구 본사 야드. 철스크랩 더미 사이에서 집게 굴착기가 고철을 옮기고 있다.' : ''}
            fill
            preload
            fetchPriority="high"
            sizes="100vw"
            placeholder={STILL_IS_YARD ? 'blur' : 'empty'}
            blurDataURL={STILL_IS_YARD ? IMG.PHOTOS.yard.blurDataURL : undefined}
            className="hero-still"
          />
          {videoOn && HERO_VIDEO && (
            <video
              ref={videoRef}
              className={`hero-video${playing ? ' is-playing' : ''}`}
              autoPlay
              muted
              loop
              playsInline
              disablePictureInPicture
              preload="auto"
              poster={HERO_VIDEO.poster ?? undefined}
              aria-hidden="true"
              tabIndex={-1}
              onPlaying={() => setPlaying(true)}
            >
              {HERO_VIDEO.mobile && <source src={HERO_VIDEO.mobile} media="(max-width: 640px)" type="video/mp4" />}
              {HERO_VIDEO.webm && <source src={HERO_VIDEO.webm} type="video/webm" />}
              {HERO_VIDEO.mp4 && <source src={HERO_VIDEO.mp4} type="video/mp4" />}
            </video>
          )}
        </motion.div>
      </motion.div>

      {/* 글자 대비 막 — 영상이 밝아져도 흰 글자 아래는 늘 어둡다. */}
      <div className="hero-scrim" aria-hidden="true" />

      {/* 첫 장면의 '불 켜짐' — 어둠에서 시작해 걷힌다. */}
      <motion.div
        className="hero-lights"
        data-intro="lights"
        aria-hidden="true"
        initial={{ opacity: 0.7 }}
        animate={{ opacity: 0 }}
        transition={reduced ? instant : { duration: 1.5, ease: EASE }}
      />

      {/* 빠질 때 어두워지는 막 */}
      <motion.div className="hero-dim" aria-hidden="true" style={{ opacity: exitDim }} />
    </>
  );
}
