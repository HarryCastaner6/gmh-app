import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Plus, Mail, Share2 } from "lucide-react";
import mentorCoverDefault from "@/assets/hero-background.jpg";


interface JoinCircleHeroProps {
  name: string;
  description: string | null;
  coverImageUrl?: string | null;
  circleImageUrl?: string | null;
  priceCents: number;
  currentMembers: number | null;
  visibility?: string;
  tags?: string[];
  createdAt?: string;
  onJoin: () => void;
  onContactMentor?: () => void;
}

export function JoinCircleHero({
  name,
  description,
  coverImageUrl,
  circleImageUrl,
  priceCents,
  currentMembers,
  visibility = "public",
  tags = [],
  createdAt,
  onJoin,
  onContactMentor,
}: JoinCircleHeroProps) {
  const coverImage = coverImageUrl || mentorCoverDefault;
  const avatarImage = circleImageUrl || logoCircle;
  const memberCount = currentMembers || 0;
  const formattedMembers = memberCount >= 1000 
    ? `${(memberCount / 1000).toFixed(1)}K` 
    : memberCount.toString();
  const priceDisplay = priceCents === 0 
    ? "Free" 
    : `$${(priceCents / 100).toFixed(0)}/Month`;
  const displayTags = tags?.slice(0, 2) || ["Community"];
  
  const createdYear = createdAt 
    ? new Date(createdAt).getFullYear() 
    : 2024;

  const tabs = [
    { id: "focus", label: "Circle Focus" },
    { id: "conduct", label: "Code of Conduct" },
    { id: "discussion", label: "Discussion" },
    { id: "media", label: "Media" },
    { id: "events", label: "Events" },
  ];

  const [activeTab, setActiveTab] = useState("focus");
  const [showFullDescription, setShowFullDescription] = useState(false);

  const fullDescription = description || "A community circle on Get Myself Help.";

  return (
    <div className="relative">
      {/* Cover Image - matches logged-in version */}
      <div className="relative w-full h-[360px] md:h-[480px] lg:h-[520px] overflow-hidden">
        <img
          src={coverImage}
          alt="Circle cover"
          className="w-full h-full object-cover object-top"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent" />
      </div>

      {/* Content section with avatar overlap - matches logged-in version */}
      <div className="relative bg-card border-b border-border">
        <div className="container mx-auto max-w-6xl px-4">
          <div className="flex flex-col md:flex-row gap-4 md:gap-8 pb-4">
            {/* Avatar - clean circle, no gold ring */}
            <div className="relative -mt-20 md:-mt-24 flex-shrink-0 self-start">
              <div className="w-[160px] h-[160px] md:w-[180px] md:h-[180px] rounded-full overflow-hidden border-4 border-card shadow-xl bg-card">
                <img
                  src={avatarImage}
                  alt={name}
                  className="w-full h-full object-cover"
                />
              </div>
              <p className="text-center mt-2 text-xs text-muted-foreground">
                Circle since {createdYear}
              </p>
            </div>

            {/* Circle Info */}
            <div className="flex-1 pt-2 md:pt-4">
              <h1 className="text-2xl md:text-3xl lg:text-4xl font-black text-gmh-slate leading-tight mb-3" style={{ fontFamily: "'Nunito Sans', sans-serif" }}>
                {name}
              </h1>

              <div className="flex flex-wrap gap-2 mb-4">
                <span className="px-4 py-1.5 bg-muted rounded text-sm font-medium text-foreground">
                  {visibility === "public" ? "Public" : "Private"}
                </span>
                <span className="px-4 py-1.5 bg-muted rounded text-sm text-muted-foreground">
                  {formattedMembers} Members
                </span>
                <span className="px-4 py-1.5 bg-muted rounded text-sm font-medium text-gmh-amber">
                  {priceDisplay}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <Button 
                  onClick={onJoin}
                  className="bg-blue-600 hover:bg-blue-700 text-white font-semibold px-6"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Join Circle
                </Button>
                <Button 
                  variant="outline" 
                  onClick={onContactMentor}
                  className="border-border hover:bg-muted px-6"
                >
                  <Mail className="w-4 h-4 mr-2" />
                  Contact Mentor
                </Button>
              </div>
            </div>
          </div>

          {/* Tab Navigation - matches logged-in version */}
          <nav className="flex items-center gap-6 overflow-x-auto pb-0 -mb-px">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`pb-3 text-sm font-semibold whitespace-nowrap border-b-2 transition-colors ${
                  activeTab === tab.id
                    ? "border-destructive text-destructive"
                    : "border-transparent text-foreground hover:text-destructive/70"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </nav>
        </div>
      </div>

      {/* Tab Content */}
      <div className="container mx-auto max-w-6xl px-4 py-6">
        {activeTab === "focus" && (
          <div>
            <p className={`text-foreground leading-relaxed ${!showFullDescription ? "line-clamp-4" : ""}`}>
              {fullDescription}
            </p>
            {fullDescription.length > 200 && (
              <button
                onClick={() => setShowFullDescription(!showFullDescription)}
                className="text-gmh-slate font-semibold mt-2 hover:underline text-sm"
              >
                {showFullDescription ? "See less" : "Read more"}
              </button>
            )}
          </div>
        )}

        {activeTab === "conduct" && (
          <div className="space-y-4">
            {["Respectful, human communication", "No selling, spamming, or extraction behavior", "Clear boundaries around advice and responsibility", "No pressure to participate beyond personal comfort"].map((rule) => (
              <div key={rule} className="flex items-start gap-3">
                <div className="w-5 h-5 rounded-full border-2 border-muted-foreground flex-shrink-0 mt-0.5" />
                <p className="text-foreground">{rule}</p>
              </div>
            ))}
            <a href="/community-guidelines" className="text-gmh-slate font-medium underline text-sm mt-4 block">
              View Ethics and Safety Charter
            </a>
          </div>
        )}

        {activeTab === "discussion" && (
          <p className="text-muted-foreground">Join to see discussions.</p>
        )}

        {activeTab === "media" && (
          <p className="text-muted-foreground">Join to see media content.</p>
        )}

        {activeTab === "events" && (
          <p className="text-muted-foreground">Join to see upcoming events.</p>
        )}
      </div>
    </div>
  );
}
