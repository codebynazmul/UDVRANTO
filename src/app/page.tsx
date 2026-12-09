import { Header } from "@/components/site/header";
import { Hero } from "@/components/site/hero";
import { TechMarquee } from "@/components/site/tech-marquee";
import { Services } from "@/components/site/services";
import { Industries } from "@/components/site/industries";
import { About } from "@/components/site/about";
import { Process } from "@/components/site/process";
import { Work } from "@/components/site/work";
import { AppsTeaser } from "@/components/site/apps-teaser";
import { Insights } from "@/components/site/insights";
import { Contact } from "@/components/site/contact";
import { Footer } from "@/components/site/footer";

export default function Home() {
  return (
    <div className="min-h-screen flex flex-col bg-white">
      <Header />
      <main className="flex-1">
        <Hero />
        <TechMarquee />
        <Services />
        <Industries />
        <About />
        <Process />
        <Work />
        <AppsTeaser />
        <Insights />
        <Contact />
      </main>
      <Footer />
    </div>
  );
}
