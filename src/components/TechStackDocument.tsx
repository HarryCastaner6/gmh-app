import { Button } from "@/components/ui/button";
import { Download } from "lucide-react";

const techStackContent = `
================================================================================
           FIND YOUR MENTOR (FYM) — TECHNICAL STACK OVERVIEW
================================================================================
                        Prepared: February 2026
================================================================================


1. WHAT IS THE WEBSITE BUILT ON?
────────────────────────────────────────────────────────────────────────────────

  Framework:        React 18 (Single Page Application)
  Language:         TypeScript (strict type safety across the entire codebase)
  Build Tool:       Vite (fast dev server & optimised production builds)
  Styling:          Tailwind CSS with a custom design system
  UI Components:    shadcn/ui (accessible, themeable component library)
  Hosting:          Lovable Cloud (managed deployment & CI/CD)


2. MAIN SOFTWARE SYSTEMS & WHAT THEY CONTROL
────────────────────────────────────────────────────────────────────────────────

  SUPABASE (Backend-as-a-Service)
  ├── PostgreSQL Database    — All application data (users, circles, content,
  │                            payments, analytics, affiliates, etc.)
  ├── Authentication         — JWT-based auth with email/password & OAuth
  │                            (Google, social logins)
  ├── Edge Functions (Deno)  — Serverless backend logic (AI calls, Stripe
  │                            webhooks, email triggers, smart tagging)
  ├── Realtime               — WebSocket subscriptions for live chat,
  │                            notifications, and presence
  └── Storage                — Private & public file buckets (avatars,
                               documents, video intros) with signed URLs

  STRIPE
  ├── Payments & Checkout    — Circle subscriptions, one-time payments
  ├── Connect                — Mentor payouts & split payments
  └── Billing                — Recurring billing, invoices, refunds

  RESEND
  └── Transactional Email    — Welcome emails, notifications, password resets,
                               circle invites

  GOOGLE GEMINI (AI)
   ├── Scout AI Assistant   — Circle insights, weekly summaries, member
   │                            connection suggestions, resource recommendations
   ├── Scout AI             — Conversational mentor discovery & matching
  └── Smart Tagging          — Auto-generated content & profile tags
      (via Lovable AI Gateway for reliability & rate-limit handling)

  KEY FRONTEND LIBRARIES
  ├── TanStack Query         — Server state management & data caching
  ├── React Router v6        — Client-side routing & navigation
  ├── TipTap                 — Rich text / WYSIWYG editor
  ├── Mapbox GL              — Interactive global mentor network map
  ├── Recharts               — Analytics dashboards & data visualisation
  └── Framer Motion (via CSS)— UI animations & transitions


3. APIs & INTEGRATIONS
────────────────────────────────────────────────────────────────────────────────

  API                     Protocol        Purpose
  ─────────────────────── ─────────────── ──────────────────────────────────────
  Supabase PostgREST      REST            CRUD operations on all database tables
  Supabase Realtime       WebSocket       Live updates (chat, notifications)
  Supabase Auth           REST            User authentication & session mgmt
  Supabase Storage        REST            File upload/download with signed URLs
  Stripe API              REST            Payments, subscriptions, Connect
  Stripe Webhooks         Webhook         Payment event processing
  Resend API              REST            Transactional email delivery
  Google Gemini API       REST            AI content generation & analysis
  Lovable AI Gateway      REST            Proxied AI calls with rate limiting
  Mapbox API              REST/GL JS      Map tiles & geocoding


  SECURITY HIGHLIGHTS
  ────────────────────────────────────────────────────────────────────────────
  • Row Level Security (RLS) enabled on ALL database tables — users can only
    access data they are authorised to see
  • Server-side encrypted secrets — no API keys exposed in client code
  • Signed URLs for private storage — time-limited access tokens for files
  • JWT-based authentication — stateless, cryptographically signed sessions
  • CORS headers configured on all Edge Functions
  • All traffic served over HTTPS/TLS
  • Edge Functions run in isolated Deno sandboxes


================================================================================
                              END OF DOCUMENT
================================================================================
`;

export const TechStackDocument = () => {
  const handleDownload = () => {
    const blob = new Blob([techStackContent], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "FYM_Technical_Stack_Overview_Feb2026.txt";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-background rounded-xl shadow-elegant max-w-3xl w-full max-h-[80vh] flex flex-col">
        <div className="p-6 border-b border-border flex items-center justify-between">
          <h2 className="text-xl font-bold text-foreground">FYM Technical Stack Overview</h2>
          <Button onClick={handleDownload} variant="gold" size="sm">
            <Download className="h-4 w-4 mr-2" />
            Download .txt
          </Button>
        </div>
        <pre className="p-6 overflow-auto text-xs leading-relaxed text-muted-foreground font-mono whitespace-pre">
          {techStackContent}
        </pre>
      </div>
    </div>
  );
};
