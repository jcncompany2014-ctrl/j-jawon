import { COMPANY } from '@/lib/content';

const CONTENTS = [
  { href: '#company', label: '01 회사 개요' },
  { href: '#business', label: '03 사업 영역' },
  { href: '#facility', label: '04 설비 · 야드' },
  { href: '#license', label: '05 허가 · 인증' },
];

const MORE = [
  { href: '#esg', label: '06 ESG' },
  { href: '#record', label: '07 실적' },
  { href: '#visit', label: '09 오시는 길' },
  { href: '#recruit', label: '10 채용' },
];

export function Footer() {
  return (
    <footer className="footer">
      <div className="shell footer-top">
        <div className="footer-brand">
          <div className="footer-name">{COMPANY.nameKo}</div>
          <address className="footer-address">
            {COMPANY.address}
            <br />
            T. <a href={`tel:${COMPANY.tel.replace(/-/g, '')}`}>{COMPANY.tel}</a>
            <br />
            <a href={`mailto:${COMPANY.salesEmail}`}>{COMPANY.salesEmail}</a>
          </address>
          <a href="#inquiry" className="btn btn-blue footer-cta">
            <span>견적 문의</span>
            <span className="arrow" aria-hidden="true">
              →
            </span>
          </a>
        </div>

        <nav className="footer-col" aria-label="주요 콘텐츠">
          <div className="footer-col-head">CONTENTS</div>
          {CONTENTS.map((l) => (
            <a key={l.href} href={l.href} className="footer-link">
              {l.label}
            </a>
          ))}
        </nav>

        <nav className="footer-col" aria-label="추가 콘텐츠">
          <div className="footer-col-head">MORE</div>
          {MORE.map((l) => (
            <a key={l.href} href={l.href} className="footer-link">
              {l.label}
            </a>
          ))}
        </nav>

        <div className="footer-col">
          <div className="footer-col-head">BUSINESS INFO</div>
          <div className="footer-biz">
            설립 {COMPANY.founded}
            <br />
            사업자등록 000-00-00000
            <br />
            폐기물처리업 허가 제0000호
          </div>
        </div>
      </div>

      <div className="footer-base">
        <div className="shell footer-base-inner">
          <span>© {new Date().getFullYear()} {COMPANY.legalEn}</span>
          <span>STEEL SCRAP · NON-FERROUS · WASTE · LOGISTICS</span>
        </div>
      </div>
    </footer>
  );
}
