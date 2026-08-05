'use client';

import { useEffect, useState } from 'react';
import { motion, useScroll, useSpring } from 'motion/react';
import { COMPANY, NAV, TICKER } from '@/lib/content';
import { Marquee } from './motion-primitives';

export function Header() {
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 140, damping: 30, mass: 0.3 });
  const [active, setActive] = useState<string | null>(null);
  const [condensed, setCondensed] = useState(false);

  useEffect(() => {
    const onScroll = () => setCondensed(window.scrollY > 40);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // 현재 화면을 차지한 섹션을 내비게이션에 반영한다.
  useEffect(() => {
    const sections = NAV.map((n) => document.getElementById(n.id)).filter(
      (el): el is HTMLElement => el !== null
    );
    if (sections.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (visible) setActive(visible.target.id);
      },
      { rootMargin: '-64px 0px -55% 0px', threshold: [0.05, 0.25, 0.5] }
    );

    sections.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  return (
    <header className={`site-header${condensed ? ' is-condensed' : ''}`}>
      <div className="site-header-bar">
        <div className="shell site-header-inner">
          <a href="#top" className="wordmark">
            <span className="wordmark-ko">{COMPANY.nameKo}</span>
            <span className="wordmark-en">{COMPANY.nameEn}</span>
          </a>

          <nav className="site-nav" aria-label="주요 섹션">
            {NAV.map((item) => (
              <a
                key={item.id}
                href={`#${item.id}`}
                className={`site-nav-link${active === item.id ? ' is-active' : ''}`}
                aria-current={active === item.id ? 'true' : undefined}
              >
                <span className="site-nav-no">{item.no}</span>
                {item.label}
              </a>
            ))}
          </nav>

          <a href="#inquiry" className="header-cta">
            <span>견적문의</span>
            <span className="arrow" aria-hidden="true">
              ↗
            </span>
          </a>
        </div>

        {/* 읽은 분량 표시 */}
        <motion.div className="scroll-progress" style={{ scaleX: progress }} aria-hidden="true" />
      </div>

      <Marquee items={TICKER} className="header-ticker" speed={46} />
    </header>
  );
}
