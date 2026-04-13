import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { Image, Check, X, Clock, Eye } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

interface PendingImage {
  id: string;
  user_id: string;
  image_url: string;
  image_path?: string;
  upload_context?: string;
  status: 'pending' | 'approved' | 'rejected';
  admin_notes?: string;
  submitted_at: string;
  profiles?: { full_name?: string; email?: string };
}

export const AdminImageModeration = () => {
  const [pendingImages, setPendingImages] = useState<PendingImage[]>([]);
  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState<string | null>(null);
  const [adminNotes, setAdminNotes] = useState<Record<string, string>>({});
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    fetchPendingImages();
  }, []);

  const fetchPendingImages = async () => {
    try {
      const { data, error } = await supabase
        .from('pending_images' as any)
        .select(`
          *,
          profiles!user_id (full_name, email)
        `)
        .order('submitted_at', { ascending: false });

      if (error) throw error;
      setPendingImages((data as any) || []);
    } catch (error) {
      console.error('Error fetching pending images:', error);
      toast({
        title: "Error",
        description: "Failed to fetch pending images",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const handleImageAction = async (imageId: string, action: 'approved' | 'rejected') => {
    setProcessingId(imageId);
    
    try {
      const { error: updateError } = await supabase
        .from('pending_images' as any)
        .update({
          status: action,
          reviewed_at: new Date().toISOString(),
          reviewed_by: (await supabase.auth.getUser()).data.user?.id,
          admin_notes: adminNotes[imageId] || null
        } as any)
        .eq('id', imageId);

      if (updateError) throw updateError;

      toast({
        title: "Success",
        description: `Image ${action} successfully`
      });

      fetchPendingImages();
    } catch (error) {
      console.error('Error processing image:', error);
      toast({
        title: "Error",
        description: `Failed to ${action} image`,
        variant: "destructive"
      });
    } finally {
      setProcessingId(null);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'pending':
        return <Badge variant="secondary"><Clock className="h-3 w-3 mr-1" />Pending</Badge>;
      case 'approved':
        return <Badge variant="default"><Check className="h-3 w-3 mr-1" />Approved</Badge>;
      case 'rejected':
        return <Badge variant="destructive"><X className="h-3 w-3 mr-1" />Rejected</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Loading...</CardTitle>
        </CardHeader>
      </Card>
    );
  }

  return (
    <>
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Image className="h-5 w-5" />
            Image Moderation ({pendingImages.length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {pendingImages.map((image) => (
              <div key={image.id} className="border rounded-lg p-4 space-y-4">
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <h3 className="font-medium">
                        {(image.profiles as any)?.full_name || 'Unknown User'}
                      </h3>
                      {getStatusBadge(image.status)}
                    </div>
                    <p className="text-sm text-muted-foreground mb-2">
                      {(image.profiles as any)?.email}
                    </p>
                    {image.upload_context && (
                      <p className="text-sm text-muted-foreground mb-2">
                        Context: {image.upload_context}
                      </p>
                    )}
                    <p className="text-xs text-muted-foreground">
                      Submitted: {new Date(image.submitted_at).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="flex flex-col items-center gap-2">
                    <img
                      src={image.image_url}
                      alt="Pending approval"
                      className="w-24 h-24 object-cover rounded cursor-pointer border"
                      onClick={() => setSelectedImage(image.image_url)}
                    />
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => setSelectedImage(image.image_url)}
                    >
                      <Eye className="h-3 w-3 mr-1" />
                      View
                    </Button>
                  </div>
                </div>

                {image.status === 'pending' && (
                  <div className="space-y-3">
                    <Textarea
                      placeholder="Admin notes (optional)"
                      value={adminNotes[image.id] || ''}
                      onChange={(e) => setAdminNotes({
                        ...adminNotes,
                        [image.id]: e.target.value
                      })}
                      className="min-h-[80px]"
                    />
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        onClick={() => handleImageAction(image.id, 'approved')}
                        disabled={processingId === image.id}
                        className="bg-green-600 hover:bg-green-700"
                      >
                        <Check className="h-4 w-4 mr-1" />
                        Approve
                      </Button>
                      <Button
                        size="sm"
                        variant="destructive"
                        onClick={() => handleImageAction(image.id, 'rejected')}
                        disabled={processingId === image.id}
                      >
                        <X className="h-4 w-4 mr-1" />
                        Reject
                      </Button>
                    </div>
                  </div>
                )}

                {image.admin_notes && (
                  <div className="bg-muted p-3 rounded">
                    <p className="text-sm">
                      <strong>Admin Notes:</strong> {image.admin_notes}
                    </p>
                  </div>
                )}
              </div>
            ))}

            {pendingImages.length === 0 && (
              <div className="text-center py-8 text-muted-foreground">
                No pending image approvals
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Image Preview Modal */}
      {selectedImage && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
          onClick={() => setSelectedImage(null)}
        >
          <div className="relative max-w-4xl max-h-4xl p-4">
            <img
              src={selectedImage}
              alt="Full size preview"
              className="max-w-full max-h-full object-contain"
            />
            <Button
              variant="outline"
              size="sm"
              className="absolute top-6 right-6 bg-white"
              onClick={() => setSelectedImage(null)}
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
        </div>
      )}
    </>
  );
};