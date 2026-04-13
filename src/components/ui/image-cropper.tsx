import { useState, useRef, useCallback } from 'react';
import ReactCrop, { type Crop, type PixelCrop, centerCrop, makeAspectCrop } from 'react-image-crop';
import 'react-image-crop/dist/ReactCrop.css';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';
import { RotateCw, ZoomIn } from 'lucide-react';

interface ImageCropperProps {
  imageSrc: string;
  aspectRatio?: number; // e.g. 1 for square, 3 for 3:1 banner
  onCropComplete: (croppedBlob: Blob) => void;
  onCancel: () => void;
  circularCrop?: boolean;
}

function centerAspectCrop(mediaWidth: number, mediaHeight: number, aspect: number): Crop {
  return centerCrop(
    makeAspectCrop(
      { unit: '%', width: 90 },
      aspect,
      mediaWidth,
      mediaHeight,
    ),
    mediaWidth,
    mediaHeight,
  );
}

export function ImageCropper({
  imageSrc,
  aspectRatio = 1,
  onCropComplete,
  onCancel,
  circularCrop = false,
}: ImageCropperProps) {
  const [crop, setCrop] = useState<Crop>();
  const [completedCrop, setCompletedCrop] = useState<PixelCrop>();
  const [scale, setScale] = useState(1);
  const [rotate, setRotate] = useState(0);
  const imgRef = useRef<HTMLImageElement>(null);

  const onImageLoad = useCallback((e: React.SyntheticEvent<HTMLImageElement>) => {
    const { width, height } = e.currentTarget;
    setCrop(centerAspectCrop(width, height, aspectRatio));
  }, [aspectRatio]);

  const getCroppedImg = useCallback(async (): Promise<Blob> => {
    const image = imgRef.current;
    if (!image || !completedCrop) throw new Error('No crop data');

    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('No canvas context');

    const scaleX = image.naturalWidth / image.width;
    const scaleY = image.naturalHeight / image.height;

    const pixelRatio = window.devicePixelRatio || 1;

    canvas.width = Math.floor(completedCrop.width * scaleX * pixelRatio);
    canvas.height = Math.floor(completedCrop.height * scaleY * pixelRatio);

    ctx.scale(pixelRatio, pixelRatio);
    ctx.imageSmoothingQuality = 'high';

    const cropX = completedCrop.x * scaleX;
    const cropY = completedCrop.y * scaleY;
    const cropWidth = completedCrop.width * scaleX;
    const cropHeight = completedCrop.height * scaleY;

    // Move the crop origin to the canvas origin
    const centerX = image.naturalWidth / 2;
    const centerY = image.naturalHeight / 2;

    ctx.save();
    ctx.translate(-cropX, -cropY);
    ctx.translate(centerX, centerY);
    ctx.rotate((rotate * Math.PI) / 180);
    ctx.scale(scale, scale);
    ctx.translate(-centerX, -centerY);
    ctx.drawImage(image, 0, 0);
    ctx.restore();

    return new Promise((resolve, reject) => {
      canvas.toBlob(
        (blob) => {
          if (blob) resolve(blob);
          else reject(new Error('Canvas is empty'));
        },
        'image/jpeg',
        0.92
      );
    });
  }, [completedCrop, scale, rotate]);

  const handleApply = async () => {
    try {
      const blob = await getCroppedImg();
      onCropComplete(blob);
    } catch (err) {
      console.error('Crop error:', err);
    }
  };

  return (
    <div className="space-y-4">
      <div className="relative max-h-[400px] overflow-hidden rounded-lg bg-muted flex items-center justify-center">
        <ReactCrop
          crop={crop}
          onChange={(_, percentCrop) => setCrop(percentCrop)}
          onComplete={(c) => setCompletedCrop(c)}
          aspect={aspectRatio}
          circularCrop={circularCrop}
        >
          <img
            ref={imgRef}
            src={imageSrc}
            alt="Crop preview"
            style={{
              transform: `scale(${scale}) rotate(${rotate}deg)`,
              maxHeight: '400px',
              width: '100%',
              objectFit: 'contain',
            }}
            onLoad={onImageLoad}
          />
        </ReactCrop>
      </div>

      {/* Controls */}
      <div className="space-y-3">
        <div className="flex items-center gap-3">
          <ZoomIn className="h-4 w-4 text-muted-foreground flex-shrink-0" />
          <Slider
            value={[scale]}
            min={0.5}
            max={3}
            step={0.05}
            onValueChange={([val]) => setScale(val)}
            className="flex-1"
          />
          <span className="text-xs text-muted-foreground w-10 text-right">{Math.round(scale * 100)}%</span>
        </div>
        <div className="flex items-center gap-3">
          <RotateCw className="h-4 w-4 text-muted-foreground flex-shrink-0" />
          <Slider
            value={[rotate]}
            min={0}
            max={360}
            step={1}
            onValueChange={([val]) => setRotate(val)}
            className="flex-1"
          />
          <span className="text-xs text-muted-foreground w-10 text-right">{rotate}°</span>
        </div>
      </div>

      {/* Actions */}
      <div className="flex gap-3 justify-end">
        <Button variant="outline" onClick={onCancel}>Cancel</Button>
        <Button onClick={handleApply} disabled={!completedCrop}>Apply Crop</Button>
      </div>
    </div>
  );
}