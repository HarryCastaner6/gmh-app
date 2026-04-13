import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Loader2, DollarSign, Users, CheckCircle, Copy, Download, ShieldCheck, ShieldX } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { toast } from "sonner";

interface FoundingMember {
  id: string;
  full_name: string;
  email: string;
  phone?: string;
  created_at: string;
  activation_date?: string;
  stripe_session_id?: string;
  interested_services?: string[];
  payment_date?: string;
  amount_paid_cents: number;
  membership_id?: string;
  is_mentor?: boolean;
  account_type?: string;
}

function getMemberRole(member: FoundingMember): string {
  if (member.is_mentor && member.account_type === 'mentor') return 'Mentor';
  if (member.is_mentor) return 'Mentor';
  if (member.account_type === 'both') return 'Both';
  return 'Finder';
}

function getRoleBadgeVariant(role: string) {
  switch (role) {
    case 'Mentor': return 'default' as const;
    case 'Both': return 'secondary' as const;
    default: return 'outline' as const;
  }
}

export function FoundingMembersTracker() {
  const [members, setMembers] = useState<FoundingMember[]>([]);
  const [loading, setLoading] = useState(true);
  const [togglingId, setTogglingId] = useState<string | null>(null);
  const [stats, setStats] = useState({
    totalMembers: 0,
    totalRevenue: 0,
    averagePerDay: 0
  });

  useEffect(() => {
    fetchFoundingMembers();
  }, []);

  const fetchFoundingMembers = async () => {
    try {
      setLoading(true);

      const { data: profiles, error: profilesError } = await supabase
        .from('profiles')
        .select('id, full_name, email, phone, created_at, activation_date, is_partner, is_mentor, account_type')
        .eq('is_partner', true)
        .order('created_at', { ascending: false });

      if (profilesError) throw profilesError;

      const isReal = (email?: string, name?: string) => {
        const e = (email || '').toLowerCase();
        const n = (name || '').toLowerCase();
        return !/(test|demo|example|fake|mailinator|tempmail|dummy)/.test(e)
          && !e.endsWith('@example.com')
          && !/(test|demo|sample)/.test(n);
      };

      const profilesFiltered = (profiles || []).filter(p => isReal(p.email, p.full_name));

      const { data: memberships, error: membershipsError } = await supabase
        .from('memberships')
        .select('user_id, stripe_session_id, interested_services, purchased_at, purchase_price_cents, id')
        .eq('membership_type', 'founding')
        .order('purchased_at', { ascending: false });

      if (membershipsError) throw membershipsError;

      const foundingMembers: FoundingMember[] = [];
      const processedEmails = new Set<string>();

      profilesFiltered.forEach(profile => {
        if (!processedEmails.has(profile.email)) {
          const membership = memberships?.find(m => m.user_id === profile.id);
          foundingMembers.push({
            id: profile.id,
            full_name: profile.full_name || 'N/A',
            email: profile.email,
            phone: profile.phone || 'N/A',
            created_at: profile.created_at,
            activation_date: profile.activation_date,
            stripe_session_id: membership?.stripe_session_id || '',
            interested_services: membership?.interested_services || [],
            payment_date: membership?.purchased_at || profile.activation_date || profile.created_at,
            amount_paid_cents: membership?.purchase_price_cents || 99700,
            membership_id: membership?.id,
            is_mentor: profile.is_mentor,
            account_type: profile.account_type,
          });
          processedEmails.add(profile.email);
        }
      });

      const sortedMembers = [...foundingMembers].sort((a, b) =>
        new Date(b.payment_date || b.activation_date || b.created_at).getTime() -
        new Date(a.payment_date || a.activation_date || a.created_at).getTime()
      );

      const totalRevenue = sortedMembers.reduce((sum, m) => sum + (m.amount_paid_cents / 100), 0);
      const oldestDate = sortedMembers.length > 0
        ? new Date(Math.min(...sortedMembers.map(m => new Date(m.payment_date || m.activation_date || m.created_at).getTime())))
        : new Date();
      const daysSinceFirst = Math.max(1, Math.ceil((Date.now() - oldestDate.getTime()) / (1000 * 60 * 60 * 24)));

      setStats({
        totalMembers: sortedMembers.length,
        totalRevenue,
        averagePerDay: parseFloat((sortedMembers.length / daysSinceFirst).toFixed(2))
      });
      setMembers(sortedMembers);
    } catch (error) {
      console.error('Error fetching partners:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCopyEmails = () => {
    const emails = members.map(m => m.email).join(', ');
    navigator.clipboard.writeText(emails);
    toast.success(`Copied ${members.length} emails to clipboard`);
  };

  const handleExportCSV = () => {
    const header = 'Name,Email,Role,Phone,Payment Date,Amount Paid';
    const rows = members.map(m => {
      const role = getMemberRole(m);
      const date = new Date(m.payment_date || m.activation_date || m.created_at).toLocaleDateString();
      const amount = (m.amount_paid_cents / 100).toFixed(2);
      return `"${m.full_name}","${m.email}","${role}","${m.phone}","${date}","$${amount}"`;
    });
    const csv = [header, ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `founding-members-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success('CSV exported');
  };

  const handleToggleFoundingStatus = async (member: FoundingMember) => {
    const confirmMsg = `Are you sure you want to remove partner status from ${member.full_name} (${member.email})? This will remove their partner flag but keep their account and other data intact.`;
    if (!confirm(confirmMsg)) return;

    setTogglingId(member.id);
    try {
      const { error } = await supabase
        .from('profiles')
        .update({ is_partner: false })
        .eq('id', member.id);

      if (error) throw error;
      toast.success(`Removed founding status from ${member.full_name}`);
      fetchFoundingMembers();
    } catch (err) {
      console.error('Error toggling founding status:', err);
      toast.error('Failed to update founding status');
    } finally {
      setTogglingId(null);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Partners</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalMembers}</div>
            <p className="text-xs text-muted-foreground">Founding members</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${stats.totalRevenue.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">From partnerships</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Average Per Day</CardTitle>
            <CheckCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.averagePerDay}</div>
            <p className="text-xs text-muted-foreground">New members daily</p>
          </CardContent>
        </Card>
      </div>

      {/* Members Table */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Partners ({members.length})</CardTitle>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={handleCopyEmails}>
              <Copy className="h-4 w-4 mr-1" /> Copy Emails
            </Button>
            <Button variant="outline" size="sm" onClick={handleExportCSV}>
              <Download className="h-4 w-4 mr-1" /> Export CSV
            </Button>
            <Button variant="outline" size="sm" onClick={fetchFoundingMembers}>
              Refresh
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Role</TableHead>
                  <TableHead>Phone</TableHead>
                  <TableHead>Payment Date</TableHead>
                  <TableHead>Amount Paid</TableHead>
                  <TableHead>Interested Services</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {members.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={8} className="text-center text-muted-foreground">
                      No partners found
                    </TableCell>
                  </TableRow>
                ) : (
                  members.map((member) => {
                    const role = getMemberRole(member);
                    return (
                      <TableRow key={member.id}>
                        <TableCell className="font-medium">{member.full_name}</TableCell>
                        <TableCell>{member.email}</TableCell>
                        <TableCell>
                          <Badge variant={getRoleBadgeVariant(role)}>{role}</Badge>
                        </TableCell>
                        <TableCell>{member.phone}</TableCell>
                        <TableCell>
                          <div className="flex flex-col">
                            <span className="text-sm">
                              {new Date(member.payment_date || member.activation_date || member.created_at).toLocaleDateString()}
                            </span>
                            <span className="text-xs text-muted-foreground">
                              {formatDistanceToNow(new Date(member.payment_date || member.activation_date || member.created_at), { addSuffix: true })}
                            </span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <span className="font-semibold">${(member.amount_paid_cents / 100).toFixed(2)}</span>
                        </TableCell>
                        <TableCell>
                          {member.interested_services && member.interested_services.length > 0 ? (
                            <div className="flex flex-wrap gap-1">
                              {member.interested_services.map((service, idx) => (
                                <Badge key={idx} variant="outline" className="text-xs">{service}</Badge>
                              ))}
                            </div>
                          ) : (
                            <span className="text-muted-foreground text-sm">N/A</span>
                          )}
                        </TableCell>
                        <TableCell>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="text-destructive hover:text-destructive"
                            disabled={togglingId === member.id}
                            onClick={() => handleToggleFoundingStatus(member)}
                          >
                            {togglingId === member.id ? (
                              <Loader2 className="h-4 w-4 animate-spin" />
                            ) : (
                              <ShieldX className="h-4 w-4" />
                            )}
                            <span className="ml-1 text-xs">Remove</span>
                          </Button>
                        </TableCell>
                      </TableRow>
                    );
                  })
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
