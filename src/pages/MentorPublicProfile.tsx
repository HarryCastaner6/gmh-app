import { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Header } from "@/components/navigation/Header";
import { FooterSection } from "@/components/sections/FooterSection";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Star,
  MapPin,
  Phone,
  Briefcase,
  ImagePlus,
  MessageCircle,
  CheckCircle2,
  Clock,
  DollarSign,
  ArrowLeft,
  Shield,
} from "lucide-react";

/* ------------------------------------------------------------------ */
/*  Static / placeholder data                                         */
/* ------------------------------------------------------------------ */

const STATIC_PRO = {
  businessName: "Harry's Home Repair",
  category: "Handyman",
  rating: 4.8,
  reviewCount: 34,
  yearsOfExperience: 8,
  serviceArea: "Miami-Dade County, FL",
  verified: true,
  description:
    "Professional home repair and maintenance services. We handle everything from small fixes to full renovations with quality craftsmanship and fair pricing. Licensed and insured with over 8 years of experience serving the Miami area.",
  portfolioPhotos: [
    { id: "1", label: "Kitchen Renovation" },
    { id: "2", label: "Bathroom Remodel" },
    { id: "3", label: "Deck Build" },
    { id: "4", label: "Drywall Repair" },
  ],
  reviews: [
    {
      id: "r1",
      author: "Maria S.",
      rating: 5,
      date: "Mar 2026",
      text: "Excellent work on our kitchen cabinets. Showed up on time, very professional, and the price was fair. Highly recommend!",
    },
    {
      id: "r2",
      author: "James T.",
      rating: 5,
      date: "Feb 2026",
      text: "Fixed a tricky plumbing issue that two other guys couldn't figure out. Fair price and great communication throughout.",
    },
    {
      id: "r3",
      author: "Linda K.",
      rating: 4,
      date: "Jan 2026",
      text: "Good quality work on our fence repair. Took a bit longer than expected but the end result was solid.",
    },
  ],
};

/* ------------------------------------------------------------------ */
/*  Stars helper                                                      */
/* ------------------------------------------------------------------ */

