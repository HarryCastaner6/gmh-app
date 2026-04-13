import { useState, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { toast } from 'sonner';
import { Camera, Upload, X, ImageIcon } from 'lucide-react';
import { ImageCropper } from '@/components/ui/image-cropper';

interface CoverImageUploadProps {
  currentImageUrl?: string;
  onImageUpdated?: (imageUrl: string) => void;
  aspectRatio?: 'banner' | 'square';
  label?: string;
}

export const CoverImageUpload = ({
  currentImageUrl,
  onImageUpdated,
  aspectRatio = 'banner',
  label = 'Cover Image'
}: CoverImageUploadProps) => {
  const { user } = useAuth();
  const [isUploading, setIsUploading] = useState(false);
  const [rawImageUrl, setRawImageUrl] = useState<string | null>(null);
  const [croppedBlob, setCroppedBlob] = useState<Blob | null>(null);
  const [croppedPreview, setCroppedPreview] = useState<string | null>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [showCropper, setShowCropper] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const cropAspect = aspectRatio === 'banner' ? 3 : 1;

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      toast.error('Please select an image file');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.error('Image must be less than 5MB');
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
      const fileName = `${user.id}/cover-${Date.now()}.jpg`;

      const { error: uploadError } = await supabase.storage
        .from('avatars')
        .upload(fileName, croppedBlob, { upsert: true, contentType: 'image/jpeg' });

      if (uploadError) throw uploadError;

      const { data: { publicUrl } } = supabase.storage
        .from('avatars')
        .getPublicUrl(fileName);

      onImageUpdated?.(publicUrl);
      toast.success('Cover image updated!');
      handleClose();
    } catch (error) {
      console.error('Upload error:', error);
      toast.error('Failed to upload image');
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

  const aspectClass = aspectRatio === 'banner' ? 'aspect-[3/1]' : 'aspect-square';

  return (
    <Dialog open={isOpen} onOpenChange={(open) => { if (!open) handleClose(); else setIsOpen(true); }}>
      <DialogTrigger asChild>
        <div className={`relative group cursor-pointer rounded-xl overflow-hidden ${aspectClass} bg-muted border-2 border-dashed border-muted-foreground/25 hover:border-gmh-amber transition-colors`}>
          {currentImageUrl ? (
            <img src={currentImageUrl} alt={label} className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center text-muted-foreground">
              <ImageIcon className="h-10 w-10 mb-2" />
              <span className="text-sm">Click to upload {label.toLowerCase()}</span>
            </div>
          )}
          <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
            <Camera className="h-8 w-8 text-white" />
          </div>
        </div>
      </DialogTrigger>

      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Upload {label}</DialogTitle>
          <DialogDescription>
            {aspectRatio === 'banner'
              ? 'Recommended size: 1920x640 pixels (3:1 ratio)'
              : 'Recommended size: 800x800 pixels (square)'
            }
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {/* Cropper */}
          {showCropper && rawImageUrl && (
            <ImageCropper
              imageSrc={rawImageUrl}
              aspectRatio={cropAspect}
              onCropComplete={handleCropComplete}
              onCancel={() => { setShowCropper(false); setRawImageUrl(null); }}
            />
          )}

          {/* Cropped Preview */}
          {croppedPreview && !showCropper && (
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Cropped Preview</span>
                <Button variant="ghost" size="sm" onClick={() => setShowCropper(true)}>Re-crop</Button>
              </div>
              <div className={`relative rounded-lg overflow-hidden ${aspectClass} border`}>
                <img src={croppedPreview} alt="Cropped preview" className="w-full h-full object-cover" />
              </div>
            </div>
          )}

          {/* Current image when nothing selected */}
          {!rawImageUrl && !croppedPreview && currentImageUrl && (
            <div className={`relative rounded-lg overflow-hidden ${aspectClass} bg-muted border`}>
              <img src={currentImageUrl} alt="Current" className="w-full h-full object-cover opacity-50" />
            </div>
          )}

          {!rawImageUrl && !croppedPreview && !currentImageUrl && (
            <div className={`relative rounded-lg overflow-hidden ${aspectClass} bg-muted border flex items-center justify-center`}>
              <ImageIcon className="h-12 w-12 text-muted-foreground" />
            </div>
          )}

          {/* File Input & Buttons */}
          {!showCropper && (
            <>
              <input ref={fileInputRef} type="file" accept="image/*" onChange={handleFileSelect} className="hidden" />
              <div className="flex gap-3">
                <Button variant="outline" className="flex-1" onClick={() => fileInputRef.current?.click()}>
                  <Upload className="h-4 w-4 mr-2" />
                  {croppedPreview ? 'Choose Different' : 'Select Image'}
                </Button>
                <Button
                  onClick={handleUpload}
                  disabled={!croppedBlob || isUploading}
                  className="flex-1 bg-gmh-amber hover:bg-gmh-amber-dark text-gmh-slate"
                >
                  {isUploading ? (
                    <div className="flex items-center gap-2">
                      <div className="animate-spin w-4 h-4 border-2 border-current border-t-transparent rounded-full" />
                      Uploading...
                    </div>
                  ) : 'Upload'}
                </Button>
              </div>
            </>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};