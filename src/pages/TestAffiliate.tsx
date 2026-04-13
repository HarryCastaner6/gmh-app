import { useState } from 'react';
import { Header } from "@/components/navigation/Header";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { CheckCircle, ExternalLink, Copy } from "lucide-react";
import { toast } from "sonner";
import { AffiliateTrackingScript } from "@/components/affiliate/AffiliateTrackingScript";

const TestAffiliate = () => {
  const [testRef, setTestRef] = useState('testuser123');
  const [testResults, setTestResults] = useState<any[]>([]);
  
  const currentUrl = window.location.href.split('?')[0];
  
  const testUrls = [
    { label: 'Homepage with ref', url: `/?ref=${testRef}` },
    { label: 'Membership with ref', url: `/membership?ref=${testRef}` },
    { label: 'About with ref', url: `/about?ref=${testRef}` },
  ];

  const testAffiliateTracking = (url: string) => {
    console.log('Testing affiliate tracking with URL:', url);
    
    // Navigate to the URL to trigger tracking
    window.location.href = url;
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast.success("Copied to clipboard!");
  };

  return (
    <div className="min-h-screen bg-gradient-subtle">
      <AffiliateTrackingScript />
      <Header />
      
      <main className="max-w-4xl mx-auto px-4 py-12 mt-20">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gmh-slate mb-4">
            PAP Affiliate Testing
          </h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Test the Post Affiliate Pro integration and tracking functionality.
          </p>
        </div>

        <div className="grid gap-6 mb-8">
          {/* URL Generator */}
          <Card className="p-6">
            <h2 className="text-2xl font-semibold text-gmh-slate mb-4">URL Generator</h2>
            
            <div className="space-y-4">
              <div>
                <Label htmlFor="refCode">Test Referral Code</Label>
                <Input
                  id="refCode"
                  value={testRef}
                  onChange={(e) => setTestRef(e.target.value)}
                  placeholder="Enter referral code..."
                />
              </div>
              
              <div className="space-y-3">
                <h3 className="font-medium">Test URLs:</h3>
                {testUrls.map((testUrl, index) => (
                  <div key={index} className="flex items-center gap-2 p-3 bg-gray-50 rounded-lg">
                    <div className="flex-1">
                      <div className="font-medium">{testUrl.label}</div>
                      <div className="text-sm text-gray-600 font-mono">{currentUrl}{testUrl.url}</div>
                    </div>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => copyToClipboard(`${currentUrl}${testUrl.url}`)}
                    >
                      <Copy className="w-4 h-4" />
                    </Button>
                    <Button
                      size="sm"
                      onClick={() => testAffiliateTracking(testUrl.url)}
                    >
                      <ExternalLink className="w-4 h-4 mr-2" />
                      Test
                    </Button>
                  </div>
                ))}
              </div>
            </div>
          </Card>

          {/* Current URL Info */}
          <Card className="p-6">
            <h2 className="text-2xl font-semibold text-gmh-slate mb-4">Current Page Info</h2>
            
            <div className="space-y-3">
              <div>
                <Label>Current URL</Label>
                <div className="p-2 bg-gray-50 rounded text-sm font-mono">{window.location.href}</div>
              </div>
              
              <div>
                <Label>URL Parameters</Label>
                <div className="space-y-1">
                  {Array.from(new URLSearchParams(window.location.search)).map(([key, value]) => (
                    <div key={key} className="flex items-center gap-2">
                      <Badge variant="outline">{key}</Badge>
                      <span className="text-sm">{value}</span>
                    </div>
                  ))}
                  {Array.from(new URLSearchParams(window.location.search)).length === 0 && (
                    <div className="text-sm text-gray-500">No URL parameters</div>
                  )}
                </div>
              </div>
              
              <div>
                <Label>Session Storage</Label>
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <Badge variant="outline">pap_referral</Badge>
                    <span className="text-sm">{sessionStorage.getItem('pap_referral') || 'Not set'}</span>
                  </div>
                </div>
              </div>
              
              <div>
                <Label>Local Storage</Label>
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <Badge variant="outline">pap_referral_persistent</Badge>
                    <span className="text-sm">{localStorage.getItem('pap_referral_persistent') || 'Not set'}</span>
                  </div>
                </div>
              </div>
            </div>
          </Card>

          {/* Console Instructions */}
          <Card className="p-6">
            <h2 className="text-2xl font-semibold text-gmh-slate mb-4">Testing Instructions</h2>
            
            <div className="space-y-3">
              <div className="flex items-start gap-2">
                <CheckCircle className="w-5 h-5 text-green-500 mt-0.5" />
                <div>
                  <div className="font-medium">Open Browser Console</div>
                  <div className="text-sm text-gray-600">Press F12 or right-click → Inspect → Console</div>
                </div>
              </div>
              
              <div className="flex items-start gap-2">
                <CheckCircle className="w-5 h-5 text-green-500 mt-0.5" />
                <div>
                  <div className="font-medium">Test Affiliate Links</div>
                  <div className="text-sm text-gray-600">Click the test buttons above and watch console logs</div>
                </div>
              </div>
              
              <div className="flex items-start gap-2">
                <CheckCircle className="w-5 h-5 text-green-500 mt-0.5" />
                <div>
                  <div className="font-medium">Check Storage</div>
                  <div className="text-sm text-gray-600">Verify referral codes are stored in session/local storage</div>
                </div>
              </div>
              
              <div className="flex items-start gap-2">
                <CheckCircle className="w-5 h-5 text-green-500 mt-0.5" />
                <div>
                  <div className="font-medium">Look for PAP Logs</div>
                  <div className="text-sm text-gray-600">Search console for "PAP" to see tracking activity</div>
                </div>
              </div>
            </div>
          </Card>
        </div>
      </main>
    </div>
  );
};

export default TestAffiliate;