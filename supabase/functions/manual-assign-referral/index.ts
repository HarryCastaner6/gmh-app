import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const { referrerEmail, referredUserId, conversionValueCents = 149700 } = await req.json()

    if (!referrerEmail || !referredUserId) {
      return new Response(
        JSON.stringify({ error: 'Missing required fields: referrerEmail, referredUserId' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    const supabaseUrl = Deno.env.get('SUPABASE_URL')!
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    const supabase = createClient(supabaseUrl, supabaseServiceKey)

    // Get referrer profile to get referral code
    const { data: referrerProfile, error: referrerError } = await supabase
      .from('profiles')
      .select('referral_code, full_name')
      .eq('email', referrerEmail)
      .single()

    if (referrerError || !referrerProfile) {
      return new Response(
        JSON.stringify({ error: 'Referrer not found' }),
        { status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    // Get referred user's created_at date
    const { data: referredProfile, error: referredError } = await supabase
      .from('profiles')
      .select('created_at, full_name, email')
      .eq('id', referredUserId)
      .single()

    if (referredError || !referredProfile) {
      return new Response(
        JSON.stringify({ error: 'Referred user not found' }),
        { status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    // Check if referral already exists
    const { data: existingReferral } = await supabase
      .from('affiliate_referrals')
      .select('*')
      .eq('referred_user_id', referredUserId)
      .single()

    if (existingReferral) {
      // Update existing referral
      const { data: updatedReferral, error: updateError } = await supabase
        .from('affiliate_referrals')
        .update({
          referrer_email: referrerEmail,
          referral_code: referrerProfile.referral_code,
          status: 'converted',
          converted_at: new Date().toISOString(),
          conversion_value_cents: conversionValueCents
        })
        .eq('id', existingReferral.id)
        .select()
        .single()

      if (updateError) {
        throw updateError
      }

      return new Response(
        JSON.stringify({ 
          success: true, 
          action: 'updated',
          referral: updatedReferral,
          message: `Updated referral: ${referredProfile.full_name} is now attributed to ${referrerProfile.full_name}`
        }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    // Create new referral record
    const { data: newReferral, error: insertError } = await supabase
      .from('affiliate_referrals')
      .insert({
        referrer_email: referrerEmail,
        referral_code: referrerProfile.referral_code,
        referred_user_id: referredUserId,
        status: 'converted',
        converted_at: new Date().toISOString(),
        conversion_value_cents: conversionValueCents,
        created_at: referredProfile.created_at // Backdate to user's signup
      })
      .select()
      .single()

    if (insertError) {
      throw insertError
    }

    return new Response(
      JSON.stringify({ 
        success: true, 
        action: 'created',
        referral: newReferral,
        message: `Created referral: ${referredProfile.full_name} is now attributed to ${referrerProfile.full_name}`
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )

  } catch (error) {
    console.error('Error in manual-assign-referral:', error)
    return new Response(
      JSON.stringify({ error: error.message }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  }
})
