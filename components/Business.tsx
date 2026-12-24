import { BUSINESS } from '@/lib/content';
import { RevealText } from './motion-primitives';
import { BusinessCard } from './BusinessCard';
import { GuideIndex } from './GuideDoc';

/**
 * 사업 영역 — 표가 아니라 도판으로. 이 일은 무게와 규모를 눈으로 봐야 믿는다.
 * 철스크랩이 매출의 중심이라 가장 크게 둔다. 운송은 사진 대신 숫자 하나로 —
 * 공정 섹션에서 트럭 사진을 이미 쓰고, 같은 사진이 두 번 나오면 싸 보인다.
 */
export function Business() {
  return (
    <section id="business" className="section on-white business">
      <div className="shell">
        <header className="section-head">
          <p className="kicker">사업</p>
          <RevealText as="h2" className="display" lines={['여섯 가지 일,', '한 곳의 책임']} />
          <p className="lede">
            업체를 나눠 쓰지 않아도 됩니다. 수거부터 정산까지 담당자 한 명이 끝까지 맡습니다.
          </p>
        </header>

        <div className="biz-grid">
          {BUSINESS.map((b, i) => (
            <BusinessCard key={b.key} b={b} index={i} />
          ))}
        </div>

        {/* 품목별·주제별로 더 자세히 적은 안내 여덟 장 */}
        <GuideIndex />
      </div>
    </section>
  );
}
