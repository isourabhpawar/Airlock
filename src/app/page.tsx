import { Navbar } from '@/components/Navbar';
import { Hero } from '@/components/Hero';
import { ProductTrio } from '@/components/ProductTrio';
import { Stats } from '@/components/Stats';
import { Architecture } from '@/components/Architecture';
import { Security } from '@/components/Security';
import { EmailParsing } from '@/components/EmailParsing';
import { ApiIntegration } from '@/components/ApiIntegration';
import { Pricing } from '@/components/Pricing';
import { Footer } from '@/components/Footer';
import { RedirectIfAuthenticated } from '@/components/RedirectIfAuthenticated';

export default function Home() {
  return (
    <main className="min-h-screen bg-background selection:bg-emerald-500/30">
      <RedirectIfAuthenticated />
      <Navbar />
      <Hero />
      <ProductTrio />
      <Stats />
      <Architecture />
      <Security />
      <EmailParsing />
      <ApiIntegration />
      <Pricing />
      <Footer />
    </main>
  );
}
