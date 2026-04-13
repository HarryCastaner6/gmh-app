import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { AlertTriangle, Users } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';

interface DuplicateMember {
  user_id_1: string;
  email_1: string;
  name_1: string;
  user_id_2: string;
  email_2: string;
  name_2: string;
  match_reason: string;
}

export function DuplicateMemberDetection() {
  const [duplicates, setDuplicates] = useState<DuplicateMember[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDuplicates();
  }, []);

  const fetchDuplicates = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('potential_duplicate_members' as any)
        .select('*');

      if (error) throw error;
      setDuplicates(data as any || []);
    } catch (error) {
      console.error('Error fetching duplicates:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="text-center py-4">Loading duplicate detection...</div>;
  }

  if (duplicates.length === 0) {
    return null;
  }

  return (
    <Card className="border-orange-200 bg-orange-50">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-orange-700">
          <AlertTriangle className="w-5 h-5" />
          Potential Duplicate Memberships Detected
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <Alert variant="destructive" className="bg-orange-100 border-orange-300">
          <AlertDescription className="text-orange-900">
            Found {duplicates.length} potential duplicate(s): same name registered with different email addresses.
            Please review these accounts to ensure they are legitimate separate individuals.
          </AlertDescription>
        </Alert>

        <div className="space-y-3">
          {duplicates.map((dup, idx) => (
            <div key={idx} className="p-4 bg-white rounded-lg border border-orange-200">
              <div className="flex items-center gap-2 mb-2">
                <Users className="w-4 h-4 text-orange-600" />
                <span className="font-medium text-orange-900">{dup.name_1}</span>
                <Badge variant="outline" className="text-orange-700 border-orange-300">
                  {dup.match_reason}
                </Badge>
              </div>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div className="space-y-1">
                  <div className="text-muted-foreground">Account 1:</div>
                  <div className="font-mono text-xs">{dup.email_1}</div>
                </div>
                <div className="space-y-1">
                  <div className="text-muted-foreground">Account 2:</div>
                  <div className="font-mono text-xs">{dup.email_2}</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}