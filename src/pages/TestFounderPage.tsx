import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Crown, CheckCircle, XCircle, Loader2, Trash2 } from 'lucide-react';
import { testFounderSignupFlow, cleanupTestFounder } from '@/utils/testFounderFlow';
import { supabase } from '@/integrations/supabase/client';

export default function TestFounderPage() {
  const [testResult, setTestResult] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [lastTestEmail, setLastTestEmail] = useState<string>('');

  const runTest = async () => {
    setIsLoading(true);
    setTestResult(null);
    
    const result = await testFounderSignupFlow();
    setTestResult(result);
    
    if (result.success) {
      setLastTestEmail(result.email);
    }
    
    setIsLoading(false);
  };

  const cleanup = async () => {
    if (!lastTestEmail) return;
    
    setIsLoading(true);
    await cleanupTestFounder(lastTestEmail);
    setTestResult(null);
    setLastTestEmail('');
    setIsLoading(false);
  };

  // Function to find and delete existing test founders by name pattern
  const deleteTestFounderJohnson = async () => {
    setIsLoading(true);
    
    try {
      // Find test founder accounts by name pattern
      const { data: testFounders, error: searchError } = await supabase
        .from('profiles')
        .select('id, email, full_name')
        .ilike('full_name', '%Test Founder Johnson%');
      
      if (searchError) {
        console.error('Error searching for test founders:', searchError);
        setTestResult({ success: false, error: 'Failed to search for test founders: ' + searchError.message });
        setIsLoading(false);
        return;
      }

      if (!testFounders || testFounders.length === 0) {
        setTestResult({ success: false, error: 'No Test Founder Johnson accounts found to delete' });
        setIsLoading(false);
        return;
      }

      // Delete each test founder found
      let deletedCount = 0;
      for (const founder of testFounders) {
        const result = await cleanupTestFounder(founder.email);
        if (result.success) {
          deletedCount++;
        }
      }

      setTestResult({ 
        success: true, 
        message: `Successfully deleted ${deletedCount} Test Founder Johnson account(s)`,
        deletedCount 
      });
    } catch (error: any) {
      setTestResult({ success: false, error: 'Error deleting test founders: ' + error.message });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-8">
          <div className="flex justify-center items-center gap-2 mb-4">
            <Crown className="h-8 w-8 text-gmh-amber" />
            <h1 className="text-3xl font-bold">Founder Signup Test</h1>
          </div>
          <p className="text-lg text-muted-foreground">
            Test the founder signup flow to ensure everything is working properly
          </p>
        </div>

        <div className="grid gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Test Controls</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex gap-4">
                <Button 
                  onClick={runTest} 
                  disabled={isLoading}
                  className="flex items-center gap-2"
                >
                  {isLoading ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Crown className="h-4 w-4" />
                  )}
                  Run Founder Signup Test
                </Button>
                
                {lastTestEmail && (
                  <Button 
                    onClick={cleanup} 
                    disabled={isLoading}
                    variant="outline"
                    className="flex items-center gap-2"
                  >
                    {isLoading ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <XCircle className="h-4 w-4" />
                    )}
                    Cleanup Test Data
                  </Button>
                )}
                
                <Button 
                  onClick={deleteTestFounderJohnson} 
                  disabled={isLoading}
                  variant="destructive"
                  className="flex items-center gap-2"
                >
                  {isLoading ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Trash2 className="h-4 w-4" />
                  )}
                  Delete Test Founder Johnson
                </Button>
              </div>
              
              <div className="text-sm text-muted-foreground">
                <p><strong>What this test does:</strong></p>
                <ul className="list-disc list-inside space-y-1 mt-2">
                  <li>Creates a new user account (simulating the signup form)</li>
                  <li>Marks the user as a partner</li>
                  <li>Creates a mentor verification record</li>
                  <li>Verifies the data can be retrieved</li>
                </ul>
              </div>
            </CardContent>
          </Card>

          {testResult && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  {testResult.success ? (
                    <CheckCircle className="h-5 w-5 text-green-500" />
                  ) : (
                    <XCircle className="h-5 w-5 text-red-500" />
                  )}
                  Test Result
                </CardTitle>
              </CardHeader>
              <CardContent>
                {testResult.success ? (
                  <div className="space-y-4">
                    <Badge variant="default" className="bg-green-500">
                      Success
                    </Badge>
                    <div>
                      <p className="text-sm font-medium">Test founder created:</p>
                      <p className="text-sm text-muted-foreground">User ID: {testResult.userId}</p>
                      <p className="text-sm text-muted-foreground">Email: {testResult.email}</p>
                    </div>
                    <div className="p-4 bg-green-50 rounded-lg">
                      <p className="text-sm text-green-800">
                        ✅ {testResult.message}
                      </p>
                      <p className="text-sm text-green-700 mt-2">
                        Visit the <a href="/founding-members" className="underline font-medium">Partners page</a> to see if the test founder appears in the list.
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <Badge variant="destructive">
                      Failed
                    </Badge>
                    <div className="p-4 bg-red-50 rounded-lg">
                      <p className="text-sm text-red-800">
                        ❌ Error: {testResult.error}
                      </p>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}