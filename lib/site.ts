/**
 * 사이트의 절대 주소. 공유 미리보기(og:image)·사이트맵·검색 정보(JSON-LD)가 이 값으로 주소를 만든다.
 *
 * 값은 next.config.mjs 가 빌드 때 정해 SITE_HOST 로 넣어 준다 — 자체 도메인(j-jawon.co.kr)이
 * 실제로 열려 있으면 그 주소, 아직 안 열렸으면 j-jawon.vercel.app. 아직 열리지 않은 도메인을
 * 가리키면 카카오톡·문자 공유 미리보기가 빈 칸으로 뜬다.
 * 서버 전용(layout·robots·sitemap) — 클라이언트 컴포넌트에서 가져오지 않는다.
 */
const host = process.env.SITE_HOST;

export const SITE_URL = host ? `https://${host}` : 'https://j-jawon.co.kr';
