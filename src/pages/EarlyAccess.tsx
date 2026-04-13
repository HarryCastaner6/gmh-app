import { useState } from "react";
import { Header } from "@/components/navigation/Header";
import { FooterSection } from "@/components/sections/FooterSection";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Rocket, CheckCircle } from "lucide-react";

export default function EarlyAccess() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<"customer" | "pro" | "">("");
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Placeholder — no backend call
    setSubmitted(true);
  };

  return (
    <div className="min-h-screen flex flex-col bg-gradient-subtle">
      <Header />

      <main className="flex-1 pt-32 pb-20">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-xl mx-auto">
            {/* Header */}
            <div className="text-center mb-10">
              <Badge className="mb-4 bg-[hsl(var(--gmh-emerald))] text-white">
                <Rocket className="w-3 h-3 mr-1" />
                Early Access
              </Badge>
              <h1 className="text-4xl sm:text-5xl font-bold text-[hsl(var(--gmh-slate))] mb-4">
                Join GMH Early Access
              </h1>
              <p className="text-lg text-[hsl(var(--gmh-slate))]/70">
                Be among the first to connect with trusted local service pros or grow your business on GMH.
              </p>
            </div>

            {submitted ? (
              <Card className="p-10 text-center">
                <CheckCircle className="w-16 h-16 text-[hsl(var(--gmh-emerald))] mx-auto mb-4" />
                <h2 className="text-2xl font-bold text-[hsl(var(--gmh-slate))] mb-2">You are on the list!</h2>
                <p className="text-[hsl(var(--gmh-slate))]/70">
                  We will notify you at <span className="font-medium">{email}</span> when GMH launches in your area.
                </p>
              </Card>
            ) : (
              <Card className="p-8">
                <form onSubmit={handleSubmit} className="space-y-6">
                  {/* Name */}
                  <div>
                    <label htmlFor="name" className="block text-sm font-medium text-[hsl(var(--gmh-slate))] mb-1">
                      Full Name
                    </label>
                    <input
                      id="name"
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Jane Smith"
                      className="w-full rounded-md border border-border bg-background px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[hsl(var(--gmh-emerald))]"
                    />
                  </div>

                  {/* Email */}
                  <div>
                    <label htmlFor="email" className="block text-sm font-medium text-[hsl(var(--gmh-slate))] mb-1">
                      Email Address
                    </label>
                    <input
                      id="email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="jane@example.com"
                      className="w-full rounded-md border border-border bg-background px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[hsl(var(--gmh-emerald))]"
                    />
                  </div>

                  {/* Role */}
                  <div>
                    <label className="block text-sm font-medium text-[hsl(var(--gmh-slate))] mb-2">
                      I am a...
                    </label>
                    <div className="grid grid-cols-2 gap-4">
                      <button
                        type="button"
                        onClick={() => setRole("customer")}
                        className={`rounded-md border-2 px-4 py-3 text-sm font-medium transition-all ${
                          role === "customer"
                            ? "border-[hsl(var(--gmh-emerald))] bg-[hsl(var(--gmh-emerald))]/10 text-[hsl(var(--gmh-emerald))]"
                            : "border-border text-[hsl(var(--gmh-slate))]/60 hover:border-[hsl(var(--gmh-slate))]/30"
                        }`}
                      >
                        Customer
                      </button>
                      <button
                        type="button"
                        onClick={() => setRole("pro")}
                        className={`rounded-md border-2 px-4 py-3 text-sm font-medium transition-all ${
                          role === "pro"
                            ? "border-[hsl(var(--gmh-amber))] bg-[hsl(var(--gmh-amber))]/10 text-[hsl(var(--gmh-amber))]"
                            : "border-border text-[hsl(var(--gmh-slate))]/60 hover:border-[hsl(var(--gmh-slate))]/30"
                        }`}
                      >
                        Service Pro
                      </button>
                    </div>
                  </div>

                  <Button
                    type="submit"
                    disabled={!name || !email || !role}
                    className="w-full bg-[hsl(var(--gmh-emerald))] hover:bg-[hsl(var(--gmh-emerald))]/90 text-white"
                    size="lg"
                  >
                    Request Early Access
                  </Button>
                </form>

                <p className="text-xs text-[hsl(var(--gmh-slate))]/50 text-center mt-4">
                  No spam, ever. We will only email you about launch updates.
                </p>
              </Card>
            )}
          </div>
        </div>
      </main>

      <FooterSection />
    </div>
  );
}
