/**
 * 문의 양식(components/Inquiry.tsx)과 수신 라우트(app/api/inquiry/route.ts)가 같이 쓰는 약속.
 * 화면의 입력 길이 제한과 서버의 검사가 같은 숫자를 본다.
 */

/** 칸마다 받을 수 있는 글자 수. 넘으면 서버가 잘라서 받지 않고 돌려보낸다(400). */
export const INQUIRY_LIMITS = {
  company: 100,
  person: 100,
  phone: 40,
  email: 200,
  /** 고른 품목 이름을 이은 글. 여섯 개를 다 골라도 80자 안쪽이다. */
  type: 200,
  /** 화면의 메모 칸 */
  notes: 2000,
  /** 물량·주기·메모를 합친 글 */
  message: 3000,
} as const;

/** 요청 본문 전체 크기(바이트). 이보다 크면 읽지 않고 돌려보낸다(413). */
export const INQUIRY_MAX_BYTES = 16_000;

/**
 * 사람 눈에는 안 보이는 칸(허니팟)의 이름. 자동 프로그램은 칸을 다 채우는 경우가 많다 —
 * 이 칸에 값이 있으면 전달하지 않는다. 브라우저의 자동 채우기가 건드리지 않게, 주소·전화·홈페이지처럼
 * 자동 채우기가 아는 이름은 피했다.
 */
export const INQUIRY_TRAP = 'confirm_note';
