'use client';

import { useEffect, useLayoutEffect, useRef, useState, type RefObject } from 'react';
import { motion, useInView, useReducedMotion } from 'motion/react';

/**
 * 사이트 전체가 같이 쓰는 움직임 재료. 섹션마다 따로 만들지 말고 여기서 가져다 쓴다.
 *
 * "동작 줄이기"는 렌더에서 갈라 처리하지 않는다. 서버는 사용자 설정을 모르니 렌더를 가르면
 * 서버 HTML 과 클라이언트가 어긋나 하이드레이션 오류가 난다. 대신
 *   - MotionRoot 의 <MotionConfig reducedMotion="user"> 가 transform 애니메이션을 즉시 끝내고
 *   - globals.css 의 미디어쿼리가 가려 둔 줄·사진(clip-path, transform)을 처음부터 보이게 한다.
 *
 * 서버 HTML 은 언제나 "다 보이는" 모습이다. 가리는 것은 자바스크립트가 돌기 시작한 뒤, 그것도
 * 아직 화면 아래에 있는 것만이다(useRevealed). 그래서 자바스크립트가 안 돌거나 늦어도 본문이
 * 비지 않고, 인쇄할 때는 globals.css 의 @media print 가 가려 둔 것을 다시 편다.
 */

const useIsoLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;

/**
 * 지금 보여야 하는가. 처음(서버·첫 클라이언트 렌더)에는 true.
 * 마운트 직후 요소가 화면 아래에 있으면 false 로 "장전"하고, 화면에 들어오면 다시 true 가 된다.
 * 이미 화면 안이나 위에 있는 것은 건드리지 않는다 — 보이던 것이 깜빡 사라지지 않게.
 */
export function useRevealed(
  ref: RefObject<Element | null>,
  { amount = 0.2, margin }: { amount?: number | 'some' | 'all'; margin?: string } = {}
) {
  const [armed, setArmed] = useState(false);
  const inView = useInView(ref, { once: true, amount, margin: margin as never });
  useIsoLayoutEffect(() => {
    const el = ref.current;
    if (el && el.getBoundingClientRect().top >= window.innerHeight) setArmed(true);
  }, [ref]);
  return !armed || inView;
}

/** 장전(숨김)은 한 번에, 등장만 움직인다. */
const SNAP = { duration: 0 } as const;

/** 감속 곡선 — 사이트 전체가 이 두 개만 쓴다. */
export const EASE = [0.22, 0.61, 0.36, 1] as const;
export const EASE_OUT = [0.16, 1, 0.3, 1] as const;

/** 스크롤 진입 시 아래에서 밀려 올라오며 나타난다. */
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
  const MotionTag = motion[Tag] as typeof motion.div;
  const ref = useRef<HTMLDivElement>(null);
  const shown = useRevealed(ref, { amount: 0.15, margin: '0px 0px -6% 0px' });

  return (
    <MotionTag
      ref={ref}
      data-rv=""
      className={className}
      style={style}
      initial={false}
      animate={shown ? { opacity: 1, y: 0 } : { opacity: 0, y: 22 }}
      transition={shown ? { duration: 0.62, delay, ease: EASE } : SNAP}
    >
      {children}
    </MotionTag>
  );
}

/**
 * 제목을 줄 단위로 마스크 안에서 밀어 올린다. 줄은 호출하는 쪽이 정한다(lines 배열) —
 * 한국어는 자동 줄바꿈 위치가 화면마다 달라서 글자 단위 분할보다 줄 지정이 안전하다.
 *
 * 관찰 대상은 반드시 클리핑되지 않는 바깥 요소다. 안쪽 줄은 마스크 밖으로 밀려 있어서
 * 거기에 관찰을 걸면 "화면 밖"으로만 판정돼 영원히 안 나타난다(1차에서 실제로 겪은 버그).
 */
export function RevealText({
  lines,
  as: Tag = 'span',
  className,
  delay = 0,
  stagger = 0.08,
  immediate = false,
}: {
  lines: React.ReactNode[];
  as?: 'span' | 'h1' | 'h2' | 'h3' | 'p';
  className?: string;
  delay?: number;
  stagger?: number;
  /**
   * 화면 진입을 기다리지 않고 첫 페인트에서 바로 재생(히어로). JS 가 아니라 CSS 키프레임으로 돈다 —
   * 느린 폰에서 하이드레이션(수 초)을 기다리는 동안 첫 화면 제목이 비어 있지 않게.
   */
  immediate?: boolean;
}) {
  if (immediate) {
    return (
      <Tag className={className}>
        {lines.map((l, i) => (
          <span key={i} className="rt-line">
            <span className="rt-inner rt-css" style={{ '--d': `${(delay + i * stagger).toFixed(2)}s` } as React.CSSProperties}>
              {l}
              {/* 줄 사이의 띄어쓰기. 화면에서는 줄이 바뀌어 안 보이고, 화면 읽기와 검색이 낱말을 붙여 읽지 않게 한다. */}
              {i < lines.length - 1 && ' '}
            </span>
          </span>
        ))}
      </Tag>
    );
  }

  return (
    <RevealLines lines={lines} as={Tag} className={className} delay={delay} stagger={stagger} />
  );
}

