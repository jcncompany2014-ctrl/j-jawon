'use client';

import Image from 'next/image';
import { useRef } from 'react';
import { motion, useScroll } from 'motion/react';
import { FACILITY } from '@/lib/content';
import { PHOTOS } from '@/lib/images';
import { LineReveal, Reveal, useParallax } from './motion-primitives';

const PLATES = [
  {
    src: '/images/grapple.webp',
    key: 'grapple' as const,
    no: '02',
    caption: '집게차 상하차 · 선별',
    alt: '굴착기 집게가 야드에서 철스크랩을 들어 올리며 흙먼지가 이는 장면',
  },
  {
    src: '/images/processing.webp',
    key: 'processing' as const,
    no: '03',
    caption: '절단 · 압축 가공 라인',
    alt: '가공동 내부에 규격대로 절단·압축되어 쌓인 금속 스크랩 더미',
  },
  {
    src: '/images/trucks.webp',
    key: 'trucks' as const,
    no: '04',
    caption: '직영 운송 차량',
    alt: '야드에 대기 중인 암롤·카고 등 직영 운송 차량 행렬',
  },
];

function Plate({ plate, index }: { plate: (typeof PLATES)[number]; index: number }) {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const y = useParallax(scrollYProgress, 34);

  return (
    <figure className="plate" ref={ref}>
      <div className="plate-window">
        <motion.div className="plate-inner" style={{ y }}>
          <Image
            src={plate.src}
            alt={plate.alt}
            fill
            sizes="(max-width: 780px) 100vw, 33vw"
            placeholder="blur"
            blurDataURL={PHOTOS[plate.key].blurDataURL}
            style={{ objectFit: 'cover' }}
          />
        </motion.div>
      </div>
      <figcaption className="plate-caption">
        <span className="plate-no">도판 {plate.no}</span>
        <span>{plate.caption}</span>
      </figcaption>
    </figure>
  );
}

export function Facility() {
  return (
    <section id="facility" className="band">
      <div className="shell facility-head-wrap">
        <div className="section-head-title facility-head">
          <div className="eyebrow">04 &nbsp;설비 · 야드 · 차량</div>
          <h2 className="h2">
            <LineReveal lines={['물량을 감당하는 건', '약속이 아니라 설비입니다']} />
          </h2>
        </div>

        <dl className="specs">
          {FACILITY.map((f, i) => (
            <Reveal key={f.label} delay={Math.min(i, 5) * 0.06}>
              <div className="spec">
                <dt className="spec-label">{f.label}</dt>
                <dd className="spec-body">
                  <span className="spec-value num">
                    {f.value}
                    <span className="spec-unit">{f.unit}</span>
                  </span>
                  <span className="spec-note">{f.note}</span>
                </dd>
              </div>
            </Reveal>
          ))}
        </dl>
      </div>

      <div className="plates">
        {PLATES.map((plate, i) => (
          <Plate plate={plate} index={i} key={plate.src} />
        ))}
      </div>
    </section>
  );
}
