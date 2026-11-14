'use client';

import { useEffect, useState } from 'react';
import { useReducedMotion } from 'motion/react';

/**
 * 계량 표시기 — 야드 계량대 옆 기둥에 달린 그 빨간 숫자판.
 *
 * 이 업종에서 신뢰가 생기는 곳은 계량대다. 발생처와도, 제강사와도 다툼은 결국
 * "몇 톤이었나"로 모인다. 그래서 사이트 첫 화면의 계기도 이것으로 한다.
 *
 * 움직임은 실제 저울을 흉내 낸다 — 차가 올라오면 값이 빠르게 오르고, 출렁이다가,
 * 멈추면 STABLE 램프가 켜진다. 출렁임은 20단위로 반올림한다(계량 눈금 단위).
 * 동작 줄이기 설정이면 처음부터 멈춘 값을 보여준다.
 */
export function WeighIndicator({
  value,
  unit,
  label,
  caption,
  id = 'J-SCALE 01',
  size = 'lg',
}: {
  value: number;
  unit: string;
  label: string;
  caption?: string;
  id?: string;
  size?: 'lg' | 'sm';
}) {
  const reduced = useReducedMotion();
  const width = Math.max(String(value).length, 1);
  const [shown, setShown] = useState<number | null>(reduced ? value : null);
  const [stable, setStable] = useState(!!reduced);

  useEffect(() => {
    if (reduced) {
      setShown(value);
      setStable(true);
      return;
    }
    let raf = 0;
    let settleTimer = 0;
    const DELAY = 500; // 페이지가 그려진 뒤 차가 올라온다
    const DURATION = 1900;
    const t0 = performance.now() + DELAY;

    const tick = (now: number) => {
      const t = (now - t0) / DURATION;
      if (t < 0) {
        raf = requestAnimationFrame(tick);
        return;
      }
      if (t >= 1) {
        setShown(value);
        settleTimer = window.setTimeout(() => setStable(true), 160);
        return;
      }
      // 빠르게 올라가 넘쳤다가 감쇠 진동하며 멈춘다.
      const rise = 1 - Math.pow(1 - Math.min(t / 0.38, 1), 3);
      const wobble = Math.sin(t * 30) * Math.pow(1 - t, 2.2) * 0.045;
      const raw = value * (rise + wobble);
      setShown(Math.max(0, Math.round(raw / 20) * 20));
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(settleTimer);
    };
  }, [value, reduced]);

  // DSEG 에서 '!' 는 숫자 한 칸 너비의 빈칸이다 — 실제 계기처럼 앞자리 0을 끈다.
  const lit = shown === null ? '!'.repeat(width) : String(shown).slice(-width).padStart(width, '!');
  const ghost = '8'.repeat(width);

  return (
    <figure className={`weigh weigh-${size}`} aria-label={`${label}: ${value.toLocaleString('ko-KR')} ${unit}`}>
      <div className="weigh-lamps" aria-hidden="true">
        <span className="weigh-lamp">ZERO</span>
        <span className="weigh-lamp is-on">NET</span>
        <span className={`weigh-lamp${stable ? ' is-on' : ''}`}>STABLE</span>
        <span className="weigh-id">{id}</span>
      </div>

      <div className="weigh-window" aria-hidden="true">
        <span className="weigh-digits">
          <span className="weigh-ghost">{ghost}</span>
          <span className="weigh-lit">{lit}</span>
        </span>
        <span className="weigh-unit">{unit}</span>
      </div>

      <figcaption className="weigh-caption">
        <span>{label}</span>
        {caption && <span className="weigh-caption-note">{caption}</span>}
      </figcaption>
    </figure>
  );
}
