import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { Header } from "@/components/navigation/Header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Save,
  Building2,
  Phone,
  Mail,
  MapPin,
  Briefcase,
  ImagePlus,
  X,
  ArrowLeft,
} from "lucide-react";
import { toast } from "sonner";

const SERVICE_CATEGORIES = [
  "Plumbing",
  "Electrical",
  "HVAC",
  "Roofing",
  "Landscaping",
  "Painting",
  "Cleaning",
  "Moving",
  "Handyman",
  "Pest Control",
  "Auto Repair",
  "Personal Training",
  "Tutoring",
  "Photography",
  "Catering",
  "Legal Services",
  "Accounting",
  "Web Design",
  "Home Renovation",
  "Other",
];

const placeholderPhotos = [
  { id: "1", url: "", label: "Project 1" },
  { id: "2", url: "", label: "Project 2" },
  { id: "3", url: "", label: "Project 3" },
];

export default function MentorProfileEdit() {
  const navigate = useNavigate();
  const { user } = useAuth();

  const [form, setForm] = useState({
    businessName: "Harry's Home Repair",
    category: "Handyman",
    description:
      "Professional home repair and maintenance services. We handle everything from small fixes to full renovations with quality craftsmanship and fair pricing.",
    serviceArea: "Miami-Dade County, FL",
    phone: "(305) 555-0142",
    email: user?.email || "pro@example.com",
    yearsOfExperience: "8",
  });

  const [portfolioPhotos, setPortfolioPhotos] = useState(placeholderPhotos);
  const [saving, setSaving] = useState(false);

  const updateField = (field: string, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleRemovePhoto = (id: string) => {
    setPortfolioPhotos((prev) => prev.filter((p) => p.id !== id));
  };

  const handleAddPhoto = () => {
    const newId = String(Date.now());
    setPortfolioPhotos((prev) => [
      ...prev,
      { id: newId, url: "", label: `Project ${prev.length + 1}` },
    ]);
  };

  const handleSave = () => {
    setSaving(true);
    setTimeout(() => {
      setSaving(false);
      toast.success("Business profile saved successfully");
    }, 800);
  };

  return (
    <div className="min-h-screen bg-gmh-slate">
      <Header />

      <main className="max-w-3xl mx-auto px-4 py-8">
        {/* Back + Title */}
        <div className="flex items-center gap-3 mb-6">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => navigate(-1)}
            className="text-white hover:bg-white/10"
          >
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div>
            <h1 className="text-2xl font-bold text-white">
              Edit Business Profile
            </h1>
            <p className="text-sm text-gray-400">
              Keep your listing up to date so customers can find you
            </p>
          </div>
        </div>

        {/* Business Info Section */}
        <Card className="bg-white/5 border-white/10 mb-6">
          <CardHeader>
            <CardTitle className="text-white flex items-center gap-2">
              <Building2 className="h-5 w-5 text-gmh-emerald" />
              Business Information
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-5">
            <div className="space-y-2">
              <Label className="text-gray-300">Business Name</Label>
              <Input
                value={form.businessName}
                onChange={(e) => updateField("businessName", e.target.value)}
                placeholder="Your business name"
                className="bg-white/5 border-white/10 text-white placeholder:text-gray-500"
              />
            </div>

            <div className="space-y-2">
              <Label className="text-gray-300">Service Category</Label>
              <Select
                value={form.category}
                onValueChange={(val) => updateField("category", val)}
              >
                <SelectTrigger className="bg-white/5 border-white/10 text-white">
                  <SelectValue placeholder="Select a category" />
                </SelectTrigger>
                <SelectContent>
                  {SERVICE_CATEGORIES.map((cat) => (
                    <SelectItem key={cat} value={cat}>
                      {cat}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label className="text-gray-300">Description</Label>
              <Textarea
                value={form.description}
                onChange={(e) => updateField("description", e.target.value)}
                placeholder="Describe your services..."
                rows={4}
                className="bg-white/5 border-white/10 text-white placeholder:text-gray-500"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className="text-gray-300 flex items-center gap-1.5">
                  <Briefcase className="h-4 w-4" /> Years of Experience
                </Label>
                <Input
                  type="number"
                  value={form.yearsOfExperience}
                  onChange={(e) =>
                    updateField("yearsOfExperience", e.target.value)
                  }
                  placeholder="e.g. 5"
                  className="bg-white/5 border-white/10 text-white placeholder:text-gray-500"
                />
              </div>

              <div className="space-y-2">
                <Label className="text-gray-300 flex items-center gap-1.5">
                  <MapPin className="h-4 w-4" /> Service Area
                </Label>
                <Input
                  value={form.serviceArea}
                  onChange={(e) => updateField("serviceArea", e.target.value)}
                  placeholder="e.g. Miami-Dade County"
                  className="bg-white/5 border-white/10 text-white placeholder:text-gray-500"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Contact Section */}
        <Card className="bg-white/5 border-white/10 mb-6">
          <CardHeader>
            <CardTitle className="text-white flex items-center gap-2">
              <Phone className="h-5 w-5 text-gmh-sky" />
              Contact Details
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-5">
            <div className="space-y-2">
              <Label className="text-gray-300 flex items-center gap-1.5">
                <Phone className="h-4 w-4" /> Phone
              </Label>
              <Input
                value={form.phone}
                onChange={(e) => updateField("phone", e.target.value)}
                placeholder="(555) 000-0000"
                className="bg-white/5 border-white/10 text-white placeholder:text-gray-500"
              />
            </div>

            <div className="space-y-2">
              <Label className="text-gray-300 flex items-center gap-1.5">
                <Mail className="h-4 w-4" /> Email
              </Label>
              <Input
                type="email"
                value={form.email}
                onChange={(e) => updateField("email", e.target.value)}
                placeholder="you@business.com"
                className="bg-white/5 border-white/10 text-white placeholder:text-gray-500"
              />
            </div>
          </CardContent>
        </Card>

        {/* Portfolio Section */}
        <Card className="bg-white/5 border-white/10 mb-8">
          <CardHeader>
            <CardTitle className="text-white flex items-center gap-2">
              <ImagePlus className="h-5 w-5 text-gmh-amber" />
              Portfolio Photos
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-gray-400 mb-4">
              Showcase your best work to attract customers
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
              {portfolioPhotos.map((photo) => (
                <div
                  key={photo.id}
                  className="relative aspect-square rounded-lg bg-white/5 border border-dashed border-white/20 flex items-center justify-center group"
                >
                  <div className="text-center text-gray-500">
                    <ImagePlus className="h-8 w-8 mx-auto mb-1" />
                    <span className="text-xs">{photo.label}</span>
                  </div>
                  <button
                    onClick={() => handleRemovePhoto(photo.id)}
                    className="absolute top-1 right-1 p-1 rounded-full bg-red-500/80 text-white opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </div>
              ))}

              <button
                onClick={handleAddPhoto}
                className="aspect-square rounded-lg border border-dashed border-gmh-emerald/40 flex flex-col items-center justify-center text-gmh-emerald hover:bg-gmh-emerald/5 transition-colors"
              >
                <ImagePlus className="h-6 w-6 mb-1" />
                <span className="text-xs">Add Photo</span>
              </button>
            </div>
          </CardContent>
        </Card>

        {/* Save */}
        <div className="flex justify-end">
          <Button
            onClick={handleSave}
            disabled={saving}
            className="bg-gmh-emerald hover:bg-gmh-emerald/90 text-white px-8"
          >
            <Save className="h-4 w-4 mr-2" />
            {saving ? "Saving..." : "Save Profile"}
          </Button>
        </div>
      </main>
    </div>
  );
}
