'use client';

import Image from 'next/image';
import { useRef } from 'react';
import { motion, useScroll, useTransform } from 'motion/react';
import { ESG, ESG_CO2_BASIS, ESG_CO2_PER_TON, FIGURES } from '@/lib/content';
import { PHOTOS } from '@/lib/images';
import { Counter, Grow } from './motion-primitives';
import { InquiryLink } from './InquiryLink';
import { EsgLoop } from './EsgLoop';

/**
 * ESG — 사이트에서 유일하게 파랑을 통째로 까는 곳. 발주처가 이 숫자를 지속가능경영보고서에
 * 그대로 옮겨 쓸 수 있다는 게 요점이라, 큰 숫자 하나(CO₂ 감축)와 그 숫자가 나온 계산을
 * 같이 보여준다: 철스크랩 1톤 → CO₂ 약 1.5톤 절감, × 연 처리량 = 감축량.
 * 나머지 세 수치는 근거로 작게, 칸을 그어 정밀하게.
 *
 * 감축량은 추정값이다 — 어떻게 셈했는지(ESG_CO2_BASIS)를 계산식 바로 아래에 적는다.
 */
export function Esg() {
  const [lead, ...rest] = ESG;
  const annualMan = FIGURES.annualMan; // 36(만 톤)
  const total = lead.value; // 54(만 tCO₂) — content.ts 가 연 처리량 × 계수로 셈한 값

  // 축 눈금 — 0부터 절감량까지 0.5톤 간격
  const ticks = Array.from({ length: Math.round(ESG_CO2_PER_TON / 0.5) + 1 }, (_, i) => i * 0.5);
  // 서버와 브라우저가 소수를 다르게 직렬화해 어긋나지 않게 자릿수를 고정한다.
  const width = (v: number) => ({ width: `${((v / ESG_CO2_PER_TON) * 100).toFixed(3)}%` });

  return (
    <section id="esg" className="section esg">
      <div className="shell esg-grid">
        <div className="esg-copy">
          <p className="kicker">ESG · 자원순환</p>
          <h2 className="display esg-title">
            저희가 처리한 {FIGURES.annual}은
            <br />
            고객사의 감축 실적입니다
          </h2>

          <figure className="calc">
            <figcaption className="calc-cap figtag">환산 근거 — 철스크랩 1톤당</figcaption>

            <div className="calc-rows">
              <div className="calc-row">
                <p className="calc-k">전기로에 넣는 철스크랩</p>
                <div className="calc-track">
                  <Grow className="calc-bar is-in" style={width(1)} duration={1.1} />
                </div>
                <p className="calc-v num">1 t</p>
              </div>
              <div className="calc-row">
                <p className="calc-k">줄어드는 CO₂ · 철광석 기반 대비</p>
                <div className="calc-track">
                  <Grow className="calc-bar is-out" style={width(ESG_CO2_PER_TON)} duration={1.3} delay={0.18} />
                </div>
                <p className="calc-v num">약 {ESG_CO2_PER_TON} t</p>
              </div>
              <div className="calc-axis num" aria-hidden="true">
                {ticks.map((t) => (
                  <span key={t} style={{ left: `${(t / ESG_CO2_PER_TON) * 100}%` }}>
                    {t.toFixed(1)}
                  </span>
                ))}
              </div>
            </div>

            <p className="calc-eq num">
              <span>{ESG_CO2_PER_TON} t</span>
              <span className="calc-op" aria-hidden="true">×</span>
              <span className="sr-only">곱하기</span>
              <span>연 {annualMan}만 t 처리</span>
              <span className="calc-op" aria-hidden="true">=</span>
              <span className="sr-only">는</span>
              <b>
                약 {total}
                {lead.unit}
              </b>
            </p>
            {/* 어떻게 셈한 숫자인지 — 숫자 바로 아래에 */}
            <p className="calc-note">{ESG_CO2_BASIS}</p>
          </figure>
        </div>

        <EsgLoop value={lead.value} unit={lead.unit} label={lead.label} />
      </div>

      <div className="shell">
        <dl className="esg-rest">
          {rest.map((e) => (
            <div key={e.label} className="esg-stat">
              <dt className="figtag">{e.label}</dt>
              <dd className="esg-v num">
                <Counter to={e.value} />
                <small>{e.unit}</small>
              </dd>
              <dd className="esg-n">{e.note}</dd>
            </div>
          ))}
        </dl>
      </div>

      <EsgBand />
    </section>
  );
}

/** 선반설 접사를 파랑에 눌러 깐 질감 띠. 리포트 안내가 그 위에 얹힌다. */
function EsgBand() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  // 동작 줄이기는 esg.css 의 미디어쿼리가 멈춘다(렌더를 가르면 서버 HTML 과 어긋난다).
  const y = useTransform(scrollYProgress, [0, 1], ['-8%', '8%']);

  return (
    <div className="esg-band" ref={ref}>
      <motion.div className="esg-band-photo" style={{ y }} aria-hidden="true">
        <Image
          src="/images/turnings.webp"
          alt=""
          fill
          sizes="100vw"
          placeholder="blur"
          blurDataURL={PHOTOS.turnings.blurDataURL}
          style={{ objectFit: 'cover' }}
        />
      </motion.div>
      <div className="esg-band-tint" aria-hidden="true" />
      <div className="shell esg-band-in">
        <p className="esg-band-text">
          월간 반출량 · 재활용률 · CO₂ 감축 환산량을 정리한 자원순환 리포트를 계약 고객사에 정기 발행합니다.
        </p>
        {/* 문의 양식이 "샘플 리포트 요청" 주제로 열린다 */}
        <InquiryLink topic="report" className="btn btn-white">
          <span>샘플 리포트 받기</span>
          <span className="arrow" aria-hidden="true">→</span>
        </InquiryLink>
      </div>
    </div>
  );
}
