/**
 * 사이트의 모든 문구와 수치. 고칠 일이 있으면 이 파일만 본다.
 *
 * 수치는 원본 시안에 회사가 적은 값만 쓴다. 새로 지어낸 실적·인증은 없다 —
 * 공개 기업 사이트에서 틀린 숫자는 한 번 걸리면 나머지 숫자까지 같이 의심받는다.
 */

export const COMPANY = {
  /** 로고·법인 등기와 같은 순서 — (주)가 뒤에 온다 */
  nameKo: '제이자원(주)',
  legalKo: '제이자원주식회사',
  shortKo: '제이자원',
  /** 영문 표기는 공식 로고(2026-01) 워드마크를 따른다 */
  nameEn: 'J Resources',
  legalEn: 'J RESOURCES CO., LTD.',
  founded: '1998.09.11',
  foundedYear: 1998,
  ceo: '정대국',
  /** 2026-07-01 행정구역 개편으로 서구 → 서해구. 도로명과 건물번호는 그대로다. */
  address: '인천광역시 서해구 봉수대로 245',
  postalCode: '22844',
  kakaoPlace: 'https://place.map.kakao.com/8514275',
  tel: '032-579-5700',
  fax: '032-579-0131',
  email: 'j2jawon2@naver.com',
  hours: '월~토 07:30 – 17:00 · 긴급 반출 상시',
  /** 연간 처리량(톤). 히어로 숫자판과 본문 수치가 이 값을 함께 쓴다. */
  annualTons: 360_000,
  staff: 40,
  revenueEok: 1500,
  vehicles: 30,
  partner: '현대제철 협력사',
  bizNo: '137-81-20888',
  /** 폐기물처리(재활용) 신고 번호. 허가가 아니라 신고다 — 화면에서도 '신고'라고 적는다. */
  reportNo: '제2025-4호',
} as const;

/**
 * 섹션 순서와 같다. 번호는 달지 않는다 — 목차는 순서가 의미를 갖는 목록이 아니다.
 * en 은 폰 메뉴에서 큰 한국어 옆에 붙는 작은 도면 라벨.
 */
export const NAV = [
  { id: 'business', label: '사업', en: 'BUSINESS' },
  { id: 'process', label: '공정', en: 'PROCESS' },
  { id: 'control', label: '관제', en: 'CONTROL' },
  { id: 'proof', label: '허가·실적', en: 'PERMITS' },
  { id: 'esg', label: 'ESG', en: 'ESG' },
  { id: 'visit', label: '오시는 길', en: 'LOCATION' },
] as const;

/**
 * 발생처에서 제강사까지 — 실제로 이 순서로 일어나므로 번호를 단다.
 * 이 사이트의 주장("중간 유통 없이 전 과정을 직접")을 가장 직접적으로 보여주는 섹션.
 *
 * chip 은 사진 위에 찍히는 상태 표시(그 단계가 끝났을 때 화면에 남는 기록), node 는 아래
 * 흐름선(고철 IN → 원료 OUT)의 지점 이름이다. 02 의 무게는 계량대 사진 속 계기판 값과 같은
 * 예시값이며, 화면에서도 "예시 계량값"으로 밝힌다.
 */
export const PROCESS = [
  {
    no: '01',
    key: 'trucks',
    title: '수거',
    line: '직영 차량이 발생처에서 직접 싣습니다.',
    desc: '암롤·카고·트레일러를 자체 운영해 배차를 우리가 통제합니다. 긴급 반출과 야간·주말 물량도 외부 용차 없이 대응합니다.',
    spec: ['직영 차량 30대+', '암롤 · 카고 · 트레일러'],
    chip: '배차 확정 ✓',
    node: '발생처',
  },
  {
    no: '02',
    key: 'weighbridge',
    title: '계량',
    line: '모든 차량은 전자계량대를 지납니다.',
    desc: '들어올 때 총중량, 나갈 때 공차중량을 찍어 실중량을 확정합니다. 계량 기록은 전량 보관하고, 증빙은 요청 당일 제출합니다.',
    spec: ['반입 · 반출 전량 기록', '계량표 당일 제출'],
    chip: '실중량 24,380 kg',
    node: '계량대',
  },
  {
    no: '03',
    key: 'processing',
    title: '가공',
    line: '등급을 가르고 제강사 규격으로 자릅니다.',
    desc: '중량·경량·선반설 등 등급별로 선별한 뒤 절단·압축해 적재 효율과 투입 규격을 맞춥니다. 등급 판정 기준은 발생처와 공유합니다.',
    spec: ['등급별 선별', '절단 · 압축 라인'],
    chip: '선별·절단 진행',
    node: '가공장',
  },
  {
    no: '04',
    key: 'eaf',
    title: '납품',
    line: '제강사 전기로에 원료로 들어갑니다.',
    desc: '가공한 철스크랩은 제강사 전기로에서 다시 철이 됩니다. 물량이 출렁이는 구간에서도 납기를 지켜 온 것이 협력사 관계의 근거입니다.',
    spec: ['현대제철 협력사', '정기 납품'],
    chip: '현대제철 전기로 입고 ✓',
    node: '전기로',
  },
] as const;

