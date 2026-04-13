import { Header } from "@/components/navigation/Header";
import { FooterSection } from "@/components/sections/FooterSection";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Search, ShieldCheck, Star, DollarSign, MapPin, MessageSquare } from "lucide-react";
import { useNavigate } from "react-router-dom";

const ForFinders = () => {
  const navigate = useNavigate();

  const benefits = [
    {
      icon: Search,
      title: "Browse & Compare Pros",
      description: "Search by service type, location, and ratings to find the right professional for your project."
    },
    {
      icon: ShieldCheck,
      title: "Verified Professionals",
      description: "Every service pro on GMH is background-checked, licensed, and reviewed by real customers."
    },
    {
      icon: Star,
      title: "Honest Reviews",
      description: "Read real reviews from your neighbors so you know exactly what to expect before you hire."
    },
    {
      icon: DollarSign,
      title: "Transparent Pricing",
      description: "No hidden fees or surprises. See upfront estimates and pay a small connection fee to get started."
    },
    {
      icon: MapPin,
      title: "Local Focus",
      description: "Find pros who actually work in your area. Support local businesses and get faster response times."
    },
    {
      icon: MessageSquare,
      title: "Direct Communication",
      description: "Message service pros directly through GMH to discuss your project details and timeline."
    }
  ];

  const steps = [
    {
      step: 1,
      title: "Describe Your Project",
      description: "Tell us what you need done — painting, plumbing, remodeling, or any other home service."
    },
    {
      step: 2,
      title: "Browse Matched Pros",
      description: "We show you verified local professionals who match your project, complete with reviews and ratings."
    },
    {
      step: 3,
      title: "Connect & Get It Done",
      description: "Pay a small connection fee, reach out directly, and get your project completed by a trusted pro."
    }
  ];

  const testimonials = [
    {
      name: "Maria Gonzalez",
      project: "Kitchen Remodel",
      location: "Austin, TX",
      content: "Found an amazing contractor through GMH in under 10 minutes. The reviews were spot-on and the whole process was seamless.",
      avatar: "MG"
    },
    {
      name: "James Liu",
      project: "Exterior Painting",
      location: "Denver, CO",
      content: "I compared three painters side by side — ratings, pricing, availability. Saved me hours of calling around. Highly recommend.",
      avatar: "JL"
    },
    {
      name: "Ashley Brooks",
      project: "Plumbing Repair",
      location: "Nashville, TN",
      content: "Had an emergency leak and found a licensed plumber within the hour. The verification badges gave me peace of mind.",
      avatar: "AB"
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-subtle">
      <Header />
      <main>
        {/* Hero Section */}
        <section className="pt-32 md:pt-36 pb-16 px-4 sm:px-6 lg:px-8">
          <div className="max-w-6xl mx-auto">
            <div className="grid lg:grid-cols-2 gap-12 items-center">
              <div>
                <Badge variant="secondary" className="mb-6 px-4 py-2 text-sm">
                  For Customers
                </Badge>
                <h1 className="text-4xl md:text-6xl font-bold text-gmh-slate mb-6">
                  Find Trusted Local Pros
                </h1>
                <p className="text-xl text-gmh-slate/80 mb-8 leading-relaxed">
                  Browse verified service professionals in your area, compare reviews and
                  pricing, and connect with the right person for the job — all in one place.
                </p>
                <div className="flex flex-col sm:flex-row gap-4">
                  <Button variant="hero" size="lg" onClick={() => navigate("/services")}>
                    Find a Pro Now
                  </Button>
                  <Button variant="navy-outline" size="lg" onClick={() => navigate("/how-it-works")}>
                    How It Works
                  </Button>
                </div>
              </div>
              <div className="relative">
                <Card className="p-8 bg-gradient-card border-border shadow-elegant">
                  <div className="text-center">
                    <div className="w-16 h-16 bg-gradient-gold rounded-full mx-auto mb-4 flex items-center justify-center">
                      <ShieldCheck className="w-8 h-8 text-white" />
                    </div>
                    <h3 className="text-2xl font-bold text-gmh-slate mb-2">
                      Every Pro Is Verified
                    </h3>
                    <p className="text-gmh-slate/70 mb-4">
                      Licensed, insured, and reviewed by real customers
                    </p>
                    <div className="text-3xl font-bold text-gmh-emerald">100%</div>
                    <div className="text-sm text-gmh-slate/60">Background Checked</div>
                  </div>
                </Card>
              </div>
            </div>
          </div>
        </section>

        {/* How It Works */}
        <section className="py-16 px-4 sm:px-6 lg:px-8 bg-white">
          <div className="max-w-6xl mx-auto">
            <div className="text-center mb-12">
              <h2 className="text-3xl md:text-4xl font-bold text-gmh-slate mb-4">
                How It Works
              </h2>
              <p className="text-lg text-gmh-slate/70 max-w-2xl mx-auto">
                Getting help for your next project is fast, simple, and affordable.
              </p>
            </div>
            <div className="grid md:grid-cols-3 gap-8">
              {steps.map((item) => (
                <div key={item.step} className="text-center">
                  <div className="w-16 h-16 bg-gmh-emerald rounded-full flex items-center justify-center mx-auto mb-4">
                    <span className="text-white font-bold text-xl">{item.step}</span>
                  </div>
                  <h3 className="text-xl font-semibold text-gmh-slate mb-3">{item.title}</h3>
                  <p className="text-gmh-slate/70 leading-relaxed">{item.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Benefits Section */}
        <section className="py-16 px-4 sm:px-6 lg:px-8">
          <div className="max-w-6xl mx-auto">
            <div className="text-center mb-12">
              <h2 className="text-3xl md:text-4xl font-bold text-gmh-slate mb-4">
                Why Customers Love GMH
              </h2>
              <p className="text-lg text-gmh-slate/70 max-w-2xl mx-auto">
                Everything you need to hire with confidence.
              </p>
            </div>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {benefits.map((benefit, index) => (
                <Card key={index} className="p-6 bg-gradient-card border-border shadow-card hover:shadow-elegant transition-all duration-300">
                  <div className="w-12 h-12 bg-gradient-gold rounded-full flex items-center justify-center mb-4">
                    <benefit.icon className="w-6 h-6 text-white" />
                  </div>
                  <h3 className="text-xl font-semibold text-gmh-slate mb-3">
                    {benefit.title}
                  </h3>
                  <p className="text-gmh-slate/70 leading-relaxed">
                    {benefit.description}
                  </p>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* Testimonials */}
        <section className="py-16 px-4 sm:px-6 lg:px-8 bg-gmh-slate">
          <div className="max-w-6xl mx-auto">
            <div className="text-center mb-12">
              <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
                What Customers Are Saying
              </h2>
              <p className="text-lg text-white/80 max-w-2xl mx-auto">
                Real stories from homeowners who found the right pro through GMH.
              </p>
            </div>
            <div className="grid md:grid-cols-3 gap-8">
              {testimonials.map((testimonial, index) => (
                <Card key={index} className="p-6 bg-white/10 border-white/20 text-white">
                  <div className="flex items-center mb-4">
                    <div className="w-12 h-12 bg-gmh-amber rounded-full flex items-center justify-center text-white font-bold mr-4">
                      {testimonial.avatar}
                    </div>
                    <div>
                      <h4 className="font-semibold">{testimonial.name}</h4>
                      <p className="text-sm text-white/70">{testimonial.project}</p>
                      <p className="text-sm text-white/60">{testimonial.location}</p>
                    </div>
                  </div>
                  <p className="text-white/90 italic">"{testimonial.content}"</p>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="py-16 px-4 sm:px-6 lg:px-8 bg-gradient-hero">
          <div className="max-w-4xl mx-auto text-center">
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-6">
              Ready to Find the Right Pro?
            </h2>
            <p className="text-xl text-white/90 mb-8 leading-relaxed">
              Browse verified local service professionals and get your project started today.
            </p>
            <Button variant="hero" size="lg" onClick={() => navigate("/services")}>
              Get Started Free
            </Button>
          </div>
        </section>
      </main>
      <FooterSection />
    </div>
  );
};

export default ForFinders;
