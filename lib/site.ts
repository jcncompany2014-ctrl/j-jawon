/**
 * 사이트의 절대 주소. 공유 미리보기(og:image)·사이트맵·검색 정보(JSON-LD)가 이 값으로 주소를 만든다.
 *
 * Vercel 은 빌드 때 운영 도메인을 VERCEL_PROJECT_PRODUCTION_URL 로 넣어 준다 — 자체 도메인이 없으면
 * j-jawon.vercel.app, 도메인을 연결하면 그쪽으로 저절로 바뀐다. 주소를 손으로 박아 두면
 * 아직 열리지 않은 도메인을 가리켜 카카오톡·문자 공유 미리보기가 빈 칸으로 뜬다.
 * 서버 전용(layout·robots·sitemap) — 클라이언트 컴포넌트에서 가져오지 않는다.
 */
const host = process.env.VERCEL_PROJECT_PRODUCTION_URL;

export const SITE_URL = host ? `https://${host}` : 'https://j-jawon.co.kr';
