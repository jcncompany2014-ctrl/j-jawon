'use client';

import { motion, useTransform, type MotionValue } from 'motion/react';
import { EASE_OUT } from './motion-primitives';

/**
 * 처리 과정의 "기록" 쪽 — 한 대의 트럭이 남기는 숫자.
 *
 * 이 섹션은 짐 한 차(예시)를 따라간다. 계량 표시기(작은 7세그먼트)는 그 차가 저울에 올라가면
 * 총중량 → 공차중량 → 실중량을 차례로 읽고, 옆의 계량증명서는 단계마다 한 줄씩 찍힌다.
 * 숫자는 모두 예시이며 화면에도 그렇게 적는다. 계량대 사진 속 표시기 값(24380)과 맞췄다.
 */
export const LOAD = {
  plate: '인천90가33··',
  inTime: '14:29',
  gross: 39_860,
  tare: 15_480,
  net: 24_380,
  grade: '중량 A',
  dest: '현대제철 전기로',
} as const;

const kg = (n: number) => `${n.toLocaleString('ko-KR')} kg`;

export const TICKET: readonly { k: string; v: string; strong?: boolean }[] = [
  { k: '입차 시각', v: LOAD.inTime },
  { k: '총중량', v: kg(LOAD.gross) },
  { k: '공차중량', v: kg(LOAD.tare) },
  { k: '실중량', v: kg(LOAD.net), strong: true },
  { k: '등급 판정', v: LOAD.grade },
  { k: '출하처', v: LOAD.dest },
];

/** 스크린리더용 한 줄 요약(시각 장치는 aria-hidden). */
export const TICKET_TEXT = `예시 계량증명서 — ${TICKET.map((l) => `${l.k} ${l.v}`).join(', ')}`;

export type ScalePhase = 'zero' | 'gross' | 'tare' | 'net';

/**
 * 작은 계량 표시기. 히어로의 큰 표시기와 같은 말투(DSEG 숫자, 꺼진 88888 유령, 램프)지만
 * 숫자는 밖에서 받은 motion value 를 그대로 그린다 — 리렌더 없이 스크롤·스프링을 따라간다.
 * 눈금은 20 kg 단위(실제 계량대 눈금)로 반올림한다.
 */
export function ProcessScale({
  reading,
  phase,
  stable,
}: {
  reading: MotionValue<number>;
  phase: ScalePhase;
  stable: boolean;
}) {
  // DSEG 에서 '!' 는 숫자 한 칸 너비의 빈칸 — 실제 계기처럼 앞자리 0을 끈다.
  const lit = useTransform(reading, (v) => {
    const n = Math.min(99_999, Math.max(0, Math.round(v / 20) * 20));
    return String(n).padStart(5, '!');
  });

  return (
    <div className="pscale" aria-hidden="true">
      <div className="pscale-lamps mono">
        {(['gross', 'tare', 'net'] as const).map((l) => (
          <span key={l} className={phase === l ? 'is-on' : undefined}>
            {l.toUpperCase()}
          </span>
        ))}
        <span className={stable ? 'is-on is-stable' : undefined}>STABLE</span>
      </div>
      <div className="pscale-window">
        <span className="pscale-digits">
          <span className="pscale-ghost">88888</span>
          <motion.span className="pscale-lit">{lit}</motion.span>
        </span>
        <span className="pscale-unit mono">kg</span>
      </div>
    </div>
  );
}

/**
 * 계량증명서 한 장. stamped 만큼 위에서부터 줄이 찍힌다(나머지는 빈 칸으로 자리만 잡아 둬서
 * 줄이 찍혀도 종이 높이가 변하지 않는다). 새로 찍힌 줄은 프린터처럼 왼쪽에서 오른쪽으로 나온다.
 */
export function ProcessTicket({
  stamped = TICKET.length,
  animate = true,
  hidden = false,
}: {
  stamped?: number;
  animate?: boolean;
  /** 화면 장치로만 쓰일 때(고정 스크롤판) — 같은 내용은 목록 쪽 sr-only 로 읽힌다. */
  hidden?: boolean;
}) {
  return (
    <div className="pticket" aria-hidden={hidden || undefined}>
      <div className="pticket-head">
        <b>계량증명서</b>
        <span className="pticket-stamp">예시</span>
      </div>
      <p className="pticket-meta mono">
        <span>{LOAD.plate}</span>
        <span>J-SCALE 01</span>
      </p>
      <dl className="pticket-rows">
        {TICKET.map((l, i) => {
          const on = i < stamped;
          return (
            <div key={l.k} className={`pticket-row${on ? ' is-on' : ''}${l.strong ? ' is-net' : ''}`}>
              <dt>{l.k}</dt>
              <dd className="mono num">
                {on ? (
                  <motion.span
                    className="pticket-v"
                    initial={animate ? { clipPath: 'inset(0 100% 0 0)', opacity: 0.4 } : false}
                    animate={{ clipPath: 'inset(0 0% 0 0)', opacity: 1 }}
                    transition={{ duration: 0.55, ease: EASE_OUT }}
                  >
                    {l.v}
                  </motion.span>
                ) : (
                  <span className="pticket-blank" />
                )}
              </dd>
            </div>
          );
        })}
      </dl>
      <p className="pticket-foot">예시 계량값 · 실제 거래 기록 아님</p>
    </div>
  );
}
