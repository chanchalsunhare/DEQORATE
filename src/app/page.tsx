import { BrandIntroduction } from "@/components/sections/BrandIntroduction";
import { CinematicHero } from "@/components/sections/CinematicHero";
import { FAQSection } from "@/components/sections/FAQSection";
import { HomeTourShowcase } from "@/components/sections/HomeTourShowcase";
import { ServicesSection } from "@/components/sections/ServicesSection";
import { TestimonialsSection } from "@/components/sections/TestimonialsSection";

export default function Home() {
  return (
    <main className="flex flex-1 flex-col">
      <CinematicHero />
      <BrandIntroduction />
      <HomeTourShowcase />
      <ServicesSection />
      <TestimonialsSection />
      <FAQSection />
    </main>
  );
}
