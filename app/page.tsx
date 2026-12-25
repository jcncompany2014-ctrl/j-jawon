import type { Metadata } from 'next';
import { Header } from '@/components/Header';
import { Hero } from '@/components/Hero';
import { Company } from '@/components/Company';
import { Business } from '@/components/Business';
import { Process } from '@/components/Process';
import { Control } from '@/components/Control';
import { Proof } from '@/components/Proof';
import { Esg } from '@/components/Esg';
import { Inquiry } from '@/components/Inquiry';
import { Visit } from '@/components/Visit';
import { Footer, FOOTER_LINE } from '@/components/Footer';
import { FooterLine } from '@/components/FooterLine';
import { HashJump } from '@/components/HashJump';
import { SmoothScroll } from '@/components/SmoothScroll';
import { MotionRoot } from '@/components/MotionRoot';
import { LogoIntro } from '@/components/LogoIntro';

/** 대표 주소. 안내 페이지와 없는 주소(404)는 물려받지 않도록 여기에만 둔다. */
export const metadata: Metadata = { alternates: { canonical: '/' } };

/**
 * 순서는 구매 담당자가 묻는 순서다.
 * 어떤 회사인가 → 무엇을 하나 → 어떻게 하나 → 숫자를 믿을 수 있나 → 서류는 있나 → 문의.
 *
 * 움직임(motion 설정 · 관성 스크롤 · 처음 로고 모션)은 이 첫 화면에만 싣는다. 공통 틀(layout)에
 * 두면 글만 읽는 안내 페이지까지 그 코드를 내려받는다.
 */
export default function Page() {
  return (
    <MotionRoot>
      <LogoIntro />
      <HashJump />
      <Header />
      <main>
        <Hero />
        <Company />
        <Business />
        <Process />
        <Control />
        <Proof />
        <Esg />
        <Inquiry />
        <Visit />
      </main>
      <Footer line={<FooterLine className="ftr-line" text={FOOTER_LINE} />} />
      <SmoothScroll />
    </MotionRoot>
  );
}
