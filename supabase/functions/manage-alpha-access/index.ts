import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.57.2";

const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
const supabase = createClient(supabaseUrl, supabaseServiceKey);

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface AlphaAccessRequest {
  action: 'add-to-waitlist' | 'approve-user' | 'check-approval' | 'get-waitlist-position';
  email: string;
  fullName?: string;
  adminUserId?: string;
  interestLevel?: 'low' | 'medium' | 'high';
  source?: string;
  utmData?: Record<string, string>;
  referralCode?: string;
}

const handler = async (req: Request): Promise<Response> => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { action, email, fullName, adminUserId, interestLevel, source, utmData, referralCode }: AlphaAccessRequest = await req.json();

    switch (action) {
      case 'add-to-waitlist': {
        console.log('Processing add-to-waitlist request', { email, fullName, interestLevel });
        
        if (!email || !fullName) {
          console.error('Missing required fields', { email: !!email, fullName: !!fullName });
          throw new Error('Email and full name are required for waitlist');
        }

        // Check if already on waitlist
        console.log('Checking for existing waitlist entry');
        const { data: existing, error: checkError } = await supabase
          .from('alpha_waitlist')
          .select('id')
          .eq('email', email)
          .maybeSingle();

        if (checkError) {
          console.error('Error checking existing waitlist:', checkError);
          throw checkError;
        }

        if (existing) {
          console.log('Email already on waitlist:', email);
          return new Response(JSON.stringify({ 
            success: false, 
            message: 'Email already on waitlist' 
          }), {
            status: 400,
            headers: { "Content-Type": "application/json", ...corsHeaders },
          });
        }

        // Add to waitlist
        console.log('Adding to waitlist');
        const { data: waitlistEntry, error } = await supabase
          .from('alpha_waitlist')
          .insert([{
            email,
            full_name: fullName,
            interest_level: interestLevel || 'high',
            source: source || 'website',
            utm_data: utmData || null,
            priority_score: interestLevel === 'high' ? 10 : interestLevel === 'medium' ? 5 : 1
          }])
          .select()
          .single();

        if (error) {
          console.error('Error inserting to waitlist:', error);
          throw error;
        }
        
        console.log('Successfully added to waitlist:', waitlistEntry.id);

        // Link to affiliate referral if referralCode exists
        if (referralCode) {
          console.log('Linking pre-registration to referral:', { referralCode, email });
          try {
            // Find and update the most recent pending referral for this referrer
            // Mark it as having a pre-registration (converted_at + 0 value)
            const { data: referralData, error: linkError } = await supabase
              .from('affiliate_referrals')
              .update({ 
                converted_at: new Date().toISOString(),
                conversion_value_cents: 0 // 0 indicates pre-registration, not full conversion
              })
              .eq('referral_code', referralCode)
              .eq('status', 'pending')
              .is('referred_user_id', null)
              .order('created_at', { ascending: false })
              .limit(1)
              .select();

            if (linkError) {
              console.error('Error linking referral:', linkError);
            } else if (referralData && referralData.length > 0) {
              console.log('Successfully linked pre-registration to referral:', referralData[0]);
              
              // Also create a backup record with the name and email for tracking
              await supabase
                .from('affiliate_clicks_backup')
                .insert({
                  referrer_email: referralCode,
                  referral_code: referralCode,
                  page_url: `pre-registration: ${fullName} (${email})`,
                  ip_address: 'pre-reg-' + email,
                  user_agent: `Pre-registration by ${fullName}`
                });
              
              console.log('Created backup tracking record for:', email);
            } else {
              console.warn('No pending referral found to update for:', referralCode);
            }
          } catch (linkError) {
            console.error('Non-fatal error linking referral:', linkError);
          }
        }

        // Get position in line
        const { count } = await supabase
          .from('alpha_waitlist')
          .select('*', { count: 'exact', head: true })
          .lte('created_at', waitlistEntry.created_at);

        // Try to send confirmation email (non-fatal if it fails)
        try {
          await supabase.functions.invoke('send-promotional-email', {
            body: {
              template: 'waitlist-confirmation',
              recipientEmail: email,
              recipientName: fullName,
              data: {
                positionInLine: count
              }
            }
          });
          console.log('Confirmation email sent successfully');
        } catch (emailError) {
          // Log but don't fail the request if email fails
          console.error('Email sending failed (non-fatal):', emailError);
        }

        return new Response(JSON.stringify({ 
          success: true, 
          positionInLine: count,
          message: 'Added to waitlist successfully'
        }), {
          status: 200,
          headers: { "Content-Type": "application/json", ...corsHeaders },
        });
      }

      case 'approve-user': {
        if (!email || !adminUserId) {
          throw new Error('Email and admin user ID are required');
        }

        // Use the database function to approve from waitlist
        const { data, error } = await supabase.rpc('approve_from_waitlist', {
          waitlist_email: email,
          approver_id: adminUserId
        });

        if (error) throw error;

        // Send invitation email
        const { data: waitlistUser } = await supabase
          .from('alpha_waitlist')
          .select('full_name')
          .eq('email', email)
          .single();

        await supabase.functions.invoke('send-promotional-email', {
          body: {
            template: 'alpha-launch-invite',
            recipientEmail: email,
            recipientName: waitlistUser?.full_name || 'Valued Member',
            data: {
              inviteCode: `FYM-${Date.now().toString(36).toUpperCase()}`,
              eventDate: 'September 16, 2025',
              rsvpLink: 'https://findyourmentor.com/Sept16RSVP'
            }
          }
        });

        return new Response(JSON.stringify({ 
          success: true, 
          approvalId: data,
          message: 'User approved and invitation sent'
        }), {
          status: 200,
          headers: { "Content-Type": "application/json", ...corsHeaders },
        });
      }

      case 'check-approval': {
        if (!email) {
          throw new Error('Email is required');
        }

        const { data: approval } = await supabase
          .from('alpha_approvals')
          .select('status, approved_at, approval_type')
          .eq('email', email)
          .eq('status', 'approved')
          .single();

        return new Response(JSON.stringify({ 
          isApproved: !!approval,
          approvalDetails: approval
        }), {
          status: 200,
          headers: { "Content-Type": "application/json", ...corsHeaders },
        });
      }

      case 'get-waitlist-position': {
        if (!email) {
          throw new Error('Email is required');
        }

        const { data: waitlistEntry } = await supabase
          .from('alpha_waitlist')
          .select('created_at')
          .eq('email', email)
          .single();

        if (!waitlistEntry) {
          return new Response(JSON.stringify({ 
            position: null,
            message: 'Email not found on waitlist'
          }), {
            status: 404,
            headers: { "Content-Type": "application/json", ...corsHeaders },
          });
        }

        const { count } = await supabase
          .from('alpha_waitlist')
          .select('*', { count: 'exact', head: true })
          .lte('created_at', waitlistEntry.created_at)
          .eq('status', 'waiting');

        return new Response(JSON.stringify({ 
          position: count
        }), {
          status: 200,
          headers: { "Content-Type": "application/json", ...corsHeaders },
        });
      }

      default:
        throw new Error(`Unknown action: ${action}`);
    }
  } catch (error: any) {
    console.error("Error in manage-alpha-access function:", error);
    
    return new Response(
      JSON.stringify({ 
        success: false,
        error: error.message 
      }),
      {
        status: 500,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      }
    );
  }
};

serve(handler);