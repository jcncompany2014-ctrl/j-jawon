'use client';

import { useEffect, useRef, useState } from 'react';
import { COMPANY, NAV } from '@/lib/content';
import { Emblem, WordmarkKo } from './BrandLogo';

/**
 * 히어로 위에서는 투명하게 떠 있다가, 히어로 아래 끝이 헤더를 지나면 바탕을 깐다.
 *
 * 데스크톱: 같은 폭의 칸 여섯 개(도면 표제란처럼). 지금 읽는 섹션 아래로 막대 하나가 미끄러진다 —
 *   칸 폭이 같아서 위치 계산 없이 CSS 변수(--i) 하나로 정확히 맞는다.
 * 폰: 목차를 접고 '견적 문의'만 남긴다. 대신 이름 옆에 지금 섹션을 작게 띄운다.
 *   메뉴는 화면 전체를 덮는 시트 — 큰 한국어 목차, 전화 버튼, 주소. 열려 있는 동안 Lenis 를 멈춘다.
 * 헤더 높이는 데스크톱 72px · 폰 64px 을 넘기지 않는다(섹션 제목을 가리지 않게).
 *
 * 안내 페이지(/scrap 등)에서는 home 을 끈다. 목차가 첫 화면의 그 섹션으로 건너가는 보통 링크가 되고,
 * 로고는 첫 화면으로 간다. 바탕 전환은 그대로 — 안내 페이지 머리도 id="top" 인 어두운 띠다.
 */

type Lenis = { stop: () => void; start: () => void };
const getLenis = () => (window as unknown as { __lenis?: Lenis }).__lenis;

/** 헤더가 지켜보는 섹션. 목차에 없는 섹션(회사 소개·문의)은 라벨을 비운다. */
const WATCH = ['top', 'company', ...NAV.map((n) => n.id), 'inquiry'];
const TEL_HREF = `tel:${COMPANY.tel.replace(/-/g, '')}`;

