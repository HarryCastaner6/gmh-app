import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { BookOpen, Video, FileText, Link as LinkIcon, Plus, Clock, Star, Loader2, ExternalLink, Lock, Sparkles, MessageSquare, FileSearch, Upload, Pencil, Download, Play, Eye } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { CozyBody, CozyCard } from "./CozyCircleShell";

interface LearningMaterial {
  id: string;
  title: string;
  description: string | null;
  content_type: string;
  content_url: string | null;
  content_text: string | null;
  file_path: string | null;
  duration_minutes: number | null;
  is_featured: boolean;
  is_published: boolean;
  order_index: number;
  created_at: string;
  thumbnail_url: string | null;
}

interface ConversationHighlight {
  id: string;
  title: string;
  content_preview: string | null;
  source_type: string;
  tags: string[] | null;
  created_at: string;
}

interface CircleLearnProps {
  circleId: string | undefined;
  isMember: boolean;
  isGuide?: boolean;
}

export function CircleLearn({ circleId, isMember, isGuide = false }: CircleLearnProps) {
  const { user } = useAuth();
  const { toast } = useToast();
  const [materials, setMaterials] = useState<LearningMaterial[]>([]);
  const [highlights, setHighlights] = useState<ConversationHighlight[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddDialog, setShowAddDialog] = useState(false);

  useEffect(() => {
    if (circleId) {
      fetchMaterials();
      fetchHighlights();
    }
  }, [circleId]);

  const fetchMaterials = async () => {
    if (!circleId) return;

    try {
      const query = supabase
        .from("circle_learning_materials")
        .select("*")
        .eq("circle_id", circleId)
        .order("is_featured", { ascending: false })
        .order("order_index", { ascending: true });

      if (!isGuide) {
        query.eq("is_published", true);
      }

      const { data, error } = await query;

      if (error) throw error;
      setMaterials(data || []);
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const fetchHighlights = async () => {
    if (!circleId) return;

    try {
      const { data, error } = await supabase
        .from("circle_conversation_highlights")
        .select("*")
        .eq("circle_id", circleId)
        .order("created_at", { ascending: false })
        .limit(5);

      if (error) throw error;
      setHighlights(data || []);
    } catch (error: any) {
      console.error("Error fetching highlights:", error);
    }
  };

  const getContentIcon = (type: string) => {
    switch (type) {
      case "video":
        return <Video className="h-5 w-5" />;
      case "pdf":
        return <FileText className="h-5 w-5" />;
      case "article":
        return <BookOpen className="h-5 w-5" />;
      case "link":
        return <LinkIcon className="h-5 w-5" />;
      default:
        return <BookOpen className="h-5 w-5" />;
    }
  };

  // Non-member preview (guides always have access)
  if (!isMember && !isGuide) {
    return (
      <CozyBody>
        <CozyCard className="text-center py-12">
          <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-[hsl(41,82%,52%)]/10 flex items-center justify-center">
            <Lock className="h-8 w-8 text-[hsl(41,82%,52%)]" />
          </div>
          <h3 className="text-lg font-semibold text-[hsl(240,92%,11%)] mb-2">Learning Library</h3>
          <p className="text-[hsl(237,17%,37%)] mb-4">
            Join this Circle to access exclusive learning content
          </p>
          <div className="flex justify-center gap-3 mb-6">
            {[1, 2, 3].map((i) => (
              <div key={i} className="w-24 h-16 rounded-xl bg-[hsl(48,23%,96%)] animate-pulse" />
            ))}
          </div>
          <p className="text-sm text-[hsl(237,17%,37%)]/70">
            {materials.length} learning resources available for members
          </p>
        </CozyCard>
      </CozyBody>
    );
  }

  return (
    <CozyBody>
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-[hsl(41,82%,52%)]/10 flex items-center justify-center">
            <BookOpen className="h-5 w-5 text-[hsl(41,82%,52%)]" />
          </div>
          <div>
            <h2 className="text-xl font-semibold text-[hsl(240,92%,11%)]">Circle Library</h2>
            <p className="text-sm text-[hsl(237,17%,37%)]">{materials.length} resources</p>
          </div>
        </div>
        {isGuide && (
          <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
            <DialogTrigger asChild>
              <Button className="rounded-full bg-[hsl(41,82%,52%)] text-[#2A2209] hover:bg-[hsl(41,82%,48%)]">
                <Plus className="h-4 w-4 mr-2" />
                Add Content
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-lg bg-[#F7F7F2] border-white/50">
              <DialogHeader>
                <DialogTitle className="text-[hsl(240,92%,11%)]">Add Learning Material</DialogTitle>
                <DialogDescription className="text-[hsl(237,17%,37%)]">
                  Upload or link educational content for your Circle members
                </DialogDescription>
              </DialogHeader>
              <AddContentForm
                circleId={circleId!}
                onSuccess={() => {
                  setShowAddDialog(false);
                  fetchMaterials();
                }}
              />
            </DialogContent>
          </Dialog>
        )}
      </div>

      {/* Scout Suggestions - hidden until Scout is ready */}

      {/* Conversation Highlights */}
      {highlights.length > 0 && (
        <div className="mb-8">
          <div className="flex items-center gap-2 mb-4">
            <FileSearch className="h-5 w-5 text-[hsl(41,82%,52%)]" />
            <h3 className="text-base font-semibold text-[hsl(240,92%,11%)]">From Conversations</h3>
          </div>
          <div className="space-y-3">
            {highlights.map((highlight) => (
              <CozyCard key={highlight.id} className="p-4">
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-full bg-[hsl(240,92%,11%)]/5 flex items-center justify-center flex-shrink-0">
                    <MessageSquare className="h-4 w-4 text-[hsl(240,92%,11%)]" />
                  </div>
                  <div className="flex-1">
                    <h4 className="font-medium text-[hsl(240,92%,11%)] mb-1">{highlight.title}</h4>
                    {highlight.content_preview && (
                      <p className="text-sm text-[hsl(237,17%,37%)] line-clamp-2">{highlight.content_preview}</p>
                    )}
                    {highlight.tags && highlight.tags.length > 0 && (
                      <div className="flex flex-wrap gap-1 mt-2">
                        {highlight.tags.slice(0, 3).map((tag) => (
                          <Badge key={tag} variant="outline" className="text-xs rounded-full">
                            {tag}
                          </Badge>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </CozyCard>
            ))}
          </div>
        </div>
      )}

      {/* Featured Content */}
      {materials.filter(m => m.is_featured).length > 0 && (
        <div className="mb-8">
          <div className="flex items-center gap-2 mb-4">
            <Star className="h-5 w-5 text-[hsl(41,82%,52%)] fill-[hsl(41,82%,52%)]" />
            <h3 className="text-base font-semibold text-[hsl(240,92%,11%)]">Featured</h3>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {materials.filter(m => m.is_featured).map((material) => (
              <MaterialCard
                key={material.id}
                material={material}
                isGuide={isGuide}
                onRefresh={fetchMaterials}
                getContentIcon={getContentIcon}
              />
            ))}
          </div>
        </div>
      )}

      {/* All Content */}
      {loading ? (
        <div className="flex justify-center py-8">
          <Loader2 className="h-8 w-8 animate-spin text-[hsl(237,17%,37%)]" />
        </div>
      ) : materials.length === 0 && highlights.length === 0 ? (
        <CozyCard className="text-center py-12">
          <BookOpen className="h-12 w-12 mx-auto text-[hsl(237,17%,37%)]/40 mb-4" />
          <p className="text-[hsl(237,17%,37%)]">No learning materials yet</p>
          {isGuide && (
            <Button 
              className="mt-4 rounded-full bg-[hsl(41,82%,52%)] text-[#2A2209]" 
              onClick={() => setShowAddDialog(true)}
            >
              Add Your First Content
            </Button>
          )}
        </CozyCard>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {materials.filter(m => !m.is_featured).map((material) => (
            <MaterialCard
              key={material.id}
              material={material}
              isGuide={isGuide}
              onRefresh={fetchMaterials}
              getContentIcon={getContentIcon}
            />
          ))}
        </div>
      )}
    </CozyBody>
  );
}

function MaterialCard({
  material,
  isGuide,
  onRefresh,
  getContentIcon,
}: {
  material: LearningMaterial;
  isGuide: boolean;
  onRefresh: () => void;
  getContentIcon: (type: string) => React.ReactNode;
}) {
  const { toast } = useToast();
  const [showArticle, setShowArticle] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [showEdit, setShowEdit] = useState(false);
  const [showViewer, setShowViewer] = useState(false);

  const getFileUrl = () => {
    if (!material.file_path) return null;
    return supabase.storage.from('circle-library').getPublicUrl(material.file_path).data.publicUrl;
  };

  const getFileExtension = () => {
    if (!material.file_path) return '';
    return material.file_path.split('.').pop()?.toLowerCase() || '';
  };

  const isViewableInline = () => {
    const ext = getFileExtension();
    const videoExts = ['mp4', 'webm', 'ogg', 'mov'];
    const imageExts = ['jpg', 'jpeg', 'png', 'gif', 'webp', 'svg'];
    const docExts = ['pdf'];
    return videoExts.includes(ext) || imageExts.includes(ext) || docExts.includes(ext);
  };

  const getMediaType = () => {
    const ext = getFileExtension();
    if (['mp4', 'webm', 'ogg', 'mov'].includes(ext)) return 'video';
    if (['jpg', 'jpeg', 'png', 'gif', 'webp', 'svg'].includes(ext)) return 'image';
    if (ext === 'pdf') return 'pdf';
    return 'other';
  };

  const togglePublished = async () => {
    try {
      const { error } = await supabase
        .from("circle_learning_materials")
        .update({ is_published: !material.is_published })
        .eq("id", material.id);

      if (error) throw error;
      onRefresh();
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    }
  };

  const toggleFeatured = async () => {
    try {
      const { error } = await supabase
        .from("circle_learning_materials")
        .update({ is_featured: !material.is_featured })
        .eq("id", material.id);

      if (error) throw error;
      onRefresh();
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    }
  };

  const handleDelete = async () => {
    try {
      const { error } = await supabase
        .from("circle_learning_materials")
        .delete()
        .eq("id", material.id);

      if (error) throw error;
      toast({ title: "Deleted", description: "Learning material removed" });
      onRefresh();
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    }
  };

  return (
    <>
      <CozyCard className={`hover:shadow-lg transition-all duration-300 ${!material.is_published ? "opacity-60" : ""}`}>
        {/* Thumbnail placeholder */}
        {material.thumbnail_url ? (
          <div className="h-32 rounded-xl mb-3 overflow-hidden">
            <img src={material.thumbnail_url} alt={material.title} className="w-full h-full object-cover" />
          </div>
        ) : (
          <div className="h-32 rounded-xl mb-3 bg-gradient-to-br from-[hsl(240,92%,11%)]/5 to-[hsl(41,82%,52%)]/10 flex items-center justify-center">
            {getContentIcon(material.content_type)}
          </div>
        )}

        <div className="flex items-start justify-between mb-2">
          <div className="flex items-center gap-2">
            <Badge variant="outline" className="capitalize text-xs rounded-full border-[hsl(237,17%,37%)]/20 text-[hsl(237,17%,37%)]">
              {material.content_type}
            </Badge>
            {material.is_featured && (
              <Star className="h-3.5 w-3.5 fill-[hsl(41,82%,52%)] text-[hsl(41,82%,52%)]" />
            )}
            {!material.is_published && isGuide && (
              <Badge variant="secondary" className="text-xs rounded-full">Draft</Badge>
            )}
          </div>
        </div>

        <h4 className="font-semibold text-[hsl(240,92%,11%)] mb-1 line-clamp-1">{material.title}</h4>
        {material.description && (
          <p className="text-sm text-[hsl(237,17%,37%)] line-clamp-2 mb-3">{material.description}</p>
        )}

        {material.duration_minutes && (
          <div className="flex items-center gap-1 text-xs text-[hsl(237,17%,37%)]/70 mb-3">
            <Clock className="h-3.5 w-3.5" />
            {material.duration_minutes} min
          </div>
        )}

        <div className="flex gap-2">
          {material.content_url && (
            <Button asChild size="sm" className="flex-1 rounded-full bg-[hsl(240,92%,11%)] text-white hover:bg-[hsl(240,92%,15%)]">
              <a href={material.content_url} target="_blank" rel="noopener noreferrer">
                <ExternalLink className="h-3.5 w-3.5 mr-1.5" />
                View
              </a>
            </Button>
          )}
          {material.content_text && !material.content_url && (
            <Button 
              variant="outline" 
              size="sm" 
              className="flex-1 rounded-full"
              onClick={() => setShowArticle(true)}
            >
              Read Article
            </Button>
          )}
        </div>

        {isGuide && (
          <div className="flex flex-wrap gap-2 pt-3 mt-3 border-t border-[hsl(237,17%,37%)]/10">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowEdit(true)}
              className="text-xs"
            >
              <Pencil className="h-3 w-3 mr-1" />
              Edit
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={togglePublished}
              className="text-xs"
            >
              {material.is_published ? "Unpublish" : "Publish"}
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={toggleFeatured}
              className="text-xs"
            >
              {material.is_featured ? "Unfeature" : "Feature"}
            </Button>
            {confirmDelete ? (
              <div className="flex gap-1 ml-auto">
                <Button variant="destructive" size="sm" className="text-xs" onClick={handleDelete}>
                  Confirm
                </Button>
                <Button variant="ghost" size="sm" className="text-xs" onClick={() => setConfirmDelete(false)}>
                  Cancel
                </Button>
              </div>
            ) : (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setConfirmDelete(true)}
                className="text-xs text-destructive hover:text-destructive ml-auto"
              >
                Delete
              </Button>
            )}
          </div>
        )}

        {/* File view/download for uploaded files */}
        {material.file_path && (
          <div className="mt-3 flex gap-2">
            {isViewableInline() && (
              <Button 
                size="sm" 
                className="flex-1 rounded-full bg-[hsl(240,92%,11%)] text-white hover:bg-[hsl(240,92%,15%)]"
                onClick={() => setShowViewer(true)}
              >
                {getMediaType() === 'video' ? <Play className="h-3.5 w-3.5 mr-1.5" /> : <Eye className="h-3.5 w-3.5 mr-1.5" />}
                {getMediaType() === 'video' ? 'Watch' : getMediaType() === 'pdf' ? 'View PDF' : 'View'}
              </Button>
            )}
            <Button asChild size="sm" variant="outline" className={`rounded-full ${isViewableInline() ? '' : 'flex-1'}`}>
              <a
                href={getFileUrl()!}
                target="_blank"
                rel="noopener noreferrer"
                download
              >
                <Download className="h-3.5 w-3.5 mr-1.5" />
                Download
              </a>
            </Button>
          </div>
        )}
      </CozyCard>

      {/* Article Reader Dialog */}

      {/* Inline Content Viewer Dialog */}
      <Dialog open={showViewer} onOpenChange={setShowViewer}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-hidden bg-[#F7F7F2] border-white/50 p-0">
          <DialogHeader className="px-6 pt-6 pb-2">
            <DialogTitle className="text-[hsl(240,92%,11%)]">{material.title}</DialogTitle>
            {material.description && (
              <DialogDescription className="text-[hsl(237,17%,37%)]">
                {material.description}
              </DialogDescription>
            )}
          </DialogHeader>
          <div className="px-6 pb-6">
            {getMediaType() === 'video' && (
              <video
                controls
                autoPlay
                className="w-full max-h-[70vh] rounded-xl bg-black"
                src={getFileUrl()!}
              >
                Your browser does not support video playback.
              </video>
            )}
            {getMediaType() === 'image' && (
              <img
                src={getFileUrl()!}
                alt={material.title}
                className="w-full max-h-[70vh] object-contain rounded-xl"
              />
            )}
            {getMediaType() === 'pdf' && (
              <iframe
                src={getFileUrl()!}
                className="w-full h-[70vh] rounded-xl border-0"
                title={material.title}
              />
            )}
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={showArticle} onOpenChange={setShowArticle}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto bg-[#F7F7F2] border-white/50">
          <DialogHeader>
            <DialogTitle className="text-[hsl(240,92%,11%)]">{material.title}</DialogTitle>
            {material.description && (
              <DialogDescription className="text-[hsl(237,17%,37%)]">
                {material.description}
              </DialogDescription>
            )}
          </DialogHeader>
          <div className="prose prose-sm max-w-none text-[hsl(237,17%,37%)] whitespace-pre-wrap">
            {material.content_text}
          </div>
        </DialogContent>
      </Dialog>

      {/* Edit Dialog */}
      <Dialog open={showEdit} onOpenChange={setShowEdit}>
        <DialogContent className="max-w-lg bg-[#F7F7F2] border-white/50">
          <DialogHeader>
            <DialogTitle className="text-[hsl(240,92%,11%)]">Edit Material</DialogTitle>
            <DialogDescription className="text-[hsl(237,17%,37%)]">
              Update this learning material
            </DialogDescription>
          </DialogHeader>
          <EditContentForm
            material={material}
            onSuccess={() => {
              setShowEdit(false);
              onRefresh();
            }}
          />
        </DialogContent>
      </Dialog>
    </>
  );
}

function AddContentForm({
  circleId,
  onSuccess,
}: {
  circleId: string;
  onSuccess: () => void;
}) {
  const { user } = useAuth();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    content_type: "video",
    content_url: "",
    content_text: "",
    duration_minutes: "",
  });

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      const MAX_FILE_SIZE_MB = 100;
      if (selectedFile.size > MAX_FILE_SIZE_MB * 1024 * 1024) {
        toast({ 
          title: "File too large", 
          description: `Maximum file size is ${MAX_FILE_SIZE_MB}MB. For larger content, consider hosting on YouTube, Google Drive, or similar and adding a link instead.`, 
          variant: "destructive",
          duration: 6000,
        });
        return;
      }
      setFile(selectedFile);
      if (!formData.title) {
        setFormData(prev => ({ ...prev, title: selectedFile.name.replace(/\.[^/.]+$/, "") }));
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    setLoading(true);
    try {
      let filePath: string | null = null;

      // Upload file if selected
      if (file) {
        const fileExt = file.name.split('.').pop();
        const fileName = `${Date.now()}-${Math.random().toString(36).substring(7)}.${fileExt}`;
        const storagePath = `${circleId}/${fileName}`;

        const { error: uploadError } = await supabase.storage
          .from('circle-library')
          .upload(storagePath, file);

        if (uploadError) throw uploadError;
        filePath = storagePath;
      }

      const { error } = await supabase.from("circle_learning_materials").insert({
        circle_id: circleId,
        created_by: user.id,
        title: formData.title,
        description: formData.description || null,
        content_type: formData.content_type,
        content_url: formData.content_url || null,
        content_text: formData.content_text || null,
        file_path: filePath,
        duration_minutes: formData.duration_minutes ? parseInt(formData.duration_minutes) : null,
        is_published: true,
      });

      if (error) throw error;

      toast({
        title: "Content Added",
        description: "Learning material has been added to your Circle",
      });

      onSuccess();
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="title" className="text-[hsl(240,92%,11%)]">Title</Label>
        <Input
          id="title"
          value={formData.title}
          onChange={(e) => setFormData({ ...formData, title: e.target.value })}
          className="rounded-xl border-[hsl(237,17%,37%)]/20"
          required
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="description" className="text-[hsl(240,92%,11%)]">Description</Label>
        <Textarea
          id="description"
          value={formData.description}
          onChange={(e) => setFormData({ ...formData, description: e.target.value })}
          rows={2}
          className="rounded-xl border-[hsl(237,17%,37%)]/20"
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="content_type" className="text-[hsl(240,92%,11%)]">Content Type</Label>
        <Select
          value={formData.content_type}
          onValueChange={(value) => setFormData({ ...formData, content_type: value })}
        >
          <SelectTrigger className="rounded-xl border-[hsl(237,17%,37%)]/20">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="video">Video</SelectItem>
            <SelectItem value="pdf">PDF Document</SelectItem>
            <SelectItem value="article">Article</SelectItem>
            <SelectItem value="link">External Link</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* File Upload */}
      <div className="space-y-2">
        <Label className="text-[hsl(240,92%,11%)]">Upload File (optional)</Label>
        <div className="border-2 border-dashed border-[hsl(237,17%,37%)]/20 rounded-xl p-4 text-center">
          <input
            type="file"
            onChange={handleFileChange}
            className="hidden"
            id="file-upload"
            accept={
              formData.content_type === 'video' ? 'video/*' :
              formData.content_type === 'pdf' ? '.pdf' :
              formData.content_type === 'article' ? '.doc,.docx,.txt,.md' :
              '.pdf,.doc,.docx,.mp4,.mp3,.jpg,.jpeg,.png,.webp'
            }
          />
          <label htmlFor="file-upload" className="cursor-pointer">
            {file ? (
              <div className="flex items-center justify-center gap-2 text-sm text-[hsl(240,92%,11%)]">
                <FileText className="h-4 w-4" />
                {file.name} ({(file.size / 1024 / 1024).toFixed(1)}MB)
              </div>
            ) : (
              <div className="flex flex-col items-center gap-2">
                <Upload className="h-6 w-6 text-[hsl(237,17%,37%)]/50" />
                <span className="text-sm text-[hsl(237,17%,37%)]">Click to upload a file (max 100MB)</span>
                <span className="text-xs text-[hsl(237,17%,37%)]/50">PDF, DOC, MP4, MP3, Images. For larger files, host externally and add a link.</span>
              </div>
            )}
          </label>
          {file && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="mt-2 text-xs text-destructive"
              onClick={() => setFile(null)}
            >
              Remove file
            </Button>
          )}
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="content_url" className="text-[hsl(240,92%,11%)]">URL (optional)</Label>
        <Input
          id="content_url"
          type="url"
          value={formData.content_url}
          onChange={(e) => setFormData({ ...formData, content_url: e.target.value })}
          placeholder="https://..."
          className="rounded-xl border-[hsl(237,17%,37%)]/20"
        />
      </div>

      {formData.content_type === "article" && (
        <div className="space-y-2">
          <Label htmlFor="content_text" className="text-[hsl(240,92%,11%)]">Article Content</Label>
          <Textarea
            id="content_text"
            value={formData.content_text}
            onChange={(e) => setFormData({ ...formData, content_text: e.target.value })}
            rows={6}
            placeholder="Write your article content here..."
            className="rounded-xl border-[hsl(237,17%,37%)]/20"
          />
        </div>
      )}

      <div className="space-y-2">
        <Label htmlFor="duration" className="text-[hsl(240,92%,11%)]">Duration (minutes)</Label>
        <Input
          id="duration"
          type="number"
          value={formData.duration_minutes}
          onChange={(e) => setFormData({ ...formData, duration_minutes: e.target.value })}
          placeholder="Optional"
          className="rounded-xl border-[hsl(237,17%,37%)]/20"
        />
      </div>

      <Button type="submit" className="w-full rounded-full bg-[hsl(41,82%,52%)] text-[#2A2209] hover:bg-[hsl(41,82%,48%)]" disabled={loading}>
        {loading && <Loader2 className="h-4 w-4 animate-spin mr-2" />}
        Add Content
      </Button>
    </form>
  );
}

function EditContentForm({
  material,
  onSuccess,
}: {
  material: LearningMaterial;
  onSuccess: () => void;
}) {
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    title: material.title,
    description: material.description || "",
    content_type: material.content_type,
    content_url: material.content_url || "",
    content_text: material.content_text || "",
    duration_minutes: material.duration_minutes?.toString() || "",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { error } = await supabase
        .from("circle_learning_materials")
        .update({
          title: formData.title,
          description: formData.description || null,
          content_type: formData.content_type,
          content_url: formData.content_url || null,
          content_text: formData.content_text || null,
          duration_minutes: formData.duration_minutes ? parseInt(formData.duration_minutes) : null,
        })
        .eq("id", material.id);

      if (error) throw error;

      toast({ title: "Updated", description: "Learning material has been updated" });
      onSuccess();
    } catch (error: any) {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="edit-title" className="text-[hsl(240,92%,11%)]">Title</Label>
        <Input
          id="edit-title"
          value={formData.title}
          onChange={(e) => setFormData({ ...formData, title: e.target.value })}
          className="rounded-xl border-[hsl(237,17%,37%)]/20"
          required
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="edit-description" className="text-[hsl(240,92%,11%)]">Description</Label>
        <Textarea
          id="edit-description"
          value={formData.description}
          onChange={(e) => setFormData({ ...formData, description: e.target.value })}
          rows={2}
          className="rounded-xl border-[hsl(237,17%,37%)]/20"
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="edit-content_type" className="text-[hsl(240,92%,11%)]">Content Type</Label>
        <Select
          value={formData.content_type}
          onValueChange={(value) => setFormData({ ...formData, content_type: value })}
        >
          <SelectTrigger className="rounded-xl border-[hsl(237,17%,37%)]/20">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="video">Video</SelectItem>
            <SelectItem value="pdf">PDF Document</SelectItem>
            <SelectItem value="article">Article</SelectItem>
            <SelectItem value="link">External Link</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <Label htmlFor="edit-content_url" className="text-[hsl(240,92%,11%)]">URL</Label>
        <Input
          id="edit-content_url"
          type="url"
          value={formData.content_url}
          onChange={(e) => setFormData({ ...formData, content_url: e.target.value })}
          placeholder="https://..."
          className="rounded-xl border-[hsl(237,17%,37%)]/20"
        />
      </div>

      {formData.content_type === "article" && (
        <div className="space-y-2">
          <Label htmlFor="edit-content_text" className="text-[hsl(240,92%,11%)]">Article Content</Label>
          <Textarea
            id="edit-content_text"
            value={formData.content_text}
            onChange={(e) => setFormData({ ...formData, content_text: e.target.value })}
            rows={6}
            className="rounded-xl border-[hsl(237,17%,37%)]/20"
          />
        </div>
      )}

      <div className="space-y-2">
        <Label htmlFor="edit-duration" className="text-[hsl(240,92%,11%)]">Duration (minutes)</Label>
        <Input
          id="edit-duration"
          type="number"
          value={formData.duration_minutes}
          onChange={(e) => setFormData({ ...formData, duration_minutes: e.target.value })}
          placeholder="Optional"
          className="rounded-xl border-[hsl(237,17%,37%)]/20"
        />
      </div>

      <Button type="submit" className="w-full rounded-full bg-[hsl(41,82%,52%)] text-[#2A2209] hover:bg-[hsl(41,82%,48%)]" disabled={loading}>
        {loading && <Loader2 className="h-4 w-4 animate-spin mr-2" />}
        Save Changes
      </Button>
    </form>
  );
}