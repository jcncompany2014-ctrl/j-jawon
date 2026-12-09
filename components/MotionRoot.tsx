'use client';

import { MotionConfig } from 'motion/react';

/**
 * 사이트 전체의 움직임 설정. 사용자가 "동작 줄이기"를 켜 두면 transform·layout 애니메이션은
 * 시작하자마자 끝 상태로 간다. 렌더를 가르지 않으므로 서버 HTML 과 어긋나지 않는다.
 */
export function MotionRoot({ children }: { children: React.ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}
