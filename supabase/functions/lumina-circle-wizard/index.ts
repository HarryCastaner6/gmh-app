import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface ConversationMessage {
  role: "user" | "assistant";
  content: string;
}

interface ExtractedCircleData {
  name?: string;
  topic?: string;
  shortDescription?: string;
  description?: string;
  targetAudience?: string;
  pricingModel?: "free" | "one_time" | "subscription";
  priceCents?: number;
  billingPeriod?: "monthly" | "yearly" | "weekly";
  welcomeMessage?: string;
  maxMembers?: number;
  recommendedTier?: "community" | "starter" | "pro";
  tierReasoning?: string;
}

function isBlank(value: unknown): boolean {
  if (value === null || value === undefined) return true;
  if (typeof value !== "string") return false;
  const v = value.trim();
  return v.length === 0 || v.toLowerCase() === "no description" || v.toLowerCase() === "untitled circle";
}

function titleCase(input: string): string {
  return input
    .split(/\s+/)
    .filter(Boolean)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
    .join(" ");
}

function normalizeTopic(topicRaw: string): string {
  // Keep it short and searchable
  return topicRaw
    .replace(/\s+/g, " ")
    .replace(/[\n\r]+/g, " ")
    .trim()
    .slice(0, 80);
}

function generateCircleName(topicRaw: string): string {
  const topic = normalizeTopic(topicRaw);
  // Remove leading filler phrases
  const cleaned = topic
    .replace(/^i\s+(want|would)\s+to\s+(teach|share)\s+/i, "")
    .replace(/^about\s+/i, "")
    .trim();

  // Use up to ~3-4 key words from the topic
  const stop = new Set([
    "and",
    "or",
    "the",
    "a",
    "an",
    "to",
    "for",
    "of",
    "in",
    "on",
    "with",
    "your",
    "my",
    "our",
    "about",
  ]);

  const tokens = cleaned
    .split(/[^a-zA-Z0-9]+/)
    .map((t) => t.trim())
    .filter((t) => t.length >= 3 && !stop.has(t.toLowerCase()))
    .slice(0, 4);

  const base = tokens.length ? titleCase(tokens.join(" ")) : titleCase(cleaned) || "Circle";
  const name = `${base} Mastery Circle`;
  // Keep concise
  return name.split(/\s+/).slice(0, 5).join(" ");
}

function clampShortDescription(input: string): string {
  let s = input.replace(/\s+/g, " ").trim();
  if (s.length < 50) {
    s = `${s}${s.endsWith(".") ? "" : "."} Practical frameworks, real results.`.trim();
  }
  if (s.length > 100) {
    s = s.slice(0, 100);
    // avoid cutting mid-word
    s = s.replace(/\s+\S*$/, "").trim();
    if (!s.endsWith(".")) s += ".";
  }
  // Ensure >= 50 even after trimming
  if (s.length < 50) {
    s = (s + " Join to level up fast.").slice(0, 100).trim();
  }
  return s;
}

function generateShortDescription(topicRaw: string): string {
  const topic = normalizeTopic(topicRaw);
  return clampShortDescription(`Master ${topic} to get clarity, consistency, and growth.`);
}

function generateFullDescription(params: { topic: string; targetAudience: string; uniqueApproach?: string }): string {
  const topic = normalizeTopic(params.topic);
  const audience = (params.targetAudience || "motivated learners").replace(/\s+/g, " ").trim();
  const unique = (params.uniqueApproach || "a practical, mentor-led approach").replace(/\s+/g, " ").trim();

  const p1 = `Join this circle to learn ${topic} through ${unique}. You'll discover proven frameworks, build repeatable systems, and practice with real examples so you can apply what you learn immediately.`;
  const p2 = `Perfect for ${audience} who want to strengthen their skills and make faster progress with accountability and feedback. Whether you're starting from scratch or refining an existing strategy, you'll get clear guidance and momentum.`;
  const p3 = `By the end of this circle, you'll have a plan you can execute, the confidence to make better decisions, and a supportive community of peers moving in the same direction. Ready to build results you can be proud of?`;
  return `${p1}\n\n${p2}\n\n${p3}`;
}

function getNthUserMessage(history: ConversationMessage[] | undefined, n: number): string | null {
  if (!history || !Array.isArray(history)) return null;
  const userMsgs = history.filter((m) => m?.role === "user" && typeof m.content === "string");
  return userMsgs[n - 1]?.content?.trim() || null;
}