export type PhotoKey =
  | 'yard' | 'grapple' | 'processing' | 'trucks'
  | 'weighbridge' | 'eaf' | 'nonferrous' | 'waste' | 'byproduct' | 'demolition'
  // 리디자인 2차에서 추가: 야드 항공 · 선반설 접사 · 현장 인력 · 전자석 크레인
  | 'aerial' | 'turnings' | 'crew' | 'magnet';

export const BUSINESS: {
  key: string;
  photo: PhotoKey | null;
  title: string;
  en: string;
  desc: string;
  tags: readonly string[];
}[] = [
  {
    key: 'steel',
    photo: 'grapple',
    title: '철스크랩 수집·가공',
    en: 'STEEL SCRAP',
    desc: '등급별로 선별하고 절단·압축해 제강사 투입 규격에 맞춰 공급합니다. 등급 판정 기준과 계량 기록은 발생처와 공유합니다.',
    tags: ['등급별 선별', '절단·압축', '제강사 직납'],
  },
  {
    key: 'nonferrous',
    photo: 'nonferrous',
    title: '비철금속',
    en: 'NON-FERROUS',
    desc: '구리·알루미늄·황동·스테인리스를 성분과 순도 기준으로 분류해 국내 실수요처와 해외 바이어에 공급합니다.',
    tags: ['구리', '알루미늄', '황동·STS'],
  },
  {
    key: 'waste',
    photo: 'waste',
    title: '폐기물 처리·재활용',
    en: 'WASTE',
    desc: '사업장·지정폐기물을 허가 범위 안에서 수집·운반부터 재활용까지 일괄 처리하고, 처리 실적을 문서로 남겨 발주처의 법적 리스크를 막습니다.',
    tags: ['사업장폐기물', '지정폐기물', '실적 증빙'],
  },
  {
    key: 'byproduct',
    photo: 'byproduct',
    title: '산업 부산물 재자원화',
    en: 'BY-PRODUCT',
    desc: '슬래그·더스트·분진 같은 공정 부산물을 회수·선별해 다시 원료로 쓰는 방법을 설계합니다.',
    tags: ['부산물 회수', '원료화', '스킴 설계'],
  },
  {
    key: 'demolition',
    photo: 'demolition',
    title: '공장 철거·설비 매입',
    en: 'DEMOLITION',
    desc: '멈춘 라인의 설비 평가부터 해체·반출·부지 정리까지 맡고, 회수한 자원 가치를 매입가로 상계 정산합니다.',
    tags: ['설비 평가', '해체·반출', '상계 정산'],
  },
  {
    key: 'logistics',
    photo: null,
    title: '운송·물류',
    en: 'LOGISTICS',
    desc: '직영 차량으로 야드 배차를 직접 통제합니다. 긴급 반출과 야간·주말 물량도 자체 인력으로 움직입니다.',
    tags: ['직영 차량 30대+', '긴급 배차', '야간 대응'],
  },
];

/** 회사 개요 표제란. 값은 짧게, 덧붙일 말은 note 로 — 칸 안에서 값이 먼저 읽히게. */
export const PROFILE: readonly { k: string; v: string; note?: string }[] = [
  { k: '설립', v: '1998년 9월 11일' },
  { k: '소재지', v: COMPANY.address },
  { k: '주요 관계', v: '현대제철 협력사' },
  { k: '대표자', v: COMPANY.ceo },
  { k: '업종', v: '고철 가공처리', note: '고철 · 비철 · 합성수지 도소매' },
  { k: '압축 처리능력', v: '1일 500톤', note: '압축시설 300kW · 보관시설 6,120m³' },
  { k: '연평균 매출', v: '1,500억 원 이상' },
  { k: '연 처리량', v: '약 36만 톤', note: '철스크랩 · 비철 · 폐기물 합산' },
  { k: '임직원', v: '40명', note: '수거 · 계량 · 가공 · 운송 · 정산 직영' },
];

