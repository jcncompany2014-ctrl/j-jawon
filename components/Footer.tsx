import { COMPANY, NAV } from '@/lib/content';

export function Footer() {
  const tel = COMPANY.tel.replace(/-/g, '');
  return (
    <footer className="ftr on-steel">
      <div className="shell ftr-top">
        <div className="ftr-brand">
          <p className="ftr-name">
            <span className="hdr-logo" aria-hidden="true">J</span>
            {COMPANY.nameKo}
          </p>
          <p className="ftr-tag">고철을 원료로 되돌립니다.</p>
          <a href="#inquiry" className="btn btn-white">
            <span>견적 문의</span>
            <span className="arrow" aria-hidden="true">→</span>
          </a>
        </div>

        <nav className="ftr-col" aria-label="바로가기">
          <p className="ftr-h mono">바로가기</p>
          {NAV.map((n) => (
            <a key={n.id} href={`#${n.id}`}>{n.label}</a>
          ))}
          <a href="#recruit">채용</a>
        </nav>

        <div className="ftr-col">
          <p className="ftr-h mono">연락처</p>
          <a href={`tel:${tel}`} className="num">T. {COMPANY.tel}</a>
          <a href={`mailto:${COMPANY.salesEmail}`}>{COMPANY.salesEmail}</a>
          <span>{COMPANY.address}</span>
        </div>

        <div className="ftr-col">
          <p className="ftr-h mono">사업자 정보</p>
          <span>설립 {COMPANY.founded}</span>
          <span>사업자등록 {COMPANY.bizNo}</span>
          <span>폐기물처리업 허가 {COMPANY.permitNo}</span>
        </div>
      </div>

      <div className="shell ftr-base mono">
        <span>© {new Date().getFullYear()} {COMPANY.legalEn}</span>
        <span>STEEL SCRAP · NON-FERROUS · WASTE · LOGISTICS</span>
      </div>
    </footer>
  );
}
