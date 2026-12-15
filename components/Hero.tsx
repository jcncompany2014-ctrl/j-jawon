'use client';

import { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react';
import { COMPANY } from '@/lib/content';
import { RevealText } from './motion-primitives';
import { HeroMedia } from './HeroMedia';
import { WeighIndicator } from './WeighIndicator';

/**
 * 첫 화면. 계기(계량 표시기) 하나만 크게 말하고, 나머지는 조용한 기록지다.
 *
 * 첫 장면은 한 덩어리로 약 2.2초 —
 *   0.0  사진(영상)이 어둠에서 걷히며 제자리로 내려앉는다
 *   0.2  제목이 줄 단위로 올라온다 / 0.6 설명 / 0.7 버튼 / 0.85 아래 기록 띠가 그어진다
 *   0.3  계기에 전원: 888888 자기진단 → 공백 → 계량(스프링으로 출렁임) → STABLE(약 2.1초)
 * 도중에 스크롤하면 남은 순서를 건너뛰고 최종 상태로. 동작 줄이기면 처음부터 최종 상태.
 */

// 첫 장면 시간표(초). 계기 전원은 WeighIndicator 가 이어받는다.
const T = { power: 0.3, meta: 0.12, title: 0.2, lede: 0.6, cta: 0.72, spec: 0.86 } as const;

/** 회사가 적은 사실만. 이 띠는 계기 옆의 '기록'이다. */
const SPEC = [
  { k: 'CAPACITY', v: `연 ${COMPANY.annualTons.toLocaleString('ko-KR')} t` },
  { k: 'FLEET', v: `직영 차량 ${COMPANY.vehicles}대+` },
  { k: 'WEIGHING', v: '전량 전자계량' },
  { k: 'SUPPLY', v: COMPANY.partner },
] as const;

type Lenis = { scrollTo: (t: string, o?: { offset?: number }) => void };

/** Lenis 가 있으면 앵커 이동을 Lenis 에 맡긴다(브라우저가 먼저 순간 이동하지 않게). */
function smoothAnchor(e: React.MouseEvent<HTMLAnchorElement>) {
  if ((window as unknown as { __lenis?: Lenis }).__lenis) e.preventDefault();
}

export function Hero() {
  const ref = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();
  const [power, setPower] = useState(false);
  const [skip, setSkip] = useState(false);

  // 계기 전원은 사진이 걷히기 시작한 뒤에.
  useEffect(() => {
    const t = window.setTimeout(() => setPower(true), reduced ? 0 : T.power * 1000);
    return () => window.clearTimeout(t);
  }, [reduced]);

  // 첫 장면 도중 사용자가 스크롤(휠·터치·키)하면 남은 순서를 건너뛴다. 스크롤을 막지는 않는다.
  useEffect(() => {
    if (reduced) return;
    if (window.scrollY > 8) {
      setSkip(true);
      return;
    }
    const KEYS = ['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', ' ', 'End', 'Home'];
    const go = () => {
      setSkip(true);
      off();
    };
    const onKey = (e: KeyboardEvent) => KEYS.includes(e.key) && go();
    const onScroll = () => window.scrollY > 8 && go();
    const end = window.setTimeout(() => off(), 2600);
    function off() {
      window.clearTimeout(end);
      window.removeEventListener('wheel', go);
      window.removeEventListener('touchmove', go);
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('scroll', onScroll);
    }
    window.addEventListener('wheel', go, { passive: true });
    window.addEventListener('touchmove', go, { passive: true });
    window.addEventListener('keydown', onKey);
    window.addEventListener('scroll', onScroll, { passive: true });
    return off;
  }, [reduced]);

  // 빠질 때: 바탕은 아주 조금 커지며 어두워지고, 글자는 스크롤보다 느리게 올라간다.
  // 히어로 높이는 그대로라 뒤에 빈 화면이 생기지 않는다.
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] });
  // 동작 줄이기면 시차를 끈다. 렌더 중에 reduced 로 갈라지지 않게 효과에서 정한다(서버·클라이언트 첫 렌더를 같게).
  const [still, setStill] = useState(false);
  useEffect(() => setStill(!!reduced), [reduced]);
  const exitScale = useTransform(scrollYProgress, [0, 1], [1, still ? 1 : 1.06]);
  const exitY = useTransform(scrollYProgress, [0, 1], ['0%', still ? '0%' : '9%']);
  const exitDim = useTransform(scrollYProgress, [0, 1], [0, still ? 0 : 0.62]);
  const innerY = useTransform(scrollYProgress, [0, 1], ['0%', still ? '0%' : '24%']);
  const innerO = useTransform(scrollYProgress, [0.2, 0.8], [1, still ? 1 : 0.1]);

  // 등장은 CSS 키프레임(hero.css 의 [data-intro]) — 하이드레이션을 기다리지 않고 첫 페인트에서 시작한다.
  // 느린 폰에서 JS 가 늦게 붙어도 첫 화면이 비어 있지 않게. 지연만 변수로 넘긴다.
  const rise = (delay: number) => ({
    'data-intro': 'rise',
    style: { '--d': `${delay}s` } as React.CSSProperties,
  });

  return (
    <section id="top" ref={ref} className={`hero${skip ? ' is-skip' : ''}`} aria-label="제이자원 소개">
      <HeroMedia exitScale={exitScale} exitY={exitY} exitDim={exitDim} />

      <motion.div className="shell hero-inner" style={{ y: innerY, opacity: innerO }}>
        <div
          className="hero-gauge"
          data-intro="rise"
          style={{ '--d': '0.04s', '--dur': '0.8s', '--from': '14px' } as React.CSSProperties}
        >
          <WeighIndicator
            value={COMPANY.annualTons}
            unit="t"
            label="연간 처리량"
            caption="철스크랩·비철·폐기물 합산"
            power={power}
            skip={skip}
          />
        </div>

        <div className="hero-copy">
          <p className="hero-meta figtag" {...rise(T.meta)}>
            <span>철스크랩 · 비철금속 · 폐기물</span>
            <span>인천 서해구 · {COMPANY.foundedYear}년부터</span>
          </p>

          {/* 줄은 직접 정한다. 데스크톱은 2줄(둘째·셋째 줄을 한 줄로), 폰은 3줄. */}
          <RevealText
            as="h1"
            className="hero-title"
            lines={['고철을', '원료로', '되돌립니다']}
            immediate
            delay={T.title}
            stagger={0.09}
          />

          <div className="hero-sub">
            <p className="hero-lede" {...rise(T.lede)}>
              발생처에서 직접 싣고, 직접 계량하고, 직접 가공해 제강사 전기로에 넣습니다. 중간 유통이 없어서
              계량대에서 찍힌 숫자가 정산까지 그대로 갑니다.
            </p>
            <div className="hero-actions" {...rise(T.cta)}>
              <a href="#inquiry" className="btn" onClick={smoothAnchor}>
                <span>대량 수급 상담</span>
                <span className="arrow" aria-hidden="true">→</span>
              </a>
              <a href="#process" className="btn btn-line" onClick={smoothAnchor}>
                <span>처리 과정 보기</span>
              </a>
            </div>
          </div>
        </div>

        {/* 도면의 표제란처럼 — 1px 칸, 바깥 모서리에만 십자. */}
        <dl className="hero-spec xmarks" data-intro="draw" style={{ '--d': `${T.spec}s` } as React.CSSProperties}>
          {SPEC.map((s, i) => (
            <div
              key={s.k}
              className="hero-spec-cell"
              data-intro="rise"
              style={
                {
                  '--d': `${(T.spec + 0.14 + i * 0.07).toFixed(2)}s`,
                  '--dur': '0.7s',
                  '--from': '10px',
                } as React.CSSProperties
              }
            >
              <dt className="figtag">{s.k}</dt>
              <dd className="num">{s.v}</dd>
            </div>
          ))}
        </dl>
      </motion.div>
    </section>
  );
}
