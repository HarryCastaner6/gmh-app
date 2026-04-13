import { Header } from "@/components/navigation/Header";
import { FooterSection } from "@/components/sections/FooterSection";

const Terms = () => {
  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="pt-32 md:pt-36">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
          <h1 className="text-4xl font-bold text-foreground mb-8">Terms of Service</h1>
          <div className="prose prose-lg max-w-none">
            <p className="text-muted-foreground mb-6">Last updated: {new Date().toLocaleDateString()}</p>
            
            <section className="mb-8">
              <h2 className="text-2xl font-semibold mb-4">Acceptance of Terms</h2>
              <p className="mb-4">By accessing or using Get Myself Help, you agree to be bound by these Terms of Service and all applicable laws and regulations.</p>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold mb-4">Description of Service</h2>
              <p className="mb-4">Get Myself Help is a platform that connects mentees with mentors for professional development and career guidance.</p>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold mb-4">User Responsibilities</h2>
              <ul className="list-disc list-inside space-y-2 mb-4">
                <li>Provide accurate and truthful information</li>
                <li>Maintain the confidentiality of your account</li>
                <li>Use the platform in accordance with all applicable laws</li>
                <li>Respect other users and maintain professional conduct</li>
                <li>Not engage in harassment, discrimination, or inappropriate behavior</li>
              </ul>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold mb-4">Prohibited Uses</h2>
              <p className="mb-4">You may not use our service:</p>
              <ul className="list-disc list-inside space-y-2 mb-4">
                <li>For any unlawful purpose or to solicit others to perform unlawful acts</li>
                <li>To violate any international, federal, provincial, or state regulations or laws</li>
                <li>To transmit or procure the sending of any advertising or promotional material</li>
                <li>To impersonate or attempt to impersonate another person</li>
                <li>To engage in any other conduct that restricts or inhibits anyone's use of the platform</li>
              </ul>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold mb-4">Payment Terms</h2>
              <p className="mb-4">For paid services:</p>
              <ul className="list-disc list-inside space-y-2 mb-4">
                <li>Payments are processed securely through our payment providers</li>
                <li>Subscriptions automatically renew unless cancelled</li>
                <li>Refunds are provided according to our refund policy</li>
                <li>You are responsible for all charges incurred on your account</li>
              </ul>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold mb-4">Intellectual Property</h2>
              <p className="mb-4">The service and its original content, features, and functionality are owned by Get Myself Help and are protected by international copyright, trademark, and other intellectual property laws.</p>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold mb-4">Limitation of Liability</h2>
              <p className="mb-4">Get Myself Help shall not be liable for any indirect, incidental, special, consequential, or punitive damages resulting from your use of the service.</p>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold mb-4">Termination</h2>
              <p className="mb-4">We may terminate or suspend your account and bar access to the service immediately, without prior notice, for conduct that we believe violates these Terms or is harmful to other users.</p>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold mb-4">Contact Information</h2>
              <p className="mb-4">Questions about the Terms of Service should be sent to us at legal@getmyselfhelp.com</p>
            </section>
          </div>
        </div>
      </main>
      <FooterSection />
    </div>
  );
};

export default Terms;