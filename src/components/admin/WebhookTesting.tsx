import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import { Send, TestTube, Check, X } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';

interface WebhookConfig {
  name: string;
  url: string;
  description: string;
}

const CONFIGURED_WEBHOOKS: WebhookConfig[] = [
  {
    name: 'GoHighLevel RSVP',
    url: 'https://services.leadconnectorhq.com/hooks/R0IkFmcXGW98tEGIHLWv/webhook-trigger/39d5613f-1ec8-4a10-8312-8e36ba5a4f3a',
    description: 'Sends RSVP signup data to GoHighLevel CRM'
  },
  {
    name: 'GoHighLevel Partner Welcome',
    url: 'https://services.leadconnectorhq.com/hooks/R0IkFmcXGW98tEGIHLWv/webhook-trigger/11570753-3930-453e-ad29-52cc40774690',
    description: 'Sends partner account creation and welcome email data to GoHighLevel'
  }
];

export function WebhookTesting() {
  const [loading, setLoading] = useState<string | null>(null);
  const [testResults, setTestResults] = useState<Record<string, boolean>>({});
  const [customUrl, setCustomUrl] = useState('');
  const [customPayload, setCustomPayload] = useState('{\n  "test": true,\n  "timestamp": "' + new Date().toISOString() + '"\n}');

  const generateTestData = (webhookName?: string) => {
    if (webhookName === 'GoHighLevel Partner Welcome') {
      const testAffiliateLink = 'https://getmyselfhelp.com/founding-member-registration?ref=test%40example.com';
      return {
        email: 'test@example.com',
        full_name: 'John Test User',
        first_name: 'John',
        last_name: 'Test User',
        phone: '+1234567890',
        interested_services: '["Mentorship Platform Access","Affiliate Program Benefits","Priority Support & Features"]',
        membership_type: 'founding',
        account_status: 'active',
        payment_amount: '$0.50',
        payment_status: 'completed',
        stripe_session_id: 'cs_test_' + Math.random().toString(36).substring(7),
        activation_date: new Date().toISOString(),
        affiliate_link: testAffiliateLink,
        email_subject: 'Welcome to Get Myself Help - Your Partner Benefits Await!',
        email_subject_plain: 'Welcome to Get Myself Help - Your Partner Benefits Await!',
        email_body_plain: `Dear John Test User,\n\nCongratulations and welcome to the Get Myself Help family!\n\nWe're thrilled to have you as one of our exclusive Partners. You're now part of an elite community dedicated to meaningful mentorship connections that transform lives and careers.\n\nYOUR EXCLUSIVE FOUNDING MEMBER BENEFITS:\n- Lifetime Access to all platform features\n- Priority Matching with top-tier mentors\n- Exclusive Events and networking opportunities\n- Early Access to new features and programs\n- Partner Badge on your profile\n- Affiliate Program with generous commissions\n\nSTART EARNING WITH YOUR UNIQUE AFFILIATE LINK\n\nAs a Partner, you have access to our exclusive affiliate program. Share your unique link with friends, colleagues, and your network to earn commissions on every successful referral!\n\nYour Unique Affiliate Link:\n${testAffiliateLink}\n\nHOW YOUR AFFILIATE PROGRAM WORKS:\n- 20% Commission on all Partner referrals you bring in\n- 10% Commission on regular membership referrals\n- Real-time tracking of your clicks and conversions\n- Monthly payouts directly to your preferred payment method\n- Full transparency with detailed reporting in your dashboard\n\nNEXT STEPS TO GET STARTED:\n1. Complete Your Profile: Set up your profile to start connecting with mentors\n2. Browse Pros: Explore our curated list of verified mentors in your field\n3. Share Your Link: Start sharing your affiliate link to earn commissions\n4. Book Your First Session: Schedule a mentorship session that fits your goals\n5. Join Our Community: Participate in exclusive Partner events\n\nPro Tip: The best time to start is now! Log in to your account and complete your profile to unlock the full potential of your Partnership.\n\nIf you have any questions or need assistance getting started, our support team is here to help. Simply reply to this email or reach out through your member dashboard.\n\nThank you for believing in our mission to create meaningful mentorship connections. We're excited to see the impact you'll make!\n\nWelcome aboard,\nThe Get Myself Help Team\n\nComplete Your Profile: https://getmyselfhelp.com/profile-setup\n\n---\nGet Myself Help\nConnecting mentors and mentees for transformative growth\n\nYou're receiving this email because you became a Partner at Get Myself Help.\nPayment Amount: $0.50 (TEST) | Payment Status: Completed\nTransaction ID: cs_test_${Math.random().toString(36).substring(7)}`,
        source: 'Get Myself Help - Partner Account Created - TEST',
        event_type: 'partner_welcome'
      };
    }
    
    return {
      type: 'test_rsvp_signup',
      timestamp: new Date().toISOString(),
      name: 'John Test User',
      email: 'test@example.com',
      phone: '+1234567890',
      event_id: 'test-event-001',
      source: 'Get Myself Help Platform - TEST'
    };
  };

  const testWebhook = async (webhook: WebhookConfig) => {
    setLoading(webhook.name);
    try {
      const testData = generateTestData(webhook.name);

      const { data, error } = await supabase.functions.invoke('forward-webhook', {
        body: { url: webhook.url, payload: testData }
      });

      if (error) throw error as any;

      setTestResults(prev => ({ ...prev, [webhook.name]: true }));
      toast.success(`${webhook.name} webhook test sent successfully`);
    } catch (error) {
      console.error(`Error testing ${webhook.name}:`, error);
      setTestResults(prev => ({ ...prev, [webhook.name]: false }));
      toast.error(`Failed to test ${webhook.name} webhook`);
    } finally {
      setLoading(null);
    }
  };

  const testAllWebhooks = async () => {
    setLoading('all');
    const results: Record<string, boolean> = {};

    for (const webhook of CONFIGURED_WEBHOOKS) {
      try {
        const testData = generateTestData(webhook.name);

        const { error } = await supabase.functions.invoke('forward-webhook', {
          body: { url: webhook.url, payload: testData }
        });
        if (error) throw error as any;

        results[webhook.name] = true;
      } catch (error) {
        console.error(`Error testing ${webhook.name}:`, error);
        results[webhook.name] = false;
      }
    }

    setTestResults(results);
    setLoading(null);

    const successCount = Object.values(results).filter(Boolean).length;
    const totalCount = CONFIGURED_WEBHOOKS.length;

    if (successCount === totalCount) {
      toast.success(`All ${totalCount} webhooks tested successfully`);
    } else {
      toast.error(`${successCount}/${totalCount} webhooks tested successfully`);
    }
  };

  const testCustomWebhook = async () => {
    if (!customUrl) {
      toast.error('Please enter a webhook URL');
      return;
    }

    setLoading('custom');
    try {
      let payload;
      try {
        payload = JSON.parse(customPayload);
      } catch (e) {
        throw new Error('Invalid JSON payload');
      }

      const { error } = await supabase.functions.invoke('forward-webhook', {
        body: { url: customUrl, payload }
      });
      if (error) throw error as any;

      toast.success('Custom webhook test sent successfully');
    } catch (error) {
      console.error('Error testing custom webhook:', error);
      toast.error(`Failed to test custom webhook: ${error instanceof Error ? error.message : 'Unknown error'}`);
    } finally {
      setLoading(null);
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TestTube className="w-5 h-5 text-primary" />
            Webhook Testing Dashboard
          </CardTitle>
          <p className="text-muted-foreground">
            Test configured webhooks and custom endpoints with sample data
          </p>
        </CardHeader>
        <CardContent>
          <div className="space-y-6">
            {/* Test All Button */}
            <div className="flex justify-between items-center">
              <div>
                <h3 className="text-lg font-semibold">Configured Webhooks</h3>
                <p className="text-sm text-muted-foreground">
                  {CONFIGURED_WEBHOOKS.length} webhook(s) configured
                </p>
              </div>
              <Button
                onClick={testAllWebhooks}
                disabled={loading !== null}
                className="flex items-center gap-2"
              >
                <TestTube className="w-4 h-4" />
                {loading === 'all' ? 'Testing All...' : 'Test All Webhooks'}
              </Button>
            </div>

            {/* Individual Webhooks */}
            <div className="grid gap-4">
              {CONFIGURED_WEBHOOKS.map((webhook) => (
                <Card key={webhook.name} className="border">
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <h4 className="font-medium">{webhook.name}</h4>
                          {testResults[webhook.name] !== undefined && (
                            <Badge variant={testResults[webhook.name] ? 'default' : 'destructive'}>
                              {testResults[webhook.name] ? (
                                <Check className="w-3 h-3 mr-1" />
                              ) : (
                                <X className="w-3 h-3 mr-1" />
                              )}
                              {testResults[webhook.name] ? 'Success' : 'Failed'}
                            </Badge>
                          )}
                        </div>
                        <p className="text-sm text-muted-foreground mb-2">
                          {webhook.description}
                        </p>
                        <p className="text-xs font-mono text-muted-foreground break-all">
                          {webhook.url}
                        </p>
                      </div>
                      <Button
                        onClick={() => testWebhook(webhook)}
                        disabled={loading !== null}
                        variant="outline"
                        size="sm"
                        className="flex items-center gap-2"
                      >
                        <Send className="w-3 h-3" />
                        {loading === webhook.name ? 'Testing...' : 'Test'}
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Custom Webhook Testing */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Send className="w-5 h-5 text-primary" />
            Custom Webhook Testing
          </CardTitle>
          <p className="text-muted-foreground">
            Test any webhook URL with custom payload data
          </p>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div>
              <Label htmlFor="custom-url">Webhook URL</Label>
              <Input
                id="custom-url"
                value={customUrl}
                onChange={(e) => setCustomUrl(e.target.value)}
                placeholder="https://example.com/webhook"
                className="mt-1"
              />
            </div>
            
            <div>
              <Label htmlFor="custom-payload">JSON Payload</Label>
              <Textarea
                id="custom-payload"
                value={customPayload}
                onChange={(e) => setCustomPayload(e.target.value)}
                placeholder="Enter JSON payload"
                rows={6}
                className="mt-1 font-mono text-sm"
              />
            </div>
            
            <Button
              onClick={testCustomWebhook}
              disabled={loading !== null}
              className="flex items-center gap-2 w-full"
            >
              <Send className="w-4 h-4" />
              {loading === 'custom' ? 'Testing Custom Webhook...' : 'Test Custom Webhook'}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Sample Test Data */}
      <Card>
        <CardHeader>
          <CardTitle>Sample Test Data</CardTitle>
          <p className="text-muted-foreground">
            This is the test data sent to configured webhooks
          </p>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div>
              <h4 className="font-semibold mb-2">RSVP Test Data:</h4>
              <pre className="bg-muted p-4 rounded-lg text-sm overflow-x-auto">
                {JSON.stringify(generateTestData('GoHighLevel RSVP'), null, 2)}
              </pre>
            </div>
            <div>
              <h4 className="font-semibold mb-2">Partner Test Data:</h4>
              <pre className="bg-muted p-4 rounded-lg text-sm overflow-x-auto max-h-96 overflow-y-auto">
                {JSON.stringify(generateTestData('GoHighLevel Partner Welcome'), null, 2)}
              </pre>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}