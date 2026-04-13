 import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
 import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
 
 const corsHeaders = {
   "Access-Control-Allow-Origin": "*",
   "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
 };
 
 serve(async (req: Request) => {
   // Handle CORS preflight
   if (req.method === "OPTIONS") {
     return new Response("ok", { headers: corsHeaders });
   }
 
   try {
     const url = new URL(req.url);
     const circleId = url.searchParams.get("circleId");
 
     if (!circleId) {
       return new Response(JSON.stringify({ error: "Missing circleId" }), {
         status: 400,
         headers: { ...corsHeaders, "Content-Type": "application/json" },
       });
     }
 
     const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
     const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
     const supabase = createClient(supabaseUrl, supabaseKey);
 
     // Fetch circle data
     const { data: circle, error } = await supabase
       .from("circles")
       .select(`
         id,
         name,
         description,
         short_description,
         image_url,
         cover_image_url,
         current_members,
         price_cents,
         tags,
         guide:profiles!circles_guide_id_fkey(full_name, avatar_url)
       `)
       .eq("id", circleId)
       .single();
 
     if (error || !circle) {
       return new Response(JSON.stringify({ error: "Circle not found" }), {
         status: 404,
         headers: { ...corsHeaders, "Content-Type": "application/json" },
       });
     }
 
     // Generate OG meta tags for this circle
     const title = `${circle.name} | Find Your Mentor`;
     const description = circle.short_description || circle.description || `Join ${circle.name} on Find Your Mentor`;
     const image = circle.cover_image_url || circle.image_url || "https://findyourmentor.lovable.app/lovable-uploads/0639ef58-5f95-4c2c-82ae-c62f2f688bf0.png";
     const circleUrl = `https://findyourmentor.lovable.app/circles/${circleId}`;
     const memberCount = circle.current_members || 0;
     const price = circle.price_cents === 0 ? "Free" : `$${(circle.price_cents / 100).toFixed(0)}/month`;
     const guideName = circle.guide?.full_name || "Expert Mentor";
 
     // Return meta data as JSON (frontend can use this)
     const metaData = {
       title,
       description: description.substring(0, 160),
       image,
       url: circleUrl,
       type: "website",
       siteName: "Find Your Mentor",
       twitterCard: "summary_large_image",
       twitterSite: "@findyourmentor",
       extra: {
         memberCount,
         price,
         guideName,
         tags: circle.tags || [],
       },
     };
 
     return new Response(JSON.stringify(metaData), {
       status: 200,
       headers: { ...corsHeaders, "Content-Type": "application/json" },
     });
   } catch (error) {
     console.error("Error generating OG data:", error);
     return new Response(JSON.stringify({ error: "Internal server error" }), {
       status: 500,
       headers: { ...corsHeaders, "Content-Type": "application/json" },
     });
   }
 });