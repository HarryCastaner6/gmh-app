import { Header } from "@/components/navigation/Header";
import { FooterSection } from "@/components/sections/FooterSection";
import { FinderDashboard } from "@/components/dashboard/FinderDashboard";
import { useProfile } from "@/contexts/ProfileContext";
import { useUserProfile } from "@/hooks/useUserProfile";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowRight, BookOpen, Users, Target, TrendingUp } from "lucide-react";
import { Link } from "react-router-dom";

const ForYou = () => {
  const { isFinderMode, isMentorMode } = useProfile();
  const { profile: userProfile } = useUserProfile();

  const finderContent = [
    {
      title: "Discover Your Perfect Mentor",
      description: "Browse our curated network of industry experts ready to guide your journey.",
      icon: Users,
      link: "/browse",
      action: "Start Browsing"
    },
    {
      title: "AI-Powered Matching",
      description: "Let our AI find mentors that perfectly align with your goals and aspirations.",
      icon: Target,
      link: "/ai-matching",
      action: "Try AI Matching"
    },
    {
      title: "Help Center",
      description: "Access courses and resources tailored to accelerate your personal growth.",
      icon: BookOpen,
      link: "/personal-academy",
      action: "Start Learning"
    },
    {
      title: "Track Your Progress",
      description: "Monitor your development journey with our comprehensive progress tracking tools.",
      icon: TrendingUp,
      link: "/progress",
      action: "View Progress"
    }
  ];

  const mentorContent = [
    {
      title: "Find Your Next Mentee",
      description: "Connect with passionate individuals seeking guidance in your area of expertise.",
      icon: Users,
      link: "/browse?mode=mentor",
      action: "Browse Mentees"
    },
    {
      title: "Business Resources",
      description: "Enhance your mentoring skills with our specialized training and resources.",
      icon: BookOpen,
      link: "/mentor-academy",
      action: "Access Academy"
    },
    {
      title: "Business Tools",
      description: "Access professional tools to manage your mentoring practice effectively.",
      icon: Target,
      link: "/business-tools",
      action: "Use Tools"
    },
    {
      title: "Impact Dashboard",
      description: "See the measurable impact you're making in your mentees' lives.",
      icon: TrendingUp,
      link: "/progress",
      action: "View Impact"
    }
  ];

  const content = isMentorMode ? mentorContent : finderContent;
  const title = isMentorMode ? "For Mentors" : "For Finders";
  const subtitle = isMentorMode 
    ? "Everything you need to become an exceptional mentor and make a lasting impact"
    : "Your personalized pathway to finding the perfect mentor and achieving your goals";

  return (
    <div className="min-h-screen">
      {isMentorMode ? (
        <div className="pt-32 md:pt-36">
          <div className="container mx-auto px-4 py-8">
            <div className="text-center mb-12">
              <div className="flex items-center justify-center gap-3 mb-6">
                <div className="w-12 h-12 rounded-full bg-indigo-500 flex items-center justify-center">
                  <Users className="w-6 h-6 text-white" />
                </div>
                <h1 className="text-4xl md:text-6xl font-bold gradient-text">
                  Mentor Dashboard
                </h1>
              </div>
              <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
                Everything you need to become an exceptional mentor and make a lasting impact
              </p>
            </div>
          </div>
        </div>
      ) : (
        <FinderDashboard />
      )}
      
      {!isMentorMode && (
        <div className="bg-background">
          <Header />
          <main className="pt-32 md:pt-36">
            <section className="py-20">
              <div className="container mx-auto px-4">
                <div className="text-center mb-12">
                  <h1 className="text-4xl md:text-6xl font-bold mb-6 gradient-text">
                    {title}
                  </h1>
                  <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
                    {subtitle}
                  </p>
                </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mt-16">
              {content.map((item, index) => (
                <Card key={index} className="group hover:shadow-lg transition-shadow duration-300">
                  <CardHeader>
                    <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-primary to-primary/80 flex items-center justify-center mb-4">
                      <item.icon className="w-6 h-6 text-white" />
                    </div>
                    <CardTitle className="text-xl">{item.title}</CardTitle>
                    <CardDescription className="text-sm">
                      {item.description}
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <Button asChild className="w-full group-hover:bg-primary/90 transition-colors">
                      <Link to={item.link}>
                        {item.action}
                        <ArrowRight className="w-4 h-4 ml-2" />
                      </Link>
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>

            {!isMentorMode && !userProfile?.is_mentor && (
              <div className="mt-16 text-center">
                <Card className="max-w-2xl mx-auto bg-gradient-to-r from-primary/10 to-secondary/10 border-primary/20">
                  <CardHeader>
                    <CardTitle className="text-2xl gradient-text">Ready to Make an Impact?</CardTitle>
                    <CardDescription className="text-base">
                      Join our mentor community and start guiding the next generation of leaders.
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <Button asChild size="lg" className="bg-gradient-to-r from-primary to-secondary hover:opacity-90">
                      <Link to="/become-mentor-application">
                        Apply to Become a Mentor
                        <ArrowRight className="w-4 h-4 ml-2" />
                      </Link>
                    </Button>
                  </CardContent>
                </Card>
              </div>
            )}
              </div>
            </section>
          </main>
          <FooterSection />
        </div>
      )}
    </div>
  );
};

export default ForYou;