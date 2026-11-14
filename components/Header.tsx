'use client';

import { useEffect, useState } from 'react';
import { COMPANY, NAV } from '@/lib/content';

/**
 * 히어로 사진 위에서는 투명하게 떠 있다가, 사진을 지나면 바탕을 깐다.
 * 폰에서는 목차를 접고 '견적 문의'만 남긴다 — 이 사이트에서 가장 중요한 행동이다.
 */
export function Header() {
  const [solid, setSolid] = useState(false);
  const [active, setActive] = useState<string | null>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setSolid(window.scrollY > window.innerHeight * 0.72);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const els = NAV.map((n) => document.getElementById(n.id)).filter((e): e is HTMLElement => !!e);
    const io = new IntersectionObserver(
      (entries) => {
        const hit = entries.filter((e) => e.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (hit) setActive(hit.target.id);
      },
      { rootMargin: '-40% 0px -50% 0px', threshold: [0, 0.2] }
    );
    els.forEach((e) => io.observe(e));
    return () => io.disconnect();
  }, []);

  // 메뉴가 열려 있을 때는 뒤 페이지가 스크롤되지 않게.
  useEffect(() => {
    document.documentElement.style.overflow = open ? 'hidden' : '';
    return () => {
      document.documentElement.style.overflow = '';
    };
  }, [open]);

  return (
    <header className={`hdr${solid || open ? ' is-solid' : ''}`}>
      <div className="shell hdr-bar">
        <a href="#top" className="hdr-mark" onClick={() => setOpen(false)}>
          <span className="hdr-logo" aria-hidden="true">J</span>
          <span className="hdr-name">{COMPANY.nameKo}</span>
        </a>

        <nav className="hdr-nav" aria-label="주요 섹션">
          {NAV.map((n) => (
            <a key={n.id} href={`#${n.id}`} className={active === n.id ? 'is-active' : undefined} aria-current={active === n.id ? 'true' : undefined}>
              {n.label}
            </a>
          ))}
        </nav>

        <div className="hdr-actions">
          <a href={`tel:${COMPANY.tel.replace(/-/g, '')}`} className="hdr-tel mono">{COMPANY.tel}</a>
          <a href="#inquiry" className="hdr-cta" onClick={() => setOpen(false)}>견적 문의</a>
          <button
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

      <div id="mobile-nav" className={`hdr-sheet${open ? ' is-open' : ''}`} hidden={!open}>
        <nav className="shell" aria-label="전체 메뉴">
          {NAV.map((n) => (
            <a key={n.id} href={`#${n.id}`} onClick={() => setOpen(false)}>{n.label}</a>
          ))}
          <a href="#inquiry" onClick={() => setOpen(false)}>견적 문의</a>
        </nav>
        <div className="shell hdr-sheet-foot mono">
          <a href={`tel:${COMPANY.tel.replace(/-/g, '')}`}>T. {COMPANY.tel}</a>
          <span>{COMPANY.address}</span>
        </div>
      </div>
    </header>
  );
}
