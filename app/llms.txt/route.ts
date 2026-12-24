import { COMPANY } from '@/lib/content';
import { GUIDES, GUIDE_ORDER } from '@/lib/guides';
import { SITE_URL } from '@/lib/site';

/** AI 검색이 읽는 요약(llms.txt). 화면에 있는 사실만 적는다 — 빌드 때 한 번 만든다. */
export const dynamic = 'force-static';

export function GET() {
  const lines = [
    `# ${COMPANY.nameKo} (${COMPANY.legalEn})`,
    '',
    `> ${COMPANY.foundedYear}년 인천에서 시작한 자원순환 기업. 철스크랩·비철금속·사업장폐기물을 직접 수거하고 직접 가공해 제강사와 실수요처에 공급합니다. ${COMPANY.partner}.`,
    '',
    `- 소재지: ${COMPANY.address}`,
    `- 대표전화: ${COMPANY.tel}`,
    `- 운영 시간: ${COMPANY.hours}`,
    '- 거래 대상: 사업자·기업 물량 (개인 소량 물량은 받지 않습니다)',
    '- 인증: ISO 14001:2015 환경경영시스템, ISO 45001:2018 안전보건경영시스템 ((주)지써티인증원)',
    '',
    '## 안내',
    '',
    ...GUIDE_ORDER.map((k) => `- [${GUIDES[k].tab}](${SITE_URL}/${k}): ${GUIDES[k].desc}`),
    '',
    '## 문의',
    '',
    `- [견적 문의](${SITE_URL}/#inquiry)`,
    '',
  ];
  return new Response(lines.join('\n'), { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
