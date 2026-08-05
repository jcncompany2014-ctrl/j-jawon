export const COMPANY = {
  nameKo: '(주)제이자원',
  nameEn: 'J-JAWON RESOURCES',
  legalEn: 'J-JAWON RESOURCES CO., LTD.',
  founded: '1998.09.11',
  address: '인천광역시 서구 봉수대로 245',
  tel: '032-000-0000',
  salesEmail: 'sales@j-jawon.co.kr',
  recruitEmail: 'recruit@j-jawon.co.kr',
  hours: '평일 08:00 – 18:00 (긴급 반출 상시)',
  /** 연간 처리량(만 톤). 통계·설비 수치가 이 값을 참조한다. */
  throughput: 36,
} as const;

export const NAV = [
  { no: '01', id: 'company', label: '회사' },
  { no: '02', id: 'business', label: '사업' },
  { no: '03', id: 'facility', label: '설비' },
  { no: '04', id: 'license', label: '허가' },
  { no: '05', id: 'esg', label: 'ESG' },
  { no: '06', id: 'record', label: '실적' },
  { no: '07', id: 'visit', label: '약도' },
] as const;

/** 헤더 아래 흐르는 키워드 띠. */
export const TICKER = [
  '철스크랩 수집·가공',
  '비철금속',
  '사업장·지정폐기물',
  '산업 부산물 재자원화',
  '공장 철거·설비 매입',
  '직영 운송·물류',
  '현대제철 협력사',
  '연 36만 톤',
] as const;

export const STATS = [
  { code: 'A. THROUGHPUT', value: COMPANY.throughput, suffix: '만', unit: '톤/년', label: '연간 자원 처리량' },
  { code: 'B. REVENUE', value: 1500, suffix: '', unit: '억+', label: '연평균 매출액' },
  { code: 'C. SINCE', value: 1998, suffix: '', unit: '· 28년', label: '설립 및 업력', raw: true },
  { code: 'D. STAFF', value: 40, suffix: '', unit: '명', label: '임직원 (직영 운영)' },
] as const;

export const PRINCIPLES = [
  { no: '01', text: '중간 유통 없이 발생처에서 직접 수거, 직접 가공' },
  { no: '02', text: '전자계량대 기준 계량 · 반출 이력 전량 보관' },
  { no: '03', text: '정해진 날짜에 정산, 증빙은 요청 당일 제출' },
] as const;

export const PROFILE = [
  { k: '상호', v: '(주)제이자원 / J-JAWON RESOURCES CO., LTD.' },
  { k: '설립일', v: '1998. 09. 11.' },
  { k: '소재지', v: '인천광역시 서구 봉수대로 245' },
  { k: '연평균 매출', v: '1,500억 원 이상' },
  { k: '연 처리량', v: '철스크랩·비철금속 등 약 36만 톤' },
  { k: '임직원', v: '40명 (수거·가공·운송·정산 직영)' },
  { k: '주요 관계', v: '현대제철 협력사' },
  {
    k: '사업 범위',
    v: '철스크랩 / 비철금속 / 지정·사업장폐기물 / 부산물 재자원화 / 철거·설비매입 / 운송',
  },
] as const;

export const HISTORY = [
  { year: '1998', items: ['(주)제이자원 설립, 인천 기반 철스크랩 수집 개시'] },
  {
    year: '2005',
    items: ['비철금속(구리·알루미늄) 취급 확대', '자체 운송 차량 도입, 직영 물류 체계 구축'],
  },
  {
    year: '2011',
    items: ['사업장폐기물 수집·운반 및 재활용 사업 진출', '인천 야드 확장, 계량·선별 라인 증설'],
  },
  { year: '2016', items: ['현대제철 협력사 등록', '산업 부산물 재자원화 사업 본격화'] },
  {
    year: '2020',
    items: ['공장 철거·설비 매입 사업부 신설', '전자계량 및 반출 이력 관리 체계 도입'],
  },
  { year: '2024', items: ['연 처리량 36만 톤 달성, 연매출 1,500억 원대 진입'] },
  { year: '2026', items: ['고객사 자원순환·CO₂ 감축 리포트 정기 발행 운영'] },
] as const;

export const BUSINESS = [
  {
    no: '01',
    en: 'STEEL SCRAP',
    title: '철스크랩 수집·가공',
    desc: '중량·경량·선반설 등 등급별 선별과 절단·압축 가공을 거쳐 제강사 투입 규격에 맞춰 공급합니다. 등급 판정 기준과 계량 기록은 발생처와 공유합니다.',
    tags: ['등급별 선별', '절단·압축', '제강사 직납'],
  },
  {
    no: '02',
    en: 'NON-FERROUS',
    title: '비철금속 취급',
    desc: '구리·알루미늄·황동·스테인리스 등 비철 스크랩을 성분·순도 기준으로 분류해 국내 실수요처 및 해외 바이어에 공급합니다.',
    tags: ['구리', '알루미늄', '황동·STS'],
  },
  {
    no: '03',
    en: 'WASTE',
    title: '폐기물 처리·재활용',
    desc: '사업장·지정폐기물의 수집·운반부터 재활용 처리까지 허가 범위 내에서 일괄 수행하고, 처리 실적을 문서로 관리해 발주처의 법적 리스크를 차단합니다.',
    tags: ['사업장폐기물', '지정폐기물', '실적 증빙'],
  },
  {
    no: '04',
    en: 'BY-PRODUCT',
    title: '산업 부산물 재자원화',
    desc: '슬래그·더스트·스크랩 분진 등 공정 부산물을 회수·선별해 원료로 되돌리는 재자원화 스킴을 설계합니다.',
    tags: ['부산물 회수', '원료화', '스킴 설계'],
  },
  {
    no: '05',
    en: 'DEMOLITION',
    title: '공장 철거·설비 매입',
    desc: '가동 중단 라인의 설비 평가부터 해체·반출·부지 정리까지 수행하고, 회수 자원 가치를 반영해 매입가로 상계 정산합니다.',
    tags: ['설비 평가', '해체·반출', '상계 정산'],
  },
  {
    no: '06',
    en: 'LOGISTICS',
    title: '운송·물류',
    desc: '암롤·카고·트레일러 등 직영 차량으로 야드 배차를 직접 통제합니다. 긴급 반출과 야간·주말 물량도 자체 인력으로 대응합니다.',
    tags: ['직영 차량', '긴급 배차', '야간 대응'],
  },
] as const;

