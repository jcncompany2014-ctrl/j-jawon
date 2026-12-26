# 제이자원(주) 홈페이지

철스크랩·비철금속·폐기물 자원순환 기업 제이자원(주)의 기업 사이트. 첫 화면 한 장 + 안내 여덟 장.

## 안내 페이지

`/scrap` `/nonferrous` `/price` `/weighing` `/demolition` `/waste` `/pickup` `/about` — 구매 담당자가 검색창에 치는 질문에 한 장씩 답한다.

- 글은 전부 `lib/guides.ts` 에 있다. 숫자와 사실은 `lib/content.ts` 와 같아야 한다(한쪽을 고치면 같이 고친다). 허가 번호는 증서를 받기 전까지 "요청 시 제출".
- 화면은 `components/GuideDoc.tsx` + `app/styles/guide.css`, 주소는 `app/[slug]/page.tsx`(여덟 장만 만들고 나머지는 404 → `app/not-found.tsx`).
- 읽는 문서라 움직임이 없다. 로고 모션은 첫 화면(`/`)으로 곧장 들어온 사람에게만 돈다.
- 헤더·바닥은 `home={false}` 로 쓰면 목차가 `/#business` 같은 보통 링크가 된다. 첫 화면은 `HashJump` 가 그 자리에 정확히 세운다.
- 검색용: 장마다 대표 주소(canonical)·제목·설명, 현재 위치·자주 묻는 질문 구조화 데이터, `sitemap.xml` 아홉 주소, AI 검색용 `/llms.txt`.

- **스택** — Next.js 16 (App Router) · React 19 · TypeScript · Motion · 순수 CSS
- **배포** — Vercel. `main` 에 푸시하면 자동 배포된다. `vercel.json` 이 프레임워크를 Next.js 로 고정한다
  (프로젝트가 zip 만 있던 리포에서 임포트돼 프리셋이 "Other" 로 잡혀 있었다 — 지우면 전 페이지 404).

## 개발

```bash
npm install
npm run dev
```

`npm run build` 로 프로덕션 빌드, `npm run typecheck` 로 타입 검사, `npm run lint` 로 ESLint(Next 16 에서 `next lint` 가 없어져 ESLint 를 직접 돌린다).

## 환경변수

`.env.example` 참고. 현재 필요한 값은 하나뿐이다.

| 이름 | 용도 |
| --- | --- |
| `INQUIRY_WEBHOOK_URL` | 견적문의 폼 수신 endpoint (Slack Incoming Webhook, Google Chat, Discord, Make/Zapier, 사내 수신 주소 등) |

> **배포 전 반드시 설정할 것.** 미설정 시 `/api/inquiry` 는 503을 반환하고 폼은
> "지금은 온라인 접수를 받을 수 없습니다 — 전화로 접수해 주세요(대표전화)" 를 노출한다.
> 문의가 조용히 사라지는 것보다 낫다는 판단으로 의도한 동작이다.
>
> 수신 주소로는 사람이 그대로 읽는 요약(`text`)이 간다. Slack·Google Chat 은 `text` 만, Discord 는 `content`,
> 그 밖의 주소에는 `text` 와 칸별 값(`topic`·`company`·`person`·`phone`·`email`·`type`·`message`)이 같이 간다.
> 수신 서비스를 정하면 `lib/content.ts` 의 `PRIVACY.channel` 에 적는다 — 개인정보 처리방침(`/privacy`)에 나온다.
>
> 스팸 방어(`app/api/inquiry/route.ts`): 출처(Origin·Referer) 확인, 숨긴 칸(허니팟), 입력 길이 제한, 같은 곳 10분 5건 제한.
> 횟수 제한은 서버 메모리에만 있어 서버리스에서는 느슨하다 — 확실히 막으려면 Vercel 방화벽 규칙을 켠다.

## 구조

