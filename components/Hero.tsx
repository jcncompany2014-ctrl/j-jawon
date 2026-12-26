'use client';

import { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react';
import { COMPANY } from '@/lib/content';
import { RevealText } from './motion-primitives';
import { HeroMedia } from './HeroMedia';
import { YearReadout } from './YearReadout';

/**
 * 첫 화면. 제목과 한 해 처리량만 크게 말하고, 나머지는 조용한 기록지다.
 *
 * 첫 장면은 한 덩어리로 약 2.4초 —
 *   0.0  사진(영상)이 어둠에서 걷히며 제자리로 내려앉는다
 *   0.2  제목이 줄 단위로 올라온다 / 0.6 설명 / 0.7 버튼
 *   0.5  바닥 표제란이 그어지고, 첫 칸의 숫자가 굴러 오르며 열두 달이 차례로 쌓인다(readout.css)
 * 처음 로고 화면이 있으면 그동안 멈춰 있다가 로고가 헤더로 떠날 때 시작한다(intro.css).
 * 도중에 스크롤하면 남은 순서를 건너뛰고 최종 상태로. 동작 줄이기면 처음부터 최종 상태.
 */

// 첫 장면 시간표(초). 실적판의 시간표는 readout.css 의 --yr-d / --yr-t.
const T = { meta: 0.12, title: 0.2, lede: 0.6, cta: 0.72, base: 0.5 } as const;

/** 회사가 적은 사실만. 연간 처리량은 같은 띠의 첫 칸(YearReadout)이 크게 말한다. */
const SPEC = [
  { k: '운송', v: `직영 차량 ${COMPANY.vehicles}대+` },
  { k: '계량', v: '전량 전자계량' },
  { k: '납품', v: COMPANY.partner },
] as const;

type Lenis = { scrollTo: (t: string, o?: { offset?: number }) => void };

/** Lenis 가 있으면 앵커 이동을 Lenis 에 맡긴다(브라우저가 먼저 순간 이동하지 않게). */
function smoothAnchor(e: React.MouseEvent<HTMLAnchorElement>) {
  if ((window as unknown as { __lenis?: Lenis }).__lenis) e.preventDefault();
}

export function Hero() {
  const ref = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();
  const [skip, setSkip] = useState(false);

  // 첫 장면 도중 사용자가 스크롤(휠·터치·키)하면 남은 순서를 건너뛴다. 스크롤을 막지는 않는다.
  useEffect(() => {
    if (reduced) return;
    if (window.scrollY > 8) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- 이미 스크롤된 채 열린 화면(새로 고침·뒤로 가기)인지는 브라우저만 안다. 마운트 때 한 번 읽는다.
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
    const end = window.setTimeout(() => off(), 4800); // 처음 로고 화면(약 2초) 뒤에 시작할 수 있다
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
  // eslint-disable-next-line react-hooks/set-state-in-effect -- 기기 설정(동작 줄이기)을 마운트 뒤에 한 번 맞춘다. 렌더에서 가르면 서버 HTML 과 어긋난다.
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
              발생처에서 직접 싣고, 직접 계량하고, 직접 가공해 제강사 전기로에 넣습니다.
              {/* 폰에서는 첫 문장만 — 첫 화면에 할 말을 줄인다(hero.css) */}
              <span className="hero-lede-more">
                {' '}
                중간 유통이 없어서 계량대에서 찍힌 숫자가 정산까지 그대로 갑니다.
              </span>
            </p>
            <div className="hero-actions" {...rise(T.cta)}>
              <a href="#inquiry" className="btn" onClick={smoothAnchor}>
                <span>대량 수급 상담</span>
                <span className="arrow" aria-hidden="true">→</span>
              </a>
              <a href="#process" className="btn btn-line hero-second" onClick={smoothAnchor}>
                <span>처리 과정 보기</span>
              </a>
            </div>
          </div>
        </div>

        {/* 바닥 표제란: 첫 칸이 연간 처리량, 나머지가 기록. 한 테두리 안에 둬서 어느 것도 떠 있지 않게. */}
        <div className="hero-base xmarks" data-intro="draw" style={{ '--d': `${T.base}s` } as React.CSSProperties}>
          <YearReadout value={COMPANY.annualTons} label="연간 처리량" note="철스크랩·비철·폐기물 합산" />
          <dl className="hero-spec">
            {SPEC.map((s, i) => (
              <div
                key={s.k}
                className="hero-spec-cell"
                data-intro="rise"
                style={
                  {
                    '--d': `${(T.base + 0.3 + i * 0.07).toFixed(2)}s`,
                    '--dur': '0.7s',
                    '--from': '10px',
                  } as React.CSSProperties
                }
              >
                <dt>{s.k}</dt>
                <dd className="num">{s.v}</dd>
              </div>
            ))}
          </dl>
        </div>
      </motion.div>
    </section>
  );
}
