import type { Metadata } from 'next';
import Link from 'next/link';
import { GUIDES, GUIDE_ORDER } from '@/lib/guides';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { GuideList } from '@/components/GuideDoc';

export const metadata: Metadata = { title: '없는 주소입니다', robots: { index: false } };

/** 없는 주소로 들어왔을 때. 막다른 길이 되지 않게 첫 화면과 안내 여덟 장으로 가는 길을 준다. */
export default function NotFound() {
  return (
    <>
      <Header home={false} />
      <main>
        <header id="top" className="g-hero on-steel">
          <div className="shell">
            <p className="kicker">404</p>
            <h1 className="g-title">없는 주소입니다</h1>
            <p className="g-answer" style={{ marginTop: 20 }}>
              주소가 바뀌었거나 잘못 입력되었습니다. 첫 화면으로 가거나 아래 안내에서 찾아 주세요.
            </p>
            <div className="g-cta" style={{ paddingBottom: 'clamp(44px, 6vw, 84px)' }}>
              <Link className="btn btn-white" href="/">
                <span>첫 화면으로</span>
                <span className="arrow" aria-hidden="true">→</span>
              </Link>
              <a className="btn btn-line" href="/#inquiry">
                <span>견적 문의</span>
              </a>
            </div>
          </div>
        </header>
        <section className="g-rel on-zinc" aria-labelledby="nf-guides">
          <div className="shell">
            <h2 id="nf-guides" className="kicker">
              자세한 안내
            </h2>
            <GuideList items={GUIDE_ORDER.map((k) => ({ href: `/${k}`, t: GUIDES[k].crumb, d: GUIDES[k].blurb }))} />
          </div>
        </section>
      </main>
      <Footer home={false} />
    </>
  );
}
