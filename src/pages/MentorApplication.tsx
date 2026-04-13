import { Header } from "@/components/navigation/Header";
import { FooterSection } from "@/components/sections/FooterSection";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  CheckCircle,
  Clock,
  FileText,
  ShieldCheck,
  ArrowRight,
} from "lucide-react";

const applicationData = {
  businessName: "Martinez Painting & Remodeling",
  ownerName: "Carlos Martinez",
  email: "carlos@martinezpainting.com",
  submittedDate: "Apr 2, 2026",
  category: "Painting & Remodeling",
  location: "Austin, TX",
};

const steps = [
  {
    label: "Application Submitted",
    description: "Your business registration was received on Apr 2, 2026.",
    status: "complete" as const,
    icon: FileText,
  },
  {
    label: "Under Review",
    description:
      "Our team is verifying your business details, license, and insurance. This typically takes 2-3 business days.",
    status: "current" as const,
    icon: Clock,
  },
  {
    label: "Approved",
    description:
      "Once approved, your business profile will go live and you can start receiving customer requests.",
    status: "pending" as const,
    icon: ShieldCheck,
  },
];

export default function MentorApplication() {
  return (
    <>
      <Header />
      <div className="min-h-screen bg-gradient-subtle pt-40 md:pt-44 pb-16 px-4">
        <div className="max-w-2xl mx-auto">
          {/* Page heading */}
          <div className="text-center mb-10">
            <h1 className="text-3xl md:text-4xl font-bold text-gmh-slate mb-3">
              Business Application Status
            </h1>
            <p className="text-muted-foreground max-w-lg mx-auto">
              Track the progress of your service professional registration on
              GMH.
            </p>
          </div>

          {/* Business info card */}
          <Card className="shadow-elegant mb-8">
            <CardHeader>
              <CardTitle className="text-xl text-gmh-slate">
                {applicationData.businessName}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-muted-foreground">Owner</span>
                  <p className="font-medium text-gmh-slate">
                    {applicationData.ownerName}
                  </p>
                </div>
                <div>
                  <span className="text-muted-foreground">Email</span>
                  <p className="font-medium text-gmh-slate">
                    {applicationData.email}
                  </p>
                </div>
                <div>
                  <span className="text-muted-foreground">Category</span>
                  <p className="font-medium text-gmh-slate">
                    {applicationData.category}
                  </p>
                </div>
                <div>
                  <span className="text-muted-foreground">Location</span>
                  <p className="font-medium text-gmh-slate">
                    {applicationData.location}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Progress timeline */}
          <Card className="shadow-elegant mb-8">
            <CardHeader>
              <CardTitle className="text-lg text-gmh-slate">
                Application Progress
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-0">
                {steps.map((step, idx) => {
                  const Icon = step.icon;
                  const isLast = idx === steps.length - 1;

                  return (
                    <div key={step.label} className="flex gap-4">
                      {/* Timeline column */}
                      <div className="flex flex-col items-center">
                        <div
                          className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 ${
                            step.status === "complete"
                              ? "bg-gmh-emerald text-white"
                              : step.status === "current"
                              ? "bg-gmh-sky text-white"
                              : "bg-gray-200 text-gray-400"
                          }`}
                        >
                          {step.status === "complete" ? (
                            <CheckCircle className="w-5 h-5" />
                          ) : (
                            <Icon className="w-5 h-5" />
                          )}
                        </div>
                        {!isLast && (
                          <div
                            className={`w-0.5 h-full min-h-[40px] ${
                              step.status === "complete"
                                ? "bg-gmh-emerald"
                                : "bg-gray-200"
                            }`}
                          />
                        )}
                      </div>

                      {/* Content */}
                      <div className={`pb-8 ${isLast ? "pb-0" : ""}`}>
                        <div className="flex items-center gap-2 mb-1">
                          <h3 className="font-semibold text-gmh-slate">
                            {step.label}
                          </h3>
                          {step.status === "complete" && (
                            <Badge className="bg-gmh-emerald/10 text-gmh-emerald border-gmh-emerald/30 text-xs">
                              Done
                            </Badge>
                          )}
                          {step.status === "current" && (
                            <Badge className="bg-gmh-sky/10 text-gmh-sky border-gmh-sky/30 text-xs">
                              In Progress
                            </Badge>
                          )}
                          {step.status === "pending" && (
                            <Badge variant="secondary" className="text-xs">
                              Upcoming
                            </Badge>
                          )}
                        </div>
                        <p className="text-sm text-muted-foreground">
                          {step.description}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>

          {/* Actions */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button
              variant="outline"
              className="border-gmh-slate text-gmh-slate"
              onClick={() => window.history.back()}
            >
              Back to Home
            </Button>
            <Button className="bg-gmh-emerald hover:bg-gmh-emerald/90 text-white">
              Edit Application
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </div>
        </div>
      </div>
      <FooterSection />
    </>
  );
}
