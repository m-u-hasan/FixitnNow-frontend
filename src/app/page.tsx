import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { CategoryStrip } from "@/components/home/CategoryStrip";
import { FeaturedServices } from "@/components/home/FeaturedServices";
import { Hero } from "@/components/home/Hero";
import { HowItWorks } from "@/components/home/HowItWorks";
import { TechnicianCta } from "@/components/home/TechnicianCta";
import { TopTechnicians } from "@/components/home/TopTechnicians";
import { getLandingData } from "@/lib/server-api";

// Landing page is a Server Component. All public data is fetched on the
// server (cached for a few minutes) so visitors get real content in the
// first HTML response, without a client-side loading spinner.
export default async function HomePage() {
  const { categories, services, topTechnicians, servicesTotal, techniciansTotal } =
    await getLandingData();

  return (
    <>
      <SiteHeader />
      <main className="flex-1">
        <Hero
          categories={categories}
          servicesTotal={servicesTotal}
          techniciansTotal={techniciansTotal}
        />
        <CategoryStrip categories={categories} />
        <FeaturedServices services={services} />
        <TopTechnicians technicians={topTechnicians} />
        <HowItWorks />
        <TechnicianCta />
      </main>
      <SiteFooter />
    </>
  );
}
