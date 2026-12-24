'use client';

import { useEffect } from 'react';

/**
 * 안내 페이지의 "견적 문의"처럼 다른 페이지에서 /#inquiry 로 넘어왔을 때 그 자리에 정확히 선다.
 *
 * 브라우저도 주소의 #자리로 내려가 주지만, 첫 화면은 길고(도판이 늦게 자리를 잡는다) 부드러운
 * 스크롤이 켜져 있어 엉뚱한 곳에서 멈출 수 있다. 그래서 화면이 자리를 잡는 동안 몇 번 다시
 * 맞춘다. 사람이 직접 움직이기 시작하면 바로 손을 뗀다.
 */
export function HashJump() {
  useEffect(() => {
    const id = decodeURIComponent(window.location.hash.slice(1));
    if (!id) return;

    let done = false;
    const jump = () => {
      if (done) return;
      // 고정 헤더만큼은 html 의 scroll-padding-top 이 빼 준다.
      document.getElementById(id)?.scrollIntoView({ behavior: 'instant', block: 'start' });
    };
    const stop = () => {
      done = true;
    };

    const timers = [0, 300, 900, 1800].map((ms) => window.setTimeout(jump, ms));
    window.addEventListener('load', jump, { once: true });
    const hands = ['wheel', 'touchstart', 'keydown', 'pointerdown'] as const;
    hands.forEach((ev) => window.addEventListener(ev, stop, { once: true, passive: true }));

    return () => {
      timers.forEach(clearTimeout);
      window.removeEventListener('load', jump);
      hands.forEach((ev) => window.removeEventListener(ev, stop));
    };
  }, []);

  return null;
}
