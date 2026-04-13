import { Header } from "@/components/navigation/Header";
import { HomeV2VideoHero } from "@/components/home-v2/HomeV2VideoHero";
import { HomeV2Testimonials } from "@/components/home-v2/HomeV2Testimonials";
import { HomeV2CirclesShowcase } from "@/components/home-v2/HomeV2CirclesShowcase";
import { HomeV2FooterNew } from "@/components/home-v2/HomeV2FooterNew";

const HomeV2 = () => {
  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      
      <main className="flex-1">
        {/* Hero with video and role cards */}
        <HomeV2VideoHero />
        
        {/* Testimonials - "What Customers Say" */}
        <HomeV2Testimonials />
        
        {/* Circles showcase - "Find a Service" */}
        <HomeV2CirclesShowcase />
      </main>

      {/* New Footer */}
      <HomeV2FooterNew />
    </div>
  );
};

export default HomeV2;
