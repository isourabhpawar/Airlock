import { Navbar } from '@/components/Navbar';
import { Hero } from '@/components/Hero';
import { Stats } from '@/components/Stats';
import { FinSightHow } from '@/components/FinSightHow';
import { Pricing } from '@/components/Pricing';
import { Footer } from '@/components/Footer';
import { RedirectIfAuthenticated } from '@/components/RedirectIfAuthenticated';

export default function Home() {
  return (
    <main className="min-h-screen bg-background selection:bg-emerald-500/30">
      <RedirectIfAuthenticated />
      <Navbar />
      <Hero />
      <Stats />
      <FinSightHow />
      <Pricing />
      <Footer />
    </main>
  );
}
