import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { CircleDot, Trash2, Search, Users, Loader2, ExternalLink, RefreshCw, Link2, Check, X } from "lucide-react";
import { toast } from "sonner";
import { format } from "date-fns";

interface Circle {
  id: string;
  name: string;
  topic: string;
  description: string | null;
  price_cents: number;
  current_members: number;
  max_members: number;
  is_active: boolean;
  visibility: string;
  tier: string | null;
  created_at: string;
  guide_id: string;
  slug: string | null;
  guide_name?: string;
  guide_email?: string;
}

export function AdminCirclesManagement() {
  const [circles, setCircles] = useState<Circle[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [deleteCircleId, setDeleteCircleId] = useState<string | null>(null);
  const [deleteCircleName, setDeleteCircleName] = useState<string>("");
  const [isDeleting, setIsDeleting] = useState(false);
  const [editingSlug, setEditingSlug] = useState<string | null>(null);
  const [slugValue, setSlugValue] = useState("");

  useEffect(() => {
    fetchCircles();
  }, []);

  const fetchCircles = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from("circles")
        .select(`
          id,
          name,
          topic,
          description,
          price_cents,
          current_members,
          max_members,
          is_active,
          visibility,
          tier,
          created_at,
          guide_id,
          slug
        `)
        .order("created_at", { ascending: false });

      if (error) throw error;

      // Fetch guide profiles for each circle
      const guideIds = [...new Set(data?.map(c => c.guide_id).filter(Boolean))];
      
      let guideMap: Record<string, { full_name: string; email: string }> = {};
      if (guideIds.length > 0) {
        const { data: profiles } = await supabase
          .from("profiles")
          .select("id, full_name, email")
          .in("id", guideIds);
        
        if (profiles) {
          guideMap = profiles.reduce((acc, p) => {
            acc[p.id] = { full_name: p.full_name || "Unknown", email: p.email || "" };
            return acc;
          }, {} as Record<string, { full_name: string; email: string }>);
        }
      }

      const circlesWithGuides = (data || []).map(circle => ({
        ...circle,
        guide_name: guideMap[circle.guide_id]?.full_name || "Unknown",
        guide_email: guideMap[circle.guide_id]?.email || "",
      }));

      setCircles(circlesWithGuides);
    } catch (error) {
      console.error("Error fetching circles:", error);
      toast.error("Failed to load circles");
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteCircle = async () => {
    if (!deleteCircleId) return;
    
    setIsDeleting(true);
    try {
      const { data, error } = await supabase.functions.invoke("admin-delete-circle", {
        body: { circleId: deleteCircleId }
      });

      if (error) throw error;
      if (data?.error) throw new Error(data.error);

      toast.success(`Circle "${deleteCircleName}" deleted successfully`);
      setCircles(prev => prev.filter(c => c.id !== deleteCircleId));
    } catch (error: any) {
      console.error("Error deleting circle:", error);
      toast.error(`Failed to delete circle: ${error.message}`);
    } finally {
      setIsDeleting(false);
      setDeleteCircleId(null);
      setDeleteCircleName("");
    }
  };

  const handleSaveSlug = async (circleId: string) => {
    const sanitized = slugValue.toLowerCase().replace(/[^a-z0-9-]/g, '').replace(/--+/g, '-').replace(/^-|-$/g, '');
    if (!sanitized) {
      toast.error("Please enter a valid slug (letters, numbers, hyphens)");
      return;
    }
    try {
      const { error } = await supabase
        .from("circles")
        .update({ slug: sanitized })
        .eq("id", circleId);
      if (error) {
        if (error.message.includes("duplicate") || error.message.includes("unique")) {
          toast.error("This slug is already taken by another circle");
        } else {
          throw error;
        }
        return;
      }
      setCircles(prev => prev.map(c => c.id === circleId ? { ...c, slug: sanitized } : c));
      toast.success(`Custom URL set: /circles/${sanitized}`);
      setEditingSlug(null);
    } catch (err: any) {
      toast.error("Failed to save slug: " + err.message);
    }
  };

  const handleRemoveSlug = async (circleId: string) => {
    try {
      const { error } = await supabase
        .from("circles")
        .update({ slug: null })
        .eq("id", circleId);
      if (error) throw error;
      setCircles(prev => prev.map(c => c.id === circleId ? { ...c, slug: null } : c));
      toast.success("Custom URL removed");
    } catch (err: any) {
      toast.error("Failed to remove slug");
    }
  };

  const filteredCircles = circles.filter(circle => 
    circle.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    circle.topic.toLowerCase().includes(searchQuery.toLowerCase()) ||
    circle.guide_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    circle.guide_email?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const formatPrice = (cents: number) => {
    if (cents === 0) return "Free";
    return `$${(cents / 100).toFixed(2)}`;
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <CircleDot className="w-5 h-5 text-primary" />
            <CardTitle>Circles Management</CardTitle>
            <Badge variant="secondary">{circles.length} total</Badge>
          </div>
          <Button variant="outline" size="sm" onClick={fetchCircles} disabled={loading}>
            <RefreshCw className={`h-4 w-4 mr-2 ${loading ? "animate-spin" : ""}`} />
            Refresh
          </Button>
        </div>
        <p className="text-muted-foreground">View and manage all circles on the platform</p>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search by name, topic, or guide..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>

        {/* Stats Row */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="text-center p-3 bg-muted/50 rounded-lg">
            <div className="text-2xl font-bold text-primary">{circles.length}</div>
            <div className="text-xs text-muted-foreground">Total Circles</div>
          </div>
          <div className="text-center p-3 bg-muted/50 rounded-lg">
            <div className="text-2xl font-bold text-primary">
              {circles.filter(c => c.is_active).length}
            </div>
            <div className="text-xs text-muted-foreground">Active</div>
          </div>
          <div className="text-center p-3 bg-muted/50 rounded-lg">
            <div className="text-2xl font-bold text-primary">
              {circles.filter(c => c.price_cents > 0).length}
            </div>
            <div className="text-xs text-muted-foreground">Paid Circles</div>
          </div>
          <div className="text-center p-3 bg-muted/50 rounded-lg">
            <div className="text-2xl font-bold text-primary">
              {circles.reduce((sum, c) => sum + c.current_members, 0)}
            </div>
            <div className="text-xs text-muted-foreground">Total Members</div>
          </div>
        </div>

        {/* Table */}
        {loading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : filteredCircles.length === 0 ? (
          <div className="text-center py-12 text-muted-foreground">
            {searchQuery ? "No circles match your search" : "No circles found"}
          </div>
        ) : (
          <div className="rounded-md border overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Circle</TableHead>
                  <TableHead>Guide</TableHead>
                  <TableHead>Custom URL</TableHead>
                  <TableHead>Members</TableHead>
                  <TableHead>Price</TableHead>
                  <TableHead>Tier</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Created</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredCircles.map((circle) => (
                  <TableRow key={circle.id}>
                    <TableCell>
                      <div className="flex flex-col">
                        <span className="font-medium">{circle.name}</span>
                        <span className="text-xs text-muted-foreground truncate max-w-[200px]">
                          {circle.topic}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-col">
                        <span className="text-sm">{circle.guide_name}</span>
                        <span className="text-xs text-muted-foreground">{circle.guide_email}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      {editingSlug === circle.id ? (
                        <div className="flex items-center gap-1">
                          <Input
                            value={slugValue}
                            onChange={(e) => setSlugValue(e.target.value)}
                            placeholder="art-architecture"
                            className="h-7 text-xs w-32"
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') handleSaveSlug(circle.id);
                              if (e.key === 'Escape') setEditingSlug(null);
                            }}
                          />
                          <Button variant="ghost" size="sm" className="h-7 w-7 p-0" onClick={() => handleSaveSlug(circle.id)}>
                            <Check className="h-3 w-3 text-green-600" />
                          </Button>
                          <Button variant="ghost" size="sm" className="h-7 w-7 p-0" onClick={() => setEditingSlug(null)}>
                            <X className="h-3 w-3" />
                          </Button>
                        </div>
                      ) : circle.slug ? (
                        <div className="flex items-center gap-1">
                          <Badge variant="outline" className="text-xs font-mono">
                            /{circle.slug}
                          </Badge>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-6 w-6 p-0"
                            onClick={() => { setEditingSlug(circle.id); setSlugValue(circle.slug || ''); }}
                          >
                            <Link2 className="h-3 w-3" />
                          </Button>
                        </div>
                      ) : (
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-xs text-muted-foreground"
                          onClick={() => { setEditingSlug(circle.id); setSlugValue(''); }}
                        >
                          <Link2 className="h-3 w-3 mr-1" />
                          Set URL
                        </Button>
                      )}
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1">
                        <Users className="h-3 w-3 text-muted-foreground" />
                        <span>{circle.current_members}{circle.max_members ? `/${circle.max_members}` : ' (Unlimited)'}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant={circle.price_cents === 0 ? "secondary" : "default"}>
                        {formatPrice(circle.price_cents)}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className="capitalize">
                        {circle.tier || "community"}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge variant={circle.is_active ? "default" : "secondary"}>
                        {circle.is_active ? "Active" : "Inactive"}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {format(new Date(circle.created_at), "MMM d, yyyy")}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => window.open(`/circles/${circle.id}`, "_blank")}
                        >
                          <ExternalLink className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-destructive hover:text-destructive hover:bg-destructive/10"
                          onClick={() => {
                            setDeleteCircleId(circle.id);
                            setDeleteCircleName(circle.name);
                          }}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </CardContent>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={!!deleteCircleId} onOpenChange={() => setDeleteCircleId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Circle</AlertDialogTitle>
            <AlertDialogDescription className="space-y-2">
              <p>
                Are you sure you want to delete <strong>"{deleteCircleName}"</strong>?
              </p>
              <p className="text-destructive font-medium">
                This action cannot be undone. All circle data including members, messages, 
                lessons, events, and forum posts will be permanently deleted.
              </p>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isDeleting}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteCircle}
              disabled={isDeleting}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {isDeleting ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Deleting...
                </>
              ) : (
                "Delete Circle"
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Card>
  );
}
