import { lookup } from 'node:dns/promises';

/**
 * 공유 미리보기·사이트맵·대표 주소에 쓸 사이트 주소를 빌드 때 정한다.
 *
 * Vercel 은 프로젝트에 도메인을 붙이는 순간 그 도메인을 운영 주소(VERCEL_PROJECT_PRODUCTION_URL)로
 * 알려 준다 — 도메인 쪽 설정이 아직 안 끝나 열리지 않는 주소여도 그렇다. 그 값을 그대로 쓰면
 * 카카오톡 미리보기 그림과 검색용 대표 주소가 죽은 주소를 가리킨다. 그래서 실제로 열리는지
 * 확인하고, 안 열리면 언제나 열리는 vercel.app 주소를 쓴다. 도메인이 열린 뒤 다시 올리면 저절로 바뀐다.
 */
async function siteHost() {
  const host = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  if (!host) return '';
  if (host.endsWith('.vercel.app')) return host;
  const wait = new Promise((_, no) => setTimeout(() => no(new Error('timeout')), 4000));
  try {
    await Promise.race([lookup(host), wait]);
    return host;
  } catch {
    return 'j-jawon.vercel.app';
  }
}

/** @type {() => Promise<import('next').NextConfig>} */
export default async function config() {
  return {
    reactStrictMode: true,
    images: {
      formats: ['image/avif', 'image/webp'],
    },
    env: { SITE_HOST: await siteHost() },
  };
}
