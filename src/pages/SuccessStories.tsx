import { Header } from "@/components/navigation/Header";
import { FooterSection } from "@/components/sections/FooterSection";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Quote, Star, ImageIcon } from "lucide-react";

const stories = [
  {
    id: 1,
    title: "Kitchen Transformation",
    pro: "Martinez Painting & Remodeling",
    category: "Kitchen Remodel",
    location: "Austin, TX",
    description:
      "What started as a simple cabinet refresh turned into a full kitchen makeover. Martinez Painting stripped the old laminate, installed custom shaker cabinets, added a subway tile backsplash, and finished with a two-tone paint scheme. The project was completed in 12 days and came in under budget.",
    customerName: "Jennifer & David Morales",
    customerQuote:
      "We cooked our first dinner in the new kitchen and both got emotional. It feels like a completely different house. Martinez and his crew were professional, clean, and communicative every step of the way.",
    rating: 5,
    duration: "12 days",
    cost: "$14,200",
  },
  {
    id: 2,
    title: "Backyard Oasis Build",
    pro: "GreenScape Landscaping",
    category: "Landscaping",
    location: "Dallas, TX",
    description:
      "A bare, sun-scorched backyard was transformed into a drought-friendly retreat with a flagstone patio, native plantings, a small water feature, and LED path lighting. GreenScape handled everything from design to installation.",
    customerName: "Raj Patel",
    customerQuote:
      "I used to never go in my backyard. Now it is where I have my morning coffee and host weekend barbecues. GreenScape understood exactly what I wanted and delivered more than I imagined.",
    rating: 5,
    duration: "3 weeks",
    cost: "$9,800",
  },
  {
    id: 3,
    title: "Full Bathroom Overhaul",
    pro: "Apex Plumbing & Renovations",
    category: "Bathroom Remodel",
    location: "Houston, TX",
    description:
      "A dated 1990s bathroom was gutted and rebuilt with a walk-in shower, floating vanity, heated floors, and modern fixtures. Apex handled plumbing, electrical, tiling, and finishing — all under one roof.",
    customerName: "Tamara Ellis",
    customerQuote:
      "Honestly, it looks like something out of a magazine. The heated floors alone changed my mornings. Apex was upfront about costs, stuck to the timeline, and the quality is incredible.",
    rating: 5,
    duration: "18 days",
    cost: "$11,500",
  },
];

const SuccessStories = () => {
  return (
    <div className="min-h-screen">
      <Header />
      <main className="pt-32 md:pt-36">
        {/* Hero */}
        <section className="py-20 bg-gradient-to-br from-gmh-slate via-gmh-slate-light to-gmh-slate text-white">
          <div className="container mx-auto px-4 text-center">
            <h1 className="text-4xl md:text-5xl font-bold mb-6">
              Success Stories
            </h1>
            <p className="text-xl max-w-3xl mx-auto text-muted">
              Real projects, real results. See how local pros on GMH are
              transforming homes in your area.
            </p>
          </div>
        </section>

        {/* Stats */}
        <section className="py-16 bg-muted/30">
          <div className="container mx-auto px-4">
            <div className="grid md:grid-cols-4 gap-8 text-center">
              <div>
                <div className="text-4xl font-bold text-gmh-emerald mb-2">
                  1,200+
                </div>
                <div className="text-gmh-slate">Projects Completed</div>
              </div>
              <div>
                <div className="text-4xl font-bold text-gmh-emerald mb-2">
                  4.9
                </div>
                <div className="text-gmh-slate">Average Rating</div>
              </div>
              <div>
                <div className="text-4xl font-bold text-gmh-emerald mb-2">
                  97%
                </div>
                <div className="text-gmh-slate">On-Time Completion</div>
              </div>
              <div>
                <div className="text-4xl font-bold text-gmh-emerald mb-2">
                  350+
                </div>
                <div className="text-gmh-slate">Verified Pros</div>
              </div>
            </div>
          </div>
        </section>

        {/* Stories */}
        <section className="py-16">
          <div className="container mx-auto px-4">
            <h2 className="text-3xl font-bold text-gmh-slate text-center mb-12">
              Featured Transformations
            </h2>

            <div className="space-y-12 max-w-4xl mx-auto">
              {stories.map((story) => (
                <Card
                  key={story.id}
                  className="overflow-hidden hover:shadow-lg transition-shadow"
                >
                  {/* Before / After photo placeholders */}
                  <div className="grid grid-cols-2">
                    <div className="bg-gray-200 flex flex-col items-center justify-center py-16 border-r">
                      <ImageIcon className="w-10 h-10 text-gray-400 mb-2" />
                      <span className="text-sm font-medium text-gray-500">
                        Before
                      </span>
                    </div>
                    <div className="bg-gmh-emerald/10 flex flex-col items-center justify-center py-16">
                      <ImageIcon className="w-10 h-10 text-gmh-emerald/50 mb-2" />
                      <span className="text-sm font-medium text-gmh-emerald">
                        After
                      </span>
                    </div>
                  </div>

                  <div className="p-6 md:p-8">
                    <div className="flex items-center gap-3 mb-3 flex-wrap">
                      <Badge
                        variant="outline"
                        className="bg-gmh-sky/10 text-gmh-sky border-gmh-sky/30"
                      >
                        {story.category}
                      </Badge>
                      <Badge variant="secondary">{story.location}</Badge>
                      <Badge variant="secondary">{story.duration}</Badge>
                      <Badge variant="secondary">{story.cost}</Badge>
                    </div>

                    <h3 className="text-2xl font-bold text-gmh-slate mb-1">
                      {story.title}
                    </h3>
                    <p className="text-sm text-gmh-emerald font-medium mb-4">
                      by {story.pro}
                    </p>
                    <p className="text-muted-foreground mb-6">
                      {story.description}
                    </p>

                    {/* Customer quote */}
                    <div className="bg-gmh-amber/5 border-l-4 border-gmh-amber rounded-r-lg p-5 mb-6">
                      <Quote className="w-6 h-6 text-gmh-amber mb-2" />
                      <p className="italic text-gray-700 mb-3">
                        &ldquo;{story.customerQuote}&rdquo;
                      </p>
                      <div className="flex items-center gap-2">
                        <span className="font-medium text-gmh-slate text-sm">
                          {story.customerName}
                        </span>
                        <div className="flex items-center gap-0.5">
                          {[...Array(story.rating)].map((_, i) => (
                            <Star
                              key={i}
                              className="w-4 h-4 fill-gmh-amber text-gmh-amber"
                            />
                          ))}
                        </div>
                      </div>
                    </div>

                    <Button className="bg-gmh-emerald hover:bg-gmh-emerald/90 text-white">
                      Find Similar Pros Near You
                    </Button>
                  </div>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="py-16 bg-gradient-to-br from-gmh-slate via-gmh-slate-light to-gmh-slate text-white">
          <div className="container mx-auto px-4 text-center">
            <h2 className="text-3xl font-bold mb-6">
              Ready to Start Your Own Transformation?
            </h2>
            <p className="text-xl mb-8 text-muted">
              Browse verified local pros and get free quotes for your project.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <a
                href="/browse"
                className="bg-gmh-emerald text-white px-8 py-3 rounded-lg font-semibold hover:bg-gmh-emerald/90 transition-colors"
              >
                Get Myself Help
              </a>
              <a
                href="/become-mentor"
                className="bg-white text-gmh-slate px-8 py-3 rounded-lg font-semibold hover:bg-gray-100 transition-colors"
              >
                List Your Business
              </a>
            </div>
          </div>
        </section>
      </main>
      <FooterSection />
    </div>
  );
};

export default SuccessStories;