function StarRating({ rating }: { rating: number }) {
  return (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((i) => (
        <Star
          key={i}
          className={`h-4 w-4 ${
            i <= Math.round(rating)
              ? "fill-gmh-amber text-gmh-amber"
              : "text-gray-600"
          }`}
        />
      ))}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Component                                                         */
/* ------------------------------------------------------------------ */

export default function MentorPublicProfile() {
  const navigate = useNavigate();
  const { username } = useParams();
  const [showContact, setShowContact] = useState(false);

  const pro = STATIC_PRO;

  return (
    <div className="min-h-screen bg-gmh-slate">
      <Header />

      <main className="max-w-3xl mx-auto px-4 py-8">
        {/* Back */}
        <Button
          variant="ghost"
          size="sm"
          onClick={() => navigate(-1)}
          className="text-gray-400 hover:bg-white/10 mb-4"
        >
          <ArrowLeft className="h-4 w-4 mr-1" /> Back
        </Button>

        {/* Hero card */}
        <Card className="bg-white/5 border-white/10 mb-6">
          <CardContent className="pt-6">
            <div className="flex flex-col sm:flex-row gap-5 items-start">
              {/* Avatar placeholder */}
              <div className="h-24 w-24 shrink-0 rounded-xl bg-gmh-emerald/10 border border-gmh-emerald/30 flex items-center justify-center">
                <Briefcase className="h-10 w-10 text-gmh-emerald" />
              </div>

              <div className="flex-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <h1 className="text-2xl font-bold text-white">
                    {pro.businessName}
                  </h1>
                  {pro.verified && (
                    <Badge className="bg-gmh-sky/20 text-gmh-sky border-gmh-sky/30 gap-1">
                      <Shield className="h-3 w-3" /> Verified
                    </Badge>
                  )}
                </div>

                <Badge
                  variant="outline"
                  className="mt-1 border-white/20 text-gray-300"
                >
                  {pro.category}
                </Badge>

                <div className="flex flex-wrap items-center gap-4 mt-3 text-sm text-gray-400">
                  <span className="flex items-center gap-1">
                    <StarRating rating={pro.rating} />
                    <span className="ml-1 text-white font-medium">
                      {pro.rating}
                    </span>
                    <span>({pro.reviewCount} reviews)</span>
                  </span>
                  <span className="flex items-center gap-1">
                    <MapPin className="h-4 w-4" /> {pro.serviceArea}
                  </span>
                  <span className="flex items-center gap-1">
                    <Clock className="h-4 w-4" /> {pro.yearsOfExperience} yrs
                    experience
                  </span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* About */}
        <Card className="bg-white/5 border-white/10 mb-6">
          <CardHeader>
            <CardTitle className="text-white">About</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-gray-300 leading-relaxed">{pro.description}</p>
          </CardContent>
        </Card>

        {/* Portfolio */}
        <Card className="bg-white/5 border-white/10 mb-6">
          <CardHeader>
            <CardTitle className="text-white flex items-center gap-2">
              <ImagePlus className="h-5 w-5 text-gmh-amber" />
              Portfolio
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {pro.portfolioPhotos.map((photo) => (
                <div
                  key={photo.id}
                  className="aspect-square rounded-lg bg-white/5 border border-white/10 flex items-center justify-center"
                >
                  <div className="text-center text-gray-500">
                    <ImagePlus className="h-6 w-6 mx-auto mb-1" />
                    <span className="text-xs">{photo.label}</span>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Reviews */}
        <Card className="bg-white/5 border-white/10 mb-8">
          <CardHeader>
            <CardTitle className="text-white flex items-center gap-2">
              <MessageCircle className="h-5 w-5 text-gmh-sky" />
              Reviews ({pro.reviewCount})
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-5">
            {pro.reviews.map((review) => (
              <div
                key={review.id}
                className="border-b border-white/5 last:border-0 pb-4 last:pb-0"
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="text-white font-medium text-sm">
                    {review.author}
                  </span>
                  <span className="text-xs text-gray-500">{review.date}</span>
                </div>
                <StarRating rating={review.rating} />
                <p className="text-gray-400 text-sm mt-2">{review.text}</p>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Contact CTA */}
        <div className="text-center mb-12">
          <Button
            size="lg"
            onClick={() => setShowContact(true)}
            className="bg-gmh-emerald hover:bg-gmh-emerald/90 text-white px-10 text-lg"
          >
            <Phone className="h-5 w-5 mr-2" />
            Contact This Pro
          </Button>
          <p className="text-xs text-gray-500 mt-2 flex items-center justify-center gap-1">
            <DollarSign className="h-3 w-3" /> $2 connection fee applies
          </p>
        </div>

        {/* Simple contact confirmation overlay */}
        {showContact && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 px-4">
            <Card className="bg-gmh-slate border-white/10 max-w-sm w-full">
              <CardContent className="pt-6 text-center space-y-4">
                <CheckCircle2 className="h-12 w-12 text-gmh-emerald mx-auto" />
                <h2 className="text-xl font-bold text-white">
                  Connect with {pro.businessName}
                </h2>
                <p className="text-gray-400 text-sm">
                  A $2 connection fee will be charged to share your contact info
                  with this service pro. They will reach out to you directly.
                </p>
                <div className="flex gap-3 justify-center pt-2">
                  <Button
                    variant="outline"
                    onClick={() => setShowContact(false)}
                    className="border-white/20 text-gray-300 hover:bg-white/10"
                  >
                    Cancel
                  </Button>
                  <Button
                    className="bg-gmh-emerald hover:bg-gmh-emerald/90 text-white"
                    onClick={() => {
                      setShowContact(false);
                      // placeholder action
                    }}
                  >
                    <DollarSign className="h-4 w-4 mr-1" /> Pay $2 & Connect
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </main>

      <FooterSection />
    </div>
  );
}
