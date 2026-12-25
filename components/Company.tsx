import { COMPANY, PROFILE } from '@/lib/content';
import { Reveal } from './motion-primitives';
import { CompanyStatement } from './CompanyStatement';
import { CompanyTonnage } from './CompanyTonnage';
import { CompanyHistory } from './CompanyHistory';
import { Emblem } from './BrandLogo';

/**
 * 회사 — 계량증명서처럼 읽히는 기록지 한 장.
 * 한 문장(스크롤하며 읽힘) → 36만 톤 단위 도표(이 섹션의 단 하나의 큰 장면) →
 * 도면 표제란 형식의 회사 개요 → 실제 축척 연혁. 장식은 표제란 바깥 모서리 십자뿐.
 */
export function Company() {
  return (
    <section id="company" className="section company">
      <div className="shell">
        {/* 섹션 제목. 모양은 다른 섹션의 작은 머리표(kicker)와 같고, 아래 "연혁"(h3)이 이 제목에 달린다. */}
        <h2 className="kicker">회사</h2>

        <CompanyStatement />

        <CompanyTonnage />

        <Reveal>
          <div className="tblock xmarks">
            <div className="tblock-name">
              <p className="figtag tblock-label">회사 개요</p>
              <Emblem className="tblock-emblem" />
              <p className="tblock-ko">{COMPANY.nameKo}</p>
              <p className="figtag tblock-en">{COMPANY.legalEn}</p>
            </div>
            <dl className="tblock-cells">
              {PROFILE.map((row) => (
                <div key={row.k} className="tblock-cell">
                  <dt className="figtag">{row.k}</dt>
                  <dd>
                    {row.v}
                    {row.note && <span className="tblock-note">{row.note}</span>}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </Reveal>

        <CompanyHistory />
      </div>
    </section>
  );
}
