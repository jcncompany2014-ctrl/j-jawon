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
import { Footer } from '@/components/Footer';
import { HashJump } from '@/components/HashJump';

/** 대표 주소. 안내 페이지와 없는 주소(404)는 물려받지 않도록 여기에만 둔다. */
export const metadata: Metadata = { alternates: { canonical: '/' } };

/**
 * 순서는 구매 담당자가 묻는 순서다.
 * 어떤 회사인가 → 무엇을 하나 → 어떻게 하나 → 숫자를 믿을 수 있나 → 서류는 있나 → 문의.
 */
export default function Page() {
  return (
    <>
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
      <Footer />
    </>
  );
}
