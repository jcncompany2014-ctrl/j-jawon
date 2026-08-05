'use client';

import { useEffect, useRef, useState } from 'react';
import {
  motion,
  useInView,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
  type MotionValue,
} from 'motion/react';

/**
 * 스크롤 진입 시 아래에서 밀려 올라오며 나타난다.
 * 원본 디자인의 opacity 페이드를 마스크 리빌로 강화한 것.
 */
export function Reveal({
  children,
  delay = 0,
  as: Tag = 'div',
  className,
  style,
}: {
  children: React.ReactNode;
  delay?: number;
  as?: 'div' | 'li' | 'tr' | 'section';
  className?: string;
  style?: React.CSSProperties;
}) {
  const reduced = useReducedMotion();
  const MotionTag = motion[Tag] as typeof motion.div;

  return (
    <MotionTag
      className={className}
      style={style}
      initial={reduced ? false : { opacity: 0, y: 22 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15, margin: '0px 0px -6% 0px' }}
      transition={{ duration: 0.62, delay, ease: [0.22, 0.61, 0.36, 1] }}
    >
      {children}
    </MotionTag>
  );
}

/**
 * 헤드라인을 줄 단위로 마스킹해 순차적으로 올린다.
 * `lines`의 각 항목이 한 줄이 되며, 원본의 <br> 구조를 대체한다.
 */
export function LineReveal({
  lines,
  className,
  style,
  delay = 0,
}: {
  lines: React.ReactNode[];
  className?: string;
  style?: React.CSSProperties;
  delay?: number;
}) {
  const reduced = useReducedMotion();

  if (reduced) {
    return (
      <span className={className} style={{ display: 'block', ...style }}>
        {lines.map((line, i) => (
          <span key={i} style={{ display: 'block' }}>
            {line}
          </span>
        ))}
      </span>
    );
  }

  return (
    // 관찰 대상은 반드시 클리핑되지 않는 바깥 요소여야 한다. 안쪽 줄은 100%
    // 아래로 밀려 부모의 overflow:hidden 밖에 있으므로, 거기에 whileInView를
    // 걸면 "화면 밖"으로만 판정돼 영원히 나타나지 않는다.
    <motion.span
      className={className}
      style={{ display: 'block', ...style }}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, amount: 0.2 }}
    >
      {lines.map((line, i) => (
        <span key={i} style={{ display: 'block', overflow: 'hidden' }}>
          <motion.span
            style={{ display: 'block' }}
            variants={{ hidden: { y: '110%' }, show: { y: '0%' } }}
            transition={{
              duration: 0.72,
              delay: delay + i * 0.075,
              ease: [0.22, 0.61, 0.36, 1],
            }}
          >
            {line}
          </motion.span>
        </span>
      ))}
    </motion.span>
  );
}

/** 화면에 들어오면 0에서 목표값까지 올라가는 숫자. 천단위 구분 포함. */
export function Counter({ to, duration = 1.5 }: { to: number; duration?: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.4 });
  const reduced = useReducedMotion();
  const [display, setDisplay] = useState(() => (reduced ? to : 0));

  useEffect(() => {
    if (!inView || reduced) {
      if (reduced) setDisplay(to);
      return;
    }
    let raf = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const t = Math.min((now - start) / (duration * 1000), 1);
      // easeOutExpo — 빠르게 붙고 부드럽게 멈춘다.
      const eased = t === 1 ? 1 : 1 - Math.pow(2, -10 * t);
      setDisplay(Math.round(to * eased));
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [inView, to, duration, reduced]);

  return (
    <span ref={ref} className="num">
      {display.toLocaleString('ko-KR')}
    </span>
  );
}

/** 끊김 없이 흐르는 키워드 띠. 두 벌을 이어붙여 순환시킨다. */
export function Marquee({
  items,
  speed = 42,
  className,
}: {
  items: readonly string[];
  speed?: number;
  className?: string;
}) {
  const reduced = useReducedMotion();
  const track = (
    <div className="marquee-track" aria-hidden="true">
      {items.map((item, i) => (
        <span className="marquee-item" key={i}>
          <span className="marquee-dot" />
          {item}
        </span>
      ))}
    </div>
  );

  return (
    <div className={className}>
      <div
        className="marquee"
        style={
          {
            '--marquee-duration': `${speed}s`,
            '--marquee-play': reduced ? 'paused' : 'running',
          } as React.CSSProperties
        }
      >
        {track}
        {track}
      </div>
      {/* 스크린리더에는 흐르는 띠 대신 목록 하나만 읽힌다. */}
      <span className="sr-only">{items.join(', ')}</span>
    </div>
  );
}

/**
 * 스크롤에 따라 자식이 컨테이너보다 느리게 움직인다.
 * `strength`는 이동 거리(px). 이미지 크롭이 어긋나지 않도록 scale로 여백을 확보한다.
 */
export function useParallax(
  scrollYProgress: MotionValue<number>,
  strength = 60
): MotionValue<number> {
  const reduced = useReducedMotion();
  const raw = useTransform(scrollYProgress, [0, 1], [-strength, strength]);
  const still = useMotionValue(0);
  const smooth = useSpring(raw, { stiffness: 90, damping: 24, mass: 0.4 });
  return reduced ? still : smooth;
}
