'use client';

import Image from 'next/image';
import { motion, useTransform, type MotionValue } from 'motion/react';
import * as IMG from '@/lib/images';
import { showKg } from './ProcessRecord';

/**
 * 사진 위에 그리는 도면 — 계량(02)과 가공(03) 단계의 "사진이 기록이 되는 순간".
 *
 * 좌표는 모두 원본 사진 픽셀(2048×1365) 기준이다. 사진 상자를 3:2 로 맞춰 두면 같은 viewBox 의
 * SVG 와 % 위치 라벨이 화면 크기와 상관없이 사진 속 같은 자리에 붙는다.
 */

// 선화는 미디어 담당이 만든다. 없을 수도 있으니 모듈에 있는지부터 본다.
const LINE_SRC: string | null =
  (IMG as unknown as { LINE_ART?: { weighbridge?: string | null } }).LINE_ART?.weighbridge ?? null;

const W = 2048;
const H = 1365;
const px = (x: number) => `${((x / W) * 100).toFixed(3)}%`;
const py = (y: number) => `${((y / H) * 100).toFixed(3)}%`;

/** 지시선: 사진 속 물체(점) → 라벨 쪽 끝. side 는 라벨이 끝점의 어느 쪽에 붙는지. */
const LEADERS = [
  { key: 'gross', en: 'GROSS', ko: '총중량', d: 'M880 232 L760 100 L640 100', dot: [880, 232], end: [640, 100], side: 'left' },
  { key: 'tare', en: 'TARE', ko: '공차중량', d: 'M1040 880 L900 1215 L640 1215', dot: [1040, 880], end: [640, 1215], side: 'left' },
  { key: 'net', en: 'NET', ko: '실중량', d: 'M1600 446 L1600 1096', dot: [1600, 446], end: [1600, 1096], side: 'below' },
] as const;

/**
 * 사진 속 계기판 화면. 네 모서리는 사진·선화에서 잰 안쪽 창이고, 숫자는 그 창의 기울기에 맞춰
 * 눕혀 한가운데에 둔다(가로변이 오른쪽으로 갈수록 올라간다). 수평으로 얹으면 어긋나 보인다.
 */
const SCREEN = { tl: [1494, 249], tr: [1930, 200], br: [1932, 367], bl: [1496, 400] } as const;
const SCREEN_PTS = [SCREEN.tl, SCREEN.tr, SCREEN.br, SCREEN.bl].map((p) => p.join(',')).join(' ');
const SCREEN_MATRIX = (() => {
  const { tl, tr, br, bl } = SCREEN;
  const mid = (i: 0 | 1) => (tl[i] + tr[i] + br[i] + bl[i]) / 4;
  const ux = (tr[0] + br[0] - tl[0] - bl[0]) / 2;
  const uy = (tr[1] + br[1] - tl[1] - bl[1]) / 2;
  return `matrix(1 ${(uy / ux).toFixed(4)} 0 1 ${mid(0)} ${mid(1)})`;
})();

/**
 * 계량대 사진 → 선화. scan(0–1)이 위에서 아래로 훑으며 선화를 드러낸다. 계기판은 사진일 때나
 * 선화일 때나 켜져 있고, 옆의 계량 화면과 같은 값(reading)을 읽는다.
 * marks 세 개가 총중량 · 공차중량 · 실중량 지시선을 차례로 긋는다.
 */
