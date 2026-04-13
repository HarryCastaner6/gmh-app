import { QrCode } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";

interface EventQRCodeProps {
  eventUrl: string;
  eventTitle: string;
  size?: number;
  showCard?: boolean;
  className?: string;
}

export const EventQRCode = ({ 
  eventUrl, 
  eventTitle, 
  size = 200, 
  showCard = true,
  className = ""
}: EventQRCodeProps) => {
  const [qrError, setQrError] = useState(false);
  const { toast } = useToast();

  const generateQRCode = (url: string, qrSize: number) => {
    return `https://api.qrserver.com/v1/create-qr-code/?size=${qrSize}x${qrSize}&data=${encodeURIComponent(url)}&margin=10&format=png`;
  };

  const downloadQRCode = () => {
    const link = document.createElement('a');
    link.href = generateQRCode(eventUrl, 300);
    link.download = `${eventTitle.replace(/\s+/g, '-').toLowerCase()}-qr-code.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    toast({
      title: "QR Code Downloaded",
      description: "The QR code has been saved to your downloads.",
    });
  };

  const copyEventUrl = () => {
    navigator.clipboard.writeText(eventUrl);
    toast({
      title: "Link Copied!",
      description: "Event link has been copied to your clipboard.",
    });
  };

  const qrCodeContent = (
    <div className={`flex flex-col items-center space-y-3 ${className}`}>
      <div className="relative">
        {!qrError ? (
          <img 
            src={generateQRCode(eventUrl, size)} 
            alt={`QR Code for ${eventTitle}`}
            className="border-2 border-gray-200 rounded-lg shadow-sm"
            onError={() => setQrError(true)}
            style={{ width: size, height: size }}
          />
        ) : (
          <div 
            className="border-2 border-gray-200 rounded-lg shadow-sm bg-gray-100 flex items-center justify-center"
            style={{ width: size, height: size }}
          >
            <QrCode className="w-12 h-12 text-gray-400" />
          </div>
        )}
      </div>
      
      <div className="text-center">
        <p className="text-sm font-medium text-gray-700 mb-2">Scan to RSVP</p>
        <div className="flex flex-col sm:flex-row gap-2">
          <Button 
            variant="outline" 
            size="sm"
            onClick={copyEventUrl}
            className="text-xs"
          >
            Copy Link
          </Button>
          <Button 
            variant="outline" 
            size="sm"
            onClick={downloadQRCode}
            className="text-xs"
          >
            Download QR
          </Button>
        </div>
      </div>
    </div>
  );

  if (showCard) {
    return (
      <Card className="w-fit">
        <CardContent className="p-4">
          {qrCodeContent}
        </CardContent>
      </Card>
    );
  }

  return qrCodeContent;
};

// Compact version for inline display with expandable dialog
export const CompactQRCode = ({ 
  eventUrl, 
  eventTitle, 
  size = 40 
}: Pick<EventQRCodeProps, 'eventUrl' | 'eventTitle' | 'size'>) => {
  const { toast } = useToast();
  
  const copyEventUrl = () => {
    navigator.clipboard.writeText(eventUrl);
    toast({
      title: "Link Copied!",
      description: "Event link has been copied to your clipboard.",
    });
  };

  const downloadQRCode = () => {
    const link = document.createElement('a');
    link.href = `https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=${encodeURIComponent(eventUrl)}&margin=10&format=png`;
    link.download = `${eventTitle.replace(/\s+/g, '-').toLowerCase()}-qr-code.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    toast({
      title: "QR Code Downloaded",
      description: "The QR code has been saved to your downloads.",
    });
  };

  return (
    <Dialog>
      <DialogTrigger asChild>
        <img 
          src={`https://api.qrserver.com/v1/create-qr-code/?size=${size}x${size}&data=${encodeURIComponent(eventUrl)}&margin=2`}
          alt={`QR Code for ${eventTitle}`}
          className="border rounded cursor-pointer hover:scale-110 transition-transform"
          style={{ width: size, height: size }}
          title={`Click to expand QR code for ${eventTitle}`}
        />
      </DialogTrigger>
      <DialogContent className="max-w-md">
        <div className="flex flex-col items-center space-y-4 p-4">
          <h3 className="text-lg font-semibold text-center">{eventTitle}</h3>
          <img 
            src={`https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=${encodeURIComponent(eventUrl)}&margin=10&format=png`}
            alt={`QR Code for ${eventTitle}`}
            className="border-2 border-gray-200 rounded-lg shadow-sm"
            style={{ width: 250, height: 250 }}
          />
          <p className="text-sm text-gray-600 text-center">Scan this QR code to RSVP for the event</p>
          <div className="flex gap-2">
            <Button 
              variant="outline" 
              size="sm"
              onClick={copyEventUrl}
            >
              Copy Link
            </Button>
            <Button 
              variant="outline" 
              size="sm"
              onClick={downloadQRCode}
            >
              Download QR
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};