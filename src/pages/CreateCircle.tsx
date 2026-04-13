import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Header } from "@/components/navigation/Header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { FooterSection } from "@/components/sections/FooterSection";
import {
  Camera,
  DollarSign,
  MapPin,
  Briefcase,
  CheckCircle2,
  ChevronDown,
} from "lucide-react";

const SERVICE_CATEGORIES = [
  "Painting",
  "Plumbing",
  "Electrical",
  "HVAC",
  "Landscaping",
  "Roofing",
  "Carpentry",
  "Cleaning",
  "Handyman",
  "Moving",
  "Pest Control",
  "Flooring",
  "Other",
];

export default function CreateCircle() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    serviceName: "",
    category: "",
    description: "",
    serviceArea: "",
    pricingMin: "",
    pricingMax: "",
  });
  const [photos, setPhotos] = useState<string[]>([]);
  const [submitted, setSubmitted] = useState(false);

  const handleChange = (
    field: string,
    value: string
  ) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handlePhotoUpload = () => {
    // Placeholder: would open file picker in real implementation
    setPhotos((prev) => [
      ...prev,
      `https://placehold.co/400x300/e2e8f0/475569?text=Photo+${prev.length + 1}`,
    ]);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
  };

  if (submitted) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <main className="pt-32 md:pt-36 pb-20 px-4">
          <div className="max-w-lg mx-auto text-center">
            <div className="w-20 h-20 rounded-full bg-gmh-emerald/10 flex items-center justify-center mx-auto mb-6">
              <CheckCircle2 className="w-10 h-10 text-gmh-emerald" />
            </div>
            <h1 className="text-3xl font-bold text-gmh-slate mb-3">
              Listing Created!
            </h1>
            <p className="text-muted-foreground mb-8">
              Your service listing for "{formData.serviceName}" is now live. Customers in{" "}
              {formData.serviceArea || "your area"} can find you in the directory.
            </p>
            <div className="flex gap-3 justify-center">
              <Button
                onClick={() => navigate("/my-listings")}
                className="bg-gmh-slate hover:bg-gmh-slate/90 text-white"
              >
                View My Listings
              </Button>
              <Button
                onClick={() => navigate("/browse")}
                variant="outline"
                className="border-gmh-slate text-gmh-slate"
              >
                Browse Services
              </Button>
            </div>
          </div>
        </main>
        <FooterSection />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />

      <main className="pt-32 md:pt-36 pb-20 px-4">
        <div className="max-w-2xl mx-auto">
          {/* Page header */}
          <div className="text-center mb-10">
            <Badge className="mb-3 bg-gmh-emerald/10 text-gmh-emerald border-gmh-emerald/20">
              <Briefcase className="w-3.5 h-3.5 mr-1" />
              For Service Professionals
            </Badge>
            <h1 className="text-3xl md:text-4xl font-bold text-gmh-slate mb-2">
              Create a Service Listing
            </h1>
            <p className="text-muted-foreground text-lg">
              List your service and connect with customers who need your help.
            </p>
          </div>

          <form onSubmit={handleSubmit}>
            <Card className="border border-border/60 shadow-sm mb-6">
              <CardHeader>
                <CardTitle className="text-lg text-gmh-slate">
                  Service Details
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-5">
                {/* Service Name */}
                <div>
                  <label className="block text-sm font-medium text-gmh-slate mb-1.5">
                    Service / Business Name *
                  </label>
                  <Input
                    placeholder="e.g. Mike's Premium Painting"
                    value={formData.serviceName}
                    onChange={(e) => handleChange("serviceName", e.target.value)}
                    className="h-11"
                    required
                  />
                </div>

                {/* Category */}
                <div>
                  <label className="block text-sm font-medium text-gmh-slate mb-1.5">
                    Category *
                  </label>
                  <div className="relative">
                    <select
                      value={formData.category}
                      onChange={(e) => handleChange("category", e.target.value)}
                      className="w-full h-11 px-3 pr-10 rounded-md border border-input bg-background text-sm appearance-none focus:outline-none focus:ring-2 focus:ring-gmh-emerald"
                      required
                    >
                      <option value="">Select a category</option>
                      {SERVICE_CATEGORIES.map((cat) => (
                        <option key={cat} value={cat.toLowerCase()}>
                          {cat}
                        </option>
                      ))}
                    </select>
                    <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
                  </div>
                </div>

                {/* Description */}
                <div>
                  <label className="block text-sm font-medium text-gmh-slate mb-1.5">
                    Description *
                  </label>
                  <Textarea
                    placeholder="Describe your service, experience, and what sets you apart..."
                    value={formData.description}
                    onChange={(e) => handleChange("description", e.target.value)}
                    rows={4}
                    required
                  />
                  <p className="text-xs text-muted-foreground mt-1">
                    Minimum 20 characters. Be specific about what you offer.
                  </p>
                </div>
              </CardContent>
            </Card>

            <Card className="border border-border/60 shadow-sm mb-6">
              <CardHeader>
                <CardTitle className="text-lg text-gmh-slate flex items-center gap-2">
                  <MapPin className="w-5 h-5 text-gmh-sky" />
                  Service Area
                </CardTitle>
              </CardHeader>
              <CardContent>
                <Input
                  placeholder="e.g. Miami, FL / Greater Houston Area"
                  value={formData.serviceArea}
                  onChange={(e) => handleChange("serviceArea", e.target.value)}
                  className="h-11"
                  required
                />
                <p className="text-xs text-muted-foreground mt-1">
                  City, region, or zip codes you serve.
                </p>
              </CardContent>
            </Card>

            <Card className="border border-border/60 shadow-sm mb-6">
              <CardHeader>
                <CardTitle className="text-lg text-gmh-slate flex items-center gap-2">
                  <DollarSign className="w-5 h-5 text-gmh-emerald" />
                  Pricing Range
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex gap-3 items-center">
                  <div className="flex-1">
                    <label className="block text-xs font-medium text-muted-foreground mb-1">
                      Starting at
                    </label>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground text-sm">
                        $
                      </span>
                      <Input
                        type="number"
                        placeholder="0"
                        value={formData.pricingMin}
                        onChange={(e) => handleChange("pricingMin", e.target.value)}
                        className="h-11 pl-7"
                      />
                    </div>
                  </div>
                  <span className="text-muted-foreground mt-5">to</span>
                  <div className="flex-1">
                    <label className="block text-xs font-medium text-muted-foreground mb-1">
                      Up to
                    </label>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground text-sm">
                        $
                      </span>
                      <Input
                        type="number"
                        placeholder="0"
                        value={formData.pricingMax}
                        onChange={(e) => handleChange("pricingMax", e.target.value)}
                        className="h-11 pl-7"
                      />
                    </div>
                  </div>
                </div>
                <p className="text-xs text-muted-foreground mt-2">
                  Give customers a ballpark. You can discuss exact quotes later.
                </p>
              </CardContent>
            </Card>

            <Card className="border border-border/60 shadow-sm mb-8">
              <CardHeader>
                <CardTitle className="text-lg text-gmh-slate flex items-center gap-2">
                  <Camera className="w-5 h-5 text-gmh-amber" />
                  Photos
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-3 gap-3 mb-4">
                  {photos.map((src, i) => (
                    <div
                      key={i}
                      className="aspect-[4/3] rounded-lg overflow-hidden border border-border"
                    >
                      <img
                        src={src}
                        alt={`Work photo ${i + 1}`}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  ))}
                  {photos.length < 6 && (
                    <button
                      type="button"
                      onClick={handlePhotoUpload}
                      className="aspect-[4/3] rounded-lg border-2 border-dashed border-border hover:border-gmh-emerald/50 flex flex-col items-center justify-center gap-1 text-muted-foreground hover:text-gmh-emerald transition-colors"
                    >
                      <Camera className="w-6 h-6" />
                      <span className="text-xs">Add Photo</span>
                    </button>
                  )}
                </div>
                <p className="text-xs text-muted-foreground">
                  Upload up to 6 photos of your work. Great photos get more leads.
                </p>
              </CardContent>
            </Card>

            {/* Submit */}
            <Button
              type="submit"
              className="w-full h-12 text-base font-semibold bg-gmh-emerald hover:bg-gmh-emerald/90 text-white"
            >
              Create My Listing
            </Button>
          </form>
        </div>
      </main>

      <FooterSection />
    </div>
  );
}
