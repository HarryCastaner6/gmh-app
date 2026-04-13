import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";

export const CirclesGrowthSection = () => {
  return (
    <section className="py-20 md:py-28 bg-background">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-6xl">
        
        {/* Opening Section */}
        <div className="text-center max-w-4xl mx-auto mb-20">
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold text-gmh-slate mb-6">
            Where Growth Feels Like Home
          </h2>
          <p className="text-lg md:text-xl text-muted-foreground leading-relaxed mb-8">
            Get Myself Help isn't another loud platform. It's a return to what actually works. 
            Meaningful connection. Guided progress. Community that feels safe enough to grow inside.
          </p>
          <p className="text-lg text-foreground/80 leading-relaxed">
            At the center of Get Myself Help are <span className="font-semibold text-gmh-slate">Circles</span>—intentional, 
            guided spaces where Mentors and Finders move from intention into real progress at a human pace. 
            This is where growth becomes calm, professional, and real.
          </p>
        </div>

        {/* Primary Conversion Block */}
        <div className="relative mb-20">
          <div className="absolute inset-0 bg-gradient-to-br from-muted/50 via-muted/30 to-transparent rounded-3xl" />
          <div className="relative p-10 md:p-16 text-center">
            <h3 className="text-2xl md:text-3xl lg:text-4xl font-bold text-gmh-slate mb-4">
              Create a Listing in Minutes
            </h3>
            <p className="text-xl text-gmh-amber font-medium mb-6">
              No friction. No pressure. No performance.
            </p>
            <p className="text-lg text-foreground/80 leading-relaxed max-w-3xl mx-auto mb-8">
              Creating a Circle takes just minutes. No technical setup. No marketing expertise. 
              No pressure to perform or monetize. Start a Circle for free, invite people you already trust, 
              and allow the platform to gently support discovery and growth over time. You choose the pace 
              and the direction. Monetization is optional—and only when it feels aligned.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Button 
                asChild
                size="lg"
                className="bg-gmh-amber hover:bg-gmh-amber/90 text-white px-8 py-6 text-lg font-semibold rounded-full shadow-md hover:shadow-lg transition-all"
              >
                <Link to="/create-circle">
                  Create your first Circle free
                </Link>
              </Button>
              <Button 
                asChild
                variant="outline"
                size="lg"
                className="border-gmh-slate text-gmh-slate hover:bg-gmh-slate/5 px-8 py-6 text-lg font-medium rounded-full"
              >
                <Link to="/circles">
                  Explore Services
                </Link>
              </Button>
            </div>
          </div>
        </div>

        {/* Mentor & Finder Blocks */}
        <div className="grid lg:grid-cols-2 gap-8 mb-20">
          {/* For Mentors */}
          <div className="p-8 md:p-10 rounded-2xl bg-background border border-border/40 shadow-sm hover:shadow-md transition-shadow">
            <span className="text-gmh-amber text-sm font-semibold tracking-widest uppercase">For Mentors</span>
            <h3 className="text-2xl md:text-3xl font-bold text-gmh-slate mt-2 mb-3">
              A professional home for your work and your people
            </h3>
            <div className="space-y-4 text-foreground/80 leading-relaxed mb-8">
              <p>
                If you're a mentor, coach, expert, teacher, healer, or guide—you don't need more attention. 
                You need the <span className="font-medium text-gmh-slate">right people</span> to find you.
              </p>
              <p>
                Get Myself Help is designed to match you with your ideal audience. Circles allow you to 
                showcase your expertise in a way that feels natural, not performative. They create a clear, 
                professional container for the transformation you offer—so your work can be seen, felt, and trusted.
              </p>
              <p className="text-gmh-slate font-medium">
                Be found without battling algorithms or becoming a full-time marketer. Start a Circle in minutes, 
                invite people immediately, look professional from day one, and grow visibility without noise.
              </p>
            </div>
            <Button 
              asChild
              className="bg-gmh-slate hover:bg-gmh-slate/90 text-white px-6 py-5 font-medium rounded-full"
            >
              <Link to="/create-circle">
                Start a Circle as a Mentor
              </Link>
            </Button>
          </div>

          {/* For Finders */}
          <div className="p-8 md:p-10 rounded-2xl bg-background border border-border/40 shadow-sm hover:shadow-md transition-shadow">
            <span className="text-gmh-amber text-sm font-semibold tracking-widest uppercase">For Finders</span>
            <h3 className="text-2xl md:text-3xl font-bold text-gmh-slate mt-2 mb-3">
              Find the guidance you've been searching for
            </h3>
            <div className="space-y-4 text-foreground/80 leading-relaxed mb-8">
              <p>
                If you're seeking clarity, support, healing, or forward momentum—you don't need more noise. 
                You need the <span className="font-medium text-gmh-slate">right space</span>.
              </p>
              <p>
                Circles are calm, intentional environments where you can exhale, be real, and move forward 
                without pressure. They are not feeds or random groups. They are carefully held containers 
                designed for safety, clarity, and guidance.
              </p>
              <p className="text-gmh-slate font-medium">
                Here, guidance feels personal and human—not transactional or performative. Find mentors who 
                truly resonate with your path and help you take the next step with confidence.
              </p>
            </div>
            <Button 
              asChild
              className="bg-gmh-amber hover:bg-gmh-amber/90 text-white px-6 py-5 font-medium rounded-full"
            >
              <Link to="/circles">
                Find Circles That Fit You
              </Link>
            </Button>
          </div>
        </div>

        {/* Contrast Block */}
        <div className="text-center max-w-3xl mx-auto mb-20">
          <h3 className="text-2xl md:text-3xl font-bold text-gmh-slate mb-6">
            Beyond the Feed. Into Real Growth.
          </h3>
          <p className="text-lg text-foreground/80 leading-relaxed">
            Social media is built for attention and endless scrolling. Get Myself Help is built for 
            <span className="font-semibold text-gmh-slate"> transformation</span>. Circles create spaces 
            that feel calm, grounded, and human. Growth doesn't happen through overwhelm—it happens through 
            safe spaces, honest conversations, and consistent progress.
          </p>
        </div>

        {/* AI Reassurance Block */}
        <div className="relative mb-20">
          <div className="absolute inset-0 bg-gradient-to-br from-gmh-slate/[0.03] via-transparent to-gmh-amber/[0.03] rounded-3xl" />
          <div className="relative p-10 md:p-14">
            <div className="max-w-3xl mx-auto text-center">
              <span className="text-gmh-amber text-sm font-semibold tracking-widest uppercase">Scout AI</span>
              <h3 className="text-2xl md:text-3xl font-bold text-gmh-slate mt-2 mb-6">
                The AI that supports, not replaces, human connection
              </h3>
              <div className="space-y-4 text-lg text-foreground/80 leading-relaxed">
                <p>
                  Scout, Get Myself Help's AI engine, works quietly in the background to support clarity 
                  and alignment. It does not interfere with conversations or replace human judgment.
                </p>
                <p>
                  Scout helps keep discussions focused, surfaces insights so nothing important is lost, 
                  and connects people and content meaningfully. For Mentors, it also helps Circles be discovered 
                  by people already searching for what you offer.
                </p>
                <p className="text-gmh-slate font-medium">
                  You are not starting from zero. You are being matched with intention.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Closing Emotional Anchor */}
        <div className="text-center max-w-3xl mx-auto">
          <h3 className="text-2xl md:text-3xl lg:text-4xl font-bold text-gmh-slate mb-6">
            Stay grounded. Grow naturally.
          </h3>
          <p className="text-lg text-foreground/80 leading-relaxed mb-4">
            In the Cozy Web of Get Myself Help, growth happens at a human pace. 
            Begin simply, stay steady, and expand only when it feels right.
          </p>
          <p className="text-xl text-gmh-slate font-medium mb-10">
            A Circle doesn't need to be perfect. It simply needs to begin.
          </p>
          <Button 
            asChild
            size="lg"
            className="bg-gmh-amber hover:bg-gmh-amber/90 text-white px-10 py-7 text-lg font-semibold rounded-full shadow-lg hover:shadow-xl transition-all hover:scale-105"
          >
            <Link to="/create-circle">
              Create your first Circle free
            </Link>
          </Button>
        </div>
      </div>
    </section>
  );
};