export function Header({ home = true }: { home?: boolean }) {
  const at = home ? '' : '/';
  // top: 히어로 맨 위(투명) · dark: 히어로 안에서 스크롤 중(어두운 유리) · solid: 히어로를 지남(종이색)
  const [mode, setMode] = useState<'top' | 'dark' | 'solid'>('top');
  const [active, setActive] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const hdrRef = useRef<HTMLElement>(null);
  const menuRef = useRef<HTMLButtonElement>(null);
  const sheetRef = useRef<HTMLDivElement>(null);

  // 스크롤마다(rAF 한 번) 두 가지를 잰다.
  // 1) 바탕: 히어로 안에서 조금이라도 내리면 어두운 유리(올라가는 제목·숫자판이 헤더 글자와 겹쳐 읽히지 않게),
  //    히어로 아래 끝이 헤더 아래 끝을 지나면 종이색.
  // 2) 지금 섹션: 화면 45% 높이 선 위로 머리가 올라온 마지막 섹션. 목차에 없는 섹션(회사·문의)이면 비운다.
  //    요소는 매번 id 로 다시 찾는다 — 다른 섹션이 다시 그려져도 놓치지 않게.
  useEffect(() => {
    let raf = 0;
    const measure = () => {
      raf = 0;
      const h = hdrRef.current?.offsetHeight ?? 72;
      const hero = document.getElementById('top');
      const past = hero ? hero.getBoundingClientRect().bottom <= h + 1 : window.scrollY > 40;
      setMode(past ? 'solid' : window.scrollY > 8 ? 'dark' : 'top');

      const line = window.innerHeight * 0.45;
      let current: string | null = null;
      let best = -Infinity;
      for (const id of WATCH) {
        const top = document.getElementById(id)?.getBoundingClientRect().top;
        if (top !== undefined && top <= line && top > best) {
          best = top;
          current = id;
        }
      }
      setActive(current && NAV.some((n) => n.id === current) ? current : null);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(measure);
    };
    measure();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  // 시트가 열려 있는 동안: 뒤 페이지 스크롤 잠금(Lenis 포함), Esc 로 닫기, Tab 은 헤더 안에서만 돈다.
  useEffect(() => {
    if (!open) return;
    const root = document.documentElement;
    root.style.overflow = 'hidden';
    getLenis()?.stop();

    const first = sheetRef.current?.querySelector<HTMLElement>('a[href]');
    const focusTimer = window.setTimeout(() => first?.focus({ preventScroll: true }), 60);

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
        menuRef.current?.focus();
        return;
      }
      if (e.key !== 'Tab' || !hdrRef.current) return;
      const items = [...hdrRef.current.querySelectorAll<HTMLElement>('a[href], button')].filter(
        (el) => el.getClientRects().length > 0
      );
      if (!items.length) return;
      const firstEl = items[0];
      const lastEl = items[items.length - 1];
      if (e.shiftKey && document.activeElement === firstEl) {
        e.preventDefault();
        lastEl.focus();
      } else if (!e.shiftKey && document.activeElement === lastEl) {
        e.preventDefault();
        firstEl.focus();
      }
    };
    // 창을 넓혀 데스크톱 배치가 되면 시트는 닫는다.
    const wide = window.matchMedia('(min-width: 961px)');
    const onWide = () => wide.matches && setOpen(false);

    document.addEventListener('keydown', onKey);
    wide.addEventListener('change', onWide);
    return () => {
      window.clearTimeout(focusTimer);
      root.style.overflow = '';
      getLenis()?.start();
      document.removeEventListener('keydown', onKey);
      wide.removeEventListener('change', onWide);
    };
  }, [open]);

  /**
   * 앵커로 이동. Lenis 가 있으면 이동은 Lenis(전역 클릭 처리, 헤더 높이만큼 덜 내려감)에 맡기고
   * 브라우저의 순간 이동은 막는다. 시트에서 누른 경우엔 Lenis 를 먼저 다시 켠다 —
   * 멈춘 Lenis 는 이동 요청을 무시한다.
   */
  const go = (e: React.MouseEvent<HTMLAnchorElement>) => {
    const lenis = getLenis();
    if (open) {
      document.documentElement.style.overflow = '';
      lenis?.start();
      setOpen(false);
    }
    // 안내 페이지에서는 다른 페이지로 가는 링크다 — 브라우저에 맡긴다.
    if (lenis && home) e.preventDefault();
  };

  const solid = mode === 'solid';
  const idx = NAV.findIndex((n) => n.id === active);
  const activeItem = idx >= 0 ? NAV[idx] : null;

  return (
    <header
      ref={hdrRef}
      className={`hdr is-${mode}${open ? ' is-open' : ''}`}
      style={{ '--i': Math.max(idx, 0) } as React.CSSProperties}
    >
      <span className="hdr-glass" aria-hidden="true" />
      <div className="shell hdr-bar">
        <a href={home ? '#top' : '/'} className="hdr-mark" onClick={go} aria-label={`${COMPANY.nameKo} 처음으로`}>
          <Emblem className="hdr-emblem" />
          <WordmarkKo className="hdr-wordmark" />
        </a>

        {/* 폰에서만: 지금 섹션 */}
        <span className="hdr-here" aria-hidden="true" data-show={(solid && !open && !!activeItem) || undefined}>
          <span className="hdr-here-sep">/</span>
          <span key={activeItem?.id ?? 'none'} className="hdr-here-label">
            {activeItem?.label ?? ''}
          </span>
        </span>

        <nav className="hdr-nav" aria-label="주요 섹션">
          <ul className={idx >= 0 ? 'has-active' : undefined}>
            {NAV.map((n) => (
              <li key={n.id}>
                <a
                  href={`${at}#${n.id}`}
                  onClick={go}
                  className={active === n.id ? 'is-active' : undefined}
                  aria-current={active === n.id ? 'location' : undefined}
                >
                  {n.label}
                </a>
              </li>
            ))}
          </ul>
          <span className="hdr-nav-bar" aria-hidden="true" />
        </nav>

        <div className="hdr-actions">
          <a href={TEL_HREF} className="hdr-tel mono">
            <span className="sr-only">대표전화 </span>
            {COMPANY.tel}
          </a>
          <a href={`${at}#inquiry`} className="hdr-cta" onClick={go}>
            견적 문의
          </a>
          <button
            ref={menuRef}
            type="button"
            className="hdr-menu"
            aria-expanded={open}
            aria-controls="mobile-nav"
            aria-label={open ? '메뉴 닫기' : '메뉴 열기'}
            onClick={() => setOpen((v) => !v)}
          >
            <span />
            <span />
          </button>
        </div>
      </div>

      <div
        id="mobile-nav"
        ref={sheetRef}
        className={`hdr-sheet${open ? ' is-open' : ''}`}
        aria-hidden={!open}
        inert={!open}
      >
        <div className="shell hdr-sheet-inner">
          <nav aria-label="전체 메뉴">
            <ul className="hdr-sheet-list">
              {NAV.map((n, i) => (
                <li key={n.id} style={{ '--k': i } as React.CSSProperties}>
                  <a
                    href={`${at}#${n.id}`}
                    onClick={go}
                    className={active === n.id ? 'is-active' : undefined}
                    aria-current={active === n.id ? 'location' : undefined}
                  >
                    <span className="hdr-sheet-ko">{n.label}</span>
                    <span className="hdr-sheet-en figtag" aria-hidden="true">{n.en}</span>
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div className="hdr-sheet-foot" style={{ '--k': NAV.length } as React.CSSProperties}>
            <a href={`${at}#inquiry`} className="btn hdr-sheet-btn" onClick={go}>
              <span>견적 문의</span>
              <span className="arrow" aria-hidden="true">→</span>
            </a>
            <a href={TEL_HREF} className="btn btn-line hdr-sheet-btn">
              <span>전화 상담 {COMPANY.tel}</span>
            </a>
            <dl className="hdr-sheet-info">
              <div>
                <dt className="figtag">ADDRESS</dt>
                <dd>{COMPANY.address}</dd>
              </div>
              <div>
                <dt className="figtag">HOURS</dt>
                <dd>{COMPANY.hours}</dd>
              </div>
            </dl>
          </div>
        </div>
      </div>
    </header>
  );
}
