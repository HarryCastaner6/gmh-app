import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Mail, Send, AlertCircle, CheckCircle, Loader2 } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

export function FoundingMemberInvitations() {
  const [testEmail, setTestEmail] = useState('');
  const [testName, setTestName] = useState('');
  const [testLoading, setTestLoading] = useState(false);
  const [bulkLoading, setBulkLoading] = useState(false);
  const [lastResult, setLastResult] = useState<any>(null);

  const sendTestInvitation = async () => {
    if (!testEmail || !testName) {
      toast.error('Please provide both email and name for test');
      return;
    }

    setTestLoading(true);
    setLastResult(null);

    try {
      const { data, error } = await supabase.functions.invoke('send-founding-member-invitation', {
        body: {
          email: testEmail,
          full_name: testName,
          test_mode: true
        }
      });

      if (error) throw error;

      toast.success('Test invitation sent successfully!');
      setLastResult({
        type: 'test',
        success: true,
        data
      });
      
      // Clear test inputs
      setTestEmail('');
      setTestName('');
    } catch (error: any) {
      console.error('Test invitation error:', error);
      toast.error(error.message || 'Failed to send test invitation');
      setLastResult({
        type: 'test',
        success: false,
        error: error.message
      });
    } finally {
      setTestLoading(false);
    }
  };

  const sendBulkInvitations = async () => {
    if (!confirm('Are you sure you want to send invitations to ALL partners who need account setup? This action cannot be undone.')) {
      return;
    }

    setBulkLoading(true);
    setLastResult(null);

    try {
      const { data, error } = await supabase.functions.invoke('send-bulk-founding-invitations');

      if (error) throw error;

      const results = data.results;
      toast.success(`Bulk invitations completed: ${results.sent} sent, ${results.failed} failed`);
      
      setLastResult({
        type: 'bulk',
        success: true,
        data: results
      });
    } catch (error: any) {
      console.error('Bulk invitation error:', error);
      toast.error(error.message || 'Failed to send bulk invitations');
      setLastResult({
        type: 'bulk',
        success: false,
        error: error.message
      });
    } finally {
      setBulkLoading(false);
    }
  };

  return (
    <Card className="border-gmh-amber/20">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-gmh-slate">
          <Mail className="w-6 h-6 text-gmh-amber" />
          Partner Account Setup Invitations
        </CardTitle>
        <CardDescription>
          Send secure setup links to partners to complete their account registration and access affiliate links
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Test Mode Section */}
        <div className="space-y-4 p-4 bg-gradient-subtle rounded-lg border">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-gmh-slate">Test Mode</h3>
            <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-300">
              Testing
            </Badge>
          </div>
          
          <p className="text-sm text-muted-foreground">
            Send a test invitation to verify the email content and setup flow before sending to all members
          </p>

          <div className="grid gap-4">
            <div className="space-y-2">
              <Label htmlFor="test-email">Test Email Address</Label>
              <Input
                id="test-email"
                type="email"
                placeholder="test@example.com"
                value={testEmail}
                onChange={(e) => setTestEmail(e.target.value)}
                disabled={testLoading}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="test-name">Test Full Name</Label>
              <Input
                id="test-name"
                type="text"
                placeholder="John Doe"
                value={testName}
                onChange={(e) => setTestName(e.target.value)}
                disabled={testLoading}
              />
            </div>

            <Button
              onClick={sendTestInvitation}
              disabled={testLoading || !testEmail || !testName}
              className="w-full bg-blue-600 hover:bg-blue-700"
            >
              {testLoading ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Sending Test...
                </>
              ) : (
                <>
                  <Send className="w-4 h-4 mr-2" />
                  Send Test Invitation
                </>
              )}
            </Button>
          </div>
        </div>

        {/* Activate Section */}
        <div className="space-y-4 p-4 bg-gradient-to-br from-gmh-amber/5 to-gmh-slate/5 rounded-lg border border-gmh-amber/30">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-gmh-slate">Activate: Send to All Members</h3>
            <Badge className="bg-gmh-amber text-white">
              Production
            </Badge>
          </div>
          
          <Alert>
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              This will send setup invitations to ALL partners who have completed payment but haven't set up their account yet. 
              Make sure to test first!
            </AlertDescription>
          </Alert>

          <Button
            onClick={sendBulkInvitations}
            disabled={bulkLoading}
            className="w-full bg-gmh-amber hover:bg-gmh-amber/90 text-white font-semibold py-6"
          >
            {bulkLoading ? (
              <>
                <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                Sending Invitations...
              </>
            ) : (
              <>
                <Mail className="w-5 h-5 mr-2" />
                Activate: Send Bulk Invitations
              </>
            )}
          </Button>
        </div>

        {/* Results Display */}
        {lastResult && (
          <div className="space-y-3">
            <h4 className="font-semibold text-sm text-muted-foreground">Last Action Result:</h4>
            
            {lastResult.success ? (
              <Alert className="border-green-200 bg-green-50">
                <CheckCircle className="h-4 w-4 text-green-600" />
                <AlertDescription className="text-green-800">
                  {lastResult.type === 'test' ? (
                    <div className="space-y-3">
                      <p className="font-semibold">Test invitation sent successfully!</p>
                      {lastResult.data?.setup_link && (
                        <div className="mt-3 p-3 bg-white rounded border border-green-200">
                          <p className="text-xs font-semibold text-gray-600 mb-2">Setup Link (Click to copy):</p>
                          <div 
                            className="font-mono text-xs break-all cursor-pointer hover:bg-green-50 p-2 rounded transition-colors"
                            onClick={() => {
                              navigator.clipboard.writeText(lastResult.data.setup_link);
                              toast.success('Link copied to clipboard!');
                            }}
                          >
                            {lastResult.data.setup_link}
                          </div>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div>
                      <p className="font-semibold">Bulk invitations completed</p>
                      <p className="text-sm mt-2">
                        Total: {lastResult.data.total} | 
                        Sent: {lastResult.data.sent} | 
                        Failed: {lastResult.data.failed}
                      </p>
                      {lastResult.data.errors?.length > 0 && (
                        <div className="mt-2 text-xs space-y-1">
                          <p className="font-semibold">Errors:</p>
                          {lastResult.data.errors.slice(0, 5).map((error: string, idx: number) => (
                            <p key={idx} className="text-red-600">• {error}</p>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </AlertDescription>
              </Alert>
            ) : (
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>
                  <p className="font-semibold">Action failed</p>
                  <p className="text-sm mt-1">{lastResult.error}</p>
                </AlertDescription>
              </Alert>
            )}
          </div>
        )}

        {/* Instructions */}
        <div className="border-t pt-4 space-y-2">
          <h4 className="font-semibold text-sm">How It Works:</h4>
          <ol className="text-sm text-muted-foreground space-y-1 list-decimal list-inside">
            <li>Test with a single email address to verify the setup flow</li>
            <li>Check that the email arrives correctly with the setup link</li>
            <li>Complete the test account setup to ensure everything works</li>
            <li>Once verified, click "Activate" to send to all partners</li>
            <li>Members will receive a secure 7-day link to set their password and get their affiliate link</li>
          </ol>
        </div>
      </CardContent>
    </Card>
  );
}