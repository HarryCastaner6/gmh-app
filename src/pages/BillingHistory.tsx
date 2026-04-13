import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { Header } from '@/components/navigation/Header';
import { FooterSection } from '@/components/sections/FooterSection';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  ArrowLeft, 
  Loader2, 
  Receipt,
  ArrowDownRight,
  ArrowUpRight,
  Calendar,
  DollarSign
} from 'lucide-react';

interface Transaction {
  id: string;
  type: 'subscription' | 'feature' | 'circle_payment' | 'circle_earning';
  description: string;
  amount_cents: number;
  status: string;
  created_at: string;
  metadata?: Record<string, any>;
}

export default function BillingHistory() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'payments' | 'earnings'>('all');

  useEffect(() => {
    if (!user) {
      navigate('/login?redirect=/billing-history');
      return;
    }

    const fetchTransactions = async () => {
      try {
        // Fetch circle transactions (payments user made or earnings as mentor)
        const { data: circleTransactions, error: circleError } = await supabase
          .from('circle_transactions')
          .select(`
            id,
            gross_amount_cents,
            platform_fee_cents,
            mentor_payout_cents,
            payout_status,
            transaction_type,
            created_at,
            mentor_id,
            finder_id,
            circles:circle_id (name)
          `)
          .or(`mentor_id.eq.${user.id},finder_id.eq.${user.id}`)
          .order('created_at', { ascending: false })
          .limit(50);

        if (circleError) {
          console.error('Error fetching circle transactions:', circleError);
        }

        // Fetch feature subscriptions
        const { data: featureSubs, error: featureError } = await supabase
          .from('feature_subscriptions')
          .select('*')
          .eq('user_id', user.id)
          .order('started_at', { ascending: false })
          .limit(20);

        if (featureError) {
          console.error('Error fetching feature subscriptions:', featureError);
        }

        // Combine and format transactions
        const formatted: Transaction[] = [];

        // Add circle transactions
        (circleTransactions || []).forEach((t: any) => {
          const isMentor = t.mentor_id === user.id;
          formatted.push({
            id: t.id,
            type: isMentor ? 'circle_earning' : 'circle_payment',
            description: isMentor 
              ? `Earned from ${t.circles?.name || 'Circle'}`
              : `Payment for ${t.circles?.name || 'Circle'}`,
            amount_cents: isMentor ? t.mentor_payout_cents : t.gross_amount_cents,
            status: t.payout_status,
            created_at: t.created_at,
            metadata: { transactionType: t.transaction_type }
          });
        });

        // Add feature subscriptions
        (featureSubs || []).forEach((f: any) => {
          formatted.push({
            id: f.id,
            type: 'feature',
            description: `${f.feature_name} - ${f.billing_cycle} subscription`,
            amount_cents: f.feature_price_cents,
            status: f.status,
            created_at: f.started_at,
            metadata: { billingCycle: f.billing_cycle }
          });
        });

        // Sort by date
        formatted.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
        
        setTransactions(formatted);
      } catch (err) {
        console.error('Error fetching transactions:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchTransactions();
  }, [user, navigate]);

  const filteredTransactions = transactions.filter(t => {
    if (filter === 'all') return true;
    if (filter === 'payments') return t.type !== 'circle_earning';
    if (filter === 'earnings') return t.type === 'circle_earning';
    return true;
  });

  const getStatusBadge = (status: string) => {
    const statusStyles: Record<string, string> = {
      completed: 'bg-green-100 text-green-800 border-green-200',
      active: 'bg-green-100 text-green-800 border-green-200',
      pending: 'bg-amber-100 text-amber-800 border-amber-200',
      processing: 'bg-blue-100 text-blue-800 border-blue-200',
      failed: 'bg-red-100 text-red-800 border-red-200',
      cancelled: 'bg-gray-100 text-gray-800 border-gray-200',
    };

    return (
      <Badge variant="outline" className={statusStyles[status] || statusStyles.pending}>
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </Badge>
    );
  };

  const getTypeIcon = (type: Transaction['type']) => {
    switch (type) {
      case 'circle_earning':
        return <ArrowDownRight className="h-4 w-4 text-green-500" />;
      case 'circle_payment':
      case 'feature':
      case 'subscription':
        return <ArrowUpRight className="h-4 w-4 text-red-500" />;
      default:
        return <DollarSign className="h-4 w-4 text-muted-foreground" />;
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <main className="container mx-auto px-4 py-12 flex items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="container mx-auto px-4 py-8 max-w-4xl">
        <div className="mb-8">
          <Button 
            variant="ghost" 
            className="mb-4"
            onClick={() => navigate('/subscription-management')}
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Subscription
          </Button>
          <h1 className="text-3xl font-bold mb-2">Billing History</h1>
          <p className="text-muted-foreground">
            View your payment history and earnings
          </p>
        </div>

        {/* Summary Cards */}
        <div className="grid gap-4 md:grid-cols-3 mb-6">
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-primary/10 rounded-lg">
                  <Receipt className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Total Transactions</p>
                  <p className="text-2xl font-bold">{transactions.length}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-green-100 rounded-lg">
                  <ArrowDownRight className="h-5 w-5 text-green-600" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Total Earnings</p>
                  <p className="text-2xl font-bold">
                    ${(transactions
                      .filter(t => t.type === 'circle_earning')
                      .reduce((sum, t) => sum + t.amount_cents, 0) / 100).toFixed(2)}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-red-100 rounded-lg">
                  <ArrowUpRight className="h-5 w-5 text-red-600" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Total Spent</p>
                  <p className="text-2xl font-bold">
                    ${(transactions
                      .filter(t => t.type !== 'circle_earning')
                      .reduce((sum, t) => sum + t.amount_cents, 0) / 100).toFixed(2)}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Filter Tabs */}
        <div className="flex gap-2 mb-6">
          <Button 
            variant={filter === 'all' ? 'default' : 'outline'} 
            size="sm"
            onClick={() => setFilter('all')}
          >
            All
          </Button>
          <Button 
            variant={filter === 'payments' ? 'default' : 'outline'} 
            size="sm"
            onClick={() => setFilter('payments')}
          >
            Payments
          </Button>
          <Button 
            variant={filter === 'earnings' ? 'default' : 'outline'} 
            size="sm"
            onClick={() => setFilter('earnings')}
          >
            Earnings
          </Button>
        </div>

        {/* Transaction List */}
        <Card>
          <CardHeader>
            <CardTitle>Transactions</CardTitle>
            <CardDescription>
              Your complete transaction history
            </CardDescription>
          </CardHeader>
          <CardContent>
            {filteredTransactions.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <Receipt className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>No transactions found</p>
              </div>
            ) : (
              <div className="space-y-3">
                {filteredTransactions.map((transaction) => (
                  <div 
                    key={transaction.id} 
                    className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/50 transition-colors"
                  >
                    <div className="flex items-center gap-4">
                      <div className="p-2 bg-muted rounded-lg">
                        {getTypeIcon(transaction.type)}
                      </div>
                      <div>
                        <p className="font-medium">{transaction.description}</p>
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          <Calendar className="h-3 w-3" />
                          {new Date(transaction.created_at).toLocaleDateString('en-US', {
                            year: 'numeric',
                            month: 'short',
                            day: 'numeric'
                          })}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <span className={`font-semibold ${
                        transaction.type === 'circle_earning' ? 'text-green-600' : 'text-foreground'
                      }`}>
                        {transaction.type === 'circle_earning' ? '+' : '-'}
                        ${(transaction.amount_cents / 100).toFixed(2)}
                      </span>
                      {getStatusBadge(transaction.status)}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </main>
      <FooterSection />
    </div>
  );
}
