# (주)제이자원 홈페이지

철스크랩·비철금속·폐기물 자원순환 기업 (주)제이자원의 기업 사이트. 원페이지 구성.

- **스택** — Next.js 15 (App Router) · React 19 · TypeScript · Motion · 순수 CSS
- **배포** — Vercel (리포지토리 루트가 곧 Next.js 루트, 추가 설정 없음)

## 개발

```bash
npm install
npm run dev
```

`npm run build` 로 프로덕션 빌드, `npm run typecheck` 로 타입 검사.

## 환경변수

`.env.example` 참고. 현재 필요한 값은 하나뿐이다.

| 이름 | 용도 |
| --- | --- |
| `INQUIRY_WEBHOOK_URL` | 견적문의 폼 수신 endpoint (Slack Incoming Webhook, Make/Zapier, 사내 CRM 등) |

> **배포 전 반드시 설정할 것.** 미설정 시 `/api/inquiry` 는 503을 반환하고 폼은
> "온라인 접수가 아직 연결되지 않았습니다 — 전화로 연락 주세요" 를 노출한다.
> 문의가 조용히 사라지는 것보다 낫다는 판단으로 의도한 동작이다.

## 구조

```
app/
  layout.tsx        메타데이터 · JSON-LD(Organization) · 폰트
  page.tsx          섹션 조립
  globals.css       디자인 토큰 · 공통 프리미티브
  sections.css      섹션별 스타일
  fonts.css         @font-face (자동 생성, 직접 편집하지 말 것)
  api/inquiry/      견적문의 수신 라우트
components/         섹션 컴포넌트 + motion-primitives
lib/content.ts      모든 카피·수치 (문구 수정은 여기서)
lib/images.ts       사진 메타 + blur placeholder (자동 생성)
public/fonts/       Pretendard Variable + IBM Plex Mono (셀프호스팅, 107개 서브셋)
public/images/      야드·설비 사진 (webp)
```

문구·수치 변경은 **`lib/content.ts` 한 곳**에서 끝난다. 연간 처리량처럼 여러 섹션에
반복 등장하는 값은 `COMPANY.throughput` 을 참조하므로 한 번만 고치면 된다.

## 교체가 필요한 자리표시

원본 디자인이 명시적으로 "추후 교체" 로 표시한 항목들.

- **사진 4장** — 현재 AI 생성 이미지. 실제 야드·설비·차량 촬영본으로 교체 (히어로 캡션에
  `PHOTO REQUIRED` 표기 유지 중)
- **약도** — `components/Visit.tsx` 의 자리표시를 실제 지도 이미지 또는 지도 임베드로 교체
- **허가 정보** — 허가번호·유효기간 포함 실제 증서 기준으로 `CERTS` 갱신
- **연락처** — `032-000-0000`, 사업자등록번호, 폐기물처리업 허가번호가 모두 더미
- **거래처 로고** — 현재 텍스트. 로고 제공 시 이미지로 교체
- **도메인** — `layout.tsx` / `robots.ts` / `sitemap.ts` 의 `j-jawon.co.kr` 확인

## 에셋 생성 메모

`public/fonts/`, `app/fonts.css`, `lib/images.ts`, `public/images/` 는 원본 디자인
번들(아티팩트 export)에서 추출·최적화한 결과물이다. 사진은 PNG 17.7MB → WebP 1.3MB.
원본 번들은 리포지토리에 포함하지 않는다(`.gitignore`).
