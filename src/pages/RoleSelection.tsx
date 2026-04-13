import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Briefcase, Search, ArrowRight, Wrench } from "lucide-react";
import { useProfile } from "@/contexts/ProfileContext";
import { cn } from "@/lib/utils";

export default function RoleSelection() {
  const navigate = useNavigate();
  const { setProfileType } = useProfile();
  const [selectedRole, setSelectedRole] = useState<"mentor" | "finder" | null>(null);

  const handleContinue = () => {
    if (!selectedRole) return;

    setProfileType(selectedRole);

    if (selectedRole === "mentor") {
      navigate("/become-mentor-application");
    } else {
      navigate("/onboarding/finder");
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-muted via-white to-muted/50 flex items-center justify-center p-4">
      <div className="max-w-2xl w-full">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex justify-center mb-4">
            <div className="w-12 h-12 rounded-xl bg-gmh-emerald/10 flex items-center justify-center">
              <Wrench className="h-6 w-6 text-gmh-emerald" />
            </div>
          </div>
          <h1 className="text-3xl font-extrabold text-foreground mb-2">
            Welcome to GMH!
          </h1>
          <p className="text-muted-foreground text-lg">
            How would you like to use the platform?
          </p>
          <p className="text-sm text-muted-foreground mt-2">
            You can always switch or add the other profile later
          </p>
        </div>

        {/* Role Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
          {/* Service Pro Card */}
          <Card
            className={cn(
              "cursor-pointer transition-all duration-200 hover:shadow-lg border-2",
              selectedRole === "mentor"
                ? "border-gmh-emerald bg-gmh-emerald/5 shadow-md"
                : "border-transparent hover:border-gmh-emerald/30"
            )}
            onClick={() => setSelectedRole("mentor")}
          >
            <CardHeader className="pb-3">
              <div className="w-12 h-12 rounded-xl bg-gmh-emerald/10 flex items-center justify-center mb-2">
                <Briefcase className="h-6 w-6 text-gmh-emerald" />
              </div>
              <CardTitle className="text-xl">I'm a Service Professional</CardTitle>
              <CardDescription>
                List your business and get clients
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li className="flex items-start gap-2">
                  <span className="text-gmh-emerald font-bold">&#10003;</span>
                  Create your public business profile
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-gmh-emerald font-bold">&#10003;</span>
                  Get found by local customers
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-gmh-emerald font-bold">&#10003;</span>
                  Grow your business with quality leads
                </li>
              </ul>
            </CardContent>
          </Card>

          {/* Customer Card */}
          <Card
            className={cn(
              "cursor-pointer transition-all duration-200 hover:shadow-lg border-2",
              selectedRole === "finder"
                ? "border-gmh-sky bg-gmh-sky/5 shadow-md"
                : "border-transparent hover:border-gmh-sky/30"
            )}
            onClick={() => setSelectedRole("finder")}
          >
            <CardHeader className="pb-3">
              <div className="w-12 h-12 rounded-xl bg-gmh-sky/10 flex items-center justify-center mb-2">
                <Search className="h-6 w-6 text-gmh-sky" />
              </div>
              <CardTitle className="text-xl">I Need Help With a Project</CardTitle>
              <CardDescription>
                Find trusted local service pros
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li className="flex items-start gap-2">
                  <span className="text-gmh-sky font-bold">&#10003;</span>
                  Browse verified local professionals
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-gmh-sky font-bold">&#10003;</span>
                  Read reviews and compare pros
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-gmh-sky font-bold">&#10003;</span>
                  Get connected with the right person fast
                </li>
              </ul>
            </CardContent>
          </Card>
        </div>

        {/* Continue Button */}
        <div className="flex justify-center">
          <Button
            size="lg"
            onClick={handleContinue}
            disabled={!selectedRole}
            className="min-w-[200px] bg-gmh-emerald hover:bg-gmh-emerald-dark text-white rounded-full"
          >
            Continue
            <ArrowRight className="ml-2 h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}
