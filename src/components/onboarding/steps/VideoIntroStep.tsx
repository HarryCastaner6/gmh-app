import { useState, useRef, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { ArrowRight, ArrowLeft, Video, Play, Square, Upload, Camera, FileText } from 'lucide-react';
import { useToast } from '@/components/ui/use-toast';

interface VideoIntroStepProps {
  onComplete: (data: any) => void;
  onBack?: () => void;
  onSkip?: () => void;
  setIsValid: (valid: boolean) => void;
  stepData?: any;
}

export const VideoIntroStep = ({ onComplete, onBack, onSkip, setIsValid, stepData }: VideoIntroStepProps) => {
  const [mode, setMode] = useState<'record' | 'upload' | 'text'>('record');
  const [isRecording, setIsRecording] = useState(false);
  const [recordedVideo, setRecordedVideo] = useState<Blob | null>(null);
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [textIntro, setTextIntro] = useState(stepData?.textIntro || '');
  const [videoUrl, setVideoUrl] = useState<string>('');
  
  const videoRef = useRef<HTMLVideoElement>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  useEffect(() => {
    // Valid if user has recorded/uploaded video or written text intro
    const hasVideo = recordedVideo || uploadedFile;
    const hasText = textIntro.trim().length >= 50;
    setIsValid(recordedVideo !== null || uploadedFile !== null || hasText);
  }, [recordedVideo, uploadedFile, textIntro, setIsValid]);

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: true, 
        audio: true 
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch (error) {
      toast({
        title: "Camera Access Denied",
        description: "Please allow camera access to record your introduction.",
        variant: "destructive",
      });
    }
  };

  const startRecording = () => {
    if (!streamRef.current) return;

    const mediaRecorder = new MediaRecorder(streamRef.current);
    const chunks: BlobPart[] = [];

    mediaRecorder.ondataavailable = (event) => {
      if (event.data.size > 0) {
        chunks.push(event.data);
      }
    };

    mediaRecorder.onstop = () => {
      const blob = new Blob(chunks, { type: 'video/webm' });
      setRecordedVideo(blob);
      setVideoUrl(URL.createObjectURL(blob));
      
      // Stop camera stream
      streamRef.current?.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    };

    mediaRecorderRef.current = mediaRecorder;
    mediaRecorder.start();
    setIsRecording(true);
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      if (file.size > 50 * 1024 * 1024) {
        toast({
          title: "File Too Large",
          description: "Please select a video file smaller than 50MB.",
          variant: "destructive",
        });
        return;
      }
      setUploadedFile(file);
      setVideoUrl(URL.createObjectURL(file));
    }
  };

  const handleContinue = () => {
    const data = {
      mode,
      recordedVideo: recordedVideo ? 'recorded' : null,
      uploadedFile: uploadedFile ? uploadedFile.name : null,
      textIntro: textIntro.trim(),
      hasVideo: !!(recordedVideo || uploadedFile),
      timestamp: new Date().toISOString()
    };
    onComplete(data);
  };

  const tips = [
    "Keep it brief - 30-60 seconds is perfect",
    "Mention your background and what you're looking for",
    "Speak clearly and with enthusiasm",
    "Good lighting and quiet background help",
    "Be authentic and let your personality shine"
  ];

  return (
    <div className="max-w-4xl mx-auto">
      <Card className="shadow-elegant">
        <CardHeader className="text-center">
          <div className="w-16 h-16 bg-gradient-hero rounded-full flex items-center justify-center mx-auto mb-4">
            <Video className="w-8 h-8 text-white" />
          </div>
          <CardTitle className="text-2xl text-gmh-slate mb-2">Introduce Yourself</CardTitle>
          <p className="text-muted-foreground">
            A personal introduction helps build trust and connection. You can record a video, 
            upload an existing one, or write a text introduction.
          </p>
        </CardHeader>

        <CardContent className="p-8">
          {/* Mode Selection */}
          <div className="flex flex-wrap gap-4 mb-8 justify-center">
            <Button
              variant={mode === 'record' ? 'default' : 'outline'}
              onClick={() => setMode('record')}
              className="flex items-center gap-2"
            >
              <Camera className="w-4 h-4" />
              Record Video
            </Button>
            <Button
              variant={mode === 'upload' ? 'default' : 'outline'}
              onClick={() => setMode('upload')}
              className="flex items-center gap-2"
            >
              <Upload className="w-4 h-4" />
              Upload Video
            </Button>
            <Button
              variant={mode === 'text' ? 'default' : 'outline'}
              onClick={() => setMode('text')}
              className="flex items-center gap-2"
            >
              <FileText className="w-4 h-4" />
              Text Introduction
            </Button>
          </div>

          {/* Content based on mode */}
          {mode === 'record' && (
            <div className="space-y-6">
              <div className="bg-muted-light p-6 rounded-lg">
                <h4 className="font-semibold text-gmh-slate mb-3">Recording Tips</h4>
                <div className="grid gap-2 md:grid-cols-2 text-sm text-muted-foreground">
                  {tips.map((tip, index) => (
                    <div key={index} className="flex items-start gap-2">
                      <div className="w-1.5 h-1.5 bg-gmh-amber rounded-full mt-2 flex-shrink-0"></div>
                      <span>{tip}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="relative bg-black rounded-lg overflow-hidden">
                <video
                  ref={videoRef}
                  autoPlay
                  muted
                  playsInline
                  className="w-full aspect-video object-cover"
                  style={{ maxHeight: '400px' }}
                />
                
                {!streamRef.current && !recordedVideo && (
                  <div className="absolute inset-0 flex items-center justify-center bg-gray-900">
                    <Button onClick={startCamera} variant="outline" className="text-white border-white">
                      <Camera className="w-4 h-4 mr-2" />
                      Start Camera
                    </Button>
                  </div>
                )}
                
                {streamRef.current && (
                  <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2">
                    <Button
                      onClick={isRecording ? stopRecording : startRecording}
                      variant={isRecording ? "destructive" : "default"}
                      className="rounded-full w-16 h-16"
                    >
                      {isRecording ? <Square className="w-6 h-6" /> : <Video className="w-6 h-6" />}
                    </Button>
                  </div>
                )}
              </div>

              {recordedVideo && (
                <div className="text-center">
                  <Badge variant="default" className="bg-green-100 text-green-700">
                    Video recorded successfully!
                  </Badge>
                  <p className="text-sm text-muted-foreground mt-2">
                    You can re-record if you'd like to try again.
                  </p>
                </div>
              )}
            </div>
          )}

          {mode === 'upload' && (
            <div className="space-y-6">
              <div className="border-2 border-dashed border-border rounded-lg p-8 text-center">
                <Upload className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                <h4 className="font-semibold text-gmh-slate mb-2">Upload Your Video</h4>
                <p className="text-sm text-muted-foreground mb-4">
                  Select a video file from your device (max 50MB)
                </p>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="video/*"
                  onChange={handleFileUpload}
                  className="hidden"
                />
                <Button 
                  onClick={() => fileInputRef.current?.click()}
                  variant="outline"
                >
                  Choose File
                </Button>
              </div>

              {uploadedFile && (
                <div className="text-center">
                  <Badge variant="default" className="bg-green-100 text-green-700">
                    {uploadedFile.name} uploaded successfully!
                  </Badge>
                </div>
              )}

              {videoUrl && (
                <video
                  src={videoUrl}
                  controls
                  className="w-full aspect-video object-cover rounded-lg"
                  style={{ maxHeight: '400px' }}
                />
              )}
            </div>
          )}

          {mode === 'text' && (
            <div className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-gmh-slate mb-2">
                  Write Your Introduction
                </label>
                <Textarea
                  value={textIntro}
                  onChange={(e) => setTextIntro(e.target.value)}
                  placeholder="Hi! I'm excited to be part of Get Myself Help community. I'm looking for guidance in... [Tell us about your background, goals, and what kind of mentorship you're seeking]"
                  className="min-h-32"
                  maxLength={500}
                />
                <div className="flex justify-between items-center mt-2 text-sm text-muted-foreground">
                  <span>Minimum 50 characters</span>
                  <span>{textIntro.length}/500</span>
                </div>
              </div>

              {textIntro.length >= 50 && (
                <div className="bg-muted-light p-4 rounded-lg">
                  <h4 className="font-semibold text-gmh-slate mb-2">Preview</h4>
                  <p className="text-sm text-muted-foreground italic">
                    "{textIntro}"
                  </p>
                </div>
              )}
            </div>
          )}

          <div className="flex justify-between items-center mt-8">
            {onBack && (
              <Button variant="outline" onClick={onBack} className="flex items-center gap-2">
                <ArrowLeft className="w-4 h-4" />
                Back
              </Button>
            )}
            
            <div className="flex items-center gap-2">
              {onSkip && (
                <Button variant="ghost" onClick={onSkip}>
                  Skip for Now
                </Button>
              )}
              <Button
                onClick={handleContinue}
                disabled={mode === 'text' ? textIntro.length < 50 : !(recordedVideo || uploadedFile)}
                variant="hero"
                className="flex items-center gap-2"
              >
                Continue
                <ArrowRight className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};