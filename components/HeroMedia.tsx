'use client';

import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import { motion, type MotionValue } from 'motion/react';
import * as IMG from '@/lib/images';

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
 *   CSS 키프레임(hero.css 의 [data-intro='settle'|'lights'])으로 돈다 — 자바스크립트가 안 돌아도
 *   사진이 어두운 막에 덮인 채 남지 않는다.
 * - 빠질 때: 부모가 넘겨준 값으로 아주 조금 커지고 어두워진다.
 * - 정지 화면은 한 번만 받는다(next/image). 영상에는 poster 를 주지 않는다 — 같은 그림을 또 받게 된다.
 *   영상은 정지 화면 위에 투명하게 놓였다가 재생이 시작되면 나타난다.
 * - 영상은 화면이 다 뜬 뒤(load + 한숨 쉰 뒤)에야 내려받기 시작한다. 첫 화면의 글자·사진과 다투지 않게.
 * - 동작 줄이기·데이터 절약이면 영상을 아예 만들지 않고 정지 화면만 둔다.
 * - 저절로 움직이는 화면이라 멈출 수 있어야 한다(WCAG 2.2.2) — 멈춤/재생 버튼(키보드로도 눌린다).
 *   화면 밖으로 나가면 저절로 멈추고, 돌아오면 사용자가 멈춘 게 아닐 때만 다시 튼다.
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
  const videoRef = useRef<HTMLVideoElement>(null);
  const [videoOn, setVideoOn] = useState(false);
  const [playing, setPlaying] = useState(false);
  // 사용자가 직접 멈췄는가. 화면 밖이라 멈춘 것과 구분한다.
  const [stopped, setStopped] = useState(false);
  const stoppedRef = useRef(false);
  const inViewRef = useRef(true);

  // 영상은 화면이 다 뜬 뒤에 만든다. 동작 줄이기·데이터 절약이면 만들지 않는다.
  useEffect(() => {
    if (!HAS_VIDEO) return;
    const rm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const conn = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    if (rm || conn?.saveData) return;

    let timer = 0;
    const start = () => {
      // load 직후는 아직 바쁘다 — 한숨 쉰 뒤에.
      timer = window.setTimeout(() => setVideoOn(true), 400);
    };
    if (document.readyState === 'complete') start();
    else window.addEventListener('load', start, { once: true });
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('load', start);
    };
  }, []);

  // 화면 안에 있을 때만 튼다 — 배터리·CPU·데이터를 아낀다. autoplay 속성 대신 여기서 재생을 건다.
  useEffect(() => {
    const v = videoRef.current;
    if (!videoOn || !v) return;
    const io = new IntersectionObserver(([e]) => {
      inViewRef.current = e.isIntersecting;
      if (e.isIntersecting && !stoppedRef.current) v.play().catch(() => {});
      else v.pause();
    });
    io.observe(v);
    return () => io.disconnect();
  }, [videoOn]);

  const toggle = () => {
    const v = videoRef.current;
    const next = !stopped;
    stoppedRef.current = next;
    setStopped(next);
    if (!v) return;
    if (next) v.pause();
    else if (inViewRef.current) v.play().catch(() => {});
  };

  return (
    <>
      <motion.div className="hero-media" style={{ scale: exitScale, y: exitY }}>
        <div className="hero-media-inner" data-intro="settle">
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
              muted
              loop
              playsInline
              disablePictureInPicture
              // 재생을 걸기 전에는 아무것도 받지 않는다(재생은 위의 관찰자가 건다).
              preload="none"
              aria-hidden="true"
              tabIndex={-1}
              onPlaying={() => setPlaying(true)}
            >
              {HERO_VIDEO.mobile && <source src={HERO_VIDEO.mobile} media="(max-width: 640px)" type="video/mp4" />}
              {HERO_VIDEO.webm && <source src={HERO_VIDEO.webm} type="video/webm" />}
              {HERO_VIDEO.mp4 && <source src={HERO_VIDEO.mp4} type="video/mp4" />}
            </video>
          )}
        </div>
      </motion.div>

      {/* 글자 대비 막 — 영상이 밝아져도 흰 글자 아래는 늘 어둡다. */}
      <div className="hero-scrim" aria-hidden="true" />

      {/* 첫 장면의 '불 켜짐' — 어둠에서 시작해 걷힌다(CSS 키프레임). */}
      <div className="hero-lights" data-intro="lights" aria-hidden="true" />

      {/* 빠질 때 어두워지는 막 */}
      <motion.div className="hero-dim" aria-hidden="true" style={{ opacity: exitDim }} />

      {/* 영상이 있을 때만 — 멈춤/재생. 이름이 상태에 따라 바뀌므로 aria-pressed 는 쓰지 않는다. */}
      {videoOn && (
        <button type="button" className="hero-pause" onClick={toggle}>
          <span aria-hidden="true" className={`hero-pause-i${stopped ? ' is-paused' : ''}`} />
          <span>{stopped ? '배경 영상 재생' : '배경 영상 멈춤'}</span>
        </button>
      )}
    </>
  );
}