```
app/
  layout.tsx        메타데이터 · JSON-LD(Organization)
  page.tsx          섹션 조립 (구매 담당자가 묻는 순서)
  globals.css       디자인 토큰 · 버튼 · 공통 골격
  sections.css      섹션별 스타일
  fonts.css         @font-face — Pretendard·Plex Mono 는 자동 생성, 맨 끝 DSEG7 만 수기
  api/inquiry/      견적문의 수신 라우트
components/
  YearReadout       히어로 바닥 표제란의 연간 처리량 칸 (모양은 styles/readout.css)
  Hero · Company · Business · Process · Control · Proof · Esg · Inquiry · Visit · Footer
lib/content.ts      모든 카피·수치 (문구 수정은 여기서)
lib/images.ts       사진 크기 + blur placeholder (자동 생성)
public/fonts/       Pretendard Variable · IBM Plex Mono · DSEG7 (숫자판, SIL OFL)
public/images/      사진 10장 (webp)
```

문구·수치 변경은 **`lib/content.ts` 한 곳**에서 끝난다. 연간 처리량처럼 여러 곳에 나오는
값은 `COMPANY.annualTons` 하나를 같이 쓴다.

### 디자인 원칙

- **숫자판이 시그니처다.** 이 업종의 신뢰는 계량대에서 생긴다. 숫자는 로고 빨강, 얼굴은 하는 일에 따라 다르다.
  첫 화면(`.yr`)은 기록이다: 바닥 표제란의 첫 칸에 앉은 고딕 숫자와 열두 달 계단. 계량 화면(`.rdo`)과 사진 속
  계기판은 계기다: 금속 테두리, 어두운 창, 세그먼트 숫자. 나사·유리 반사는 넣지 않는다.
- 색은 야드에서 가져왔다: 냉연 강판(`--steel`) · 아연 도금판(`--zinc`) · 브랜드 마크 파랑(`--jblue`).
- 번호(01–04)는 실제 순서가 있는 곳(처리 과정)에만 단다. 목차·섹션 제목에는 달지 않는다.
- 같은 사진을 두 번 쓰지 않는다. 운송 카드에 사진이 없는 이유다(트럭 사진은 처리 과정에서 쓴다).

## 교체가 필요한 자리표시

- **사진 10장** — 전부 AI 생성 이미지(원본 시안 4장 + Higgsfield 6장). 실제 야드·계량대·설비·차량
  촬영본으로 교체한다. 같은 파일명으로 `public/images/` 에 넣고 `lib/images.ts` 의 blur 값을 다시 만든다.
- **관제 화면** — `components/Control.tsx` 의 수치·차량은 그림용 예시다. 화면 아래에도 그렇게 적혀 있다.
- **허가 정보** — 종합재활용업·수집운반업·지정폐기물 허가는 시안에 적힌 대로이고 증서를 못 봤다. 실제 증서 기준으로 `CERTS` 갱신.
  ISO 14001:2015 · ISO 45001:2018 은 본사 인증패 사진(2026-12-25 회사 제공)으로 확인했다 — 번호·유효기간은 인증서를 받으면 적는다. ISO 9001 은 시안대로 "준비중".
- **실물 사진** — 지금은 인증패 한 장(`public/images/iso-plaques.jpg`, `/about` 에 씀)뿐이다. 회사가 준 사진은 새로 저장해 위치 기록을 지우고 올린다.
- **연락처** — 2026-12-15 실제 값으로 교체(`COMPANY`). 대표전화·팩스·이메일·신고번호는 회사 확인이 남았다.
- **거래처** — 지금은 업종명. 로고와 실명은 계약 관계 확인 후.
- **지도** — 구글 지도 임베드가 `COMPANY.address` 로 위치를 찾는다. 주소가 바뀌면 그 값만 고친다.
- **도메인** — `j-jawon.com`. 2026-12-26 연결. 등록은 HOSTING.KR, 네임서버와 DNS 값은 Vercel. 빌드 때 `next.config.mjs` 가 이 주소가 열리는지 보고, 안 열리면 `j-jawon.vercel.app` 을 사이트 주소로 쓴다.

## 에셋 메모

`public/fonts/`, `app/fonts.css` 의 Pretendard·Plex Mono 와 사진 4장(yard·grapple·processing·trucks)은
원본 디자인 번들(아티팩트 export)에서 추출했고, 나머지 사진 6장은 Higgsfield(gpt_image_2)로 생성했다.
원본 번들은 리포지토리에 포함하지 않는다(`.gitignore`).