export const FACILITY = [
  { label: '연간 처리 능력', value: `${COMPANY.throughput}만`, unit: '톤', note: '철스크랩·비철·폐기물 합산' },
  { label: '야드 규모', value: '대형', unit: 'YARD', note: '인천 서구 본사 야드 · 실측 후 표기' },
  { label: '보유 차량', value: '30', unit: '대+', note: '암롤·카고·트레일러 직영' },
  { label: '중장비', value: '집게차', unit: '· 크레인', note: '상하차·선별 전용 상시 배치' },
  { label: '계량 설비', value: '전자', unit: '계량대', note: '반입·반출 데이터 실시간 기록' },
  { label: '가공 라인', value: '절단', unit: '· 압축', note: '규격 절단 및 압축으로 적재 효율 확보' },
] as const;

export const CERTS = [
  { name: '폐기물 종합재활용업 허가', org: '관할 지방자치단체', status: '보유' },
  { name: '폐기물 수집·운반업 허가', org: '관할 지방자치단체', status: '보유' },
  { name: '지정폐기물 처리 허가', org: '한강유역환경청', status: '보유' },
  { name: '현대제철 협력사 등록', org: '현대제철㈜', status: '등록' },
  { name: '사업자등록 / 법인등기', org: '국세청 · 법원', status: '완비' },
  { name: 'ISO 9001 / 14001', org: '인증기관', status: '준비중' },
] as const;

export const ESG = [
  {
    value: 54,
    unit: '만 tCO₂',
    label: '연간 CO₂ 감축 기여 추정',
    note: '철스크랩 1톤 재투입 시 약 1.5tCO₂ 절감 환산',
  },
  { value: 36, unit: '만 톤', label: '연간 재자원화 물량', note: '매립·소각 대신 원료로 되돌린 자원량' },
  { value: 99, unit: '%', label: '금속 자원 재활용률', note: '수집 금속류 중 원료로 재투입되는 비율' },
  { value: 100, unit: '%', label: '반출 이력 기록', note: '계량·운반·처리 전 구간 데이터 보관' },
] as const;

export const RECORDS = [
  {
    tag: 'PARTNERSHIP',
    title: '현대제철 협력사 공급',
    desc: '제강 원료용 철스크랩을 등급 규격에 맞춰 정기 납품하며, 물량 변동 구간에서도 납기 준수 실적을 유지하고 있습니다.',
  },
  {
    tag: 'MANUFACTURING',
    title: '대기업 제조 사업장 정기 반출',
    desc: '공정 발생 스크랩·부산물을 월 단위 계약으로 반출하고, 계량·정산 데이터를 구매팀 포맷에 맞춰 제출합니다.',
  },
  {
    tag: 'DEMOLITION',
    title: '가동 중단 공장 철거·설비 매입',
    desc: '라인 해체부터 부지 인도까지 단일 책임으로 수행한 프로젝트 실적을 보유합니다.',
  },
] as const;

export const CLIENTS = [
  '현대제철',
  '대기업 제조사 A',
  '건설·플랜트 발주처 B',
  '지자체 사업장 C',
  '해외 수출 바이어 D',
  '협력 재활용업체 E',
] as const;

export const CONTACT_INFO = [
  { k: '대표전화', v: COMPANY.tel },
  { k: '영업 문의', v: COMPANY.salesEmail },
  { k: '주소', v: COMPANY.address },
  { k: '운영시간', v: COMPANY.hours },
] as const;

export const INQUIRY_TYPES = [
  '철스크랩 정기 반출',
  '비철금속 매각',
  '폐기물 처리',
  '공장 철거·설비 매입',
  '해외 수출',
  '기타',
] as const;

export const ACCESS = [
  { k: '자가용', v: '경인고속도로 서인천IC에서 약 10분, 봉수대로 진입' },
  { k: '대형 차량', v: '야드 내 진입·회차 가능, 계량대 인접 배차' },
  { k: '방문 상담', v: '사전 연락 시 담당자 동행 야드 견학 가능' },
  { k: '주차', v: '방문 차량 별도 주차 구역 운영' },
] as const;

export const JOBS = [
  { title: '야드 선별·가공 인력', meta: '인천 서구 본사 야드 · 경력무관', type: '정규직' },
  { title: '대형 차량 운전 (암롤·카고)', meta: '1종 대형 필수 · 경력 우대', type: '정규직' },
  { title: '영업 담당 (제조사·플랜트)', meta: 'B2B 영업 경력 3년 이상', type: '정규직' },
  { title: '환경·허가 관리', meta: '폐기물 관련 법규 이해자 우대', type: '정규직' },
] as const;