export function WeighOverlay({
  scan,
  marks,
  reading,
  sizes,
}: {
  scan: MotionValue<number>;
  reading: MotionValue<number>;
  marks: readonly [MotionValue<number>, MotionValue<number>, MotionValue<number>];
  sizes: string;
}) {
  const artClip = useTransform(scan, (v) => `inset(0% 0% ${(100 - v * 100).toFixed(2)}% 0%)`);
  const scanY = useTransform(scan, (v) => `${(v * 100).toFixed(2)}%`);
  const scanO = useTransform(scan, [0, 0.03, 0.96, 1], [0, 1, 1, 0]);
  const shown = useTransform(reading, showKg);

  return (
    <div className="pw" aria-hidden="true">
      {LINE_SRC && (
        <>
          <motion.div className="pw-art" style={{ clipPath: artClip }}>
            <Image src={LINE_SRC} alt="" fill sizes={sizes} style={{ objectFit: 'cover' }} />
          </motion.div>
          <motion.div className="pw-scan" style={{ y: scanY, opacity: scanO }}>
            <span />
          </motion.div>
        </>
      )}

      <svg className="pw-svg" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none">
        <polygon className="pw-screen" points={SCREEN_PTS} />
        {/* 세그먼트 숫자는 높이가 글자 크기와 같다. y 35 = 70 의 절반 — 화면 한가운데 */}
        <text className="pw-digits" transform={SCREEN_MATRIX} x="0" y="35" textAnchor="middle">
          <motion.tspan>{shown}</motion.tspan>
          <tspan className="pw-unit" dx="12">kg</tspan>
        </text>
        {LEADERS.map((l, i) => (
          <Leader key={l.key} d={l.d} dot={l.dot} progress={marks[i]} />
        ))}
      </svg>

      {LEADERS.map((l, i) => (
        <LeaderLabel key={l.key} l={l} progress={marks[i]} />
      ))}
    </div>
  );
}

function Leader({ d, dot, progress }: { d: string; dot: readonly [number, number]; progress: MotionValue<number> }) {
  const dotO = useTransform(progress, [0, 0.08], [0, 1]);
  return (
    <g>
      <motion.path className="pw-line" d={d} style={{ pathLength: progress }} />
      <motion.circle className="pw-dot" cx={dot[0]} cy={dot[1]} r="9" style={{ opacity: dotO }} />
      <motion.circle className="pw-ring" cx={dot[0]} cy={dot[1]} r="22" style={{ opacity: dotO }} />
    </g>
  );
}

function LeaderLabel({ l, progress }: { l: (typeof LEADERS)[number]; progress: MotionValue<number> }) {
  const o = useTransform(progress, [0.7, 1], [0, 1]);
  const style =
    l.side === 'left'
      ? { right: `calc(100% - ${px(l.end[0])} + 6px)`, top: py(l.end[1]) }
      : { left: px(l.end[0]), top: `calc(${py(l.end[1])} + 4px)` };
  return (
    <motion.span className={`pw-label is-${l.key} is-${l.side}`} style={{ ...style, opacity: o }}>
      <b>{l.ko}</b>
      <span>{l.en}</span>
    </motion.span>
  );
}

/**
 * 가공장 사진 위의 등급 표시 — 얇은 파란 상자와 mono 칩. 판정이 사진 속 실제 더미에 붙는다.
 * (압축 더미는 경량, 판재·형강 더미는 중량, 가운데는 압축기.)
 */
const TAGS = [
  { key: 'light', label: '경량 · 압축', x: 148, y: 684, w: 822, h: 548 },
  { key: 'press', label: '압축기', x: 1040, y: 446, w: 380, h: 500 },
  { key: 'heavy', label: '중량 A', x: 1466, y: 700, w: 246, h: 150 },
] as const;

export function GradeTags({ reveal }: { reveal: MotionValue<number> }) {
  return (
    <div className="pg" aria-hidden="true">
      {TAGS.map((t, i) => (
        <GradeTag key={t.key} t={t} i={i} reveal={reveal} />
      ))}
    </div>
  );
}

function GradeTag({ t, i, reveal }: { t: (typeof TAGS)[number]; i: number; reveal: MotionValue<number> }) {
  const a = i * 0.22;
  const p = useTransform(reveal, [a, a + 0.5], [0, 1]);
  const clip = useTransform(p, (v) => `inset(-40px ${(100 - v * 100).toFixed(2)}% -4px -4px)`);
  return (
    <motion.span
      className={`pg-box is-${t.key}`}
      style={{ left: px(t.x), top: py(t.y), width: px(t.w), height: py(t.h), clipPath: clip }}
    >
      <em>{t.label}</em>
    </motion.span>
  );
}
