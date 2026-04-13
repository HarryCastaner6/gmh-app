import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Crown, Users, DollarSign, Calendar } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { format } from 'date-fns';

interface FoundingMember {
  user_id: string;
  email: string;
  full_name: string;
  is_partner: boolean;
  membership_type: string;
  total_memberships: number;
  total_value_cents: number;
  first_membership_date: string;
  latest_membership_date: string;
  membership_types: string[];
}

interface GroupedMember {
  full_name: string;
  emails: string[];
  user_ids: string[];
  total_memberships: number;
  total_value_cents: number;
  first_membership_date: string;
  latest_membership_date: string;
  membership_types: string[];
}

interface MembershipDetail {
  id: string;
  stripe_session_id?: string;
  interested_services?: string[];
  purchased_at: string;
  membership_type: string;
}

export function FoundingMemberSummary() {
  const [members, setMembers] = useState<FoundingMember[]>([]);
  const [groupedMembers, setGroupedMembers] = useState<GroupedMember[]>([]);
  const [membershipDetails, setMembershipDetails] = useState<Record<string, MembershipDetail[]>>({});
  const [loading, setLoading] = useState(true);
  const [expandedMember, setExpandedMember] = useState<string | null>(null);

  useEffect(() => {
    fetchFoundingMembers();
  }, []);

  const fetchFoundingMembers = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('partner_summary' as any)
        .select('*')
        .order('total_memberships', { ascending: false });

      if (error) throw error;
      const rawMembers = data as any || [];
      setMembers(rawMembers);
      
      // Group members by full_name
      const grouped = rawMembers.reduce((acc: Record<string, GroupedMember>, member: FoundingMember) => {
        const name = member.full_name || 'Unknown';
        
        if (!acc[name]) {
          acc[name] = {
            full_name: name,
            emails: [],
            user_ids: [],
            total_memberships: 0,
            total_value_cents: 0,
            first_membership_date: member.first_membership_date,
            latest_membership_date: member.latest_membership_date,
            membership_types: []
          };
        }
        
        acc[name].emails.push(member.email);
        acc[name].user_ids.push(member.user_id);
        acc[name].total_memberships += member.total_memberships;
        acc[name].total_value_cents += member.total_value_cents;
        
        // Track earliest and latest dates
        if (new Date(member.first_membership_date) < new Date(acc[name].first_membership_date)) {
          acc[name].first_membership_date = member.first_membership_date;
        }
        if (new Date(member.latest_membership_date) > new Date(acc[name].latest_membership_date)) {
          acc[name].latest_membership_date = member.latest_membership_date;
        }
        
        // Merge membership types
        if (member.membership_types) {
          acc[name].membership_types = Array.from(new Set([...acc[name].membership_types, ...member.membership_types]));
        }
        
        return acc;
      }, {});
      
      const groupedArray = Object.values(grouped) as GroupedMember[];
      setGroupedMembers(groupedArray.sort((a, b) => b.total_memberships - a.total_memberships));
    } catch (error) {
      console.error('Error fetching partners:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchMembershipDetails = async (userIds: string[]) => {
    const key = userIds.join(',');
    if (membershipDetails[key]) {
      // Already loaded
      return;
    }

    try {
      // Fetch memberships for all user IDs
      const { data, error } = await supabase
        .from('memberships')
        .select('id, stripe_session_id, interested_services, purchased_at, membership_type, user_id')
        .in('user_id', userIds)
        .order('purchased_at', { ascending: false });

      if (error) throw error;
      setMembershipDetails((prev) => ({
        ...prev,
        [key]: data || [],
      }));
    } catch (error) {
      console.error('Error fetching membership details:', error);
    }
  };

  const toggleMemberExpansion = async (name: string, userIds: string[]) => {
    if (expandedMember === name) {
      setExpandedMember(null);
    } else {
      setExpandedMember(name);
      await fetchMembershipDetails(userIds);
    }
  };

  const totalMembers = groupedMembers.length;
  const totalMemberships = groupedMembers.reduce((sum, m) => sum + m.total_memberships, 0);
  const totalRevenue = groupedMembers.reduce((sum, m) => sum + m.total_value_cents, 0) / 100;
  const multiMembershipCount = groupedMembers.filter(m => m.total_memberships > 1).length;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Crown className="w-5 h-5 text-gmh-amber" />
          Partner Summary
        </CardTitle>
        <p className="text-sm text-muted-foreground">
          Single account per member - multiple memberships consolidated by account
        </p>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <div className="p-3 bg-gradient-subtle rounded-lg">
            <Users className="w-5 h-5 text-gmh-amber mb-1" />
            <div className="text-2xl font-bold text-gmh-slate">{totalMembers}</div>
            <div className="text-xs text-muted-foreground">Total Accounts</div>
          </div>
          <div className="p-3 bg-gradient-subtle rounded-lg">
            <Crown className="w-5 h-5 text-gmh-amber mb-1" />
            <div className="text-2xl font-bold text-gmh-slate">{totalMemberships}</div>
            <div className="text-xs text-muted-foreground">Total Memberships</div>
          </div>
          <div className="p-3 bg-gradient-subtle rounded-lg">
            <DollarSign className="w-5 h-5 text-gmh-amber mb-1" />
            <div className="text-2xl font-bold text-gmh-slate">${totalRevenue.toFixed(0)}</div>
            <div className="text-xs text-muted-foreground">Total Revenue</div>
          </div>
          <div className="p-3 bg-gradient-subtle rounded-lg">
            <Users className="w-5 h-5 text-orange-500 mb-1" />
            <div className="text-2xl font-bold text-gmh-slate">{multiMembershipCount}</div>
            <div className="text-xs text-muted-foreground">Multi-Membership</div>
          </div>
        </div>

        <ScrollArea className="h-[500px]">
          <div className="space-y-3">
            {loading ? (
              <div className="text-center py-8 text-muted-foreground">
                Loading partners...
              </div>
            ) : groupedMembers.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                No partners yet
              </div>
            ) : (
              groupedMembers.map((member) => {
                const detailsKey = member.user_ids.join(',');
                return (
                  <div
                    key={member.full_name}
                    className="border rounded-lg overflow-hidden"
                  >
                    <div
                      className="p-4 hover:bg-accent/50 transition-colors cursor-pointer"
                      onClick={() => toggleMemberExpansion(member.full_name, member.user_ids)}
                    >
                      <div className="flex items-start justify-between mb-2">
                        <div className="flex-1">
                          <div className="font-medium flex items-center gap-2 flex-wrap">
                            {member.full_name || 'N/A'}
                            {member.total_memberships > 1 && (
                              <Badge variant="secondary" className="text-xs">
                                {member.total_memberships} Partnerships
                              </Badge>
                            )}
                          </div>
                          <div className="text-sm text-muted-foreground mt-1 space-y-1">
                            {member.emails.map((email, idx) => (
                              <div key={idx} className="flex items-center gap-2">
                                <span>{email}</span>
                                {member.emails.length > 1 && (
                                  <Badge variant="outline" className="text-xs">
                                    Account {idx + 1}
                                  </Badge>
                                )}
                              </div>
                            ))}
                          </div>
                        </div>
                        <div className="text-right ml-4">
                          <div className="font-bold text-gmh-amber">
                            ${(member.total_value_cents / 100).toFixed(2)}
                          </div>
                          <div className="text-xs text-muted-foreground">
                            Total Value
                          </div>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-2 text-sm mt-3">
                        <div>
                          <span className="text-muted-foreground">First Purchase: </span>
                          <span className="text-xs">
                            {member.first_membership_date 
                              ? format(new Date(member.first_membership_date), 'MMM d, yyyy')
                              : 'N/A'}
                          </span>
                        </div>
                        <div>
                          <span className="text-muted-foreground">Latest Purchase: </span>
                          <span className="text-xs">
                            {member.latest_membership_date 
                              ? format(new Date(member.latest_membership_date), 'MMM d, yyyy')
                              : 'N/A'}
                          </span>
                        </div>
                      </div>

                      {member.membership_types && member.membership_types.length > 0 && (
                        <div className="mt-2 pt-2 border-t">
                          <div className="text-xs text-muted-foreground mb-1">
                            Membership Types:
                          </div>
                          <div className="flex flex-wrap gap-1">
                            {member.membership_types.map((type, i) => (
                              <Badge key={i} variant="outline" className="text-xs">
                                {type}
                              </Badge>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>

                    {expandedMember === member.full_name && membershipDetails[detailsKey] && (
                      <div className="border-t bg-muted/30 p-4 space-y-3">
                        <div className="text-sm font-medium mb-2">
                          All Membership Details ({membershipDetails[detailsKey].length} total):
                        </div>
                        {membershipDetails[detailsKey].map((detail) => {
                          const userEmail = member.emails[member.user_ids.indexOf((detail as any).user_id)];
                          return (
                            <div key={detail.id} className="p-3 bg-background rounded border space-y-2">
                              <div className="flex items-center justify-between flex-wrap gap-2">
                                <div className="flex items-center gap-2">
                                  <Badge variant="outline">{detail.membership_type}</Badge>
                                  {member.emails.length > 1 && userEmail && (
                                    <span className="text-xs text-muted-foreground">
                                      ({userEmail})
                                    </span>
                                  )}
                                </div>
                                <span className="text-xs text-muted-foreground">
                                  {format(new Date(detail.purchased_at), 'MMM d, yyyy')}
                                </span>
                              </div>
                              {detail.stripe_session_id && (
                                <div className="text-xs">
                                  <span className="text-muted-foreground">Stripe Session: </span>
                                  <code className="font-mono text-xs bg-muted px-1 py-0.5 rounded">
                                    {detail.stripe_session_id}
                                  </code>
                                </div>
                              )}
                              {!detail.stripe_session_id && (
                                <div className="text-xs text-orange-600">
                                  ⚠️ Missing Stripe Session ID
                                </div>
                              )}
                              {detail.interested_services && detail.interested_services.length > 0 && (
                                <div className="text-xs">
                                  <span className="text-muted-foreground">Interested Services: </span>
                                  <div className="flex flex-wrap gap-1 mt-1">
                                    {detail.interested_services.map((service, i) => (
                                      <Badge key={i} variant="secondary" className="text-xs">
                                        {service}
                                      </Badge>
                                    ))}
                                  </div>
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  );
}