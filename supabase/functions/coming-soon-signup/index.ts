import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.50.0'

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

interface SignupRequest {
  email: string;
}

const handler = async (req: Request): Promise<Response> => {
  // Handle CORS preflight requests
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { email }: SignupRequest = await req.json();

    if (!email || !email.includes('@')) {
      return new Response(
        JSON.stringify({ error: 'Valid email is required' }),
        {
          status: 400,
          headers: { "Content-Type": "application/json", ...corsHeaders },
        }
      );
    }

    // Initialize Supabase client
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_ANON_KEY') ?? ''
    );

    // Store email in database (unique constraint handles duplicates)
    const { error: dbError } = await supabaseClient
      .from('coming_soon_signups')
      .insert([{ email, created_at: new Date().toISOString() }]);

    if (dbError) {
      // Handle duplicate signup gracefully
      // Postgres unique_violation error code is 23505
      // Supabase may expose it as dbError.code
      // If duplicate, return 200 with friendly message
      // Otherwise, throw to be caught below
      // @ts-ignore - edge runtime types may not include code
      if (dbError.code === '23505' || (dbError.message && dbError.message.toLowerCase().includes('duplicate'))) {
        return new Response(
          JSON.stringify({ message: "You're already signed up!" }),
          {
            status: 200,
            headers: { "Content-Type": "application/json", ...corsHeaders },
          }
        );
      }
      console.error('Database error:', dbError);
      throw new Error('Failed to save email');
    }

    console.log("Email signup stored successfully for:", email);

    return new Response(
      JSON.stringify({ 
        message: 'Successfully signed up! We\'ll notify you when we launch.' 
      }),
      {
        status: 200,
        headers: {
          "Content-Type": "application/json",
          ...corsHeaders,
        },
      }
    );
  } catch (error: any) {
    console.error("Error in coming-soon-signup function:", error);
    return new Response(
      JSON.stringify({ error: error.message }),
      {
        status: 500,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      }
    );
  }
};

serve(handler);