import type { Metadata, Viewport } from 'next';
import { COMPANY, FIGURES } from '@/lib/content';
import { INTRO_BOOT } from '@/lib/intro-boot';
import { SITE_URL } from '@/lib/site';
import './globals.css';

// 숫자는 lib/content.ts 한 곳에서 온다 — 여기에 따로 적지 않는다.
const DESCRIPTION = `${COMPANY.foundedYear}년 인천에서 시작한 자원순환 기업. 철스크랩·비철금속·사업장폐기물을 직접 수거하고 직접 가공해 제강사와 실수요처에 공급합니다. 연 ${FIGURES.annual}, ${COMPANY.partner}.`;

/** 설립부터 올해까지. 사이트를 올릴 때의 연도로 셈한다. */
const YEARS = new Date().getFullYear() - COMPANY.foundedYear;

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: `${COMPANY.nameKo} — 철스크랩·비철금속·폐기물 자원순환`,
    template: `%s | ${COMPANY.nameKo}`,
  },
  description: DESCRIPTION,
  keywords: [
    '제이자원',
    '철스크랩',
    '고철',
    '비철금속',
    '사업장폐기물',
    '지정폐기물',
    '재활용',
    '공장철거',
    '설비매입',
    '인천 고철',
    '현대제철 협력사',
  ],
  openGraph: {
    type: 'website',
    locale: 'ko_KR',
    siteName: COMPANY.nameKo,
    url: '/',
    title: `${COMPANY.nameKo} — 고철을 원료로 되돌리는 ${YEARS}년`,
    description: DESCRIPTION,
    images: [{ url: '/og.jpg', width: 1200, height: 630, alt: `${COMPANY.nameKo} 로고와 인천 본사 야드` }],
  },
  twitter: {
    card: 'summary_large_image',
    title: `${COMPANY.nameKo} — 고철을 원료로 되돌리는 ${YEARS}년`,
    description: DESCRIPTION,
    images: ['/og.jpg'],
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: '#101418',
  width: 'device-width',
  initialScale: 1,
};

/**
 * 검색 엔진이 읽는 사업자 정보(JSON-LD). 값은 전부 lib/content.ts 에서 온다 — 없는 값은 적지 않는다.
 * - 회사(Organization)이자 찾아올 수 있는 사업장(LocalBusiness): 주소 · 전화 · 영업시간.
 *   좌표(geo)는 회사가 준 값이 없어 넣지 않는다. 주소로 대신한다.
 * - 사이트(WebSite): 이 사이트의 이름과 주인.
 */
const ORG_ID = `${SITE_URL}/#organization`;
const TEL = `+82-${COMPANY.tel.slice(1)}`;

const JSON_LD = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': ['Organization', 'LocalBusiness'],
      '@id': ORG_ID,
      name: COMPANY.nameKo,
      legalName: COMPANY.legalKo,
      alternateName: [COMPANY.shortKo, COMPANY.legalEn],
      url: SITE_URL,
      logo: `${SITE_URL}/brand/j-resources-logo.png`,
      image: `${SITE_URL}/og.jpg`,
      foundingDate: COMPANY.foundedIso,
      description: DESCRIPTION,
      address: {
        '@type': 'PostalAddress',
        streetAddress: COMPANY.addressParts.street,
        addressLocality: COMPANY.addressParts.locality,
        addressRegion: COMPANY.addressParts.region,
        addressCountry: 'KR',
        postalCode: COMPANY.postalCode,
      },
      telephone: TEL,
      faxNumber: `+82-${COMPANY.fax.slice(1)}`,
      email: COMPANY.email,
      taxID: COMPANY.bizNo,
      // 정해진 영업시간만 적는다("긴급 반출 상시"는 시간이 아니라 안내라서 뺀다).
      openingHoursSpecification: [
        {
          '@type': 'OpeningHoursSpecification',
          dayOfWeek: COMPANY.open.days,
          opens: COMPANY.open.opens,
          closes: COMPANY.open.closes,
        },
      ],
      hasMap: COMPANY.kakaoPlace,
      sameAs: [COMPANY.kakaoPlace, COMPANY.naverPlace],
      contactPoint: {
        '@type': 'ContactPoint',
        telephone: TEL,
        contactType: 'sales',
        email: COMPANY.email,
        availableLanguage: ['ko'],
      },
      numberOfEmployees: { '@type': 'QuantitativeValue', value: COMPANY.staff },
    },
    {
      '@type': 'WebSite',
      '@id': `${SITE_URL}/#website`,
      url: SITE_URL,
      name: COMPANY.nameKo,
      alternateName: [COMPANY.shortKo, COMPANY.nameEn],
      inLanguage: 'ko-KR',
      publisher: { '@id': ORG_ID },
    },
  ],
};

/**
 * 공통 틀. 여기에는 움직임 라이브러리(motion · lenis)와 처음 로고 모션을 두지 않는다 —
 * 첫 화면(app/page.tsx)만 싣는다. 안내 페이지와 처리방침은 글과 표만 내려받는다.
 */
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    // data-jj 는 아래 짧은 스크립트가 그리기 전에 붙인다 — 서버 HTML 과 다른 것이 정상이다.
    <html lang="ko" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: INTRO_BOOT }} />
        <script
          type="application/ld+json"
          // 글 안의 < 를 바꿔 적어 스크립트 태그가 중간에 닫히지 않게 한다.
          dangerouslySetInnerHTML={{ __html: JSON.stringify(JSON_LD).replace(/</g, '\\u003c') }}
        />
        {/* 자바스크립트가 꺼진 브라우저: 머리띠는 스크롤 위치를 알아야 밝은 배경용으로 바뀐다.
            그걸 못 하니 따라다니지 않고 맨 위(어두운 첫 화면 위)에만 둔다.
            스크롤에 맞춰 나타나는 계량 사진의 이름표(총중량·공차·실중량)는 처음부터 보이게 한다. */}
        <noscript>
          <style>{'.hdr{position:absolute}.pw-label{opacity:1!important}'}</style>
        </noscript>
      </head>
      <body>
        <a className="skip-link" href="#top">
          본문 바로가기
        </a>
        {children}
      </body>
    </html>
  );
}
