import { Header } from "@/components/navigation/Header";
import { FooterSection } from "@/components/sections/FooterSection";
import { Heart, Shield, Users, MessageCircle, AlertTriangle, CheckCircle } from "lucide-react";

const CommunityGuidelines = () => {
  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="container mx-auto px-4 py-8 pt-32 lg:pt-36 max-w-4xl">
        <h1 className="text-4xl font-bold text-gmh-slate mb-4">Community Guidelines</h1>
        <p className="text-xl text-muted-foreground mb-8">
          Building a safe, supportive, and transformative space for growth
        </p>
        
        <div className="prose prose-slate max-w-none space-y-10">
          <section className="bg-muted/30 rounded-2xl p-6 border border-gmh-amber/10">
            <h2 className="text-2xl font-semibold text-gmh-slate flex items-center gap-3 mt-0">
              <Heart className="h-6 w-6 text-gmh-amber" />
              Our Core Values
            </h2>
            <p className="text-foreground/80 leading-relaxed">
              Get Myself Help is built on the belief that meaningful growth happens in safe, intentional spaces. Our community thrives when every member contributes to an environment of mutual respect, authenticity, and genuine support.
            </p>
          </section>

          <section className="space-y-4">
            <h2 className="text-2xl font-semibold text-gmh-slate flex items-center gap-3">
              <Shield className="h-6 w-6 text-gmh-slate" />
              Respectful Communication
            </h2>
            <div className="grid md:grid-cols-2 gap-4">
              <div className="bg-green-50 rounded-xl p-4 border border-green-200">
                <h3 className="font-semibold text-green-800 flex items-center gap-2 mb-2">
                  <CheckCircle className="h-4 w-4" />
                  Do
                </h3>
                <ul className="text-sm text-green-700 space-y-1">
                  <li>• Speak with kindness and empathy</li>
                  <li>• Listen actively and ask clarifying questions</li>
                  <li>• Offer constructive feedback when invited</li>
                  <li>• Celebrate others' progress and achievements</li>
                  <li>• Assume positive intent</li>
                </ul>
              </div>
              <div className="bg-red-50 rounded-xl p-4 border border-red-200">
                <h3 className="font-semibold text-red-800 flex items-center gap-2 mb-2">
                  <AlertTriangle className="h-4 w-4" />
                  Don't
                </h3>
                <ul className="text-sm text-red-700 space-y-1">
                  <li>• Use offensive, discriminatory, or hateful language</li>
                  <li>• Engage in personal attacks or bullying</li>
                  <li>• Dismiss or belittle others' experiences</li>
                  <li>• Share unsolicited criticism</li>
                  <li>• Interrupt or dominate discussions</li>
                </ul>
              </div>
            </div>
          </section>

          <section className="space-y-4">
            <h2 className="text-2xl font-semibold text-gmh-slate flex items-center gap-3">
              <Users className="h-6 w-6 text-gmh-slate" />
              Circle Participation
            </h2>
            <p className="text-foreground/80 leading-relaxed">
              Circles are sacred spaces for growth. When participating in any Circle:
            </p>
            <ul className="list-disc pl-6 space-y-2 text-foreground/80">
              <li><strong>Honor confidentiality</strong> — What's shared in a Circle stays in the Circle unless explicitly stated otherwise</li>
              <li><strong>Show up authentically</strong> — Bring your real self, questions, and experiences</li>
              <li><strong>Respect the mentor's guidance</strong> — Follow the structure and format they've designed</li>
              <li><strong>Engage consistently</strong> — Your presence matters to the community</li>
              <li><strong>Support fellow members</strong> — Offer encouragement and share relevant experiences</li>
              <li><strong>Stay on topic</strong> — Keep discussions focused on the Circle's purpose</li>
            </ul>
          </section>

          <section className="space-y-4">
            <h2 className="text-2xl font-semibold text-gmh-slate flex items-center gap-3">
              <MessageCircle className="h-6 w-6 text-gmh-slate" />
              Content Standards
            </h2>
            <p className="text-foreground/80 leading-relaxed">
              All content shared on Get Myself Help must:
            </p>
            <ul className="list-disc pl-6 space-y-2 text-foreground/80">
              <li>Be truthful and not misleading</li>
              <li>Respect intellectual property rights</li>
              <li>Not contain spam, advertisements, or promotional content (unless relevant to the Circle)</li>
              <li>Not include adult, violent, or disturbing content</li>
              <li>Not share personal information of others without consent</li>
              <li>Not promote illegal activities or harmful behavior</li>
            </ul>
          </section>

          <section className="space-y-4">
            <h2 className="text-2xl font-semibold text-gmh-slate">For Mentors</h2>
            <p className="text-foreground/80 leading-relaxed">
              As a mentor, you hold a position of trust. Additional expectations include:
            </p>
            <ul className="list-disc pl-6 space-y-2 text-foreground/80">
              <li><strong>Lead by example</strong> — Model the behavior you expect from members</li>
              <li><strong>Create psychological safety</strong> — Foster an environment where members feel safe to share</li>
              <li><strong>Be transparent</strong> — Clearly communicate expectations, boundaries, and limitations</li>
              <li><strong>Deliver value</strong> — Provide the guidance and content you've promised</li>
              <li><strong>Maintain boundaries</strong> — Keep mentor-finder relationships professional</li>
              <li><strong>Know your limits</strong> — Refer members to appropriate professionals when needed</li>
            </ul>
          </section>

          <section className="space-y-4">
            <h2 className="text-2xl font-semibold text-gmh-slate">For Finders</h2>
            <p className="text-foreground/80 leading-relaxed">
              As someone seeking guidance:
            </p>
            <ul className="list-disc pl-6 space-y-2 text-foreground/80">
              <li><strong>Come with intention</strong> — Be clear about what you're seeking to learn or achieve</li>
              <li><strong>Do the work</strong> — Growth requires your active participation</li>
              <li><strong>Ask questions</strong> — Curiosity drives learning</li>
              <li><strong>Give feedback</strong> — Help mentors understand what's working</li>
              <li><strong>Respect time</strong> — Be punctual for scheduled sessions and meetings</li>
            </ul>
          </section>

          <section className="space-y-4">
            <h2 className="text-2xl font-semibold text-gmh-slate">Zero Tolerance</h2>
            <p className="text-foreground/80 leading-relaxed">
              The following behaviors will result in immediate account suspension or termination:
            </p>
            <ul className="list-disc pl-6 space-y-2 text-foreground/80">
              <li>Harassment, threats, or intimidation of any kind</li>
              <li>Hate speech or discrimination based on race, gender, religion, sexual orientation, disability, or any protected characteristic</li>
              <li>Sexual harassment or inappropriate advances</li>
              <li>Fraud, scams, or deceptive practices</li>
              <li>Sharing illegal content</li>
              <li>Impersonating others or creating fake accounts</li>
              <li>Doxxing or sharing private information without consent</li>
            </ul>
          </section>

          <section className="space-y-4">
            <h2 className="text-2xl font-semibold text-gmh-slate">Reporting Violations</h2>
            <p className="text-foreground/80 leading-relaxed">
              If you witness or experience a violation of these guidelines:
            </p>
            <ul className="list-disc pl-6 space-y-2 text-foreground/80">
              <li>Report the issue immediately through the platform's reporting feature</li>
              <li>Contact support at support@getmyselfhelp.com for urgent matters</li>
              <li>Provide as much detail as possible, including screenshots if applicable</li>
              <li>Do not engage with or retaliate against the offending party</li>
            </ul>
            <p className="text-foreground/80 leading-relaxed">
              All reports are reviewed confidentially. We take every report seriously and will take appropriate action.
            </p>
          </section>

          <section className="space-y-4">
            <h2 className="text-2xl font-semibold text-gmh-slate">Enforcement</h2>
            <p className="text-foreground/80 leading-relaxed">
              Violations may result in:
            </p>
            <ul className="list-disc pl-6 space-y-2 text-foreground/80">
              <li><strong>Warning</strong> — First-time minor violations</li>
              <li><strong>Temporary suspension</strong> — Repeated or moderate violations</li>
              <li><strong>Permanent ban</strong> — Severe or repeated serious violations</li>
              <li><strong>Legal action</strong> — When violations involve illegal activity</li>
            </ul>
          </section>

          <section className="bg-gmh-slate/5 rounded-2xl p-6 border border-gmh-slate/10">
            <h2 className="text-2xl font-semibold text-gmh-slate mt-0">Our Promise</h2>
            <p className="text-foreground/80 leading-relaxed mb-0">
              We are committed to maintaining Get Myself Help as a space where genuine transformation can occur. By following these guidelines, you contribute to a community that supports everyone's growth journey. Thank you for being part of this mission.
            </p>
          </section>

          <section className="space-y-4">
            <h2 className="text-2xl font-semibold text-gmh-slate">Questions?</h2>
            <p className="text-foreground/80 leading-relaxed">
              If you have questions about these Community Guidelines, please contact us at support@getmyselfhelp.com.
            </p>
          </section>
        </div>
      </main>
      <FooterSection />
    </div>
  );
};

export default CommunityGuidelines;
