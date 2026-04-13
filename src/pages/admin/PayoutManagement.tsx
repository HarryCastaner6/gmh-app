import { Header } from "@/components/navigation/Header";
import { EnhancedPayoutManager } from "@/components/admin/EnhancedPayoutManager";
import { AffiliateCommissionSummary } from "@/components/admin/AffiliateCommissionSummary";
import { FoundingMemberSummary } from "@/components/admin/FoundingMemberSummary";
import { DuplicateMemberDetection } from "@/components/admin/DuplicateMemberDetection";
import { BackfillFoundingMemberData } from "@/components/admin/BackfillFoundingMemberData";
import { FoundingMemberInvitations } from "@/components/admin/FoundingMemberInvitations";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Shield } from "lucide-react";

export default function PayoutManagement() {
  return (
    <div className="min-h-screen bg-gradient-subtle">
      <Header />
      <main className="container mx-auto px-4 pt-32 lg:pt-36 pb-16">
        <Card className="mb-6 border-gmh-amber/20">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-gmh-slate">
              <Shield className="w-6 h-6 text-gmh-amber" />
              Affiliate Payout Management
            </CardTitle>
            <CardDescription>
              Stripe Connect automated payouts with 2-tier commission tracking
            </CardDescription>
          </CardHeader>
        </Card>

        <div className="grid gap-6">
          <FoundingMemberInvitations />
          <DuplicateMemberDetection />
          <BackfillFoundingMemberData />
          <FoundingMemberSummary />
          <AffiliateCommissionSummary />
          <EnhancedPayoutManager />

          <Card>
            <CardHeader>
              <CardTitle>Commission Structure & Payout Process</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <h4 className="font-semibold">Commission Tiers</h4>
                <div className="grid grid-cols-2 gap-4">
                  <div className="p-3 border rounded-lg">
                    <div className="font-medium text-sm">Regular Affiliates</div>
                    <div className="text-muted-foreground text-sm mt-1">
                      • 1st Tier (direct referral): <span className="font-semibold text-foreground">10%</span><br/>
                      • 2nd Tier (referral's referral): <span className="font-semibold text-foreground">5%</span>
                    </div>
                  </div>
                  <div className="p-3 border border-gmh-amber/30 rounded-lg bg-gmh-amber/5">
                    <div className="font-medium text-sm">Partners</div>
                    <div className="text-muted-foreground text-sm mt-1">
                      • 1st Tier (direct referral): <span className="font-semibold text-foreground">20%</span><br/>
                      • 2nd Tier (referral's referral): <span className="font-semibold text-foreground">10%</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <h4 className="font-semibold">Payout Process (Stripe Connect)</h4>
                <p className="text-sm text-muted-foreground">
                  All payouts are processed via Stripe Connect. Affiliates must complete Stripe Connect onboarding
                  to receive commissions. Click "Process Payouts" to automatically transfer funds to all pending requests.
                </p>
              </div>

              <div className="space-y-2">
                <h4 className="font-semibold">Minimum Payout</h4>
                <p className="text-sm text-muted-foreground">
                  Affiliates can request payouts when they have $50+ in pending commissions.
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}