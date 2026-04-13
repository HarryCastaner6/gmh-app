import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Header } from "@/components/navigation/Header";
import { FooterSection } from "@/components/sections/FooterSection";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Star, MapPin, Phone, Clock, Shield, ChevronLeft, DollarSign, Camera, MessageCircle, Mail, CheckCircle, Wrench } from "lucide-react";
import { getListingById } from "@/lib/store";
import { useAuth } from "@/hooks/useAuth";

function Stars({ rating, size = "sm" }: { rating: number; size?: "sm" | "md" }) {
  const cls = size === "md" ? "w-5 h-5" : "w-4 h-4";
  return (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((n) => (
        <Star key={n} className={`${cls} ${n <= Math.round(rating) ? "fill-gmh-amber text-gmh-amber" : "text-gray-300"}`} />
      ))}
    </div>
  );
}

export default function CircleDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [showContact, setShowContact] = useState(false);
  const [selectedPhoto, setSelectedPhoto] = useState(0);

  const listing = getListingById(id || "");

  if (!listing) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <main className="pt-[88px] pb-16">
          <div className="max-w-4xl mx-auto px-4 text-center py-20">
            <Wrench className="w-16 h-16 text-muted-foreground/30 mx-auto mb-4" />
            <h1 className="text-2xl font-bold mb-2">Listing Not Found</h1>
            <p className="text-muted-foreground mb-6">This service listing doesn't exist or has been removed.</p>
            <Button onClick={() => navigate("/directory")} className="bg-gmh-emerald hover:bg-gmh-emerald-dark text-white rounded-full">
              Browse All Pros
            </Button>
          </div>
        </main>
      </div>
    );
  }

  const handleContact = () => {
    if (!user) {
      navigate("/login?returnUrl=" + encodeURIComponent(`/circles/${id}`));
      return;
    }
    setShowContact(true);
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="pt-[88px] pb-20">
        <div className="max-w-5xl mx-auto px-4 mb-4">
          <button onClick={() => navigate(-1)} className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground transition-colors">
            <ChevronLeft className="w-4 h-4" />Back to results
          </button>
        </div>

        <div className="max-w-5xl mx-auto px-4">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Left column */}
            <div className="lg:col-span-2 space-y-6">
              {/* Photo gallery */}
              {listing.photos.length > 0 && (
                <div>
                  <div className="aspect-[16/10] rounded-xl overflow-hidden mb-3 bg-muted">
                    <img src={listing.photos[selectedPhoto]} alt={listing.business_name} className="w-full h-full object-cover" />
                  </div>
                  <div className="flex gap-2 overflow-x-auto pb-1">
                    {listing.photos.map((src, i) => (
                      <button
                        key={i}
                        onClick={() => setSelectedPhoto(i)}
                        className={`w-20 h-14 rounded-lg overflow-hidden border-2 shrink-0 transition-colors ${selectedPhoto === i ? "border-gmh-emerald" : "border-transparent hover:border-gray-300"}`}
                      >
                        <img src={src} alt={`Photo ${i + 1}`} className="w-full h-full object-cover" />
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Business info */}
              <div>
                <div className="flex items-start justify-between flex-wrap gap-2 mb-1">
                  <h1 className="text-2xl md:text-3xl font-extrabold text-foreground">{listing.business_name}</h1>
                  {listing.verified && (
                    <Badge className="bg-gmh-sky text-white border-0"><Shield className="w-3.5 h-3.5 mr-1" />Verified Pro</Badge>
                  )}
                </div>
                <p className="text-gmh-emerald font-semibold mb-3">{listing.category}</p>
                <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground mb-6">
                  {listing.location && <span className="flex items-center gap-1"><MapPin className="w-4 h-4" />{listing.location}</span>}
                  {listing.rating > 0 && (
                    <span className="flex items-center gap-1">
                      <Stars rating={listing.rating} />
                      <span className="font-semibold text-foreground ml-1">{listing.rating}</span>
                      ({listing.total_reviews} reviews)
                    </span>
                  )}
                  {listing.years_experience > 0 && <span>{listing.years_experience} years experience</span>}
                </div>
                <div className="text-muted-foreground whitespace-pre-line leading-relaxed">{listing.description}</div>
              </div>

              {/* Reviews */}
              {listing.reviews.length > 0 && (
                <div>
                  <h2 className="text-xl font-bold text-foreground mb-4 flex items-center gap-2">
                    <MessageCircle className="w-5 h-5" />Customer Reviews ({listing.total_reviews})
                  </h2>
                  <div className="space-y-4">
                    {listing.reviews.map((review, i) => (
                      <Card key={i} className="border">
                        <CardContent className="p-4">
                          <div className="flex items-center justify-between mb-2">
                            <div className="flex items-center gap-2">
                              <div className="w-8 h-8 rounded-full bg-gmh-slate/10 flex items-center justify-center text-sm font-semibold">{review.author.charAt(0)}</div>
                              <span className="font-medium text-sm">{review.author}</span>
                            </div>
                            <span className="text-xs text-muted-foreground">{review.date}</span>
                          </div>
                          <Stars rating={review.rating} />
                          <p className="text-sm text-muted-foreground mt-2">{review.text}</p>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Right column — sidebar */}
            <div>
              <Card className="border shadow-sm sticky top-24">
                <CardContent className="p-5">
                  {listing.price_range && listing.price_range !== "Contact for pricing" && (
                    <>
                      <div className="flex items-center gap-2 mb-1">
                        <DollarSign className="w-5 h-5 text-gmh-emerald" />
                        <span className="text-lg font-bold">{listing.price_range}</span>
                      </div>
                      <p className="text-xs text-muted-foreground mb-5">Typical project range. Final price depends on scope.</p>
                    </>
                  )}

                  {!showContact ? (
                    <>
                      <Button onClick={handleContact} className="w-full h-12 text-base font-semibold bg-gmh-emerald hover:bg-gmh-emerald-dark text-white mb-3">
                        <Phone className="w-4 h-4 mr-2" />
                        Get Contact Info — Free
                      </Button>
                      <p className="text-center text-xs text-muted-foreground">
                        <span className="font-semibold text-gmh-emerald">Free during beta!</span> Instantly unlock this pro's contact info.
                      </p>
                    </>
                  ) : (
                    <div className="bg-gmh-emerald/5 rounded-xl p-5 space-y-3">
                      <div className="flex items-center gap-2 text-gmh-emerald mb-2">
                        <CheckCircle className="w-5 h-5" />
                        <span className="font-semibold">Contact Unlocked!</span>
                      </div>
                      {listing.phone && (
                        <a href={`tel:${listing.phone}`} className="flex items-center gap-2 text-foreground font-semibold hover:text-gmh-emerald transition-colors">
                          <Phone className="w-4 h-4" />{listing.phone}
                        </a>
                      )}
                      <a href={`mailto:${listing.email}`} className="flex items-center gap-2 text-foreground hover:text-gmh-emerald transition-colors text-sm">
                        <Mail className="w-4 h-4" />{listing.email}
                      </a>
                      {listing.service_area && (
                        <p className="text-xs text-muted-foreground flex items-center gap-1"><MapPin className="w-3.5 h-3.5" />{listing.service_area}</p>
                      )}
                    </div>
                  )}

                  <div className="border-t mt-5 pt-4 space-y-3 text-sm text-muted-foreground">
                    {listing.photos.length > 0 && <div className="flex items-center gap-2"><Camera className="w-4 h-4" />{listing.photos.length} work photos</div>}
                    {listing.rating > 0 && <div className="flex items-center gap-2"><Star className="w-4 h-4 fill-gmh-amber text-gmh-amber" />{listing.rating} avg ({listing.total_reviews} reviews)</div>}
                    {listing.verified && <div className="flex items-center gap-2"><Shield className="w-4 h-4 text-gmh-sky" />Verified professional</div>}
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </main>
      <FooterSection />
    </div>
  );
}
