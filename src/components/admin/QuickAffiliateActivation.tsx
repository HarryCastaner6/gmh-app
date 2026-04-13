import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { Loader2, UserCheck, CheckCircle } from 'lucide-react';

export function QuickAffiliateActivation() {
  const [loading, setLoading] = useState(false);
  const [email, setEmail] = useState('parker1605@gmail.com');
  const [result, setResult] = useState<string>('');
  const { toast } = useToast();

  const activateAffiliate = async () => {
    setLoading(true);
    setResult('');
    
    try {
      const { error } = await supabase
        .from('profiles')
        .update({ is_pap_affiliate: true })
        .eq('email', email);

      if (error) throw error;

      setResult(`✓ Successfully activated affiliate status for ${email}`);
      toast({
        title: 'Success!',
        description: `${email} is now an active affiliate`,
      });
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message || 'Failed to activate affiliate',
        variant: 'destructive',
      });
      setResult(`✗ Error: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <UserCheck className="h-5 w-5" />
          Quick Affiliate Activation
        </CardTitle>
        <CardDescription>
          Activate affiliate status for a user to enable their affiliate dashboard
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="email">User Email</Label>
          <Input
            id="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="user@example.com"
          />
        </div>

        <Button 
          onClick={activateAffiliate} 
          disabled={loading || !email}
          className="w-full"
        >
          {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          Activate Affiliate Status
        </Button>

        {result && (
          <div className={`mt-4 p-4 rounded-lg ${
            result.startsWith('✓') 
              ? 'bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 text-green-800 dark:text-green-300'
              : 'bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-800 dark:text-red-300'
          }`}>
            <p className="text-sm font-medium">{result}</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
