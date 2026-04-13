import { Header } from "@/components/navigation/Header";
import { FooterSection } from "@/components/sections/FooterSection";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { MessageSquare, ThumbsUp, Eye, Plus } from "lucide-react";

const posts = [
  {
    id: 1,
    author: "Linda Vasquez",
    date: "Apr 10, 2026",
    topic: "Home Improvement Tips",
    title: "Best way to prep walls before painting?",
    excerpt:
      "I just moved into a 1970s ranch and the walls have texture everywhere. What's the most efficient way to smooth them out before repainting? Any pros have product recommendations?",
    likes: 24,
    replies: 11,
    views: 187,
  },
  {
    id: 2,
    author: "Marcus Reed",
    date: "Apr 8, 2026",
    topic: "Before & After",
    title: "Backyard deck build — 3 weekends, $2,400",
    excerpt:
      "Sharing our DIY composite deck project. Used a local GMH contractor for the footings and did the rest ourselves. Photos inside!",
    likes: 58,
    replies: 22,
    views: 410,
  },
  {
    id: 3,
    author: "Aisha Johnson",
    date: "Apr 6, 2026",
    topic: "Q&A",
    title: "Plumber vs handyman for a leaking faucet?",
    excerpt:
      "Is it overkill to hire a licensed plumber for a dripping kitchen faucet, or should I just book a handyman? Want to make sure it's done right without overpaying.",
    likes: 15,
    replies: 9,
    views: 134,
  },
  {
    id: 4,
    author: "Tom Shelby",
    date: "Apr 3, 2026",
    topic: "Pro Tips",
    title: "5 things I wish every homeowner knew about HVAC",
    excerpt:
      "As a 15-year HVAC tech, here are the maintenance basics that can save you thousands and keep your system running for decades.",
    likes: 91,
    replies: 34,
    views: 620,
  },
  {
    id: 5,
    author: "Rachel Kim",
    date: "Apr 1, 2026",
    topic: "Before & After",
    title: "Kitchen backsplash transformation on a budget",
    excerpt:
      "Peel-and-stick tile from the hardware store plus a Saturday afternoon. Total cost: $85. The results blew my mind.",
    likes: 47,
    replies: 18,
    views: 305,
  },
];

const topicColors: Record<string, string> = {
  "Home Improvement Tips": "bg-gmh-emerald/10 text-gmh-emerald border-gmh-emerald/30",
  "Before & After": "bg-gmh-amber/10 text-gmh-amber border-gmh-amber/30",
  "Q&A": "bg-gmh-sky/10 text-gmh-sky border-gmh-sky/30",
  "Pro Tips": "bg-gmh-slate/10 text-gmh-slate border-gmh-slate/30",
};

const Community = () => {
  return (
    <div className="min-h-screen bg-gradient-subtle">
      <Header />

      {/* Hero */}
      <section className="pt-48 sm:pt-56 md:pt-64 pb-16 bg-gradient-to-br from-gmh-slate via-gmh-slate-light to-gmh-slate">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-white">
          <h1 className="text-3xl sm:text-4xl md:text-6xl font-bold mb-6">
            GMH Community
          </h1>
          <p className="text-lg md:text-xl text-muted max-w-2xl mx-auto mb-8">
            Share tips, ask questions, post before-and-after photos, and connect
            with homeowners and local pros in your area.
          </p>
          <Button className="bg-gmh-emerald hover:bg-gmh-emerald/90 text-white px-8 py-3 text-lg h-auto">
            <Plus className="w-5 h-5 mr-2" />
            Start a Discussion
          </Button>
        </div>
      </section>

      {/* Topic filters */}
      <section className="py-8 border-b">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap gap-3 justify-center">
            {["All", "Home Improvement Tips", "Before & After", "Q&A", "Pro Tips"].map(
              (topic) => (
                <Badge
                  key={topic}
                  variant={topic === "All" ? "default" : "outline"}
                  className="cursor-pointer px-4 py-1.5 text-sm"
                >
                  {topic}
                </Badge>
              )
            )}
          </div>
        </div>
      </section>

      {/* Posts */}
      <section className="py-12">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          {posts.map((post) => (
            <Card
              key={post.id}
              className="p-6 hover:shadow-lg transition-shadow cursor-pointer"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-3 mb-2 flex-wrap">
                    <Badge
                      variant="outline"
                      className={topicColors[post.topic] || ""}
                    >
                      {post.topic}
                    </Badge>
                    <span className="text-sm text-muted-foreground">
                      {post.date}
                    </span>
                  </div>

                  <h3 className="text-lg font-semibold text-gmh-slate mb-1">
                    {post.title}
                  </h3>
                  <p className="text-sm text-muted-foreground mb-3 line-clamp-2">
                    {post.excerpt}
                  </p>

                  <div className="flex items-center gap-5 text-sm text-muted-foreground">
                    <span className="font-medium text-gmh-slate">
                      {post.author}
                    </span>
                    <span className="flex items-center gap-1">
                      <ThumbsUp className="w-4 h-4" /> {post.likes}
                    </span>
                    <span className="flex items-center gap-1">
                      <MessageSquare className="w-4 h-4" /> {post.replies}
                    </span>
                    <span className="flex items-center gap-1">
                      <Eye className="w-4 h-4" /> {post.views}
                    </span>
                  </div>
                </div>
              </div>
            </Card>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 bg-gmh-emerald/5">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <h2 className="text-2xl font-bold text-gmh-slate mb-4">
            Have a question or a project to share?
          </h2>
          <p className="text-muted-foreground mb-6">
            Join the conversation and help your neighbors tackle their next home
            project.
          </p>
          <Button className="bg-gmh-emerald hover:bg-gmh-emerald/90 text-white px-8 py-3 h-auto">
            <Plus className="w-5 h-5 mr-2" />
            Start a Discussion
          </Button>
        </div>
      </section>

      <FooterSection />
    </div>
  );
};

export default Community;
