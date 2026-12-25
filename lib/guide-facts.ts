import { COMPANY, FIGURES } from './content';
import { GUIDES } from './guides';

/**
 * 안내 페이지의 글(lib/guides.ts)이 회사 값(lib/content.ts)과 어긋나면 빌드를 멈춘다.
 * 글은 사람이 손으로 쓴 문장이라 숫자가 문장 속에 박혀 있다 — 한쪽만 고치고 잊는 일을 여기서 잡는다.
 * 안내 페이지를 만들 때(app/[slug]/page.tsx 의 generateStaticParams) 한 번 돈다.
 */
export function assertGuideFacts() {
  const text = JSON.stringify(GUIDES);
  const problems: string[] = [];

  // 글 어딘가에 반드시 이 값 그대로 있어야 한다.
  const must: [string, string][] = [
    ['대표전화', COMPANY.tel],
    ['사업자등록번호', COMPANY.bizNo],
    ['신고 번호', COMPANY.reportNo],
    ['주소', COMPANY.address],
    ['설립일', COMPANY.foundedKo],
    ['임직원 수', FIGURES.staff],
    ['연간 처리량', FIGURES.annual],
    ['운영 시간', `${COMPANY.open.opens}`],
  ];
  for (const [what, value] of must) {
    if (!text.includes(value)) problems.push(`${what}(${value})이 안내 글에 없습니다 — content.ts 와 다른 값이 적혀 있을 수 있습니다.`);
  }

  // 회사 것이 아닌 전화번호가 섞이면 안 된다.
  const phones = new Set(text.match(/0\d{1,2}-\d{3,4}-\d{4}/g) ?? []);
  for (const p of phones) {
    if (p !== COMPANY.tel && p !== COMPANY.fax) problems.push(`회사 번호가 아닌 전화번호가 있습니다: ${p}`);
  }

  // 회사 이름은 "제이자원(주)" — (주)가 뒤에 온다.
  for (const bad of ['(주)제이자원', '㈜']) {
    if (text.includes(bad)) problems.push(`표기 "${bad}" 를 쓰지 않습니다. "${COMPANY.nameKo}"·"현대제철(주)" 처럼 적습니다.`);
  }

  // 방문 수거 지역은 단정하지 않는다(회사가 확인해 준 범위가 없다).
  if (text.includes('전국')) problems.push('"전국"이라고 단정한 문장이 있습니다. 방문 수거 지역은 "문의"로 적습니다.');

  if (problems.length) {
    throw new Error(`안내 글(lib/guides.ts)이 회사 값(lib/content.ts)과 어긋납니다:\n- ${problems.join('\n- ')}`);
  }
}
