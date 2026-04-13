import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Calendar, Users, Download, Search, Filter } from "lucide-react";
import { useEventRSVP, EventRSVP } from "@/hooks/useEventRSVP";
import { toast } from 'sonner';

export const AdminEventRSVPs = () => {
  const [rsvps, setRSVPs] = useState<EventRSVP[]>([]);
  const [filteredRSVPs, setFilteredRSVPs] = useState<EventRSVP[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterEvent, setFilterEvent] = useState('all');
  const { getAllRSVPs, getRSVPsForEvent } = useEventRSVP();

  useEffect(() => {
    fetchRSVPs();
  }, []);

  useEffect(() => {
    filterRSVPs();
  }, [rsvps, searchQuery, filterEvent]);

  const fetchRSVPs = async () => {
    try {
      setLoading(true);
      const data = await getAllRSVPs();
      const isReal = (email: string, name?: string) => {
        const e = (email || '').toLowerCase();
        const n = (name || '').toLowerCase();
        const emailBlocked = /(test|demo|example|fake|mailinator|tempmail|dummy)/.test(e) || e.endsWith('@example.com');
        const nameBlocked = /(test|demo|sample)/.test(n);
        return !emailBlocked && !nameBlocked;
      };
      const real = (data || []).filter(r => isReal(r.email, r.full_name));
      setRSVPs(real);
    } catch (error) {
      console.error('Error fetching RSVPs:', error);
      toast.error('Failed to fetch RSVPs');
    } finally {
      setLoading(false);
    }
  };

  const filterRSVPs = () => {
    let filtered = [...rsvps];

    if (searchQuery) {
      filtered = filtered.filter(rsvp => 
        rsvp.full_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        rsvp.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
        rsvp.event_id.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    if (filterEvent !== 'all') {
      filtered = filtered.filter(rsvp => rsvp.event_id === filterEvent);
    }

    setFilteredRSVPs(filtered);
  };

  const exportToCSV = () => {
    const headers = ['Full Name', 'Email', 'Phone', 'Event ID', 'Status', 'Created At', 'Additional Info'];
    const csvContent = [
      headers.join(','),
      ...filteredRSVPs.map(rsvp => [
        rsvp.full_name,
        rsvp.email,
        rsvp.phone || '',
        rsvp.event_id,
        rsvp.status,
        new Date(rsvp.created_at).toLocaleString(),
        (rsvp.additional_info || '').replace(/,/g, ';')
      ].join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `event-rsvps-${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
    toast.success('RSVPs exported successfully');
  };

  const getEventStats = () => {
    const alphaLaunchRSVPs = rsvps.filter(rsvp => rsvp.event_id === 'alpha-launch-2025-09-24');
    return {
      total: rsvps.length,
      alphaLaunch: alphaLaunchRSVPs.length,
      confirmed: rsvps.filter(rsvp => rsvp.status === 'confirmed').length,
    };
  };

  const stats = getEventStats();

  if (loading) {
    return (
      <div className="flex items-center justify-center py-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gmh-amber"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gmh-slate">Event RSVPs</h2>
          <p className="text-muted-foreground">Manage event registrations and attendee data</p>
        </div>
        <Button onClick={exportToCSV} className="flex items-center gap-2">
          <Download className="w-4 h-4" />
          Export CSV
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total RSVPs</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.total}</div>
            <p className="text-xs text-muted-foreground">
              Across all events
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Alpha Launch RSVPs</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-gmh-amber">{stats.alphaLaunch}</div>
            <p className="text-xs text-muted-foreground">
              September 24th, 2025
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Confirmed</CardTitle>
            <Badge className="bg-green-100 text-green-800">Active</Badge>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{stats.confirmed}</div>
            <p className="text-xs text-muted-foreground">
              Confirmed attendees
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle>Filter RSVPs</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
                <Input
                  placeholder="Search by name, email, or event..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <div className="w-full sm:w-48">
              <select
                value={filterEvent}
                onChange={(e) => setFilterEvent(e.target.value)}
                className="w-full px-3 py-2 border border-input bg-background rounded-md"
              >
                <option value="all">All Events</option>
                <option value="alpha-launch-2025-09-24">Alpha Launch</option>
              </select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* RSVPs Table */}
      <Card>
        <CardHeader>
          <CardTitle>Event Registrations</CardTitle>
          <CardDescription>
            {filteredRSVPs.length} of {rsvps.length} RSVPs
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Phone</TableHead>
                  <TableHead>Event</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>RSVP Date</TableHead>
                  <TableHead>Notes</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredRSVPs.map((rsvp) => (
                  <TableRow key={rsvp.id}>
                    <TableCell className="font-medium">{rsvp.full_name}</TableCell>
                    <TableCell>{rsvp.email}</TableCell>
                    <TableCell>{rsvp.phone || '-'}</TableCell>
                    <TableCell>
                      <Badge variant={rsvp.event_id === 'alpha-launch-2025-09-24' ? 'default' : 'secondary'}>
                        {rsvp.event_id === 'alpha-launch-2025-09-24' ? 'Alpha Launch' : rsvp.event_id}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge variant={rsvp.status === 'confirmed' ? 'default' : 'secondary'}>
                        {rsvp.status}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      {new Date(rsvp.created_at).toLocaleDateString()}
                    </TableCell>
                    <TableCell className="max-w-xs">
                      {rsvp.additional_info ? (
                        <div className="truncate" title={rsvp.additional_info}>
                          {rsvp.additional_info}
                        </div>
                      ) : (
                        '-'
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
          {filteredRSVPs.length === 0 && (
            <div className="text-center py-8">
              <p className="text-muted-foreground">No RSVPs found matching your criteria.</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};