export const HISTORY = [
  { year: '1998', items: ['제이자원(주) 설립, 인천에서 철스크랩 수집 시작'] },
  { year: '2005', items: ['비철금속(구리·알루미늄) 취급 확대', '자체 운송 차량 도입, 직영 물류 체계 구축'] },
  { year: '2011', items: ['사업장폐기물 수집·운반 및 재활용 진출', '인천 야드 확장, 계량·선별 라인 증설'] },
  { year: '2016', items: ['현대제철 협력사 등록', '산업 부산물 재자원화 본격화'] },
  { year: '2020', items: ['공장 철거·설비 매입 사업부 신설', '전자계량·반출 이력 관리 체계 도입'] },
  { year: '2024', items: ['연 처리량 36만 톤, 연매출 1,500억 원대 진입'] },
  { year: '2026', items: ['고객사 자원순환·CO₂ 감축 리포트 정기 발행'] },
] as const;

/**
 * 허가·신고·등록 표제란. no 는 증서 사본을 받으면 그대로 옮겨 적는다 — 비어 있으면 화면에
 * "요청 시 제출"이라고 적는다. 번호를 지어 넣지 않는다.
 */
export const CERTS: readonly {
  name: string;
  org: string;
  status: '보유' | '신고' | '등록' | '인증' | '완비' | '준비중';
  no: string | null;
}[] = [
  { name: '폐기물처리(재활용) 신고', org: '관할 구청', status: '신고', no: COMPANY.reportNo },
  { name: '폐기물 종합재활용업 허가', org: '관할 지방자치단체', status: '보유', no: null },
  { name: '폐기물 수집·운반업 허가', org: '관할 지방자치단체', status: '보유', no: null },
  { name: '지정폐기물 처리 허가', org: '한강유역환경청', status: '보유', no: null },
  { name: '현대제철 협력사 등록', org: '현대제철㈜', status: '등록', no: null },
  { name: '사업자등록 · 법인등기', org: '국세청 · 법원', status: '완비', no: COMPANY.bizNo },
  // ISO 두 건은 본사에 걸린 인증패(2026-12 사진)로 확인. 인증서 번호·유효기간은 패에 없어 적지 않는다.
  { name: 'ISO 14001:2015 환경경영시스템', org: '(주)지써티인증원', status: '인증', no: null },
  { name: 'ISO 45001:2018 안전보건경영시스템', org: '(주)지써티인증원', status: '인증', no: null },
  { name: 'ISO 9001', org: '인증기관', status: '준비중', no: null },
];

export const RECORDS = [
  {
    tag: '협력 공급',
    title: '현대제철 협력사 정기 납품',
    desc: '제강 원료용 철스크랩을 등급 규격에 맞춰 정기 납품하며, 물량이 출렁이는 구간에서도 납기를 지켜 왔습니다.',
  },
  {
    tag: '정기 반출',
    title: '대기업 제조 사업장 월 단위 반출',
    desc: '공정에서 나오는 스크랩·부산물을 월 단위 계약으로 반출하고, 계량·정산 데이터를 구매팀 양식에 맞춰 제출합니다.',
  },
  {
    tag: '철거',
    title: '가동 중단 공장 철거·설비 매입',
    desc: '라인 해체부터 부지 인도까지 한 회사가 책임지고 끝낸 실적이 있습니다.',
  },
] as const;

/** 로고 제공 전까지는 업종만 적는다. 실명은 계약 관계 확인 후. */
export const CLIENTS = [
  '현대제철',
  '대기업 제조사',
  '건설 · 플랜트 발주처',
  '지자체 사업장',
  '해외 수출 바이어',
  '협력 재활용업체',
] as const;

/**
 * CO₂ 환산 근거. 철스크랩 1톤을 전기로에 넣으면 철광석 기반 대비 약 1.5톤 절감.
 * ESG 첫 수치(54만 tCO₂)는 연 처리량 36만 톤 × 1.5 로 나온 값이다 — 둘을 같이 고친다.
 */
export const ESG_CO2_PER_TON = 1.5;

/**
 * 자원순환 고리 — 시계 방향으로 이 순서대로 돈다. mine 은 제이자원이 직접 맡는 구간
 * (수거·계량 → 선별·가공)이라 고리에서 진하게 그린다. 새 수치는 넣지 않는다.
 */
