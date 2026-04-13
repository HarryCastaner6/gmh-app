import { useState, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Card, CardContent } from '@/components/ui/card';
import { Camera, Upload, X } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { cn } from '@/lib/utils';
import { ImageCropper } from '@/components/ui/image-cropper';

interface ProfileImageUploadProps {
  currentImageUrl?: string;
  onImageUpdated?: (imageUrl: string) => void;
  className?: string;
  /** Which profile column to update. Defaults to 'avatar_url' */
  profileField?: 'avatar_url' | 'mentor_avatar_url';
}

export const ProfileImageUpload = ({
  currentImageUrl,
  onImageUpdated,
  className,
  profileField = 'avatar_url'
}: ProfileImageUploadProps) => {
  const { user } = useAuth();
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [rawImageUrl, setRawImageUrl] = useState<string | null>(null);
  const [croppedBlob, setCroppedBlob] = useState<Blob | null>(null);
  const [croppedPreview, setCroppedPreview] = useState<string | null>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [showCropper, setShowCropper] = useState(false);

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      toast({ title: 'Invalid file type', description: 'Please select an image file (JPG, PNG, etc.)', variant: 'destructive' });
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast({ title: 'File too large', description: 'Please select an image smaller than 5MB', variant: 'destructive' });
      return;
    }

    const url = URL.createObjectURL(file);
    setRawImageUrl(url);
    setShowCropper(true);
    setCroppedBlob(null);
    setCroppedPreview(null);
  };

  const handleCropComplete = (blob: Blob) => {
    setCroppedBlob(blob);
    setCroppedPreview(URL.createObjectURL(blob));
    setShowCropper(false);
  };

  const handleUpload = async () => {
    if (!croppedBlob || !user) return;

    setIsUploading(true);
    try {
      const filePrefix = profileField === 'mentor_avatar_url' ? 'mentor-avatar' : 'avatar';
      const fileName = `${filePrefix}.jpg`;
      const filePath = `${user.id}/${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from('avatars')
        .upload(filePath, croppedBlob, { upsert: true, contentType: 'image/jpeg' });

      if (uploadError) throw uploadError;

      const { data: { publicUrl } } = supabase.storage
        .from('avatars')
        .getPublicUrl(filePath);

      // Add cache buster
      const freshUrl = `${publicUrl}?t=${Date.now()}`;

      const { error: updateError } = await supabase
        .from('profiles')
        .update({ [profileField]: freshUrl })
        .eq('id', user.id);

      if (updateError) throw updateError;

      toast({ title: 'Profile picture updated', description: 'Your new profile picture is now visible.' });
      onImageUpdated?.(freshUrl);
      handleClose();
    } catch (error) {
      console.error('Error uploading image:', error);
      toast({ title: 'Upload failed', description: 'There was an error uploading your image. Please try again.', variant: 'destructive' });
    } finally {
      setIsUploading(false);
    }
  };

  const handleClose = () => {
    setIsOpen(false);
    setRawImageUrl(null);
    setCroppedBlob(null);
    setCroppedPreview(null);
    setShowCropper(false);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => { if (!open) handleClose(); else setIsOpen(true); }}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm" className={cn("flex items-center gap-2", className)}>
          <Camera className="h-4 w-4" />
          {currentImageUrl ? 'Change Photo' : 'Add Photo'}
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Update Profile Picture</DialogTitle>
        </DialogHeader>
        
        <div className="space-y-4">
          {/* Cropper */}
          {showCropper && rawImageUrl && (
            <ImageCropper
              imageSrc={rawImageUrl}
              aspectRatio={1}
              circularCrop={true}
              onCropComplete={handleCropComplete}
              onCancel={() => { setShowCropper(false); setRawImageUrl(null); }}
            />
          )}

          {/* Cropped Preview */}
          {croppedPreview && !showCropper && (
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center justify-between mb-2">
                  <div className="text-sm font-medium">Cropped Preview</div>
                  <Button variant="ghost" size="sm" onClick={() => setShowCropper(true)}>Re-crop</Button>
                </div>
                <div className="flex justify-center">
                  <img
                    src={croppedPreview}
                    alt="Cropped preview"
                    className="w-40 h-40 rounded-full object-cover border-2 border-border"
                  />
                </div>
              </CardContent>
            </Card>
          )}

          {/* Current Image (when no new image selected) */}
          {currentImageUrl && !rawImageUrl && !croppedPreview && (
            <Card>
              <CardContent className="p-4">
                <div className="text-sm font-medium mb-2">Current Image</div>
                <div className="flex justify-center">
                  <img src={currentImageUrl} alt="Current profile" className="w-32 h-32 rounded-full object-cover" />
                </div>
              </CardContent>
            </Card>
          )}

          {/* File Input */}
          {!showCropper && (
            <>
              <input ref={fileInputRef} type="file" accept="image/*" onChange={handleFileSelect} className="hidden" />
              <Button variant="outline" onClick={() => fileInputRef.current?.click()} className="w-full" disabled={isUploading}>
                <Upload className="h-4 w-4 mr-2" />
                {croppedPreview ? 'Choose Different Image' : 'Select Image'}
              </Button>
            </>
          )}

          {/* Upload Button */}
          {croppedPreview && !showCropper && (
            <Button onClick={handleUpload} disabled={isUploading} className="w-full">
              {isUploading ? 'Uploading...' : 'Upload Photo'}
            </Button>
          )}

          {!showCropper && (
            <div className="text-xs text-muted-foreground space-y-1">
              <p>• Images must be less than 5MB</p>
              <p>• Supported formats: JPG, PNG, GIF</p>
              <p>• You can crop and adjust before uploading</p>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};