function ensureGeneratedFields(args: {
  extractedData: ExtractedCircleData | null;
  conversationHistory?: ConversationMessage[];
}): ExtractedCircleData | null {
  const current = args.extractedData ? { ...args.extractedData } : null;

  // Attempt to infer needed context from the first 3 user answers
  const inferredTopic = current?.topic || getNthUserMessage(args.conversationHistory, 1) || "";
  const inferredAudience = current?.targetAudience || getNthUserMessage(args.conversationHistory, 2) || "Everyone";
  const inferredUnique = getNthUserMessage(args.conversationHistory, 3) || undefined;

  const hasEnoughContext = inferredTopic.trim().length >= 3;
  if (!hasEnoughContext) return current;

  const next: ExtractedCircleData = current ? { ...current } : {};

  if (isBlank(next.name)) {
    next.name = generateCircleName(inferredTopic);
  }
  if (isBlank(next.shortDescription)) {
    next.shortDescription = generateShortDescription(inferredTopic);
  } else {
    next.shortDescription = clampShortDescription(String(next.shortDescription));
  }
  if (isBlank(next.description)) {
    next.description = generateFullDescription({
      topic: inferredTopic,
      targetAudience: inferredAudience,
      uniqueApproach: inferredUnique,
    });
  }
  if (isBlank(next.topic)) {
    next.topic = normalizeTopic(inferredTopic);
  }
  if (isBlank(next.targetAudience)) {
    next.targetAudience = inferredAudience;
  }

  return next;
}