function RevealLines({
  lines,
  as: Tag,
  className,
  delay,
  stagger,
}: {
  lines: React.ReactNode[];
  as: 'span' | 'h1' | 'h2' | 'h3' | 'p';
  className?: string;
  delay: number;
  stagger: number;
}) {
  // 관찰은 잘리지 않는 바깥 요소에서(위 설명).
  const ref = useRef<HTMLElement>(null);
  const shown = useRevealed(ref, { amount: 0.3 });

  return (
    <Tag ref={ref as never} className={className}>
      {lines.map((l, i) => (
        <span key={i} className="rt-line">
          <motion.span
            className="rt-inner"
            initial={false}
            animate={{ y: shown ? '0%' : '108%' }}
            transition={shown ? { duration: 0.9, delay: delay + i * stagger, ease: EASE_OUT } : SNAP}
          >
            {l}
            {i < lines.length - 1 && ' '}
          </motion.span>
        </span>
      ))}
    </Tag>
  );
}

/**
 * 사진을 아래에서 위로 걷어 올리며 보여주고, 걷히는 동안 살짝 커졌다 제자리로 온다.
 * className 으로 받는 바깥 요소가 크기와 position(relative 또는 absolute)을 정해야 한다 —
 * 안쪽 사진 층은 그 안에 absolute 로 깔린다.
 */
export function RevealImage({
  children,
  className,
  delay = 0,
  from = 'bottom',
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  from?: 'bottom' | 'left';
}) {
  // 관찰은 잘리지 않는 바깥 요소에서 한다. 처음부터 clip-path 로 다 잘린 요소를 관찰하면
  // 보이는 면적이 0이라 "화면 밖"으로만 판정돼 사진이 영영 안 나타난다(RevealText 와 같은 함정).
  const ref = useRef<HTMLDivElement>(null);
  const shown = useRevealed(ref, { amount: 0.2 });
  const hidden = from === 'left' ? 'inset(0 100% 0 0)' : 'inset(100% 0 0 0)';
  return (
    <div ref={ref} className={className}>
      <motion.div
        className="ri-clip"
        style={{ position: 'absolute', inset: 0, overflow: 'hidden' }}
        initial={false}
        animate={{ clipPath: shown ? 'inset(0 0 0 0)' : hidden }}
        transition={shown ? { duration: 1.1, delay, ease: EASE_OUT } : SNAP}
      >
        <motion.div
          className="ri-scale"
          style={{ position: 'absolute', inset: 0 }}
          initial={false}
          animate={{ scale: shown ? 1 : 1.12 }}
          transition={shown ? { duration: 1.6, delay, ease: EASE_OUT } : SNAP}
        >
          {children}
        </motion.div>
      </motion.div>
    </div>
  );
}

/**
 * 화면에 들어오면 왼쪽(기본)에서부터 자라는 막대. 크기와 색은 className 이 정한다.
 */
export function Grow({
  className,
  style,
  delay = 0,
  duration = 1.1,
}: {
  className?: string;
  style?: React.CSSProperties;
  delay?: number;
  duration?: number;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  // 폭이 0으로 줄어든 막대는 관찰이 안 되므로(면적 0) 등장 판정은 느슨하게 — 조금이라도 들어오면.
  const shown = useRevealed(ref, { amount: 'some' });
  return (
    <motion.span
      ref={ref}
      data-grow=""
      className={className}
      style={style}
      initial={false}
      animate={{ scaleX: shown ? 1 : 0 }}
      transition={shown ? { duration, delay, ease: EASE_OUT } : SNAP}
    />
  );
}

/**
 * 화면에 들어오면 0에서 목표값까지 올라가는 숫자. 천단위 구분 포함.
 * 서버 HTML 에는 최종값이 들어간다 — 자바스크립트가 늦거나 꺼져도 "0" 이 보이지 않게.
 */
export function Counter({
  to,
  duration = 1.5,
  decimals = 0,
}: {
  to: number;
  duration?: number;
  decimals?: number;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.4 });
  const reduced = useReducedMotion();
  const [display, setDisplay] = useState(to);

  // 움직임이 허용되면 마운트 직후 0으로 장전한다(아직 화면 밖이라 보이지 않는다).
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- 서버 HTML 에는 최종값을 두고, 움직임이 허용된 기기에서만 마운트 뒤에 0 으로 되돌린다.
    if (reduced === false) setDisplay(0);
  }, [reduced]);

  useEffect(() => {
    if (!inView || reduced !== false) return;
    let raf = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const t = Math.min((now - start) / (duration * 1000), 1);
      // easeOutExpo — 빠르게 붙고 부드럽게 멈춘다.
      const eased = t === 1 ? 1 : 1 - Math.pow(2, -10 * t);
      setDisplay(to * eased);
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [inView, to, duration, reduced]);

  return (
    <span ref={ref} className="num">
      {display.toLocaleString('ko-KR', { minimumFractionDigits: decimals, maximumFractionDigits: decimals })}
    </span>
  );
}
