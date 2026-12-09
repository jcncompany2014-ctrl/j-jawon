'use client';

import { useEffect } from 'react';
import Lenis from 'lenis';

/**
 * 관성 스크롤. 스크롤 위치 자체는 브라우저 것을 그대로 쓰므로 motion 의 useScroll,
 * IntersectionObserver, 앵커 링크(#inquiry 등)가 모두 그대로 동작한다.
 *
 * 동작 줄이기 설정이면 켜지 않는다. 터치 기기도 기본 스크롤을 쓴다 — 폰에서 관성을
 * 덮어쓰면 손에 익은 감각과 어긋난다.
 */
export function SmoothScroll() {
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const lenis = new Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      // 앵커 링크도 같은 관성으로. 고정 헤더 높이는 html 의 scroll-padding-top 이 이미 빼 준다 —
      // 여기서 또 빼면 두 번 빠져 섹션 위 130px 쯤에서 멈춘다.
      anchors: true,
    });

    let raf = 0;
    const loop = (time: number) => {
      lenis.raf(time);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);

    // 폰 메뉴처럼 스크롤을 잠가야 하는 곳에서 쓰도록 전역에 둔다.
    (window as unknown as { __lenis?: Lenis }).__lenis = lenis;

    return () => {
      cancelAnimationFrame(raf);
      lenis.destroy();
      delete (window as unknown as { __lenis?: Lenis }).__lenis;
    };
  }, []);

  return null;
}
