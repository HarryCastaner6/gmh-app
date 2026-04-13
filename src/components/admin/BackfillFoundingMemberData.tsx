import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Database, AlertTriangle, CheckCircle } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

export function BackfillFoundingMemberData() {
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<{
    membershipsCreated: number;
    commissionsCreated: number;
    errors: string[];
  } | null>(null);

  const runBackfill = async () => {
    setLoading(true);
    setResults(null);

    try {
      // First, get contact submissions to extract Stripe session IDs and interested services
      const { data: contactSubmissions } = await supabase
        .from('contact_submissions')
        .select('email, message, subject')
        .eq('status', 'partner_paid');
      
      const contactDataMap = new Map();
      contactSubmissions?.forEach(submission => {
        const sessionMatch = submission.message?.match(/Stripe Session ID: (cs_[^\n]+)/);
        const servicesMatch = submission.message?.match(/Interested Services: ([^\n]+)/);
        const phoneMatch = submission.message?.match(/Phone: ([^\n]+)/);
        
        if (sessionMatch || servicesMatch) {
          contactDataMap.set(submission.email, {
            stripe_session_id: sessionMatch?.[1]?.trim() || null,
            interested_services: servicesMatch?.[1]?.trim() || null,
            phone: phoneMatch?.[1]?.trim() || null
          });
        }
      });
      
      console.log('Found contact data for emails:', Array.from(contactDataMap.keys()));

      // Get all partners without membership records
      const { data: foundingMembers, error: membersError } = await supabase
        .from('profiles')
        .select('id, email, full_name, is_partner, activation_date')
        .eq('is_partner', true);

      if (membersError) throw membersError;

      const errors: string[] = [];
      let membershipsCreated = 0;
      let commissionsCreated = 0;

      for (const member of foundingMembers || []) {
        // Check if membership record exists
        const { data: existingMembership } = await supabase
          .from('memberships')
          .select('id')
          .eq('user_id', member.id)
          .eq('membership_type', 'founding')
          .maybeSingle();

        if (!existingMembership) {
          // Get contact data for this member
          const contactData = contactDataMap.get(member.email);
          const interestedServicesArray = contactData?.interested_services
            ? contactData.interested_services.split(',').map((s: string) => s.trim()).filter(Boolean)
            : [];
          
          console.log(`Creating membership for ${member.email} with Stripe session: ${contactData?.stripe_session_id || 'none'}`);
          
          // Create membership record with all available data
          const { data: newMembership, error: membershipError } = await supabase
            .from('memberships')
            .insert({
              user_id: member.id,
              membership_type: 'founding',
              purchase_price_cents: 149700, // Introductory partnership price
              payment_status: 'completed',
              stripe_session_id: contactData?.stripe_session_id || null,
              interested_services: interestedServicesArray,
              commission_eligible: true,
              purchased_at: member.activation_date || new Date().toISOString()
            } as any)
            .select()
            .single();

          if (membershipError) {
            errors.push(`Failed to create membership for ${member.email}: ${membershipError.message}`);
            continue;
          }

          membershipsCreated++;

          // Try to find referral and create commission
          const { data: referral } = await supabase
            .from('affiliate_referrals')
            .select('referrer_email')
            .eq('referred_user_id', member.id)
            .eq('status', 'converted')
            .maybeSingle();

          if (referral?.referrer_email) {
            // Get referrer profile
            const { data: referrerProfile } = await supabase
              .from('profiles')
              .select('id, membership_type, is_partner')
              .eq('email', referral.referrer_email)
              .maybeSingle();

            if (referrerProfile) {
              // Calculate commission (20% for partners, 10% for regular)
              const commissionRate = referrerProfile.is_partner || 
                referrerProfile.membership_type === 'founding' ? 0.20 : 0.10;
              const commissionAmount = Math.round(149700 * commissionRate);

              const { error: commissionError } = await supabase
                .from('affiliate_commissions')
                .insert({
                  affiliate_user_id: referrerProfile.id,
                  membership_id: newMembership.id,
                  commission_type: 'direct',
                  commission_rate: commissionRate,
                  commission_amount_cents: commissionAmount,
                  status: 'pending'
                });

              if (!commissionError) {
                commissionsCreated++;
              } else {
                errors.push(`Failed to create commission for ${referral.referrer_email}: ${commissionError.message}`);
              }
            }
          }
        }
      }

      setResults({
        membershipsCreated,
        commissionsCreated,
        errors
      });

      if (errors.length === 0) {
        toast.success(`Backfill complete: ${membershipsCreated} memberships and ${commissionsCreated} commissions created`);
      } else {
        toast.warning(`Backfill completed with ${errors.length} errors`);
      }

    } catch (error: any) {
      toast.error(`Backfill failed: ${error.message}`);
      setResults({
        membershipsCreated: 0,
        commissionsCreated: 0,
        errors: [error.message]
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="border-blue-200 bg-blue-50">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-blue-700">
          <Database className="w-5 h-5" />
          Backfill Partner Data
        </CardTitle>
        <CardDescription>
          Create missing membership records and commissions for existing partners
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <Alert variant="default" className="bg-blue-100 border-blue-300">
          <AlertTriangle className="w-4 h-4 text-blue-700" />
          <AlertDescription className="text-blue-900">
            This tool will:
            <ul className="list-disc ml-6 mt-2">
              <li>Create membership records for partners without them</li>
              <li>Generate affiliate commissions based on existing referrals</li>
              <li>Preserve historical data (activation dates)</li>
            </ul>
            <p className="mt-2 font-semibold">
              Note: This tool will attempt to recover Stripe session IDs and interested services from contact submission records where available.
            </p>
          </AlertDescription>
        </Alert>

        {results && (
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-green-600">
              <CheckCircle className="w-4 h-4" />
              <span className="font-medium">Memberships Created: {results.membershipsCreated}</span>
            </div>
            <div className="flex items-center gap-2 text-green-600">
              <CheckCircle className="w-4 h-4" />
              <span className="font-medium">Commissions Created: {results.commissionsCreated}</span>
            </div>
            {results.errors.length > 0 && (
              <Alert variant="destructive">
                <AlertDescription>
                  <div className="font-semibold mb-2">Errors ({results.errors.length}):</div>
                  <ul className="list-disc ml-6 space-y-1 text-sm">
                    {results.errors.map((error, idx) => (
                      <li key={idx}>{error}</li>
                    ))}
                  </ul>
                </AlertDescription>
              </Alert>
            )}
          </div>
        )}

        <Button
          onClick={runBackfill}
          disabled={loading}
          className="w-full"
        >
          {loading ? 'Running Backfill...' : 'Run Data Backfill'}
        </Button>
      </CardContent>
    </Card>
  );
}
