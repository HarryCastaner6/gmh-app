import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

const Explore = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("finder");

  const handleCreateFinderProfile = () => {
    navigate("/signup");
  };

  const handleExploreCircles = () => {
    navigate("/circles");
  };

  const handleBrowseTopics = () => {
    navigate("/circles");
  };

  const handleBecomeMentor = () => {
    navigate("/become-mentor");
  };

  return (
    <div className="min-h-screen bg-muted">
      {/* Hero Section */}
      <section className="bg-gradient-to-b from-gmh-slate-light to-gmh-slate py-16 md:py-24">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mx-auto text-center">
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-white mb-6 tracking-tight">
              Explore
            </h1>
            <p className="text-xl sm:text-2xl text-gmh-amber font-medium mb-6">
              Every journey begins with curiosity.
            </p>
            <p className="text-lg text-border/80 leading-relaxed mb-6">
              Explore is the entry space for everyone on Get Myself Help. Whether you arrive to learn, to grow, or to eventually share your knowledge, this is where orientation happens first. No pressure, no hierarchy, no obligation — just a clear place to begin.
            </p>
            <p className="text-base text-gmh-sky font-medium">
              Everyone starts as a Finder. Mentorship grows from learning.
            </p>
          </div>
        </div>
      </section>

      {/* Tabbed Content Section */}
      <section className="py-12 md:py-16">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-4xl mx-auto">
            <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
              <TabsList className="w-full grid grid-cols-2 md:grid-cols-4 gap-2 bg-white/80 p-2 rounded-xl shadow-sm mb-8 h-auto">
                <TabsTrigger 
                  value="finder" 
                  className="data-[state=active]:bg-gmh-slate data-[state=active]:text-white py-3 px-4 rounded-lg text-sm font-medium transition-all"
                >
                  Start as a Finder
                </TabsTrigger>
                <TabsTrigger 
                  value="circles" 
                  className="data-[state=active]:bg-gmh-slate data-[state=active]:text-white py-3 px-4 rounded-lg text-sm font-medium transition-all"
                >
                  Find a Service
                </TabsTrigger>
                <TabsTrigger 
                  value="topics" 
                  className="data-[state=active]:bg-gmh-slate data-[state=active]:text-white py-3 px-4 rounded-lg text-sm font-medium transition-all"
                >
                  Explore Topics
                </TabsTrigger>
                <TabsTrigger 
                  value="share" 
                  className="data-[state=active]:bg-gmh-slate data-[state=active]:text-white py-3 px-4 rounded-lg text-sm font-medium transition-all"
                >
                  Share Knowledge
                </TabsTrigger>
              </TabsList>

              {/* Tab 1: Start as a Finder */}
              <TabsContent value="finder" className="mt-0">
                <div className="bg-white rounded-2xl shadow-card p-8 md:p-12">
                  <div className="max-w-2xl mx-auto text-center">
                    <h2 className="text-2xl sm:text-3xl font-bold text-gmh-slate mb-6">
                      Your Finder space — your personal growth starting point.
                    </h2>
                    <p className="text-lg text-gmh-slate/70 leading-relaxed mb-6">
                      Being a Finder is not a role you outgrow. It is a private, lifelong space to explore interests, clarify goals, and discover what matters most to you right now. Even Mentors begin here, because meaningful guidance starts with understanding yourself.
                    </p>
                    <p className="text-sm text-gmh-amber-dark font-medium mb-10">
                      Free for life. Private by default. Designed to evolve with you.
                    </p>
                    <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                      <Button 
                        onClick={handleCreateFinderProfile}
                        size="lg"
                        className="bg-gmh-slate hover:bg-gmh-slate-dark text-white font-semibold px-8 py-6 h-auto rounded-xl"
                      >
                        Create Your Customer Profile
                      </Button>
                      <Button 
                        variant="outline"
                        size="lg"
                        onClick={() => setActiveTab("circles")}
                        className="border-gmh-slate/20 text-gmh-slate hover:bg-muted font-medium px-8 py-6 h-auto rounded-xl"
                      >
                        Continue Exploring
                      </Button>
                    </div>
                  </div>
                </div>
              </TabsContent>

              {/* Tab 2: Find a Service */}
              <TabsContent value="circles" className="mt-0">
                <div className="bg-white rounded-2xl shadow-card p-8 md:p-12">
                  <div className="max-w-2xl mx-auto text-center">
                    <h2 className="text-2xl sm:text-3xl font-bold text-gmh-slate mb-6">
                      Learn together, intentionally.
                    </h2>
                    <p className="text-lg text-gmh-slate/70 leading-relaxed mb-6">
                      Circles are guided learning communities formed around shared intent, experience, and real-world application. They offer a simple way to belong, participate, and grow alongside others — without needing to perform or decide too much upfront.
                    </p>
                    <p className="text-sm text-gmh-amber-dark font-medium mb-10">
                      Observe first. Participate when ready. Grow over time.
                    </p>
                    <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                      <Button 
                        onClick={handleExploreCircles}
                        size="lg"
                        className="bg-gmh-slate hover:bg-gmh-slate-dark text-white font-semibold px-8 py-6 h-auto rounded-xl"
                      >
                        Explore Services
                      </Button>
                      <Button 
                        variant="outline"
                        size="lg"
                        onClick={handleExploreCircles}
                        className="border-gmh-slate/20 text-gmh-slate hover:bg-muted font-medium px-8 py-6 h-auto rounded-xl"
                      >
                        View Featured Circles
                      </Button>
                    </div>
                  </div>
                </div>
              </TabsContent>

              {/* Tab 3: Explore Topics */}
              <TabsContent value="topics" className="mt-0">
                <div className="bg-white rounded-2xl shadow-card p-8 md:p-12">
                  <div className="max-w-2xl mx-auto text-center">
                    <h2 className="text-2xl sm:text-3xl font-bold text-gmh-slate mb-6">
                      Follow what's relevant now.
                    </h2>
                    <p className="text-lg text-gmh-slate/70 leading-relaxed mb-6">
                      Topics help you navigate areas of knowledge without overwhelming choice. Browse themes, questions, and pathways shaped by the community and designed to support personal and professional growth at your own pace.
                    </p>
                    <p className="text-sm text-gmh-amber-dark font-medium mb-10">
                      No feeds. No noise. Just direction.
                    </p>
                    <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                      <Button 
                        onClick={handleBrowseTopics}
                        size="lg"
                        className="bg-gmh-slate hover:bg-gmh-slate-dark text-white font-semibold px-8 py-6 h-auto rounded-xl"
                      >
                        Browse Topics
                      </Button>
                      <Button 
                        variant="outline"
                        size="lg"
                        onClick={handleBrowseTopics}
                        className="border-gmh-slate/20 text-gmh-slate hover:bg-muted font-medium px-8 py-6 h-auto rounded-xl"
                      >
                        See Suggested Pathways
                      </Button>
                    </div>
                  </div>
                </div>
              </TabsContent>

              {/* Tab 4: Share Knowledge */}
              <TabsContent value="share" className="mt-0">
                <div className="bg-white rounded-2xl shadow-card p-8 md:p-12">
                  <div className="max-w-2xl mx-auto text-center">
                    <h2 className="text-2xl sm:text-3xl font-bold text-gmh-slate mb-6">
                      When you're ready, contribute.
                    </h2>
                    <p className="text-lg text-gmh-slate/70 leading-relaxed mb-6">
                      Sharing knowledge on Get Myself Help grows naturally from your own learning journey. You can begin by contributing perspectives, supporting Circles, or stepping into a Mentor role when it feels aligned — without pressure or urgency.
                    </p>
                    <p className="text-sm text-gmh-amber-dark font-medium mb-10">
                      Visibility grows through presence, not promotion.
                    </p>
                    <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                      <Button 
                        onClick={handleBecomeMentor}
                        size="lg"
                        className="bg-gmh-slate hover:bg-gmh-slate-dark text-white font-semibold px-8 py-6 h-auto rounded-xl"
                      >
                        Become a Mentor
                      </Button>
                      <Button 
                        variant="outline"
                        size="lg"
                        onClick={handleBecomeMentor}
                        className="border-gmh-slate/20 text-gmh-slate hover:bg-muted font-medium px-8 py-6 h-auto rounded-xl"
                      >
                        Learn How Mentoring Works
                      </Button>
                    </div>
                  </div>
                </div>
              </TabsContent>
            </Tabs>

            {/* Ethics Footer */}
            <div className="mt-8 p-6 bg-muted rounded-xl border border-gmh-amber/20">
              <p className="text-sm text-gmh-slate/60 text-center leading-relaxed">
                Explore is designed with respect for privacy, autonomy, and intentional participation. Guidance is offered, not imposed. You remain in control of how and when you engage.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Closing Statement */}
      <section className="pb-16 md:pb-24">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <p className="text-center text-lg text-gmh-slate/50 italic max-w-2xl mx-auto">
            Explore is not about arriving somewhere. It is about orienting yourself — and moving forward with clarity.
          </p>
        </div>
      </section>
    </div>
  );
};

export default Explore;
