import type { Metadata, Viewport } from 'next';
import { COMPANY } from '@/lib/content';
import { SITE_URL } from '@/lib/site';
import { SmoothScroll } from '@/components/SmoothScroll';
import { MotionRoot } from '@/components/MotionRoot';
import { LogoIntro } from '@/components/LogoIntro';
import './globals.css';

const DESCRIPTION =
  '1998년 인천에서 시작한 자원순환 기업. 철스크랩·비철금속·사업장폐기물을 직접 수거하고 직접 가공해 제강사와 실수요처에 공급합니다. 연 36만 톤, 현대제철 협력사.';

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
    title: `${COMPANY.nameKo} — 고철을 원료로 되돌리는 28년`,
    description: DESCRIPTION,
    images: [{ url: '/og.jpg', width: 1200, height: 630, alt: `${COMPANY.nameKo} 로고와 인천 본사 야드` }],
  },
  twitter: {
    card: 'summary_large_image',
    title: `${COMPANY.nameKo} — 고철을 원료로 되돌리는 28년`,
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

/** 검색결과에 사업자 정보가 그대로 노출되도록. */
const JSON_LD = {
  '@context': 'https://schema.org',
  '@type': 'Organization',
  '@id': `${SITE_URL}/#organization`,
  name: COMPANY.nameKo,
  legalName: COMPANY.legalKo,
  alternateName: [COMPANY.shortKo, COMPANY.legalEn],
  url: SITE_URL,
  logo: `${SITE_URL}/brand/j-resources-logo.png`,
  foundingDate: '1998-09-11',
  description: DESCRIPTION,
  address: {
    '@type': 'PostalAddress',
    streetAddress: '봉수대로 245',
    addressLocality: '서해구',
    addressRegion: '인천광역시',
    addressCountry: 'KR',
    postalCode: COMPANY.postalCode,
  },
  telephone: `+82-${COMPANY.tel.slice(1)}`,
  faxNumber: `+82-${COMPANY.fax.slice(1)}`,
  email: COMPANY.email,
  taxID: COMPANY.bizNo,
  sameAs: [COMPANY.kakaoPlace],
  contactPoint: {
    '@type': 'ContactPoint',
    telephone: `+82-${COMPANY.tel.slice(1)}`,
    contactType: 'sales',
    email: COMPANY.email,
    availableLanguage: ['ko'],
  },
  numberOfEmployees: { '@type': 'QuantitativeValue', value: COMPANY.staff },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko">
      <head>
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(JSON_LD) }}
        />
      </head>
      <body>
        <a className="skip-link" href="#top">
          본문 바로가기
        </a>
        <LogoIntro />
        <MotionRoot>{children}</MotionRoot>
        <SmoothScroll />
      </body>
    </html>
  );
}
