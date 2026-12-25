import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { COMPANY } from '@/lib/content';
import { GUIDES, GUIDE_ORDER, type Rich } from '@/lib/guides';
import { assertGuideFacts } from '@/lib/guide-facts';
import { SITE_URL } from '@/lib/site';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { GuideDoc } from '@/components/GuideDoc';

/** 안내 페이지 8장(/scrap, /nonferrous, /price, /weighing, /demolition, /waste, /pickup, /about). 목록에 없는 주소는 404. */
export const dynamicParams = false;

export function generateStaticParams() {
  // 안내 글이 회사 값과 어긋나면 여기서 빌드가 멈춘다.
  assertGuideFacts();
  return GUIDE_ORDER.map((slug) => ({ slug }));
}

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const g = GUIDES[slug];
  if (!g) return {};
  const title = `${g.tab} | ${COMPANY.nameKo}`;
  return {
    title: g.tab,
    description: g.desc,
    alternates: { canonical: `/${slug}` },
    openGraph: {
      type: 'article',
      locale: 'ko_KR',
      siteName: COMPANY.nameKo,
      url: `/${slug}`,
      title,
      description: g.desc,
      images: [{ url: '/og.jpg', width: 1200, height: 630, alt: `${COMPANY.nameKo} 로고와 인천 본사 야드` }],
    },
    twitter: { card: 'summary_large_image', title, description: g.desc, images: ['/og.jpg'] },
  };
}

const plain = (v: Rich): string =>
  typeof v === 'string'
    ? v
    : v.map((x) => (typeof x === 'string' ? x : 'a' in x ? x.t : 'b' in x ? x.b : 'sup' in x ? x.sup : ' ')).join('');

export default async function Page({ params }: Props) {
  const { slug } = await params;
  const g = GUIDES[slug];
  if (!g) notFound();

  const url = `${SITE_URL}/${slug}`;
  const faq = g.sections.flatMap((s) => s.blocks.flatMap((b) => (b.k === 'faq' ? b.v : [])));
  /** 검색엔진과 AI 검색이 이 장의 위치·질문·답을 그대로 읽도록. 화면에 있는 글과 같은 내용만 적는다. */
  const jsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: COMPANY.nameKo, item: SITE_URL },
        { '@type': 'ListItem', position: 2, name: g.crumb, item: url },
      ],
    },
    {
      '@context': 'https://schema.org',
      '@type': 'WebPage',
      url,
      name: g.tab,
      description: g.desc,
      inLanguage: 'ko-KR',
      dateModified: g.updated,
      isPartOf: { '@type': 'WebSite', name: COMPANY.nameKo, url: SITE_URL },
      about: { '@type': 'Organization', name: COMPANY.nameKo, url: SITE_URL },
    },
    ...(faq.length
      ? [
          {
            '@context': 'https://schema.org',
            '@type': 'FAQPage',
            mainEntity: faq.map((q) => ({
              '@type': 'Question',
              name: q.q,
              acceptedAnswer: { '@type': 'Answer', text: q.a.map(plain).join(' ') },
            })),
          },
        ]
      : []),
  ];

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }} />
      <Header home={false} />
      <main>
        <GuideDoc g={g} />
      </main>
      <Footer home={false} />
    </>
  );
}
