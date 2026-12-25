'use client';

import type { InquiryTopic } from '@/lib/content';

/**
 * 문의 양식으로 가는 링크. 누르면 그 주제를 골라 둔 채 양식이 열린다
 * (Inquiry 가 window 의 'jj:inquiry' 신호를 듣는다).
 * 자바스크립트가 안 돌면 그냥 #inquiry 로 간다 — 주제는 양식 맨 위에서 고를 수 있다.
 */
export function InquiryLink({
  topic,
  className,
  children,
}: {
  topic: InquiryTopic;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <a
      href="#inquiry"
      className={className}
      onClick={() => window.dispatchEvent(new CustomEvent('jj:inquiry', { detail: { topic } }))}
    >
      {children}
    </a>
  );
}
