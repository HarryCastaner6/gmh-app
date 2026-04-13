import { 
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import { MessageCircle, HelpCircle, Users, Brain } from "lucide-react";

export const FAQSection = () => {
  const navigate = useNavigate();

  const faqCategories = [
    {
      title: "Getting Started",
      icon: HelpCircle,
      color: "bg-blue-500",
      faqs: [
        {
          question: "How does Get Myself Help work?",
          answer: "Get Myself Help uses advanced AI to match you with compatible mentors based on your goals, experience, and personality. Simply create a profile, tell us what you're looking for, and our AI will recommend the best mentors for your specific needs."
        },
        {
          question: "Is Get Myself Help really free to start?",
          answer: "Yes! Our Explorer plan is completely free forever. You can browse mentors, get basic AI matching, and make one mentor connection per month without any cost. No credit card required to get started."
        },
        {
          question: "How quickly can I get matched with a mentor?",
          answer: "Most users get their first mentor recommendations within minutes of completing their profile. With our Growth plan, you get priority matching and can typically connect with mentors within 24-48 hours."
        },
        {
          question: "What if I don't find the right mentor?",
          answer: "Our AI continuously learns and improves matches. If your first recommendations don't feel right, provide feedback and we'll refine future suggestions. You can also browse all mentors manually or use our advanced filters."
        }
      ]
    },
    {
      title: "AI Matching & Technology",
      icon: Brain,
      color: "bg-purple-500",
      faqs: [
        {
          question: "How accurate is your AI matching?",
          answer: "Our AI matching has a 98% accuracy rate based on successful long-term mentor relationships. We analyze over 50 data points including personality traits, communication styles, industry experience, and goal alignment to ensure compatibility."
        },
        {
          question: "What is Scout AI and how does it help?",
          answer: "Scout AI is your personal mentorship assistant available 24/7. It helps you prepare for sessions, provides personalized insights, tracks your progress, and offers guidance between mentor meetings. Think of it as your always-available coaching companion."
        },
        {
          question: "Can I trust AI to find me the right mentor?",
          answer: "Our AI is designed to enhance, not replace, human connection. It uses proven psychological matching principles combined with machine learning to identify compatibility factors that predict successful mentorship relationships. You always have the final say in your connections."
        },
        {
          question: "How does the AI learn and improve?",
          answer: "Our AI continuously learns from successful matches, user feedback, and relationship outcomes. The more our community grows and provides feedback, the smarter our matching becomes for everyone."
        }
      ]
    },
    {
      title: "Mentorship & Community",
      icon: Users,
      color: "bg-green-500",
      faqs: [
        {
          question: "What types of mentors are available?",
          answer: "We have mentors across all industries and career stages - from startup founders and Fortune 500 executives to technical experts, creative professionals, and life coaches. All mentors go through our rigorous verification process."
        },
        {
          question: "How are mentors verified?",
          answer: "Every mentor completes identity verification, provides proof of experience, submits references, and passes background checks. We verify their LinkedIn profiles, work history, and expertise claims to ensure authenticity."
        },
        {
          question: "Can I have multiple mentors?",
          answer: "Absolutely! Many successful professionals have multiple mentors for different aspects of their growth. Our Growth and Elite plans support unlimited mentor connections so you can build a diverse advisory network."
        },
        {
          question: "What's the time commitment for mentorship?",
          answer: "It varies by relationship, but most successful mentorships involve 1-2 hours per month. This typically includes one 60-90 minute session plus some email/message exchanges. You and your mentor set the cadence that works for both of you."
        }
      ]
    },
    {
      title: "Pricing & Plans",
      icon: MessageCircle,
      color: "bg-gmh-amber",
      faqs: [
        {
          question: "Can I change or cancel my plan anytime?",
          answer: "Yes, you have complete flexibility. Upgrade or downgrade your plan anytime, and cancel with no penalties. If you cancel a paid plan, you'll have access to premium features until your current billing period ends."
        },
        {
          question: "Do you offer refunds?",
          answer: "We offer a 30-day money-back guarantee on all paid plans. If you're not completely satisfied with your experience, contact us within 30 days for a full refund, no questions asked."
        },
        {
          question: "Are there any hidden fees?",
          answer: "No hidden fees, ever. The price you see is the price you pay. Some mentors may charge additional fees for extended sessions or specialized services, but this is clearly disclosed upfront and completely optional."
        },
        {
          question: "Do you offer discounts for students or non-profits?",
          answer: "Yes! We offer 50% discounts for students with valid .edu emails and special rates for non-profit organizations. Contact our support team to learn more about our community programs."
        }
      ]
    }
  ];

  return (
    <section className="py-24 bg-background">
      <div className="container mx-auto px-4">
        {/* Header */}
        <div className="text-center mb-16">
          <Badge className="mb-4 bg-gmh-slate text-white">
            Frequently Asked Questions
          </Badge>
          <h2 className="text-4xl md:text-5xl font-bold text-gmh-slate mb-6">
            Everything You Need to <span className="text-gmh-amber">Know</span>
          </h2>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
            Get answers to the most common questions about Get Myself Help, 
            our AI matching technology, and how mentorship works.
          </p>
        </div>

        {/* FAQ Categories */}
        <div className="grid lg:grid-cols-2 gap-8 mb-16">
          {faqCategories.map((category, categoryIndex) => (
            <Card key={category.title} className="h-fit">
              <CardContent className="p-6">
                <div className="flex items-center gap-3 mb-6">
                  <div className={`p-2 rounded-lg ${category.color}`}>
                    <category.icon className="h-5 w-5 text-white" />
                  </div>
                  <h3 className="text-xl font-bold text-gmh-slate">{category.title}</h3>
                </div>

                <Accordion type="single" collapsible className="space-y-2">
                  {category.faqs.map((faq, faqIndex) => (
                    <AccordionItem 
                      key={faqIndex} 
                      value={`${categoryIndex}-${faqIndex}`}
                      className="border border-border rounded-lg px-4"
                    >
                      <AccordionTrigger className="text-left hover:no-underline py-4 text-gmh-slate font-medium">
                        {faq.question}
                      </AccordionTrigger>
                      <AccordionContent className="text-muted-foreground leading-relaxed pb-4">
                        {faq.answer}
                      </AccordionContent>
                    </AccordionItem>
                  ))}
                </Accordion>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Contact Support */}
        <Card className="bg-gradient-hero text-white">
          <CardContent className="p-8 text-center">
            <MessageCircle className="h-12 w-12 mx-auto mb-4 text-gmh-amber" />
            <h3 className="text-2xl font-bold mb-4">Still Have Questions?</h3>
            <p className="text-white/80 mb-6 max-w-2xl mx-auto">
              Our support team is here to help you succeed. Get personalized answers to your questions 
              and guidance on making the most of your mentorship journey.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button 
                variant="hero" 
                className="bg-gmh-amber hover:bg-gmh-amber/90"
                onClick={() => navigate('/contact')}
              >
                Contact Support
              </Button>
              <Button 
                variant="outline" 
                className="border-white text-white hover:bg-white hover:text-gmh-slate"
                onClick={() => navigate('/community')}
              >
                Join Community
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </section>
  );
};