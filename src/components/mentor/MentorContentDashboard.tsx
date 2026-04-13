import React, { useState } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { 
  FileText, 
  Video, 
  Upload, 
  Star, 
  Eye, 
  Download, 
  Plus,
  Trash2,
  Edit,
  Users,
  TrendingUp
} from 'lucide-react';
import { AlphaTooltip } from '@/components/ui/alpha-tooltip';

interface ContentItem {
  id: string;
  title: string;
  type: 'pdf' | 'video' | 'testimonial' | 'intro';
  description: string;
  uploadDate: string;
  views: number;
  rating: number;
  size?: string;
  url?: string;
}

export const MentorContentDashboard = () => {
  const [contentItems, setContentItems] = useState<ContentItem[]>([
    {
      id: '1',
      title: 'Getting Started in Tech Leadership',
      type: 'pdf',
      description: 'A comprehensive guide for new tech leaders',
      uploadDate: '2024-01-15',
      views: 234,
      rating: 4.8,
      size: '2.3 MB'
    },
    {
      id: '2',
      title: 'Introduction Video',
      type: 'intro',
      description: 'Personal introduction and mentoring approach',
      uploadDate: '2024-01-10',
      views: 156,
      rating: 4.9,
      size: '15.2 MB'
    },
    {
      id: '3',
      title: 'Success Story: Career Transition',
      type: 'testimonial',
      description: 'How I helped Sarah transition from marketing to product management',
      uploadDate: '2024-01-08',
      views: 89,
      rating: 5.0
    }
  ]);

  const [isUploadDialogOpen, setIsUploadDialogOpen] = useState(false);
  const [uploadType, setUploadType] = useState<'pdf' | 'video' | 'testimonial' | 'intro'>('pdf');

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'pdf': return <FileText className="w-4 h-4" />;
      case 'video': return <Video className="w-4 h-4" />;
      case 'intro': return <Video className="w-4 h-4" />;
      case 'testimonial': return <Star className="w-4 h-4" />;
      default: return <FileText className="w-4 h-4" />;
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'pdf': return 'bg-blue-100 text-blue-700';
      case 'video': return 'bg-purple-100 text-purple-700';
      case 'intro': return 'bg-green-100 text-green-700';
      case 'testimonial': return 'bg-gmh-amber/20 text-gmh-slate';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  const handleUpload = (formData: any) => {
    // Mock upload functionality - will be replaced with real implementation
    const newItem: ContentItem = {
      id: Date.now().toString(),
      title: formData.title,
      type: uploadType,
      description: formData.description,
      uploadDate: new Date().toISOString().split('T')[0],
      views: 0,
      rating: 0,
    };
    
    setContentItems([newItem, ...contentItems]);
    setIsUploadDialogOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-gmh-slate">Content Dashboard</h2>
          <p className="text-muted-foreground">Manage your mentoring resources and materials</p>
        </div>
        <AlphaTooltip 
          feature="Content Upload" 
          description="Upload and manage your mentoring content after the Alpha launch."
        >
          <Dialog open={isUploadDialogOpen} onOpenChange={setIsUploadDialogOpen}>
            <DialogTrigger asChild>
              <Button className="bg-gmh-amber hover:bg-gmh-amber-light text-white">
                <Plus className="w-4 h-4 mr-2" />
                Upload Content
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-md">
              <DialogHeader>
                <DialogTitle>Upload New Content</DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <div>
                  <Label>Content Type</Label>
                  <select 
                    className="w-full mt-1 p-2 border rounded-md"
                    value={uploadType}
                    onChange={(e) => setUploadType(e.target.value as any)}
                  >
                    <option value="pdf">PDF Document</option>
                    <option value="video">Video Content</option>
                    <option value="intro">Introduction Video</option>
                    <option value="testimonial">Success Story</option>
                  </select>
                </div>
                <div>
                  <Label>Title</Label>
                  <Input placeholder="Enter content title" className="mt-1" />
                </div>
                <div>
                  <Label>Description</Label>
                  <Textarea placeholder="Describe your content" className="mt-1" />
                </div>
                <div>
                  <Label>File</Label>
                  <Input type="file" className="mt-1" />
                </div>
                <Button 
                  className="w-full bg-gmh-amber hover:bg-gmh-amber-light text-white"
                  onClick={() => handleUpload({})}
                >
                  Upload Content
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </AlphaTooltip>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="bg-blue-100 p-2 rounded-full">
                <FileText className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gmh-slate">
                  {contentItems.filter(item => item.type === 'pdf').length}
                </p>
                <p className="text-sm text-muted-foreground">Documents</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="bg-purple-100 p-2 rounded-full">
                <Video className="w-5 h-5 text-purple-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gmh-slate">
                  {contentItems.filter(item => item.type === 'video' || item.type === 'intro').length}
                </p>
                <p className="text-sm text-muted-foreground">Videos</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="bg-green-100 p-2 rounded-full">
                <Eye className="w-5 h-5 text-green-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gmh-slate">
                  {contentItems.reduce((sum, item) => sum + item.views, 0)}
                </p>
                <p className="text-sm text-muted-foreground">Total Views</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="bg-gmh-amber/20 p-2 rounded-full">
                <TrendingUp className="w-5 h-5 text-gmh-slate" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gmh-slate">
                  {(contentItems.reduce((sum, item) => sum + item.rating, 0) / contentItems.length).toFixed(1)}
                </p>
                <p className="text-sm text-muted-foreground">Avg Rating</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Content Library</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {contentItems.map((item) => (
              <div key={item.id} className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/50 transition-colors">
                <div className="flex items-center gap-4">
                  <div className={`p-2 rounded-full ${getTypeColor(item.type)}`}>
                    {getTypeIcon(item.type)}
                  </div>
                  <div>
                    <h4 className="font-semibold text-gmh-slate">{item.title}</h4>
                    <p className="text-sm text-muted-foreground">{item.description}</p>
                    <div className="flex items-center gap-4 mt-2">
                      <span className="text-xs text-muted-foreground">
                        Uploaded {item.uploadDate}
                      </span>
                      <div className="flex items-center gap-1">
                        <Eye className="w-3 h-3" />
                        <span className="text-xs">{item.views}</span>
                      </div>
                      {item.rating > 0 && (
                        <div className="flex items-center gap-1">
                          <Star className="w-3 h-3 text-gmh-amber fill-current" />
                          <span className="text-xs">{item.rating}</span>
                        </div>
                      )}
                      {item.size && (
                        <span className="text-xs text-muted-foreground">{item.size}</span>
                      )}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <AlphaTooltip feature="Content Management">
                    <Button variant="ghost" size="sm">
                      <Edit className="w-4 h-4" />
                    </Button>
                  </AlphaTooltip>
                  <AlphaTooltip feature="Content Sharing">
                    <Button variant="ghost" size="sm">
                      <Download className="w-4 h-4" />
                    </Button>
                  </AlphaTooltip>
                  <AlphaTooltip feature="Content Management">
                    <Button variant="ghost" size="sm" className="text-red-600 hover:text-red-700">
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </AlphaTooltip>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};