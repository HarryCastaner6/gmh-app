export const SustainabilitySection = () => {
  const monetizationPillars = [
    "Freemium access for Finders and Mentors",
    "Membership upgrades with advanced features",
    "Marketplace for mentor content, courses, and events",
    "SaaS tools developed by GMH and third parties",
    "Affiliate commissions and rewards"
  ];

  return (
    <section className="py-16 bg-gradient-to-br from-muted/30 to-background">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h2 className="text-3xl lg:text-4xl font-bold text-foreground mb-6">
            How We Grow & Stay Sustainable
          </h2>
          <p className="text-lg text-muted-foreground leading-relaxed max-w-3xl mx-auto">
            Get Myself Help is built on transparency and sustainability. Our monetization model ensures the long-term growth of the platform and benefits every member. We combine free access with premium opportunities to create an ecosystem where mentorship thrives.
          </p>
        </div>

        <div className="bg-card rounded-2xl p-8 shadow-elegant border border-border/50">
          <ul className="space-y-4">
            {monetizationPillars.map((pillar, index) => (
              <li key={index} className="text-foreground text-lg leading-relaxed">
                {pillar}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
};