import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { Loader2, Copy, CheckCircle, XCircle } from "lucide-react";
import { setupKenPringleAccount } from "@/utils/setupKenPringle";

export default function CreateKenPringleAccount() {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);
  const { toast } = useToast();

  const createAccount = async () => {
    setLoading(true);
    try {
      const response = await setupKenPringleAccount();
      setResult(response);
      
      if (response.success) {
        toast({
          title: "Success",
          description: "Ken Pringle's partner account has been created/updated successfully.",
        });
      } else {
        toast({
          title: "Error",
          description: "Failed to create/update account. Check console for details.",
          variant: "destructive",
        });
      }
    } catch (error: any) {
      console.error("Error creating account:", error);
      toast({
        title: "Error",
        description: error.message || "Failed to create account",
        variant: "destructive",
      });
      setResult({ success: false, error: error.message });
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast({
      title: "Copied",
      description: "Copied to clipboard",
    });
  };

  return (
    <div className="container mx-auto py-8">
      <Card className="max-w-2xl mx-auto">
        <CardHeader>
          <CardTitle>Ken Pringle - Partner Account</CardTitle>
          <CardDescription>
            Create or update the partner account for Ken Pringle
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-4">
            <div className="p-6 bg-muted rounded-lg space-y-4">
              <h3 className="font-semibold text-lg mb-3">Account Credentials</h3>
              
              <div className="space-y-3">
                <div className="flex items-center justify-between p-3 bg-background rounded border">
                  <div>
                    <p className="text-sm text-muted-foreground">Email</p>
                    <p className="font-medium">kpringle@wi.rr.com</p>
                  </div>
                  <Button 
                    size="sm" 
                    variant="ghost"
                    onClick={() => copyToClipboard('kpringle@wi.rr.com')}
                  >
                    <Copy className="h-4 w-4" />
                  </Button>
                </div>

                <div className="flex items-center justify-between p-3 bg-background rounded border">
                  <div>
                    <p className="text-sm text-muted-foreground">Password</p>
                    <p className="font-medium">KenPringle2025!</p>
                  </div>
                  <Button 
                    size="sm" 
                    variant="ghost"
                    onClick={() => copyToClipboard('KenPringle2025!')}
                  >
                    <Copy className="h-4 w-4" />
                  </Button>
                </div>

                <div className="flex items-center justify-between p-3 bg-background rounded border">
                  <div>
                    <p className="text-sm text-muted-foreground">Full Name</p>
                    <p className="font-medium">Ken Pringle</p>
                  </div>
                </div>
              </div>

              <p className="text-sm text-muted-foreground mt-4">
                ⚠️ Note: Ken should change this password on first login for security
              </p>
            </div>

            <Button 
              onClick={createAccount} 
              disabled={loading}
              className="w-full"
              size="lg"
            >
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Processing...
                </>
              ) : result?.success ? (
                <>
                  <CheckCircle className="mr-2 h-4 w-4" />
                  Account Updated Successfully
                </>
              ) : (
                "Create/Update Account"
              )}
            </Button>
          </div>

          {result && (
            <div className={`p-4 rounded-lg ${result.success ? 'bg-green-50 dark:bg-green-950' : 'bg-red-50 dark:bg-red-950'}`}>
              <div className="flex items-start gap-2">
                {result.success ? (
                  <CheckCircle className="h-5 w-5 text-green-600" />
                ) : (
                  <XCircle className="h-5 w-5 text-red-600" />
                )}
                <div className="flex-1">
                  <h3 className="font-semibold mb-2">
                    {result.success ? "Success" : "Error"}
                  </h3>
                  <pre className="text-sm overflow-auto">
                    {JSON.stringify(result, null, 2)}
                  </pre>
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
