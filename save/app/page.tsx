import { Navbar } from "@/components/navbar"
import { HeroContent } from "@/components/hero-content"
import { PhoneMockup } from "@/components/phone-mockup"
import { HowItWorks } from "@/components/how-it-works"
import { ServicesSection } from "@/components/services-section"

export default function Page() {
  return (
    <main dir="rtl" className="min-h-screen bg-white text-[#101b37]">
      <Navbar />

      <section
        id="hero"
        className="border-t border-[#eef3fb] bg-[linear-gradient(180deg,#fbfdff_0%,#fff_100%)]"
      >
        <div className="mx-auto grid max-w-7xl items-start gap-12 px-6 pb-20 pt-8 lg:grid-cols-[1fr_auto_340px] lg:gap-8">
          <HeroContent />
          <div className="flex justify-center">
            <PhoneMockup />
          </div>
          <HowItWorks />
        </div>
      </section>

      <ServicesSection />
    </main>
  )
}
