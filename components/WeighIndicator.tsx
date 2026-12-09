'use client';

import { useEffect, useRef, useState } from 'react';
import { animate, useMotionValue, useReducedMotion, useSpring } from 'motion/react';
import { EASE } from './motion-primitives';

/**
 * 계량 표시기 — 야드 계량대 옆 기둥에 달린 그 빨간 숫자판.
 *
 * 이 업종에서 신뢰가 생기는 곳은 계량대다. 발생처와도, 제강사와도 다툼은 결국
 * "몇 톤이었나"로 모인다. 그래서 사이트 첫 화면의 계기도 이것으로 한다.
 *
 * 켜지는 순서도 실제 계기를 따른다.
 *   off   전원 전 — 꺼진 세그먼트만 희미하게 보인다.
 *   test  자기진단 — 모든 세그먼트(888888)와 램프가 한꺼번에 켜진다(약 0.35초).
 *   blank 잠깐 꺼진다(약 0.15초).
 *   weigh 차가 올라온다 — 값이 빠르게 오르고, 판이 출렁이다 멈춘다.
 *   stable 같은 값을 몇 번 읽은 뒤에야 STABLE 램프가 켜진다.
 *
 * 출렁임은 손으로 그린 곡선이 아니라 스프링이다. 차의 하중은 바퀴가 올라오는 동안
 * 0.3초에 걸쳐 실리고(target), 계량판은 그 하중을 감쇠 스프링으로 따라간다(load).
 * 표시는 계량 눈금처럼 20 단위로 끊는다. 동작 줄이기 설정이면 처음부터 멈춘 값이다.
 */

type Phase = 'off' | 'test' | 'blank' | 'weigh' | 'stable';

const TEST_MS = 350;
const BLANK_MS = 150;
/** 값이 멈춘 뒤 STABLE 이 켜지기까지 — 실제 계기는 같은 값을 여러 번 읽고서 켠다. */
const HOLD_MS = 200;
/** 계량 눈금 단위 */
const STEP = 20;
/** 무슨 일이 있어도 이 시간 안에는 멈춘다(탭이 가려져 프레임이 멈춘 경우 등). */
const WEIGH_MAX_MS = 1700;

