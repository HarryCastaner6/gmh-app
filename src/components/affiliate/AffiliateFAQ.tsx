import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { HelpCircle } from 'lucide-react';

export function AffiliateFAQ() {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <HelpCircle className="w-5 h-5" />
          Frequently Asked Questions
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Accordion type="single" collapsible className="w-full">
          <AccordionItem value="item-1">
            <AccordionTrigger>How does referral tracking work?</AccordionTrigger>
            <AccordionContent>
              We use lifetime cookies and email matching to track your referrals. When someone clicks your link, 
              a cookie is stored in their browser. Even if they sign up later, we'll attribute the sale to you. 
              We also match by email if they've interacted with your referral link before.
            </AccordionContent>
          </AccordionItem>

          <AccordionItem value="item-2">
            <AccordionTrigger>What's the commission rate?</AccordionTrigger>
            <AccordionContent>
              You earn 20% commission on Partnership sales ($1,497 introductory / $2,997 standard), which equals $299.40 - $599.40 per sale. 
              You also earn 10% on second-tier referrals (when your referrals refer others).
            </AccordionContent>
          </AccordionItem>

          <AccordionItem value="item-3">
            <AccordionTrigger>When do I get paid?</AccordionTrigger>
            <AccordionContent>
              Commissions are calculated monthly. Once you reach the $50 minimum payout threshold, 
              you can request a payout. Payments are processed within 5-7 business days via PayPal or bank transfer.
            </AccordionContent>
          </AccordionItem>

          <AccordionItem value="item-4">
            <AccordionTrigger>How long do cookies last?</AccordionTrigger>
            <AccordionContent>
              Our referral cookies are lifetime cookies - they never expire. This means if someone clicks your 
              link today but doesn't purchase until months later, you'll still get credit for the referral.
            </AccordionContent>
          </AccordionItem>

          <AccordionItem value="item-5">
            <AccordionTrigger>Can I promote on social media?</AccordionTrigger>
            <AccordionContent>
              Yes! We encourage you to share on all social platforms. We provide pre-made content and graphics 
              in your dashboard to make sharing easy. Just make sure to use your unique referral link.
            </AccordionContent>
          </AccordionItem>

          <AccordionItem value="item-6">
            <AccordionTrigger>What if I'm a Golden Circle member?</AccordionTrigger>
            <AccordionContent>
              Golden Circle members receive exclusive benefits but don't earn direct commissions on referrals. 
              Instead, they participate in revenue sharing and other premium perks as outlined in their membership agreement.
            </AccordionContent>
          </AccordionItem>

          <AccordionItem value="item-7">
            <AccordionTrigger>How do I track my performance?</AccordionTrigger>
            <AccordionContent>
              Your affiliate dashboard shows real-time stats including clicks, referrals, conversions, and earnings. 
              You can see detailed logs of every click and conversion, plus your lifetime earnings and pending payouts.
            </AccordionContent>
          </AccordionItem>
        </Accordion>
      </CardContent>
    </Card>
  );
}
