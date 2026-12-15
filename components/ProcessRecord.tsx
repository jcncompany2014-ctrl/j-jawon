'use client';

import { motion, useTransform, type MotionValue } from 'motion/react';
import { EASE_OUT } from './motion-primitives';

/**
 * 처리 과정의 "기록" 쪽 — 한 대의 트럭이 남기는 숫자.
 *
 * 이 섹션은 짐 한 차(예시)를 따라간다. 계량 화면은 그 차가 저울에 올라가면
 * 총중량 → 공차중량 → 실중량을 차례로 읽고, 옆의 계량증명서는 단계마다 한 줄씩 찍힌다.
 * 숫자는 모두 예시이며 화면에도 그렇게 적는다. 계량대 사진 속 계기판도 같은 값을 함께 읽는다.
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

/** 계량대 눈금(20 kg 단위)으로 끊은 표시값. 계량 화면과 사진 속 계기판이 같이 쓴다. */
export const showKg = (v: number) => (Math.max(0, Math.round(v / 20)) * 20).toLocaleString('ko-KR');

const PHASES: readonly { key: ScalePhase; name: string; foot: string }[] = [
  { key: 'gross', name: '총중량', foot: '차와 짐을 함께 잰 무게' },
  { key: 'tare', name: '공차중량', foot: '짐을 내린 빈 차 무게' },
  { key: 'net', name: '실중량', foot: `${LOAD.gross.toLocaleString('ko-KR')} − ${LOAD.tare.toLocaleString('ko-KR')}` },
];
const TARE_SHARE = `${((LOAD.tare / LOAD.gross) * 100).toFixed(2)}%`;

/**
 * 계량 화면. 사진 속 계기판과 같은 창·같은 숫자(readout.css 의 .rdo)이고, 숫자와 막대는 밖에서 받은
 * motion value 를 그대로 그린다 — 리렌더 없이 스크롤·스프링을 따라간다.
 * 막대 전체가 총중량이다. 빈 차 무게를 덜어 내고 남는 파란 부분이 실중량.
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
  const shown = useTransform(reading, showKg);
  const run = useTransform(reading, (v) => Math.min(1, Math.max(0, v / LOAD.gross)));
  const state = phase === 'zero' ? '대기' : stable ? '안정' : '계량 중';

  return (
    <div className="rdo rdo-scale" aria-hidden="true">
      <div className="rdo-tabs">
        {PHASES.map((p) => (
          <span key={p.key} className={phase === p.key ? 'is-on' : undefined}>
            {p.name}
          </span>
        ))}
        <span className={`rdo-state${stable ? ' is-on' : ''}`}>{state}</span>
      </div>
      <p className="rdo-screen">
        <span className="rdo-num">
          <span className="rdo-ghost">88,888</span>
          <motion.span className="rdo-on">{shown}</motion.span>
        </span>
        <span className="rdo-unit">kg</span>
      </p>
      <div className="rdo-bar" data-phase={phase} style={{ '--tare': TARE_SHARE } as React.CSSProperties}>
        <span className="rdo-bar-tare" />
        <span className="rdo-bar-run">
          <motion.span style={{ scaleX: run }} />
        </span>
      </div>
      <p className="rdo-foot">{PHASES.find((p) => p.key === phase)?.foot ?? '차를 기다리는 중'}</p>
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
        <span>계량대 01</span>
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
