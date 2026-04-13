import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { Loader2, Send } from "lucide-react";

export const AffiliateWebhookTester = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [testEmail, setTestEmail] = useState("harrycastaner@gmail.com");
  const [testName, setTestName] = useState("Harry Castaner");
  const [testAffiliateLink, setTestAffiliateLink] = useState("https://getmyselfhelp.com?ref=harrycastaner@gmail.com");
  const { toast } = useToast();

  const testWebhook = async () => {
    setIsLoading(true);
    try {
      console.log('Testing affiliate link webhook...');
      
      const { data, error } = await supabase.functions.invoke('send-affiliate-link-webhook', {
        body: {
          email: testEmail,
          name: testName,
          affiliate_link: testAffiliateLink
        }
      });

      if (error) throw error;

      console.log('Webhook response:', data);

      toast({
        title: "Webhook Test Successful",
        description: `Test email sent to ${testEmail} via GoHighLevel`,
      });
    } catch (error: any) {
      console.error('Webhook test error:', error);
      toast({
        title: "Webhook Test Failed",
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Card className="p-6">
      <div className="space-y-4">
        <div>
          <h3 className="text-lg font-semibold mb-2">Affiliate Link Finder Webhook</h3>
          <p className="text-sm text-muted-foreground mb-4">
            Test the GoHighLevel webhook integration for sending affiliate links
          </p>
        </div>

        <div className="space-y-3">
          <div>
            <Label htmlFor="test-email">Email</Label>
            <Input
              id="test-email"
              type="email"
              value={testEmail}
              onChange={(e) => setTestEmail(e.target.value)}
              placeholder="Enter test email"
            />
          </div>

          <div>
            <Label htmlFor="test-name">Name</Label>
            <Input
              id="test-name"
              type="text"
              value={testName}
              onChange={(e) => setTestName(e.target.value)}
              placeholder="Enter test name"
            />
          </div>

          <div>
            <Label htmlFor="test-link">Affiliate Link</Label>
            <Input
              id="test-link"
              type="url"
              value={testAffiliateLink}
              onChange={(e) => setTestAffiliateLink(e.target.value)}
              placeholder="Enter affiliate link"
            />
          </div>
        </div>

        <Button 
          onClick={testWebhook} 
          disabled={isLoading || !testEmail || !testAffiliateLink}
          className="w-full"
        >
          {isLoading ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Sending Test...
            </>
          ) : (
            <>
              <Send className="mr-2 h-4 w-4" />
              Test Webhook
            </>
          )}
        </Button>

        <div className="mt-4 p-3 bg-muted rounded-lg">
          <p className="text-xs font-mono text-muted-foreground">
            Webhook URL: https://services.leadconnectorhq.com/hooks/R0IkFmcXGW98tEGIHLWv/webhook-trigger/d8e10be2-a6cd-4f78-8fb4-25c60fe4365c
          </p>
        </div>
      </div>
    </Card>
  );
};
