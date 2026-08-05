import { Header } from '@/components/Header';
import { Hero } from '@/components/Hero';
import { Stats } from '@/components/Stats';
import { Company } from '@/components/Company';
import { History } from '@/components/History';
import { Business } from '@/components/Business';
import { Facility } from '@/components/Facility';
import { License } from '@/components/License';
import { Esg } from '@/components/Esg';
import { Record } from '@/components/Record';
import { Inquiry } from '@/components/Inquiry';
import { Visit } from '@/components/Visit';
import { Recruit } from '@/components/Recruit';
import { Footer } from '@/components/Footer';

export default function Page() {
  return (
    <>
      <Header />
      <main>
        <Hero />
        <Stats />
        <Company />
        <History />
        <Business />
        <Facility />
        <License />
        <Esg />
        <Record />
        <Inquiry />
        <Visit />
        <Recruit />
      </main>
      <Footer />
    </>
  );
}
