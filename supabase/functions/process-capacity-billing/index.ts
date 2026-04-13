import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import Stripe from "https://esm.sh/stripe@18.5.0";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.57.2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const logStep = (step: string, details?: any) => {
  const detailsStr = details ? ` - ${JSON.stringify(details)}` : '';
  console.log(`[CAPACITY-BILLING] ${step}${detailsStr}`);
};

// $100 per 10,000 members = 10000 cents per unit
const CENTS_PER_CAPACITY_UNIT = 10000;
const MEMBERS_PER_UNIT = 10000;
const FREE_MEMBER_TIER = 10000; // First 10k members are free

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    logStep("Function started");

    const stripeKey = Deno.env.get("STRIPE_SECRET_KEY");
    if (!stripeKey) throw new Error("STRIPE_SECRET_KEY is not set");

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? ""
    );

    const stripe = new Stripe(stripeKey, { apiVersion: "2025-08-27.basil" });

    // Get all mentors with active circles
    const { data: mentors, error: mentorsError } = await supabase
      .from("profiles")
      .select(`
        id,
        email,
        full_name,
        stripe_connect_account_id
      `)
      .not("stripe_connect_account_id", "is", null);

    if (mentorsError) throw mentorsError;
    logStep("Found mentors with Connect accounts", { count: mentors?.length });

    const billingPeriodStart = new Date();
    billingPeriodStart.setDate(1); // First of current month
    billingPeriodStart.setHours(0, 0, 0, 0);
    
    const billingPeriodEnd = new Date(billingPeriodStart);
    billingPeriodEnd.setMonth(billingPeriodEnd.getMonth() + 1);

    const results = {
      processed: 0,
      billed: 0,
      skipped: 0,
      errors: [] as string[],
    };

    for (const mentor of mentors || []) {
      try {
        // Calculate mentor's capacity using the database function
        const { data: capacityData, error: capacityError } = await supabase
          .rpc("calculate_mentor_capacity", { p_mentor_id: mentor.id });

        if (capacityError) {
          results.errors.push(`${mentor.email}: ${capacityError.message}`);
          continue;
        }

        const capacity = capacityData?.[0];
        if (!capacity) {
          logStep("No capacity data for mentor", { mentorId: mentor.id });
          results.skipped++;
          continue;
        }

        logStep("Mentor capacity calculated", {
          mentor: mentor.email,
          totalMembers: capacity.total_members,
          capacityUnits: capacity.capacity_units,
          amountCents: capacity.amount_cents,
        });

        // Skip if no billing needed (within free tier)
        if (capacity.capacity_units === 0) {
          logStep("Mentor within free tier, skipping", { mentor: mentor.email });
          results.skipped++;
          continue;
        }

        // Check if already billed for this period
        const { data: existingBilling } = await supabase
          .from("mentor_capacity_billing")
          .select("id")
          .eq("mentor_id", mentor.id)
          .eq("billing_period_start", billingPeriodStart.toISOString())
          .single();

        if (existingBilling) {
          logStep("Already billed for this period", { mentor: mentor.email });
          results.skipped++;
          continue;
        }

        // Find or create Stripe customer for the mentor
        const customers = await stripe.customers.list({ email: mentor.email, limit: 1 });
        let customerId: string;
        
        if (customers.data.length > 0) {
          customerId = customers.data[0].id;
        } else {
          const customer = await stripe.customers.create({
            email: mentor.email,
            name: mentor.full_name || mentor.email,
            metadata: { mentor_id: mentor.id },
          });
          customerId = customer.id;
        }

        // Create an invoice for the capacity charge
        const invoice = await stripe.invoices.create({
          customer: customerId,
          collection_method: "send_invoice",
          days_until_due: 7,
          auto_advance: true,
          metadata: {
            mentor_id: mentor.id,
            billing_type: "capacity",
            capacity_units: String(capacity.capacity_units),
            total_members: String(capacity.total_members),
          },
        });

        // Add invoice item for capacity
        await stripe.invoiceItems.create({
          customer: customerId,
          invoice: invoice.id,
          amount: capacity.amount_cents,
          currency: "usd",
          description: `Circle Capacity Fee: ${capacity.total_members.toLocaleString()} members (${capacity.capacity_units} units × $100)`,
        });

        // Finalize and send the invoice
        const finalizedInvoice = await stripe.invoices.finalizeInvoice(invoice.id);

        // Record in database
        const { error: insertError } = await supabase
          .from("mentor_capacity_billing")
          .insert({
            mentor_id: mentor.id,
            billing_period_start: billingPeriodStart.toISOString(),
            billing_period_end: billingPeriodEnd.toISOString(),
            total_members_across_circles: capacity.total_members,
            capacity_units: capacity.capacity_units,
            amount_cents: capacity.amount_cents,
            stripe_invoice_id: finalizedInvoice.id,
            status: "invoiced",
          });

        if (insertError) {
          results.errors.push(`${mentor.email}: Failed to record billing - ${insertError.message}`);
        } else {
          results.billed++;
          logStep("Invoice created and sent", {
            mentor: mentor.email,
            invoiceId: finalizedInvoice.id,
            amount: capacity.amount_cents / 100,
          });
        }

        results.processed++;
      } catch (mentorError) {
        const msg = mentorError instanceof Error ? mentorError.message : String(mentorError);
        results.errors.push(`${mentor.email}: ${msg}`);
        logStep("Error processing mentor", { mentor: mentor.email, error: msg });
      }
    }

    logStep("Billing complete", results);

    return new Response(JSON.stringify({
      success: true,
      ...results,
    }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 200,
    });

  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    logStep("ERROR", { message: errorMessage });
    return new Response(JSON.stringify({ error: errorMessage }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 500,
    });
  }
});