import { Header } from "@/components/navigation/Header";
import { FooterSection } from "@/components/sections/FooterSection";

const Privacy = () => {
  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="pt-32 md:pt-36">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
          <h1 className="text-4xl font-bold text-foreground mb-8">Privacy Policy for Get Myself Help</h1>
          <div className="prose prose-lg max-w-none">
            <p className="text-muted-foreground mb-8">Effective Date: September 2025</p>
            
            <p className="mb-8 text-lg">
              At Get Myself Help (FYM), your privacy matters. We are committed to protecting your personal information and being transparent about how we collect, use, and safeguard it. This policy applies to all users of our platform, including Finders, Mentors, Affiliates, and visitors to our website.
            </p>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold mb-4">1. Information We Collect</h2>
              <p className="mb-4">We may collect:</p>
              <ul className="list-disc list-inside space-y-2 mb-4">
                <li><strong>Basic Information</strong> (name, email, profile data provided by you).</li>
                <li><strong>Account Data</strong> (Finder or Mentor preferences, Academy progress, content saved).</li>
                <li><strong>Usage Data</strong> (how you use the platform, device/browser type, IP address).</li>
                <li><strong>Communications</strong> (messages, feedback, and support requests).</li>
              </ul>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold mb-4">2. How We Use Your Information</h2>
              <p className="mb-4">We use your information to:</p>
              <ul className="list-disc list-inside space-y-2 mb-4">
                <li>Deliver the FYM platform and its features.</li>
                <li>Match Finders with Mentors through our AI matching system.</li>
                <li>Improve and personalize your experience (including future e-learning and gamification features).</li>
                <li>Communicate about updates, events, and opportunities (you may opt out anytime).</li>
                <li>Ensure security, prevent fraud, and comply with legal obligations.</li>
              </ul>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold mb-4">3. Data Sharing</h2>
              <p className="mb-4">
                <strong>We do not sell your personal information.</strong><br />
                We may share limited data with:
              </p>
              <ul className="list-disc list-inside space-y-2 mb-4">
                <li><strong>Service Providers</strong> (email platforms, payment processors, hosting providers).</li>
                <li><strong>Legal Authorities</strong> if required by law.</li>
                <li><strong>Partners</strong> only with your consent, for features like Mentor collaborations or third-party tools.</li>
              </ul>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold mb-4">4. Your Rights</h2>
              <p className="mb-4">Depending on where you live (e.g., EU/EEA, California), you may have rights to:</p>
              <ul className="list-disc list-inside space-y-2 mb-4">
                <li>Access, correct, or delete your data.</li>
                <li>Request a copy of the information we hold about you.</li>
                <li>Withdraw consent for communications or certain processing.</li>
              </ul>
              <p className="mb-4">
                To exercise your rights, contact us at <a href="mailto:privacy@getmyselfhelp.com" className="text-gmh-slate hover:text-gmh-slate-light underline">privacy@getmyselfhelp.com</a>.
              </p>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold mb-4">5. Data Retention & Security</h2>
              <ul className="list-disc list-inside space-y-2 mb-4">
                <li>We retain data as long as necessary to provide services or comply with legal requirements.</li>
                <li>We use industry-standard security (encryption, firewalls, access controls) to protect your information.</li>
              </ul>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold mb-4">6. Children's Privacy</h2>
              <p className="mb-4">FYM is not directed at children under 16. If we learn a child has provided personal data, we will delete it promptly.</p>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold mb-4">7. Changes to This Policy</h2>
              <p className="mb-4">We may update this policy from time to time. Updates will be posted on this page with a revised effective date.</p>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold mb-4">8. Contact Us</h2>
              <div className="mb-4">
                <p className="mb-2"><strong>Get Myself Help</strong></p>
                <p className="mb-2">370 Interlocken Blvd., Ste. 680</p>
                <p className="mb-2">Broomfield, CO 80021, USA</p>
                <p className="mb-2">📧 <a href="mailto:privacy@getmyselfhelp.com" className="text-gmh-slate hover:text-gmh-slate-light underline">privacy@getmyselfhelp.com</a></p>
              </div>
            </section>
          </div>
        </div>
      </main>
      <FooterSection />
    </div>
  );
};

export default Privacy;