export function WeighIndicator({
  value,
  unit,
  label,
  caption,
  id = 'J-SCALE 01',
  size = 'lg',
  power = true,
  skip = false,
}: {
  value: number;
  unit: string;
  label: string;
  caption?: string;
  id?: string;
  size?: 'lg' | 'sm';
  /** true 가 되는 순간 전원이 들어온다. 히어로가 첫 장면 순서에 맞춰 켠다. */
  power?: boolean;
  /** true 면 남은 순서를 건너뛰고 멈춘 값으로. (첫 장면 중 사용자가 스크롤했을 때) */
  skip?: boolean;
}) {
  const reduced = useReducedMotion();
  const width = Math.max(String(value).length, 1);
  const [phase, setPhase] = useState<Phase>('off');
  const [shown, setShown] = useState(0);
  /** 건너뛰기가 들어오면 아직 남은 타이머(공백·계량)가 화면을 되돌리지 못하게 막는다. */
  const skipped = useRef(false);

  // 차의 하중(target)과, 그 하중을 따라가는 계량판(load).
  const target = useMotionValue(0);
  const load = useSpring(target, { stiffness: 500, damping: 23, mass: 1, restDelta: 2, restSpeed: 40 });

  useEffect(() => {
    const unsub = load.on('change', (v) => setShown(Math.max(0, Math.round(v / STEP) * STEP)));
    return unsub;
  }, [load]);

  // 전원 → 자기진단 → 공백 → 계량 → 안정.
  useEffect(() => {
    if (reduced || skip) {
      target.jump(value);
      load.jump(value);
      setShown(value);
      setPhase('stable');
      return;
    }
    if (!power) return;

    let alive = true;
    const timers: number[] = [];
    const later = (fn: () => void, ms: number) =>
      timers.push(window.setTimeout(() => alive && !skipped.current && fn(), ms));
    let rise: { stop: () => void } | null = null;

    const settle = () => {
      if (!alive) return;
      rise?.stop();
      target.jump(value);
      load.jump(value);
      setShown(value);
      later(() => setPhase('stable'), HOLD_MS);
    };

    const run = () => {
      setPhase('test');
      later(() => setPhase('blank'), TEST_MS);
      later(() => {
        setPhase('weigh');
        // 바퀴가 올라오는 0.3초 동안 하중이 실린다. 판은 스프링으로 따라가며 넘쳤다 출렁인다.
        rise = animate(target, value, { duration: 0.3, ease: EASE });
        let done = false;
        const off = load.on('animationComplete', () => {
          if (done || Math.abs(load.get() - value) > STEP) return;
          done = true;
          off();
          settle();
        });
        later(() => {
          if (done) return;
          done = true;
          off();
          settle();
        }, WEIGH_MAX_MS);
      }, TEST_MS + BLANK_MS);
    };

    // 7세그먼트 글꼴이 준비된 뒤에 켠다 — 대체 글꼴로 888888 이 번쩍이지 않게.
    const fontReady =
      typeof document !== 'undefined' && document.fonts
        ? Promise.race([
            document.fonts.load('700 64px DSEG7').catch(() => undefined),
            new Promise((r) => setTimeout(r, 700)),
          ])
        : Promise.resolve();
    fontReady.then(() => alive && !skipped.current && run());

    return () => {
      alive = false;
      timers.forEach((t) => window.clearTimeout(t));
      rise?.stop();
    };
    // skip 은 아래 별도 효과에서 처리한다 — 여기서 의존하면 진행 중인 순서가 처음부터 다시 돈다.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [power, reduced, value]);

  // 첫 장면 도중에 스크롤하면 남은 순서를 건너뛴다.
  useEffect(() => {
    if (!skip) return;
    skipped.current = true;
    target.jump(value);
    load.jump(value);
    setShown(value);
    setPhase('stable');
  }, [skip, value, target, load]);

  // DSEG 에서 '!' 는 숫자 한 칸 너비의 빈칸이다 — 실제 계기처럼 앞자리 0을 끈다.
  const blank = '!'.repeat(width);
  const lit =
    phase === 'test'
      ? '8'.repeat(width)
      : phase === 'weigh' || phase === 'stable'
        ? String(shown).slice(-width).padStart(width, '!')
        : blank;
  const powered = phase !== 'off' && phase !== 'blank';
  const lamp = {
    zero: phase === 'test' || (phase === 'weigh' && shown === 0),
    net: phase === 'test' || phase === 'weigh' || phase === 'stable',
    stable: phase === 'test' || phase === 'stable',
  };

  return (
    <figure
      className={`weigh weigh-${size}`}
      data-phase={phase}
      aria-label={`${label}: ${value.toLocaleString('ko-KR')} ${unit}`}
    >
      <span className="weigh-screw" data-pos="tl" aria-hidden="true" />
      <span className="weigh-screw" data-pos="tr" aria-hidden="true" />
      <span className="weigh-screw" data-pos="bl" aria-hidden="true" />
      <span className="weigh-screw" data-pos="br" aria-hidden="true" />

      <div className="weigh-lamps" aria-hidden="true">
        <span className="weigh-lamp" data-on={lamp.zero || undefined}>ZERO</span>
        <span className="weigh-lamp" data-on={lamp.net || undefined}>NET</span>
        <span className="weigh-lamp" data-on={lamp.stable || undefined}>STABLE</span>
        <span className="weigh-id">{id}</span>
      </div>

      <div className="weigh-window" data-powered={powered || undefined} aria-hidden="true">
        <span className="weigh-digits">
          <span className="weigh-ghost">{'8'.repeat(width)}</span>
          <span className="weigh-lit">{lit}</span>
        </span>
        <span className="weigh-unit">{unit}</span>
        <span className="weigh-glass" />
      </div>

      {/* 계기 아래 명판. 밝은 하늘 위에서도 읽히도록 글자는 하우징 안에 둔다. */}
      <figcaption className="weigh-plate">
        <span className="weigh-plate-label">{label}</span>
        {caption && <span className="weigh-plate-note">{caption}</span>}
      </figcaption>
    </figure>
  );
}