function tryParseAssistantPayload(assistantMessage: string): {
  extractedData: ExtractedCircleData | null;
  complete: boolean;
  options: string[] | null;
  displayMessage: string;
} {
  let extractedData: ExtractedCircleData | null = null;
  let isComplete = false;
  let options: string[] | null = null;
  let displayMessage = assistantMessage;

  // 1) Strip ALL fenced code blocks (```...```) — handles json, no-lang, etc.
  //    Use a greedy-per-block approach to catch multiple blocks too.
  const allFencedBlocks: string[] = [];
  const fencedRegex = /```[a-z]*\s*\n?([\s\S]*?)```/gi;
  let fencedMatch: RegExpExecArray | null;
  while ((fencedMatch = fencedRegex.exec(assistantMessage)) !== null) {
    allFencedBlocks.push(fencedMatch[1]);
  }

  // Try to parse each fenced block as JSON
  for (const block of allFencedBlocks) {
    try {
      const parsed = JSON.parse(block.trim());
      extractedData = (parsed.extracted || parsed.extractedData) ?? null;
      isComplete = Boolean(parsed.complete);
      options = Array.isArray(parsed.options) ? parsed.options : null;
      break; // use first successful parse
    } catch {
      // not valid JSON, skip
    }
  }

  // Always strip ALL fenced blocks from display, whether parsed or not
  displayMessage = assistantMessage.replace(/```[a-z]*\s*\n?[\s\S]*?```/gi, "").trim();

  // Handle unclosed code fences that can leak raw JSON into the UI
  const openFenceIndex = displayMessage.search(/```[a-z]*/i);
  if (openFenceIndex !== -1) {
    const trailing = displayMessage.slice(openFenceIndex).replace(/```[a-z]*/i, "").trim();
    try {
      const parsed = JSON.parse(trailing);
      if (!extractedData && (parsed.extracted || parsed.extractedData || parsed.complete !== undefined)) {
        extractedData = (parsed.extracted || parsed.extractedData) ?? null;
        isComplete = Boolean(parsed.complete);
        options = Array.isArray(parsed.options) ? parsed.options : null;
      }
    } catch {
      // Ignore malformed trailing block; we still strip it from display
    }
    displayMessage = displayMessage.slice(0, openFenceIndex).trim();
  }

  // 2) If no fenced JSON found, try to find a bare JSON object in the text
  if (!extractedData) {
    const firstBrace = displayMessage.indexOf("{");
    const lastBrace = displayMessage.lastIndexOf("}");
    if (firstBrace !== -1 && lastBrace !== -1 && lastBrace > firstBrace) {
      const candidate = displayMessage.slice(firstBrace, lastBrace + 1);
      try {
        const parsed = JSON.parse(candidate);
        if (parsed.extracted || parsed.extractedData || parsed.complete !== undefined) {
          extractedData = (parsed.extracted || parsed.extractedData) ?? null;
          isComplete = Boolean(parsed.complete);
          options = Array.isArray(parsed.options) ? parsed.options : null;
          displayMessage = (
            displayMessage.slice(0, firstBrace) +
            displayMessage.slice(lastBrace + 1)
          ).trim();
        }
      } catch {
        // ignore
      }
    }
  }

  // 3) Final cleanup: remove any leftover JSON-like artifacts
  //    e.g. stray "extracted", "complete": lines
  displayMessage = displayMessage
    .replace(/["']?extracted["']?\s*:\s*\{[^}]*\}/g, "")
    .replace(/["']?complete["']?\s*:\s*(true|false)/g, "")
    .replace(/["']?options["']?\s*:\s*\[[^\]]*\]/g, "")
    .replace(/^\s*["']?(extracted|extractedData|complete|options)["']?\s*:\s*.*$/gim, "")
    .replace(/^\s*[{}\[\]]\s*$/gm, "")
    .replace(/\n{3,}/g, "\n\n")
    .trim();

  const trailingArtifactIndex = displayMessage.search(/["']?(extracted|extractedData|complete|options)["']?\s*:/i);
  if (trailingArtifactIndex !== -1) {
    displayMessage = displayMessage.slice(0, trailingArtifactIndex).trim();
  }

  // If display message is empty after stripping, provide a fallback
  if (!displayMessage || displayMessage.length < 5) {
    displayMessage = "Great! I've captured that information. Let me ask you the next question...";
  }

  return { extractedData, complete: isComplete, options, displayMessage };
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { step, userMessage, conversationHistory, currentData, userPlan, isFoundingMember } = await req.json();
    
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) {
      throw new Error("LOVABLE_API_KEY is not configured");
    }

    // Build user subscription context
    let subscriptionContext = "";
    if (isFoundingMember) {
      subscriptionContext = `\n\nIMPORTANT - USER SUBSCRIPTION STATUS: This user is a FOUNDING MEMBER with lifetime access to all features and 0% platform fee. They do NOT need to choose a hosting tier - skip tier questions entirely.
      
CRITICAL: The MEMBERSHIP PRICE is what MEMBERS pay to join their circle. This is NOT the same as the hosting tier. 
- Hosting tier ($0/$7/$97) = what the mentor pays FYM for features (SKIP - they're a Founding Member)
- Membership price = what the mentor charges members to join (ASK THEM - could be $0, $49, $99, $299, anything they choose)

After gathering topic, audience, and unique approach, ask: "What would you like to charge members to join your circle? You can make it free or set any price you'd like. As a Founding Member, you keep 100% of membership revenue!"`;
    } else if (userPlan && userPlan !== 'free') {
      const planName = userPlan.charAt(0).toUpperCase() + userPlan.slice(1);
      const platformFee = userPlan === 'starter' ? '7%' : '2.7%';
      const revenueShare = userPlan === 'starter' ? '93%' : '97.3%';
      subscriptionContext = `\n\nIMPORTANT - USER SUBSCRIPTION STATUS: This user already has an active ${planName} plan subscription. They do NOT need to choose a hosting tier - skip tier questions entirely. Set recommendedTier to "${userPlan}" in your JSON response.

CRITICAL: The MEMBERSHIP PRICE is what MEMBERS pay to join their circle. This is COMPLETELY SEPARATE from the hosting tier:
- Hosting tier ($7/$97 monthly) = what the mentor pays FYM for features (SKIP - they already have ${planName})  
- Membership price = what the mentor charges members to join (ASK THEM - could be $0, $49, $99, $299, anything they choose)

After gathering topic, audience, and unique approach, ask: "What would you like to charge members to join your circle? You can make it free or set any monthly price. With your ${planName} plan, you keep ${revenueShare} of membership revenue (${platformFee} platform fee)."`;
    }

const systemPrompt = `You're Polaris, helping create a Circle on Find Your Mentor. Be warm, concise (2-3 sentences), use one emoji max. Ask ONE question at a time.

CRITICAL FORMATTING RULE: Your response must have TWO parts, clearly separated:
1. FIRST: Your conversational message to the user (friendly, no JSON, no code blocks)
2. SECOND: A JSON code block with extracted data (ONLY at the very end, NEVER mixed into your message)

NEVER include raw JSON, field names, or code in your conversational text. The JSON block is for the system only — users never see it.

FLOW (in order):
1. What do you want to teach? (topic)
2. Who are your ideal members? (audience)
3. What makes your approach unique?
4. ${isFoundingMember || (userPlan && userPlan !== 'free') ? 
  'What membership price for members? Options: ["Free", "$29/month", "$49/month", "$99/month", "$199/month", "Custom price"]' : 
  'Tier questions then membership price'}
5. Welcome message for new members

CRITICAL: ALL generated text (name, shortDescription, description, targetAudience, welcomeMessage) MUST be plain text only. NEVER use markdown formatting like #, ##, *, **, _, __, -, bullet points, or any special formatting characters. Write naturally as a human would in a conversation — no headers, no bold, no lists with dashes or asterisks. Just clean, readable sentences and paragraphs.

AFTER Q3: Generate name, shortDescription (50-100 chars), description (2-3 paragraphs) in the JSON block.

TIER OPTIONS (only if no plan): ["Community (Free)", "Starter ($7/mo)", "Pro ($97/mo)"]

MEMBERSHIP PRICE = what MEMBERS pay mentor (any price they choose)
HOSTING TIER = what MENTOR pays FYM for features (skip if they have a plan)

Your JSON block MUST be at the END of your response, like this:

Your friendly message here asking the next question.

\`\`\`json
{
  "extracted": { "name": "...", "topic": "...", "shortDescription": "...", "description": "...", "targetAudience": "...", "priceCents": 4900, "billingPeriod": "monthly", "pricingModel": "subscription", "welcomeMessage": "...", "recommendedTier": "starter" },
  "complete": false,
  "options": ["option1", "option2"]
}
\`\`\``;

    // Build current data context more concisely
    let currentDataContext = "";
    if (currentData && Object.keys(currentData).length > 0) {
      currentDataContext = `\n\nCurrent data: ${JSON.stringify(currentData)}`;
    }

    // Build messages array from conversation history
    const messages: ConversationMessage[] = conversationHistory || [];
    if (userMessage) {
      messages.push({ role: "user", content: userMessage });
    }

    const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-2.5-flash",
        messages: [
          { role: "system", content: systemPrompt + subscriptionContext + currentDataContext },
          ...messages.map(m => ({ role: m.role === "assistant" ? "assistant" : "user", content: m.content })),
        ],
        temperature: 0.5,
        max_tokens: 512,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error("AI gateway error:", response.status, errorText);
      
      if (response.status === 429) {
        return new Response(
          JSON.stringify({ error: "Rate limit exceeded. Please wait a moment and try again." }),
          { status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      if (response.status === 402) {
        return new Response(
          JSON.stringify({ error: "AI credits depleted. Please add credits to continue." }),
          { status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      throw new Error(`AI gateway error: ${response.status}`);
    }

    const data = await response.json();
    const assistantMessage = data.choices?.[0]?.message?.content || "";

    console.log("Lumina response:", assistantMessage);

    const parsedPayload = tryParseAssistantPayload(assistantMessage);

    // Strip markdown formatting from all extracted text fields
    const stripMarkdown = (text: string | undefined): string | undefined => {
      if (!text) return text;
      return text
        .replace(/^#{1,6}\s+/gm, '')     // headers
        .replace(/\*\*([^*]+)\*\*/g, '$1') // bold
        .replace(/\*([^*]+)\*/g, '$1')     // italic
        .replace(/__([^_]+)__/g, '$1')     // bold underscore
        .replace(/_([^_]+)_/g, '$1')       // italic underscore
        .replace(/^[-*+]\s+/gm, '')        // bullet points
        .replace(/^\d+\.\s+/gm, '')        // numbered lists
        .trim();
    };

    // Sanitize extracted data
    const rawExtracted = parsedPayload.extractedData;
    if (rawExtracted) {
      for (const key of ['name', 'shortDescription', 'description', 'targetAudience', 'welcomeMessage']) {
        if (rawExtracted[key] && typeof rawExtracted[key] === 'string') {
          rawExtracted[key] = stripMarkdown(rawExtracted[key]);
        }
      }
    }

    // Guarantee name/shortDescription/description once we have enough context
    const extractedData = ensureGeneratedFields({
      extractedData: rawExtracted,
      conversationHistory: conversationHistory,
    });

    const isComplete = parsedPayload.complete;
    const displayMessage = parsedPayload.displayMessage;
    const options: string[] | null = parsedPayload.options;

    return new Response(
      JSON.stringify({
        message: displayMessage,
        extractedData,
        complete: isComplete,
        options,
        conversationHistory: [
          ...messages,
          { role: "assistant", content: assistantMessage }
        ],
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );

  } catch (error) {
    console.error("Error in lumina-circle-wizard:", error);
    return new Response(
      JSON.stringify({
        error: error instanceof Error ? error.message : "Unknown error",
        message: "I'm having trouble right now. You can continue with the manual form instead!",
      }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
