import { Header } from "@/components/navigation/Header";
import { FooterSection } from "@/components/sections/FooterSection";

const TermsOfService = () => {
  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="container mx-auto px-4 py-8 pt-32 lg:pt-36 max-w-4xl">
        <h1 className="text-4xl font-bold text-gmh-slate mb-8">Terms of Service</h1>
        
        <div className="prose prose-slate max-w-none space-y-8">
          <p className="text-muted-foreground text-lg">
            Last updated: January 25, 2026
          </p>

          <section className="space-y-4">
            <h2 className="text-2xl font-semibold text-gmh-slate">1. Acceptance of Terms</h2>
            <p className="text-foreground/80 leading-relaxed">
              By accessing or using Get Myself Help ("FYM," "we," "us," or "our") platform, website, and services, you agree to be bound by these Terms of Service. If you do not agree to these terms, please do not use our services.
            </p>
          </section>

          <section className="space-y-4">
            <h2 className="text-2xl font-semibold text-gmh-slate">2. Description of Service</h2>
            <p className="text-foreground/80 leading-relaxed">
              Get Myself Help is a platform that connects mentors with individuals seeking guidance ("Finders"). Our services include:
            </p>
            <ul className="list-disc pl-6 space-y-2 text-foreground/80">
              <li>Mentor discovery and matching</li>
              <li>Circle communities for group learning and discussion</li>
              <li>Direct messaging and communication tools</li>
              <li>AI-assisted guidance through Scout</li>
              <li>Payment processing for premium services</li>
            </ul>
          </section>

          <section className="space-y-4">
            <h2 className="text-2xl font-semibold text-gmh-slate">3. Account Registration</h2>
            <p className="text-foreground/80 leading-relaxed">
              To use certain features of our platform, you must create an account. You agree to:
            </p>
            <ul className="list-disc pl-6 space-y-2 text-foreground/80">
              <li>Provide accurate, current, and complete information</li>
              <li>Maintain the security of your account credentials</li>
              <li>Notify us immediately of any unauthorized access</li>
              <li>Accept responsibility for all activities under your account</li>
            </ul>
          </section>

          <section className="space-y-4">
            <h2 className="text-2xl font-semibold text-gmh-slate">4. Circle Memberships</h2>
            <p className="text-foreground/80 leading-relaxed">
              Circles are community spaces created and managed by mentors. By joining a Circle:
            </p>
            <ul className="list-disc pl-6 space-y-2 text-foreground/80">
              <li>You agree to follow the Circle's specific rules and guidelines</li>
              <li>Paid memberships are billed according to the stated pricing</li>
              <li>You may cancel your membership at any time</li>
              <li>Refunds are handled according to our refund policy</li>
              <li>Mentors retain the right to remove members who violate guidelines</li>
            </ul>
          </section>

          <section className="space-y-4">
            <h2 className="text-2xl font-semibold text-gmh-slate">5. Payment Terms</h2>
            <p className="text-foreground/80 leading-relaxed">
              For paid services:
            </p>
            <ul className="list-disc pl-6 space-y-2 text-foreground/80">
              <li>All payments are processed securely through Stripe</li>
              <li>Subscription fees are charged at the beginning of each billing period</li>
              <li>You authorize us to charge your payment method for recurring subscriptions</li>
              <li>Prices may change with 30 days' notice</li>
              <li>Platform fees apply to mentor earnings as disclosed</li>
            </ul>
          </section>

          <section className="space-y-4">
            <h2 className="text-2xl font-semibold text-gmh-slate">6. User Conduct</h2>
            <p className="text-foreground/80 leading-relaxed">
              You agree not to:
            </p>
            <ul className="list-disc pl-6 space-y-2 text-foreground/80">
              <li>Violate any applicable laws or regulations</li>
              <li>Harass, abuse, or harm other users</li>
              <li>Share false or misleading information</li>
              <li>Infringe on intellectual property rights</li>
              <li>Attempt to circumvent platform fees or payment systems</li>
              <li>Use automated systems to access the platform without permission</li>
              <li>Share account credentials with others</li>
            </ul>
          </section>

          <section className="space-y-4">
            <h2 className="text-2xl font-semibold text-gmh-slate">7. Mentor Responsibilities</h2>
            <p className="text-foreground/80 leading-relaxed">
              Mentors on our platform agree to:
            </p>
            <ul className="list-disc pl-6 space-y-2 text-foreground/80">
              <li>Provide accurate information about their qualifications and experience</li>
              <li>Deliver services as described in their Circle offerings</li>
              <li>Maintain professional conduct with all members</li>
              <li>Comply with all applicable professional standards and regulations</li>
              <li>Not provide advice that constitutes professional services (legal, medical, financial) unless properly licensed</li>
            </ul>
          </section>

          <section className="space-y-4">
            <h2 className="text-2xl font-semibold text-gmh-slate">8. Intellectual Property</h2>
            <p className="text-foreground/80 leading-relaxed">
              All content, features, and functionality of the FYM platform are owned by Get Myself Help and are protected by intellectual property laws. Users retain ownership of content they create but grant FYM a license to display and distribute such content on the platform.
            </p>
          </section>

          <section className="space-y-4">
            <h2 className="text-2xl font-semibold text-gmh-slate">9. Privacy</h2>
            <p className="text-foreground/80 leading-relaxed">
              Your privacy is important to us. Our collection and use of personal information is governed by our Privacy Policy. By using our services, you consent to our data practices as described therein.
            </p>
          </section>

          <section className="space-y-4">
            <h2 className="text-2xl font-semibold text-gmh-slate">10. Disclaimers</h2>
            <p className="text-foreground/80 leading-relaxed">
              THE PLATFORM IS PROVIDED "AS IS" WITHOUT WARRANTIES OF ANY KIND. We do not guarantee the accuracy of mentor credentials, the quality of advice received, or specific outcomes from mentorship relationships. Users engage with mentors at their own risk.
            </p>
          </section>

          <section className="space-y-4">
            <h2 className="text-2xl font-semibold text-gmh-slate">11. Limitation of Liability</h2>
            <p className="text-foreground/80 leading-relaxed">
              Get Myself Help shall not be liable for any indirect, incidental, special, consequential, or punitive damages arising from your use of the platform or any mentor-finder relationships formed through our services.
            </p>
          </section>

          <section className="space-y-4">
            <h2 className="text-2xl font-semibold text-gmh-slate">12. Termination</h2>
            <p className="text-foreground/80 leading-relaxed">
              We reserve the right to suspend or terminate your account at any time for violations of these terms. Upon termination, your right to use the platform ceases immediately.
            </p>
          </section>

          <section className="space-y-4">
            <h2 className="text-2xl font-semibold text-gmh-slate">13. Changes to Terms</h2>
            <p className="text-foreground/80 leading-relaxed">
              We may modify these terms at any time. Continued use of the platform after changes constitutes acceptance of the new terms. We will notify users of material changes via email or platform notification.
            </p>
          </section>

          <section className="space-y-4">
            <h2 className="text-2xl font-semibold text-gmh-slate">14. Contact Us</h2>
            <p className="text-foreground/80 leading-relaxed">
              If you have questions about these Terms of Service, please contact us at:
            </p>
            <p className="text-foreground/80">
              Email: support@getmyselfhelp.com
            </p>
          </section>
        </div>
      </main>
      <FooterSection />
    </div>
  );
};

export default TermsOfService;