export const ESG_LOOP = [
  { label: '제조사 공정 스크랩', mine: false },
  { label: '제이자원 수거·계량', mine: true },
  { label: '선별·가공', mine: true },
  { label: '현대제철 전기로', mine: false },
  { label: '철강재', mine: false },
] as const;

export const ESG = [
  { value: 54, unit: '만 tCO₂', label: '연간 CO₂ 감축 기여 추정', note: '철스크랩 1톤을 전기로에 넣으면 철광석 대비 약 1.5톤 절감 — 36만 톤 기준 환산' },
  { value: 36, unit: '만 톤', label: '연간 재자원화 물량', note: '매립·소각 대신 원료로 되돌린 양' },
  { value: 99, unit: '%', label: '금속 재활용률', note: '수거한 금속 중 원료로 다시 들어가는 비율' },
  { value: 100, unit: '%', label: '반출 이력 기록', note: '계량 · 운반 · 처리 전 구간 데이터 보관' },
] as const;

export const CONTACT_INFO = [
  { k: '대표전화', v: COMPANY.tel, href: `tel:${COMPANY.tel.replace(/-/g, '')}` },
  { k: '이메일', v: COMPANY.email, href: `mailto:${COMPANY.email}` },
  { k: '팩스', v: COMPANY.fax },
  { k: '운영시간', v: COMPANY.hours },
] as const;

/**
 * 견적 문의 1단계 — 품목(여러 개 선택). type 은 API 로 보내는 문의 유형, photo 는 카드 사진.
 * 2단계의 물량·주기 선택지도 여기서 정한다. 가격·예상 견적은 화면에서 계산하지 않는다.
 */
export const INQUIRY_TYPES: readonly {
  key: string;
  label: string;
  en: string;
  type: string;
  photo: PhotoKey | null;
  hint?: string;
}[] = [
  { key: 'steel', label: '철스크랩', en: 'STEEL SCRAP', type: '철스크랩 반출', photo: 'grapple' },
  { key: 'nonferrous', label: '비철금속', en: 'NON-FERROUS', type: '비철금속 매각', photo: 'nonferrous' },
  { key: 'waste', label: '폐기물', en: 'WASTE', type: '폐기물 처리', photo: 'waste' },
  { key: 'demolition', label: '철거·설비', en: 'DEMOLITION', type: '공장 철거·설비 매입', photo: 'demolition' },
  { key: 'byproduct', label: '부산물', en: 'BY-PRODUCT', type: '산업 부산물', photo: 'byproduct' },
  { key: 'etc', label: '기타', en: 'OTHER', type: '기타', photo: null, hint: '해외 수출 · 복합 품목' },
];

/** 2단계 — 예상 물량(톤). 구간을 고르는 것이지 견적이 아니다. */
export const INQUIRY_VOLUMES = [
  { key: '50', label: '~50' },
  { key: '100', label: '100' },
  { key: '300', label: '300' },
  { key: '500', label: '500' },
  { key: '1000', label: '1,000+' },
] as const;

/** 2단계 — 반출 주기. 일회성을 고르면 물량은 "총 물량"으로 읽는다. */
export const INQUIRY_CYCLES = [
  { key: 'weekly', label: '매주' },
  { key: 'monthly', label: '매월' },
  { key: 'irregular', label: '발생할 때마다' },
  { key: 'once', label: '일회성' },
] as const;

export const ACCESS = [
  { k: '자가용', v: '경인고속도로 서인천IC에서 약 10분, 봉수대로 진입' },
  { k: '대형 차량', v: '야드 안 진입·회차 가능, 계량대 바로 옆 배차' },
  { k: '방문 상담', v: '미리 연락 주시면 담당자가 야드를 같이 돌며 안내합니다' },
  { k: '주차', v: '방문 차량 전용 구역 운영' },
  { k: '옛 주소', v: '내비에 안 나오면 ‘인천 서구 봉수대로 245’로 찾으세요. 2026년 7월 서해구로 바뀌었습니다' },
] as const;

export const JOBS = [
  { title: '야드 선별·가공', meta: '인천 서해구 본사 야드 · 경력 무관', type: '정규직' },
  { title: '대형 차량 운전 (암롤·카고)', meta: '1종 대형 필수 · 경력 우대', type: '정규직' },
  { title: '영업 (제조사·플랜트)', meta: 'B2B 영업 3년 이상', type: '정규직' },
  { title: '환경·허가 관리', meta: '폐기물 관련 법규 이해자 우대', type: '정규직' },
] as const;
