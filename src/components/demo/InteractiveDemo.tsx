import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { 
  Play, 
  Pause, 
  RotateCcw, 
  Sparkles, 
  Users, 
  Brain, 
  Star,
  ArrowRight,
  Briefcase,
  Target,
  Heart
} from "lucide-react";
import { cn } from "@/lib/utils";

interface DemoStep {
  id: number;
  title: string;
  description: string;
  action: string;
  highlight?: string;
}

const demoSteps: DemoStep[] = [
  {
    id: 1,
    title: "Describe Your Goals",
    description: "Tell Scout AI what you want to achieve in your career",
    action: "I want to transition into product management at a tech startup",
    highlight: "AI processes your career goals and aspirations"
  },
  {
    id: 2,
    title: "AI Analysis",
    description: "Our AI analyzes your goals against our mentor database", 
    action: "Analyzing 500+ mentors for product management expertise...",
    highlight: "Machine learning matches based on skills, experience, and success metrics"
  },
  {
    id: 3,
    title: "Smart Matching",
    description: "AI presents the top 3 mentors perfectly aligned with your needs",
    action: "Found 3 highly compatible mentors",
    highlight: "Compatibility scores based on goals, personality, and learning style"
  }
];

const demoMentors = [
  {
    id: "demo-1",
    name: "Sarah Chen",
    title: "VP of Product at Stripe",
    rating: 4.9,
    mentees: 47,
    match: 94,
    expertise: ["Product Strategy", "Team Leadership", "Fintech"],
    avatar: "SC"
  },
  {
    id: "demo-2", 
    name: "Marcus Johnson",
    title: "Head of Product at Notion",
    rating: 4.8,
    mentees: 32,
    match: 91,
    expertise: ["Product Design", "User Research", "SaaS"],
    avatar: "MJ"
  },
  {
    id: "demo-3",
    name: "Elena Rodriguez",
    title: "CPO at Figma",
    rating: 5.0,
    mentees: 28,
    match: 89,
    expertise: ["Design Systems", "Product Vision", "B2B"],
    avatar: "ER"
  }
];

