'use client';

import { useEffect } from 'react';

/**
 * 인쇄할 때 접혀 있는 "자주 묻는 질문"의 답을 모두 편다. 인쇄가 끝나면 원래대로 접는다.
 * 요즘 브라우저는 guide.css 의 인쇄 규칙(details::details-content)만으로 답이 찍히고,
 * 그 규칙을 모르는 브라우저를 위해 여기서 한 번 더 편다. 화면에는 아무것도 그리지 않는다.
 */
export function PrintOpen({ selector }: { selector: string }) {
  useEffect(() => {
    let closed: HTMLDetailsElement[] = [];
    const before = () => {
      closed = [...document.querySelectorAll<HTMLDetailsElement>(selector)].filter((d) => !d.open);
      for (const d of closed) d.open = true;
    };
    const after = () => {
      for (const d of closed) d.open = false;
      closed = [];
    };
    window.addEventListener('beforeprint', before);
    window.addEventListener('afterprint', after);
    return () => {
      window.removeEventListener('beforeprint', before);
      window.removeEventListener('afterprint', after);
    };
  }, [selector]);
  return null;
}
