import Image from 'next/image';
import { BUSINESS, COMPANY } from '@/lib/content';
import { PHOTOS } from '@/lib/images';
import { Reveal } from './motion-primitives';

/**
 * 사업 영역 — 표가 아니라 사진으로. 이 일은 무게와 규모를 눈으로 봐야 믿는다.
 * 철스크랩이 매출의 중심이라 가장 크게 둔다. 운송은 사진 대신 숫자 하나로 —
 * 공정 섹션에서 트럭 사진을 이미 쓰고, 같은 사진이 두 번 나오면 싸 보인다.
 */
export function Business() {
  return (
    <section id="business" className="section on-white">
      <div className="shell">
        <header className="section-head">
          <p className="kicker">사업</p>
          <h2 className="display">
            여섯 가지 일,
            <br />
            한 곳의 책임
          </h2>
          <p className="lede">
            업체를 나눠 쓰지 않아도 됩니다. 수거부터 정산까지 담당자 한 명이 끝까지 맡습니다.
          </p>
        </header>

        <div className="biz-grid">
          {BUSINESS.map((b, i) => (
            <Reveal key={b.key} delay={Math.min(i, 3) * 0.06} className={`biz biz-${b.key}${b.photo ? '' : ' biz-text'}`}>
              {b.photo ? (
                <>
                  <div className="biz-photo">
                    <Image
                      src={`/images/${b.photo}.webp`}
                      alt=""
                      fill
                      sizes={b.key === 'steel' ? '(max-width: 860px) 100vw, 66vw' : '(max-width: 860px) 100vw, 33vw'}
                      placeholder="blur"
                      blurDataURL={PHOTOS[b.photo].blurDataURL}
                      style={{ objectFit: 'cover' }}
                    />
                  </div>
                  <div className="biz-shade" aria-hidden="true" />
                </>
              ) : (
                <p className="biz-figure num" aria-hidden="true">
                  {COMPANY.vehicles}
                  <span>대+</span>
                </p>
              )}
              <div className="biz-body">
                <p className="biz-en mono">{b.en}</p>
                <h3 className="biz-title">{b.title}</h3>
                <p className="biz-desc">{b.desc}</p>
                <ul className="biz-tags mono">
                  {b.tags.map((t) => (
                    <li key={t}>{t}</li>
                  ))}
                </ul>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
