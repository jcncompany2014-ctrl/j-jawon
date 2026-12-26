/**
 * 공유 미리보기·사이트맵·대표 주소에 쓸 사이트 주소를 빌드 때 정한다.
 *
 * Vercel 은 프로젝트에 도메인을 붙이는 순간 그 도메인을 운영 주소(VERCEL_PROJECT_PRODUCTION_URL)로
 * 알려 준다 — 도메인 쪽 설정이 아직 안 끝나 열리지 않는 주소여도 그렇다. 그 값을 그대로 쓰면
 * 카카오톡 미리보기 그림과 검색용 대표 주소가 죽은 주소를 가리킨다. 도메인 판 곳의 기본 화면을
 * 가리키고 있을 수도 있어서, 주소가 있는지만 보지 않고 https 로 열어 우리 사이트(Vercel)가 답하는지 본다.
 * 아니면 언제나 열리는 vercel.app 주소를 쓴다. 도메인이 열린 뒤 다시 올리면 저절로 바뀐다.
 */
async function siteHost() {
  const host = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  if (!host) return '';
  if (host.endsWith('.vercel.app')) return host;
  try {
    const res = await fetch(`https://${host}/robots.txt`, { redirect: 'manual', signal: AbortSignal.timeout(5000) });
    if (res.status === 200 && res.headers.has('x-vercel-id') && (await res.text()).includes('Sitemap:')) return host;
  } catch {
    // 아직 안 열리는 주소
  }
  return 'j-jawon.vercel.app';
}

/**
 * 보안 헤더 — 모든 주소에 붙는다.
 * - 다른 사이트가 이 사이트를 틀(iframe) 안에 넣지 못하게 한다(가짜 화면을 겹쳐 누르게 하는 수법 차단).
 *   옛 브라우저용 X-Frame-Options 와 지금 표준인 frame-ancestors 를 같이 보낸다.
 * - CSP 는 frame-ancestors 한 줄만 쓴다. 스크립트·글꼴 출처까지 묶는 전체 CSP 는 걸지 않는다 —
 *   Next 가 넣는 인라인 스크립트와 지도 틀이 막혀 화면이 깨질 수 있어서다.
 * - HSTS 는 Vercel 이 이미 붙인다.
 */
const SECURITY_HEADERS = [
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'Content-Security-Policy', value: "frame-ancestors 'none'" },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  // 이 사이트는 카메라·마이크·위치·결제·USB 를 쓰지 않는다. 안에 넣은 지도 틀도 쓰지 못한다.
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(), payment=(), usb=()' },
];

const DAY = 86_400;

/**
 * public 폴더의 파일은 기본값이 "캐시 안 함(max-age=0)"이라 열 때마다 서버에 다시 묻는다.
 * 이름에 내용의 지문(해시)이 들어 있지 않은 파일들이라 immutable(영원히 안 바뀜)은 쓰지 않는다 —
 * 같은 이름으로 내용이 바뀔 수 있다(README: 사진은 같은 이름으로 바꿔 넣는다).
 * 대신 기간을 정하고, 기간이 지나도 일단 가진 것을 쓰면서 뒤에서 새로 받게 한다(stale-while-revalidate).
 * - 글꼴: 거의 안 바뀐다 → 30일.
 * - 사진·로고·영상·공유 그림: 바꿔 넣을 수 있다 → 1일(바꾼 뒤 하루 안에 모두에게 반영).
 * (_next/static 아래 파일은 이름에 지문이 있어 Next 가 알아서 immutable 로 보낸다.)
 */
const FONT_CACHE = `public, max-age=${30 * DAY}, stale-while-revalidate=${365 * DAY}`;
const MEDIA_CACHE = `public, max-age=${DAY}, stale-while-revalidate=${7 * DAY}`;

/** @type {() => Promise<import('next').NextConfig>} */
export default async function config() {
  return {
    reactStrictMode: true,
    images: {
      formats: ['image/avif', 'image/webp'],
    },
    env: { SITE_HOST: await siteHost() },
    async headers() {
      const cache = (value) => [{ key: 'Cache-Control', value }];
      return [
        { source: '/:path*', headers: SECURITY_HEADERS },
        { source: '/fonts/:path*', headers: cache(FONT_CACHE) },
        { source: '/images/:path*', headers: cache(MEDIA_CACHE) },
        { source: '/brand/:path*', headers: cache(MEDIA_CACHE) },
        { source: '/video/:path*', headers: cache(MEDIA_CACHE) },
        { source: '/og.jpg', headers: cache(MEDIA_CACHE) },
      ];
    },
  };
}
