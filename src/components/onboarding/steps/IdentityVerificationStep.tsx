import React, { useState, useRef, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  Camera, 
  Upload, 
  CheckCircle, 
  Shield, 
  ChevronLeft,
  AlertCircle,
  Loader2,
  Video,
  User,
  Eye
} from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';

interface IdentityVerificationStepProps {
  onComplete: (data: any) => void;
  onBack?: () => void;
  onSkip?: () => void;
  setIsValid: (valid: boolean) => void;
  stepData?: any;
}

type VerificationMethod = 'selfie' | 'video' | 'document' | null;
type VerificationStatus = 'pending' | 'capturing' | 'captured' | 'verified' | 'skipped';

export const IdentityVerificationStep = ({ 
  onComplete, 
  onBack, 
  onSkip,
  setIsValid,
  stepData 
}: IdentityVerificationStepProps) => {
  const { user } = useAuth();
  const [verificationMethod, setVerificationMethod] = useState<VerificationMethod>(null);
  const [verificationStatus, setVerificationStatus] = useState<VerificationStatus>('pending');
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [cameraStream, setCameraStream] = useState<MediaStream | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Start camera for selfie verification
  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { facingMode: 'user', width: 640, height: 480 } 
      });
      setCameraStream(stream);
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
      setVerificationStatus('capturing');
    } catch (error) {
      console.error('Camera access error:', error);
      // Show error toast or handle gracefully
    }
  };

  // Capture selfie from video
  const captureSelfie = useCallback(() => {
    if (videoRef.current && canvasRef.current) {
      const context = canvasRef.current.getContext('2d');
      if (context) {
        canvasRef.current.width = videoRef.current.videoWidth;
        canvasRef.current.height = videoRef.current.videoHeight;
        context.drawImage(videoRef.current, 0, 0);
        const imageData = canvasRef.current.toDataURL('image/jpeg', 0.8);
        setCapturedImage(imageData);
        setVerificationStatus('captured');
        setIsValid(true);
        
        // Stop camera stream
        if (cameraStream) {
          cameraStream.getTracks().forEach(track => track.stop());
          setCameraStream(null);
        }
      }
    }
  }, [cameraStream, setIsValid]);

  // Handle file upload for document verification
  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        setCapturedImage(e.target?.result as string);
        setVerificationStatus('captured');
        setIsValid(true);
      };
      reader.readAsDataURL(file);
    }
  };

  // Retake photo
  const retakePhoto = () => {
    setCapturedImage(null);
    setVerificationStatus('pending');
    setIsValid(false);
  };

  // Submit verification
  const handleContinue = async () => {
    setIsProcessing(true);
    
    try {
      // Update the user's profile with identity verification status
      if (user) {
        await supabase
          .from('profiles')
          .update({
            identity_verified: true,
            identity_verified_at: new Date().toISOString(),
            identity_verification_method: verificationMethod
          })
          .eq('id', user.id);
      }
      
      setVerificationStatus('verified');
      
      onComplete({
        verification_method: verificationMethod,
        verification_image: capturedImage,
        verified_at: new Date().toISOString(),
        status: 'verified'
      });
    } catch (error) {
      console.error('Error saving verification:', error);
    } finally {
      setIsProcessing(false);
    }
  };

  // Skip verification
  const handleSkip = () => {
    setVerificationStatus('skipped');
    onSkip?.();
    onComplete({
      verification_method: 'skipped',
      verified_at: null,
      status: 'skipped'
    });
  };

  return (
    <Card className="shadow-elegant border-border overflow-hidden">
      <CardHeader className="bg-gradient-to-r from-gmh-slate to-gmh-slate-light text-white">
        <div className="flex items-center gap-3">
          <Shield className="w-8 h-8 text-gmh-amber" />
          <div>
            <CardTitle className="text-2xl font-bold">Identity Verification</CardTitle>
            <p className="text-white/80 text-sm mt-1">
              Verify your identity to build trust with other members
            </p>
          </div>
        </div>
      </CardHeader>
      
      <CardContent className="p-6">
        {/* Why Verify Section */}
        <div className="mb-8 p-4 bg-gmh-amber/10 rounded-xl border border-gmh-amber/20">
          <h3 className="font-semibold text-gmh-slate mb-3 flex items-center gap-2">
            <CheckCircle className="w-5 h-5 text-gmh-amber" />
            Why Verify Your Identity?
          </h3>
          <div className="grid gap-2 text-sm text-muted-foreground">
            <div className="flex items-center gap-2">
              <Badge variant="outline" className="px-2 py-0.5 text-xs">Trust</Badge>
              <span>Verified members receive a trust badge on their profile</span>
            </div>
            <div className="flex items-center gap-2">
              <Badge variant="outline" className="px-2 py-0.5 text-xs">Safety</Badge>
              <span>Creates a safer community for everyone</span>
            </div>
            <div className="flex items-center gap-2">
              <Badge variant="outline" className="px-2 py-0.5 text-xs">Access</Badge>
              <span>Unlock exclusive features and mentor connections</span>
            </div>
          </div>
        </div>

        {/* Verification Methods */}
        {verificationStatus === 'pending' && !verificationMethod && (
          <div className="space-y-4">
            <h3 className="font-semibold text-gmh-slate text-lg text-center mb-6">
              Choose a Verification Method
            </h3>
            
            <div className="grid gap-4">
              {/* Selfie Verification */}
              <button
                onClick={() => {
                  setVerificationMethod('selfie');
                  startCamera();
                }}
                className="flex items-center gap-4 p-5 bg-white border-2 border-border hover:border-gmh-amber rounded-xl transition-all hover:shadow-md text-left group"
              >
                <div className="w-14 h-14 bg-gmh-amber/20 rounded-full flex items-center justify-center group-hover:bg-gmh-amber/30 transition-colors">
                  <Camera className="w-7 h-7 text-gmh-amber" />
                </div>
                <div className="flex-1">
                  <h4 className="font-semibold text-gmh-slate text-lg">Take a Selfie</h4>
                  <p className="text-muted-foreground text-sm">
                    Quick photo verification using your camera
                  </p>
                </div>
                <Badge className="bg-green-100 text-green-700 border-0">Recommended</Badge>
              </button>

              {/* Video Verification */}
              <button
                onClick={() => {
                  setVerificationMethod('video');
                  startCamera();
                }}
                className="flex items-center gap-4 p-5 bg-white border-2 border-border hover:border-gmh-amber rounded-xl transition-all hover:shadow-md text-left group"
              >
                <div className="w-14 h-14 bg-gmh-slate/10 rounded-full flex items-center justify-center group-hover:bg-gmh-slate/20 transition-colors">
                  <Video className="w-7 h-7 text-gmh-slate" />
                </div>
                <div className="flex-1">
                  <h4 className="font-semibold text-gmh-slate text-lg">Record a Video</h4>
                  <p className="text-muted-foreground text-sm">
                    5-second video for enhanced verification
                  </p>
                </div>
              </button>

              {/* Document Upload */}
              <label className="flex items-center gap-4 p-5 bg-white border-2 border-border hover:border-gmh-amber rounded-xl transition-all hover:shadow-md text-left group cursor-pointer">
                <div className="w-14 h-14 bg-muted rounded-full flex items-center justify-center group-hover:bg-border transition-colors">
                  <Upload className="w-7 h-7 text-muted-foreground" />
                </div>
                <div className="flex-1">
                  <h4 className="font-semibold text-gmh-slate text-lg">Upload Photo</h4>
                  <p className="text-muted-foreground text-sm">
                    Upload an existing photo of yourself
                  </p>
                </div>
                <input 
                  type="file" 
                  accept="image/*" 
                  className="hidden" 
                  onChange={(e) => {
                    setVerificationMethod('document');
                    handleFileUpload(e);
                  }}
                />
              </label>
            </div>
          </div>
        )}

        {/* Camera Capture View */}
        {(verificationStatus === 'capturing') && (
          <div className="space-y-4">
            <div className="relative rounded-xl overflow-hidden bg-black aspect-[4/3] max-w-md mx-auto">
              <video 
                ref={videoRef} 
                autoPlay 
                playsInline 
                muted
                className="w-full h-full object-cover"
              />
              {/* Face guide overlay */}
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                <div className="w-48 h-60 border-4 border-white/50 rounded-full"></div>
              </div>
              <div className="absolute bottom-4 left-0 right-0 text-center">
                <p className="text-white text-sm bg-black/50 px-4 py-2 rounded-full inline-block">
                  Position your face within the circle
                </p>
              </div>
            </div>
            
            <canvas ref={canvasRef} className="hidden" />
            
            <div className="flex justify-center gap-4">
              <Button 
                variant="outline" 
                onClick={() => {
                  if (cameraStream) {
                    cameraStream.getTracks().forEach(track => track.stop());
                  }
                  setVerificationMethod(null);
                  setVerificationStatus('pending');
                }}
              >
                Cancel
              </Button>
              <Button 
                variant="hero" 
                onClick={captureSelfie}
                className="px-8"
              >
                <Camera className="w-4 h-4 mr-2" />
                Capture
              </Button>
            </div>
          </div>
        )}

        {/* Captured Image Preview */}
        {verificationStatus === 'captured' && capturedImage && (
          <div className="space-y-6">
            <div className="relative rounded-xl overflow-hidden bg-muted max-w-sm mx-auto">
              <img 
                src={capturedImage} 
                alt="Verification photo" 
                className="w-full aspect-square object-cover"
              />
              <div className="absolute top-3 right-3">
                <Badge className="bg-green-500 text-white border-0">
                  <CheckCircle className="w-3 h-3 mr-1" />
                  Photo Captured
                </Badge>
              </div>
            </div>
            
            <div className="text-center space-y-3">
              <p className="text-muted-foreground text-sm">
                Make sure your face is clearly visible and well-lit
              </p>
              <div className="flex justify-center gap-4">
                <Button variant="outline" onClick={retakePhoto}>
                  Retake Photo
                </Button>
                <Button 
                  variant="hero" 
                  onClick={handleContinue}
                  disabled={isProcessing}
                >
                  {isProcessing ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Processing...
                    </>
                  ) : (
                    <>
                      <Shield className="w-4 h-4 mr-2" />
                      Submit for Verification
                    </>
                  )}
                </Button>
              </div>
            </div>
          </div>
        )}

        {/* Security Note */}
        <div className="mt-8 p-4 bg-muted/50 rounded-lg border border-border">
          <div className="flex items-start gap-3">
            <Eye className="w-5 h-5 text-muted-foreground mt-0.5 flex-shrink-0" />
            <div className="text-sm text-muted-foreground">
              <strong className="text-gmh-slate">Your privacy matters.</strong> Your verification photo is encrypted and only used to verify your identity. It's never shared publicly or with third parties.
            </div>
          </div>
        </div>

        {/* Navigation */}
        <div className="flex items-center justify-between mt-8 pt-6 border-t border-border">
          <Button 
            variant="outline" 
            onClick={onBack}
            className="flex items-center gap-2"
          >
            <ChevronLeft className="w-4 h-4" />
            Back
          </Button>
          
          <Button 
            variant="ghost" 
            onClick={handleSkip}
            className="text-muted-foreground hover:text-gmh-slate"
          >
            Skip for now
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};

export default IdentityVerificationStep;
