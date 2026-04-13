import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { Loader2, UserPlus, Copy, CheckCircle } from 'lucide-react';

export function TestFoundingMemberCreation() {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [copied, setCopied] = useState(false);
  const { toast } = useToast();

  const [formData, setFormData] = useState({
    email: 'parker1605@gmail.com',
    password: 'GetMyselfHelp2025!',
    full_name: 'Julie Parker',
    phone: '',
    interested_services: 'Testing'
  });

  const handleCreate = async () => {
    setLoading(true);
    setResult(null);
    
    try {
      const { data, error } = await supabase.functions.invoke('admin-create-founding-member', {
        body: formData
      });

      if (error) throw error;

      setResult(data);
      toast({
        title: 'Success!',
        description: 'Founding member account created successfully',
      });
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message || 'Failed to create account',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    toast({
      title: 'Copied!',
      description: 'Affiliate link copied to clipboard',
    });
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <UserPlus className="h-5 w-5" />
          Test Partner Creation
        </CardTitle>
        <CardDescription>
          Create or update a test partner account for testing the complete flow
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid gap-4">
          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              placeholder="user@example.com"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="password">Password</Label>
            <Input
              id="password"
              type="text"
              value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              placeholder="Password123!"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="full_name">Full Name</Label>
            <Input
              id="full_name"
              value={formData.full_name}
              onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
              placeholder="John Doe"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="phone">Phone (Optional)</Label>
            <Input
              id="phone"
              value={formData.phone}
              onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
              placeholder="+1234567890"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="interested_services">Interested Services (Optional)</Label>
            <Input
              id="interested_services"
              value={formData.interested_services}
              onChange={(e) => setFormData({ ...formData, interested_services: e.target.value })}
              placeholder="Coaching, Mentoring"
            />
          </div>
        </div>

        <Button 
          onClick={handleCreate} 
          disabled={loading || !formData.email || !formData.password || !formData.full_name}
          className="w-full"
        >
          {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          Create/Update Partner Account
        </Button>

        {result && (
          <div className="mt-4 p-4 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg space-y-3">
            <div className="flex items-start gap-2">
              <CheckCircle className="h-5 w-5 text-green-600 dark:text-green-400 mt-0.5" />
              <div className="flex-1">
                <p className="font-semibold text-green-800 dark:text-green-300">Account Created Successfully</p>
                <p className="text-sm text-green-700 dark:text-green-400 mt-1">Email: {result.email}</p>
                <p className="text-sm text-green-700 dark:text-green-400">User ID: {result.userId}</p>
              </div>
            </div>
            
            <div className="space-y-2">
              <Label className="text-green-800 dark:text-green-300">Affiliate Link:</Label>
              <div className="flex gap-2">
                <Input 
                  value={result.affiliateLink} 
                  readOnly 
                  className="font-mono text-sm bg-white dark:bg-gray-950"
                />
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => copyToClipboard(result.affiliateLink)}
                >
                  {copied ? <CheckCircle className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                </Button>
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
