import SiteHeader from "./components/SiteHeader";
import Hero from "./components/Hero";
import ProofBar from "./components/ProofBar";
import Philosophy from "./components/Philosophy";
import Services from "./components/Services";
import Work from "./components/Work";
import Results from "./components/Results";
import HowItWorks from "./components/HowItWorks";
import Testimonials from "./components/Testimonials";
import CtaCard from "./components/CtaCard";
import BookingSection from "./components/BookingSection";
import ReelityMoment from "./components/ReelityMoment";
import Faq from "./components/Faq";
import Footer from "./components/Footer";
import MistShell from "./components/MistShell";

export default function HomePage() {
  return (
    <MistShell>
      <SiteHeader />
      <main>
        <Hero />
        <ProofBar />
        <Philosophy />
        <Services />
        <Work />
        <Results />
        <HowItWorks />
        <Testimonials />
        <CtaCard />
        <BookingSection />
        <ReelityMoment />
        <Faq />
      </main>
      <Footer />
    </MistShell>
  );
}
