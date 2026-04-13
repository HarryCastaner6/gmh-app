import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Search } from "lucide-react";

export const UserJourneySection = () => {
  return (
    <section className="py-20 bg-gradient-subtle">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl lg:text-6xl font-bold text-foreground mb-6">
            One Flow. Two Paths. Infinite Growth.
          </h2>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
            Everyone starts as a Finder. Mentorship unlocks when you're ready. Scout guides every step.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 lg:gap-12">
          {/* Left Column - Main Flow */}
          <div className="lg:col-span-2 space-y-8">
            {/* Step 1 */}
            <div className="flex items-start space-x-4">
              <div className="flex-shrink-0">
                <div className="w-8 h-8 bg-gmh-amber text-white rounded-full flex items-center justify-center font-bold text-sm">
                  1
                </div>
              </div>
              <div className="flex-1">
                <h3 className="text-2xl font-bold text-foreground mb-2">
                  Create Account → <span className="text-primary">Start as Finder</span>
                </h3>
                <p className="text-muted-foreground mb-4">
                  Single entry point. No split choice. Click <strong>Start your journey</strong> and you're in — as a Finder by default.
                </p>
                <div className="bg-background rounded-lg p-4 border">
                  <Button className="bg-gmh-amber hover:bg-gmh-amber/90 text-white">
                    Start your journey
                  </Button>
                  <span className="ml-4 text-sm text-muted-foreground">One button. One flow.</span>
                </div>
              </div>
            </div>

            {/* Connecting Line */}
            <div className="ml-4 w-0.5 h-8 bg-border"></div>

            {/* Step 2 */}
            <div className="flex items-start space-x-4">
              <div className="flex-shrink-0">
                <div className="w-8 h-8 bg-primary text-white rounded-full flex items-center justify-center font-bold text-sm">
                  2
                </div>
              </div>
              <div className="flex-1">
                <h3 className="text-2xl font-bold text-foreground mb-2">
                  Help Center Setup
                </h3>
                <p className="text-muted-foreground mb-4">
                  Scout onboards you with a short, friendly intake. Your private dashboard tracks goals, focus, and progress.
                </p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Card className="p-4">
                    <h4 className="font-semibold text-foreground mb-2">Private by Design</h4>
                    <p className="text-sm text-muted-foreground">
                      Your Finder profile stays private — a safe space for reflection and growth.
                    </p>
                  </Card>
                  <Card className="p-4">
                    <h4 className="font-semibold text-foreground mb-2">Guided by Scout</h4>
                    <p className="text-sm text-muted-foreground">
                      Contextual nudges, resources, and mentor suggestions.
                    </p>
                  </Card>
                </div>
              </div>
            </div>

            {/* Connecting Line */}
            <div className="ml-4 w-0.5 h-8 bg-border"></div>

            {/* Step 3 */}
            <div className="flex items-start space-x-4">
              <div className="flex-shrink-0">
                <div className="w-8 h-8 bg-primary text-white rounded-full flex items-center justify-center font-bold text-sm">
                  3
                </div>
              </div>
              <div className="flex-1">
                <h3 className="text-2xl font-bold text-foreground mb-2">
                  Explore as a Finder
                </h3>
                <p className="text-muted-foreground mb-4">
                  Use Scout search, discover mentors, courses, and events. Book calls when ready.
                </p>
                <div className="bg-background rounded-lg p-4 border">
                  <div className="flex items-center space-x-2">
                    <Badge variant="secondary" className="bg-primary text-white">Scout</Badge>
                    <Input 
                      placeholder="I want to improve my..." 
                      className="flex-1"
                    />
                    <Button size="sm">
                      <Search className="w-4 h-4" />
                      Search
                    </Button>
                  </div>
                </div>
              </div>
            </div>

            {/* Connecting Line */}
            <div className="ml-4 w-0.5 h-8 bg-border"></div>

            {/* Step 4 */}
            <div className="flex items-start space-x-4">
              <div className="flex-shrink-0">
                <div className="w-8 h-8 bg-green-600 text-white rounded-full flex items-center justify-center font-bold text-sm">
                  4
                </div>
              </div>
              <div className="flex-1">
                <h3 className="text-2xl font-bold text-foreground mb-2">
                  Unlock Pro Mode (when ready)
                </h3>
                <p className="text-muted-foreground mb-4">
                  Flip one toggle to activate your public Mentor presence. Keep Finder + Mentor in a single account.
                </p>
                <div className="bg-background rounded-lg p-4 border">
                  <div className="flex items-center justify-between">
                    <span className="font-medium text-foreground">Pro Mode</span>
                    <div className="flex items-center space-x-2">
                      <Switch />
                      <span className="text-sm text-muted-foreground">One toggle. Public profile on.</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Connecting Line */}
            <div className="ml-4 w-0.5 h-8 bg-border"></div>

            {/* Step 5 */}
            <div className="flex items-start space-x-4">
              <div className="flex-shrink-0">
                <div className="w-8 h-8 bg-purple-600 text-white rounded-full flex items-center justify-center font-bold text-sm">
                  5
                </div>
              </div>
              <div className="flex-1">
                <h3 className="text-2xl font-bold text-foreground mb-2">
                  Publish Your Public Mentor Page
                </h3>
                <p className="text-muted-foreground mb-4">
                  Your landing page replaces the need for a website. Add offerings, availability, reviews, and get discovered.
                </p>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <Card className="p-4 text-center">
                    <h4 className="font-semibold text-foreground mb-1">Profile & Credibility</h4>
                    <p className="text-xs text-muted-foreground">Bio, specialties, testimonials.</p>
                  </Card>
                  <Card className="p-4 text-center">
                    <h4 className="font-semibold text-foreground mb-1">Offerings & Booking</h4>
                    <p className="text-xs text-muted-foreground">Packages, calendar, payments.</p>
                  </Card>
                  <Card className="p-4 text-center">
                    <h4 className="font-semibold text-foreground mb-1">Academy & Content</h4>
                    <p className="text-xs text-muted-foreground">Courses, events, resources.</p>
                  </Card>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column - Scout Guide */}
          <div className="lg:col-span-1">
            <Card className="bg-primary text-white p-6 sticky top-8">
              <div className="flex items-center space-x-2 mb-4">
                <div className="w-3 h-3 bg-white/30 rounded-full"></div>
                <span className="text-sm font-medium">Scout Guide</span>
              </div>
              <h3 className="text-xl font-bold mb-4">
                How Scout Harmonizes Onboarding
              </h3>
              <div className="space-y-3 text-sm">
                <div className="flex items-start space-x-2">
                  <div className="w-1.5 h-1.5 bg-white rounded-full mt-2 flex-shrink-0"></div>
                  <p>Removes the Finder vs. Mentor decision at signup.</p>
                </div>
                <div className="flex items-start space-x-2">
                  <div className="w-1.5 h-1.5 bg-white rounded-full mt-2 flex-shrink-0"></div>
                  <p>Greets you in the Help Center; keeps it private by default.</p>
                </div>
                <div className="flex items-start space-x-2">
                  <div className="w-1.5 h-1.5 bg-white rounded-full mt-2 flex-shrink-0"></div>
                  <p>Suggests mentors and resources as your clarity grows.</p>
                </div>
                <div className="flex items-start space-x-2">
                  <div className="w-1.5 h-1.5 bg-white rounded-full mt-2 flex-shrink-0"></div>
                  <p>Prompts Pro Mode when signals show you're ready to serve.</p>
                </div>
                <div className="flex items-start space-x-2">
                  <div className="w-1.5 h-1.5 bg-white rounded-full mt-2 flex-shrink-0"></div>
                  <p>Keeps Finder & Mentor in one account — seamless switching.</p>
                </div>
              </div>
              <Button 
                variant="secondary" 
                className="w-full mt-6 bg-gmh-amber hover:bg-gmh-amber/90 text-white border-0"
              >
                Start your journey
              </Button>
            </Card>
          </div>
        </div>
      </div>
    </section>
  );
};