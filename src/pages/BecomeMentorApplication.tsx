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
  Building2,
  Briefcase,
  MapPin,
  FileText,
  Shield,
  CheckCircle2,
  ArrowLeft,
  Send,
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

export default function BecomeMentorApplication() {
  const navigate = useNavigate();
  const { user } = useAuth();

  const [form, setForm] = useState({
    businessName: "",
    category: "",
    description: "",
    yearsOfExperience: "",
    serviceArea: "",
    licenseNumber: "",
    licenseState: "",
  });

  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const updateField = (field: string, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const canSubmit =
    form.businessName.trim() &&
    form.category &&
    form.description.trim() &&
    form.serviceArea.trim();

  const handleSubmit = () => {
    if (!canSubmit) return;
    setSubmitting(true);
    setTimeout(() => {
      setSubmitting(false);
      setSubmitted(true);
      toast.success("Application submitted! We'll review it shortly.");
    }, 1000);
  };

  /* ---- Success state ---- */
  if (submitted) {
    return (
      <div className="min-h-screen bg-gmh-slate">
        <Header />
        <main className="max-w-lg mx-auto px-4 py-20 text-center">
          <CheckCircle2 className="h-16 w-16 text-gmh-emerald mx-auto mb-4" />
          <h1 className="text-2xl font-bold text-white mb-2">
            Application Received
          </h1>
          <p className="text-gray-400 mb-8">
            We are reviewing your business registration. You will be notified
            once your listing is approved and live on GMH.
          </p>
          <Button
            onClick={() => navigate("/")}
            className="bg-gmh-emerald hover:bg-gmh-emerald/90 text-white"
          >
            Back to Home
          </Button>
        </main>
      </div>
    );
  }

  /* ---- Form ---- */
  return (
    <div className="min-h-screen bg-gmh-slate">
      <Header />

      <main className="max-w-3xl mx-auto px-4 py-8">
        {/* Back + Title */}
        <div className="flex items-center gap-3 mb-2">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => navigate(-1)}
            className="text-white hover:bg-white/10"
          >
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <h1 className="text-2xl font-bold text-white">
            Register Your Business
          </h1>
        </div>
        <p className="text-gray-400 mb-6 ml-12">
          List your service on GMH and start getting connected with local
          customers
        </p>

        {/* Business Details */}
        <Card className="bg-white/5 border-white/10 mb-6">
          <CardHeader>
            <CardTitle className="text-white flex items-center gap-2">
              <Building2 className="h-5 w-5 text-gmh-emerald" />
              Business Details
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-5">
            <div className="space-y-2">
              <Label className="text-gray-300">
                Business Name <span className="text-red-400">*</span>
              </Label>
              <Input
                value={form.businessName}
                onChange={(e) => updateField("businessName", e.target.value)}
                placeholder="e.g. Mike's Plumbing Co."
                className="bg-white/5 border-white/10 text-white placeholder:text-gray-500"
              />
            </div>

            <div className="space-y-2">
              <Label className="text-gray-300">
                Service Category <span className="text-red-400">*</span>
              </Label>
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
              <Label className="text-gray-300">
                Description <span className="text-red-400">*</span>
              </Label>
              <Textarea
                value={form.description}
                onChange={(e) => updateField("description", e.target.value)}
                placeholder="Tell customers what services you offer, what makes you different, etc."
                rows={4}
                className="bg-white/5 border-white/10 text-white placeholder:text-gray-500"
              />
            </div>
          </CardContent>
        </Card>

        {/* Experience & Area */}
        <Card className="bg-white/5 border-white/10 mb-6">
          <CardHeader>
            <CardTitle className="text-white flex items-center gap-2">
              <Briefcase className="h-5 w-5 text-gmh-sky" />
              Experience & Service Area
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className="text-gray-300">Years of Experience</Label>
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
                <Label className="text-gray-300">
                  Service Area <span className="text-red-400">*</span>
                </Label>
                <Input
                  value={form.serviceArea}
                  onChange={(e) => updateField("serviceArea", e.target.value)}
                  placeholder="e.g. Miami-Dade County, FL"
                  className="bg-white/5 border-white/10 text-white placeholder:text-gray-500"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* License (optional) */}
        <Card className="bg-white/5 border-white/10 mb-8">
          <CardHeader>
            <CardTitle className="text-white flex items-center gap-2">
              <Shield className="h-5 w-5 text-gmh-amber" />
              License Info
              <Badge
                variant="outline"
                className="border-white/20 text-gray-400 text-xs ml-1"
              >
                Optional
              </Badge>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-5">
            <p className="text-sm text-gray-500">
              Adding license info helps build trust and earns you a "Verified"
              badge on your listing.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className="text-gray-300">License / Permit Number</Label>
                <Input
                  value={form.licenseNumber}
                  onChange={(e) =>
                    updateField("licenseNumber", e.target.value)
                  }
                  placeholder="e.g. CBC1234567"
                  className="bg-white/5 border-white/10 text-white placeholder:text-gray-500"
                />
              </div>

              <div className="space-y-2">
                <Label className="text-gray-300">Issuing State</Label>
                <Input
                  value={form.licenseState}
                  onChange={(e) => updateField("licenseState", e.target.value)}
                  placeholder="e.g. Florida"
                  className="bg-white/5 border-white/10 text-white placeholder:text-gray-500"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Submit */}
        <div className="flex justify-end">
          <Button
            onClick={handleSubmit}
            disabled={!canSubmit || submitting}
            className="bg-gmh-emerald hover:bg-gmh-emerald/90 text-white px-8 disabled:opacity-40"
          >
            <Send className="h-4 w-4 mr-2" />
            {submitting ? "Submitting..." : "Submit Application"}
          </Button>
        </div>
      </main>
    </div>
  );
}
