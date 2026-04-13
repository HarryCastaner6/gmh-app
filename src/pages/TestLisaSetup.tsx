import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Header } from '@/components/navigation/Header';
import { FooterSection } from '@/components/sections/FooterSection';
import { createLisaAccount } from '@/utils/createLisaAccount';
import { Loader2, CheckCircle, XCircle } from 'lucide-react';

export default function TestLisaSetup() {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);

  const handleCreateAccount = async () => {
    setLoading(true);
    setResult(null);
    
    try {
      const response = await createLisaAccount();
      setResult(response);
    } catch (error) {
      setResult({ error });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Card className="max-w-2xl mx-auto">
          <CardHeader>
            <CardTitle className="text-2xl font-bold text-center">
              Lisa Schermerhorn Account Setup
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="text-center">
              <p className="text-muted-foreground mb-6">
                Click the button below to create Lisa Schermerhorn's partner account and mentor profile.
              </p>
              
              <Button 
                onClick={handleCreateAccount}
                disabled={loading}
                className="w-full max-w-md"
                size="lg"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Creating Account...
                  </>
                ) : (
                  'Create Lisa\'s Account'
                )}
              </Button>
            </div>

            {result && (
              <div className="mt-6 p-4 rounded-lg border">
                {result.error ? (
                  <div className="flex items-start gap-3">
                    <XCircle className="w-5 h-5 text-red-500 mt-0.5 shrink-0" />
                    <div>
                      <h3 className="font-semibold text-red-700">Error</h3>
                      <p className="text-red-600 text-sm mt-1">
                        {JSON.stringify(result.error, null, 2)}
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-start gap-3">
                    <CheckCircle className="w-5 h-5 text-green-500 mt-0.5 shrink-0" />
                    <div>
                      <h3 className="font-semibold text-green-700">Success!</h3>
                      <p className="text-green-600 text-sm mt-1">
                        Lisa's account has been created successfully. She should now appear on:
                      </p>
                      <ul className="text-green-600 text-sm mt-2 list-disc list-inside">
                        <li>Partners page</li>
                        <li>Browse page as a mentor</li>
                      </ul>
                      <pre className="text-xs mt-2 bg-green-50 p-2 rounded overflow-auto">
                        {JSON.stringify(result.data, null, 2)}
                      </pre>
                    </div>
                  </div>
                )}
              </div>
            )}

            <div className="text-center text-sm text-muted-foreground mt-8">
              <p><strong>Login Details:</strong></p>
              <p>Email: lisa@lisaschermerhorncoaching.com</p>
              <p>Password: LisaFounder2024!</p>
            </div>
          </CardContent>
        </Card>
      </main>
      
      <FooterSection />
    </div>
  );
}