export const InteractiveDemo = () => {
  const [currentStep, setCurrentStep] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [showMentors, setShowMentors] = useState(false);

  const handlePlay = () => {
    setIsPlaying(true);
    setCurrentStep(0);
    setShowMentors(false);
    
    // Simulate step progression
    const stepInterval = setInterval(() => {
      setCurrentStep(prev => {
        if (prev >= demoSteps.length - 1) {
          clearInterval(stepInterval);
          setShowMentors(true);
          setIsPlaying(false);
          return prev;
        }
        return prev + 1;
      });
    }, 2500);
  };

  const handleReset = () => {
    setCurrentStep(0);
    setIsPlaying(false);
    setShowMentors(false);
  };

  return (
    <div className="max-w-4xl mx-auto p-6">
      <Card className="shadow-elegant border-border bg-gradient-subtle">
        <CardHeader className="text-center">
          <div className="flex items-center justify-center gap-2 mb-4">
            <div className="w-10 h-10 bg-gradient-to-r from-purple-600 to-blue-600 rounded-full flex items-center justify-center">
              <Brain className="w-5 h-5 text-white" />
            </div>
            <CardTitle className="text-2xl font-bold text-foreground">
              Interactive Matching Demo
            </CardTitle>
          </div>
          <p className="text-muted-foreground">
            See how our AI-powered matching works with real examples
          </p>
          <Badge variant="secondary" className="w-fit mx-auto mt-2 bg-gradient-to-r from-purple-100 to-blue-100 text-purple-700">
            <Sparkles className="w-3 h-3 mr-1" />
            Demo Mode
          </Badge>
        </CardHeader>

        <CardContent className="space-y-6">
          {/* Control Buttons */}
          <div className="flex justify-center gap-4">
            <Button
              onClick={handlePlay}
              disabled={isPlaying}
              className="bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700"
            >
              {isPlaying ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2" />
                  Running Demo...
                </>
              ) : (
                <>
                  <Play className="w-4 h-4 mr-2" />
                  Start Demo
                </>
              )}
            </Button>
            <Button variant="outline" onClick={handleReset}>
              <RotateCcw className="w-4 h-4 mr-2" />
              Reset
            </Button>
          </div>

          {/* Demo Steps */}
          <div className="space-y-4">
            {demoSteps.map((step, index) => (
              <div
                key={step.id}
                className={cn(
                  "p-4 rounded-lg border transition-all duration-500",
                  index <= currentStep
                    ? "border-blue-300 bg-blue-50 dark:bg-blue-950 dark:border-blue-700"
                    : "border-border bg-muted",
                  index === currentStep && isPlaying && "animate-pulse"
                )}
              >
                <div className="flex items-start gap-4">
                  <div
                    className={cn(
                      "w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold transition-colors",
                      index <= currentStep
                        ? "bg-blue-600 text-white"
                        : "bg-muted-foreground text-background"
                    )}
                  >
                    {step.id}
                  </div>
                  <div className="flex-1">
                    <h3 className="font-semibold text-foreground mb-1">
                      {step.title}
                    </h3>
                    <p className="text-sm text-muted-foreground mb-2">
                      {step.description}
                    </p>
                    {index <= currentStep && (
                      <div className="bg-background rounded-md p-3 border">
                        <p className="text-sm font-medium text-foreground">
                          {step.action}
                        </p>
                        {step.highlight && (
                          <p className="text-xs text-purple-600 mt-1">
                            💡 {step.highlight}
                          </p>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Demo Results */}
          {showMentors && (
            <div className="animate-fade-in">
              <div className="text-center mb-6">
                <h3 className="text-xl font-semibold text-foreground mb-2">
                  🎯 Perfect Matches Found!
                </h3>
                <p className="text-muted-foreground">
                  Here are your top mentor recommendations based on AI analysis
                </p>
              </div>

              <div className="grid md:grid-cols-3 gap-4">
                {demoMentors.map((mentor, index) => (
                  <Card
                    key={mentor.id}
                    className={cn(
                      "relative overflow-hidden transition-all duration-300 hover:shadow-lg cursor-pointer",
                      index === 0 && "ring-2 ring-purple-500 ring-offset-2"
                    )}
                  >
                    {index === 0 && (
                      <Badge className="absolute top-2 right-2 bg-purple-600">
                        Best Match
                      </Badge>
                    )}
                    
                    <CardContent className="p-4">
                      <div className="flex items-start gap-3 mb-3">
                        <Avatar className="w-12 h-12">
                          <AvatarFallback className="bg-gradient-to-r from-purple-600 to-blue-600 text-white">
                            {mentor.avatar}
                          </AvatarFallback>
                        </Avatar>
                        <div className="flex-1">
                          <h4 className="font-semibold text-foreground">
                            {mentor.name}
                          </h4>
                          <p className="text-sm text-muted-foreground flex items-center gap-1">
                            <Briefcase className="w-3 h-3" />
                            {mentor.title}
                          </p>
                        </div>
                      </div>

                      {/* Match Score */}
                      <div className="mb-3 p-2 bg-gradient-to-r from-purple-50 to-blue-50 dark:from-purple-950 dark:to-blue-950 rounded-lg">
                        <div className="flex items-center justify-between text-sm">
                          <span className="text-muted-foreground">Match Score</span>
                          <span className="font-bold text-purple-600">
                            {mentor.match}%
                          </span>
                        </div>
                        <div className="w-full bg-background rounded-full h-2 mt-1">
                          <div
                            className="bg-gradient-to-r from-purple-600 to-blue-600 h-2 rounded-full transition-all duration-500"
                            style={{ width: `${mentor.match}%` }}
                          ></div>
                        </div>
                      </div>

                      {/* Stats */}
                      <div className="flex items-center gap-4 mb-3 text-sm">
                        <div className="flex items-center gap-1">
                          <Star className="w-3 h-3 text-yellow-500 fill-current" />
                          <span className="font-medium">{mentor.rating}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <Users className="w-3 h-3 text-blue-500" />
                          <span>{mentor.mentees} mentees</span>
                        </div>
                      </div>

                      {/* Expertise */}
                      <div className="space-y-2">
                        <p className="text-xs text-muted-foreground">Expertise:</p>
                        <div className="flex flex-wrap gap-1">
                          {mentor.expertise.map((skill) => (
                            <Badge
                              key={skill}
                              variant="secondary"
                              className="text-xs"
                            >
                              {skill}
                            </Badge>
                          ))}
                        </div>
                      </div>

                      {/* CTA Button */}
                      <Button
                        className="w-full mt-4 bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700"
                        size="sm"
                      >
                        <Heart className="w-3 h-3 mr-2" />
                        Connect Now
                      </Button>
                    </CardContent>
                  </Card>
                ))}
              </div>

              <div className="text-center mt-6">
                <Button variant="outline" className="mr-4">
                  <Target className="w-4 h-4 mr-2" />
                  Refine Search
                </Button>
                <Button className="bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700">
                  <ArrowRight className="w-4 h-4 mr-2" />
                  Try Real Matching
                </Button>
              </div>
            </div>
          )}

          {/* Call to Action */}
          <div className="text-center p-6 bg-gradient-to-r from-purple-50 to-blue-50 dark:from-purple-950 dark:to-blue-950 rounded-lg">
            <h3 className="text-lg font-semibold text-foreground mb-2">
              Ready to Find Your Perfect Mentor?
            </h3>
            <p className="text-muted-foreground mb-4">
              This is just a demo. The real platform has 500+ verified mentors waiting to help you succeed.
            </p>
            <Button className="bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700">
              Get Started Now
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};