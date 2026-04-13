import { Star } from "lucide-react";

interface Testimonial {
  quote: string;
  name: string;
  role: string;
}

const customerTestimonials: Testimonial[] = [
  {
    quote: "I needed my kitchen remodeled and had no idea where to start. Within minutes I found three highly-rated remodelers near me. The whole process was seamless.",
    name: "Laura Bennett",
    role: "Homeowner, Austin TX",
  },
  {
    quote: "Finding a reliable painter used to be a nightmare. GMH made it easy to compare pros, read real reviews, and book someone I could trust.",
    name: "Marcus Delgado",
    role: "Property Manager, Dallas TX",
  },
  {
    quote: "Had an emergency plumbing issue on a Sunday. Found a highly-rated plumber on GMH who was at my door within the hour. Lifesaver.",
    name: "Sophie Laurent",
    role: "Homeowner, Houston TX",
  },
  {
    quote: "As a first-time homeowner, I didn't know any contractors. This platform helped me find vetted professionals for every project. Can't recommend it enough.",
    name: "Nina Alvarez",
    role: "Homeowner, San Antonio TX",
  },
];

const proTestimonials: Testimonial[] = [
  {
    quote: "Since joining GMH, my painting business has grown 40%. The leads are high quality — people who are ready to hire, not just browsing.",
    name: "Daniel Reyes",
    role: "Owner, Reyes Painting Co.",
  },
  {
    quote: "The pay-per-lead model is perfect for my small remodeling business. I only pay when I get a real customer inquiry. No wasted ad spend.",
    name: "Adrian Patel",
    role: "Owner, Patel Home Renovations",
  },
  {
    quote: "I switched from expensive Google Ads to GMH and I'm getting better results at a fraction of the cost. The platform really works.",
    name: "Caroline Fischer",
    role: "Owner, Fischer Electrical Services",
  },
  {
    quote: "What I love is the trust factor. Customers come in already having read my reviews and seen my work. The conversion rate is incredible.",
    name: "Jonathan Brooks",
    role: "Owner, Brooks Landscaping",
  },
];

const StarRating = () => (
  <div className="flex gap-0.5 mb-3">
    {[1, 2, 3, 4, 5].map((star) => (
      <Star
        key={star}
        className="w-4 h-4 fill-gmh-amber text-gmh-amber"
      />
    ))}
  </div>
);

const TestimonialCard = ({ testimonial }: { testimonial: Testimonial }) => (
  <article className="bg-white rounded-2xl p-5 shadow-sm border border-border hover:shadow-md transition-all duration-300 flex flex-col h-full">
    <div className="text-4xl font-serif text-gmh-emerald leading-none mb-1 select-none">
      &ldquo;
    </div>
    <p className="text-foreground/80 leading-relaxed mb-4 text-sm flex-grow">
      {testimonial.quote}
    </p>
    <StarRating />
    <div className="pt-3 border-t border-border">
      <p className="font-semibold text-foreground text-sm">{testimonial.name}</p>
      <p className="text-muted-foreground text-xs">{testimonial.role}</p>
    </div>
  </article>
);

export const HomeV2Testimonials = () => {
  return (
    <section className="py-16 md:py-20 bg-muted/50">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-6xl">
        {/* Customer Testimonials */}
        <header className="text-center mb-10">
          <h2 className="text-3xl md:text-4xl lg:text-5xl font-extrabold text-foreground tracking-tight">
            What <span className="text-gmh-emerald">Customers</span> Say
          </h2>
          <p className="text-muted-foreground mt-3 text-lg">Real people, real results.</p>
        </header>
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-5 mb-16">
          {customerTestimonials.map((testimonial, index) => (
            <TestimonialCard key={index} testimonial={testimonial} />
          ))}
        </div>

        {/* Pro Testimonials */}
        <header className="text-center mb-10">
          <h2 className="text-3xl md:text-4xl lg:text-5xl font-extrabold text-foreground tracking-tight">
            What <span className="text-gmh-sky">Service Pros</span> Say
          </h2>
          <p className="text-muted-foreground mt-3 text-lg">Growing businesses, one lead at a time.</p>
        </header>
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-5">
          {proTestimonials.map((testimonial, index) => (
            <TestimonialCard key={index} testimonial={testimonial} />
          ))}
        </div>
      </div>
    </section>
  );
};
