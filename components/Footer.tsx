import Link from 'next/link';
import { COMPANY, NAV } from '@/lib/content';
import { GUIDES, GUIDE_ORDER } from '@/lib/guides';
import { Emblem, WordmarkEn } from './BrandLogo';
import { Year } from './Year';

/** 닫는 문장. 첫 화면에서는 글자가 솟는 FooterLine 이, 그 밖에서는 같은 문장이 그대로 놓인다. */
export const FOOTER_LINE = '고철을 원료로 되돌립니다.';

/**
 * 닫는 장면. 큰 문장 하나("고철을 원료로 되돌립니다.")가 글자씩 솟고, 그 아래로 전화·주소를
 * 버튼 뒤에 숨기지 않고 그대로 적는다. 그다음 칸을 그은 정보 표 — 연락처, 사업자 정보, 바로가기.
 * 의미 없는 거대 워드마크는 두지 않는다.
 *
 * 이 파일은 움직임 라이브러리(motion)를 불러오지 않는다. 글자가 솟는 문장은 첫 화면이 line 으로
 * 넘겨준다 — 안내 페이지·처리방침·없는 주소 화면은 넘기지 않으므로 그 코드를 받지 않는다.
 */
export function Footer({ home = true, line }: { home?: boolean; line?: React.ReactNode }) {
  const at = home ? '' : '/';
  const tel = COMPANY.tel.replace(/-/g, '');
  return (
    <footer className="ftr on-steel">
      <div className="shell">
        <div className="ftr-close">
          <p className="figtag ftr-close-tag">
            {COMPANY.nameKo} · since {COMPANY.foundedYear}
          </p>
          {line ?? <p className="ftr-line">{FOOTER_LINE}</p>}

          <div className="ftr-reach">
            <a href={`tel:${tel}`} className="ftr-tel num">
              <span className="figtag">대표전화</span>
              {COMPANY.tel}
            </a>
            <p className="ftr-addr">
              <span className="figtag">주소</span>
              {COMPANY.address}
            </p>
            <a href={`${at}#inquiry`} className="btn btn-white ftr-cta">
              <span>견적 문의</span>
              <span className="arrow" aria-hidden="true">→</span>
            </a>
          </div>
        </div>

        <div className="ftr-grid">
          <div className="ftr-cell">
            <p className="ftr-h figtag">연락처</p>
            <a href={`tel:${tel}`} className="num">
              T. {COMPANY.tel}
            </a>
            <span className="num">F. {COMPANY.fax}</span>
            <a href={`mailto:${COMPANY.email}`}>{COMPANY.email}</a>
            <span>{COMPANY.hours}</span>
          </div>

          <div className="ftr-cell">
            <p className="ftr-h figtag">사업자 정보</p>
            <span>
              {COMPANY.nameKo} · 대표자 {COMPANY.ceo}
            </span>
            <span>설립 {COMPANY.founded}</span>
            <span>사업자등록번호 {COMPANY.bizNo}</span>
            <span>폐기물처리(재활용) 신고 {COMPANY.reportNo}</span>
          </div>

          <nav className="ftr-cell ftr-nav" aria-label="바로가기">
            <p className="ftr-h figtag">바로가기</p>
            <ul>
              {NAV.map((n) => (
                <li key={n.id}>
                  <a href={`${at}#${n.id}`}>{n.label}</a>
                </li>
              ))}
              <li>
                <a href={`${at}#inquiry`}>견적 문의</a>
              </li>
              <li>
                <a href={`${at}#recruit`}>채용</a>
              </li>
              <li>
                <Link href="/privacy">개인정보 처리방침</Link>
              </li>
            </ul>
          </nav>
        </div>

        <nav className="ftr-guides" aria-label="자세한 안내">
          <p className="ftr-h figtag">자세한 안내</p>
          <ul>
            {GUIDE_ORDER.map((k) => (
              <li key={k}>
                <Link href={`/${k}`}>{GUIDES[k].crumb}</Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="ftr-base">
          <p className="ftr-sign">
            <Emblem className="ftr-emblem" />
            <WordmarkEn className="ftr-wordmark" title={COMPANY.nameEn} />
            <span className="figtag">
              © <Year built={new Date().getFullYear()} /> {COMPANY.legalEn}
            </span>
          </p>
          <span className="figtag">STEEL SCRAP · NON-FERROUS · WASTE · LOGISTICS</span>
        </div>
      </div>
    </footer>
  );
}
