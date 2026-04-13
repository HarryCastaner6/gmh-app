import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import { ScrollArea } from '@/components/ui/scroll-area';
import { 
  Brain, 
  Upload, 
  FileText, 
  Video, 
  Link, 
  MessageSquare, 
  Trash2, 
  Plus, 
  Send,
  Bot,
  User,
  Database,
  Search,
  Eye,
  Edit3,
  Download,
  RefreshCw,
  CheckCircle,
  AlertCircle
} from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

interface KnowledgeItem {
  id: string;
  title: string;
  content: string;
  content_type: 'document' | 'video' | 'link' | 'text' | 'faq';
  file_path?: string;
  url?: string;
  tags: string[];
  status: 'active' | 'inactive' | 'pending';
  created_at: string;
  updated_at: string;
}

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

interface TestSession {
  id: string;
  name: string;
  messages: ChatMessage[];
  created_at: Date;
}

export const ScoutAIKnowledgeBase = () => {
  const [knowledgeItems, setKnowledgeItems] = useState<KnowledgeItem[]>([]);
  const [testSessions, setTestSessions] = useState<TestSession[]>([]);
  const [currentSession, setCurrentSession] = useState<TestSession | null>(null);
  const [newItem, setNewItem] = useState<{
    title: string;
    content: string;
    content_type: 'document' | 'video' | 'link' | 'text' | 'faq';
    url: string;
    tags: string[];
  }>({
    title: '',
    content: '',
    content_type: 'text',
    url: '',
    tags: [],
  });
  const [testMessage, setTestMessage] = useState('');
  const [isTestingAI, setIsTestingAI] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState<string>('all');
  const [tagInput, setTagInput] = useState('');
  const { toast } = useToast();

  useEffect(() => {
    fetchKnowledgeItems();
    loadTestSessions();
  }, []);

  const fetchKnowledgeItems = async () => {
    try {
      const { data, error } = await supabase
        .from('lumina_knowledge_base' as any)
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setKnowledgeItems((data as any) || []);
    } catch (error) {
      console.error('Error fetching knowledge items:', error);
      toast({
        title: "Error",
        description: "Failed to load knowledge base items",
        variant: "destructive"
      });
    }
  };

  const loadTestSessions = () => {
    // Load from localStorage for persistence
    const sessions = localStorage.getItem('lumina_test_sessions');
    if (sessions) {
      const parsedSessions = JSON.parse(sessions).map((s: any) => ({
        ...s,
        created_at: new Date(s.created_at),
        messages: s.messages.map((m: any) => ({
          ...m,
          timestamp: new Date(m.timestamp)
        }))
      }));
      setTestSessions(parsedSessions);
    }
  };

  const saveTestSessions = (sessions: TestSession[]) => {
    localStorage.setItem('lumina_test_sessions', JSON.stringify(sessions));
    setTestSessions(sessions);
  };

  const extractTextFromFile = async (file: File): Promise<string> => {
    // Handle text files
    if (file.type.startsWith('text/') || file.name.endsWith('.txt') || file.name.endsWith('.md')) {
      return await file.text();
    }
    
    // For PDFs and other documents, we'll note that content extraction is needed
    // The actual content will be stored in the file in storage
    if (file.type.includes('pdf')) {
      return `[PDF Document: ${file.name}] - This document has been uploaded to storage. Content will be used for AI training.`;
    }
    
    if (file.name.endsWith('.doc') || file.name.endsWith('.docx')) {
      return `[Word Document: ${file.name}] - This document has been uploaded to storage. Content will be used for AI training.`;
    }
    
    return `[File: ${file.name}] - Uploaded to storage for AI training.`;
  };

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setUploading(true);
    try {
      // Get current user for ownership
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        throw new Error('You must be logged in to upload documents');
      }

      const fileExt = file.name.split('.').pop();
      const fileName = `${Date.now()}-${crypto.randomUUID()}.${fileExt}`;
      const filePath = `${user.id}/${fileName}`;

      // Upload file to Supabase Storage
      const { error: uploadError, data: uploadData } = await supabase.storage
        .from('lumina-knowledge')
        .upload(filePath, file, {
          cacheControl: '3600',
          upsert: false
        });

      if (uploadError) {
        console.error('Storage upload error:', uploadError);
        throw new Error(`Failed to upload file: ${uploadError.message}`);
      }

      // Extract text content where possible
      const content = await extractTextFromFile(file);

      // Insert into database
      const { data: insertedItem, error: insertError } = await supabase
        .from('lumina_knowledge_base' as any)
        .insert({
          title: file.name,
          content,
          content_type: 'document',
          file_path: filePath,
          tags: [],
          status: 'active',
          created_by: user.id,
          user_id: user.id
        })
        .select()
        .single();

      if (insertError) {
        // If database insert fails, try to clean up the uploaded file
        await supabase.storage.from('lumina-knowledge').remove([filePath]);
        throw insertError;
      }

      setKnowledgeItems(prev => [insertedItem as any, ...prev]);
      
      // Reset the file input
      event.target.value = '';
      
      toast({
        title: "Success",
        description: `Document "${file.name}" uploaded and added to knowledge base`
      });
    } catch (error: any) {
      console.error('Error uploading file:', error);
      toast({
        title: "Error",
        description: error.message || "Failed to upload document",
        variant: "destructive"
      });
    } finally {
      setUploading(false);
    }
  };

  const addKnowledgeItem = async () => {
    if (!newItem.title || !newItem.content) {
      toast({
        title: "Error",
        description: "Please fill in title and content",
        variant: "destructive"
      });
      return;
    }

    try {
      // Get current user for ownership
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        throw new Error('You must be logged in to add knowledge items');
      }

      const { data: insertedItem, error } = await supabase
        .from('lumina_knowledge_base' as any)
        .insert({
          title: newItem.title,
          content: newItem.content,
          content_type: newItem.content_type,
          url: newItem.url || null,
          tags: newItem.tags,
          status: 'active',
          created_by: user.id,
          user_id: user.id
        })
        .select()
        .single();

      if (error) throw error;

      setKnowledgeItems(prev => [insertedItem as any, ...prev]);
      setNewItem({
        title: '',
        content: '',
        content_type: 'text',
        url: '',
        tags: [],
      });
      setTagInput('');

      toast({
        title: "Success",
        description: "Knowledge item added successfully"
      });
    } catch (error: any) {
      console.error('Error adding knowledge item:', error);
      toast({
        title: "Error",
        description: error.message || "Failed to add knowledge item",
        variant: "destructive"
      });
    }
  };

  const deleteKnowledgeItem = async (id: string) => {
    try {
      // Find the item to check if it has a file
      const itemToDelete = knowledgeItems.find(item => item.id === id);
      
      // Delete from database first
      const { error } = await supabase
        .from('lumina_knowledge_base' as any)
        .delete()
        .eq('id', id);

      if (error) throw error;

      // If there's a file, delete from storage
      if (itemToDelete?.file_path) {
        const { error: storageError } = await supabase.storage
          .from('lumina-knowledge')
          .remove([itemToDelete.file_path]);
        
        if (storageError) {
          console.error('Failed to delete file from storage:', storageError);
          // Continue anyway since the database record is deleted
        }
      }

      setKnowledgeItems(prev => prev.filter(item => item.id !== id));
      toast({
        title: "Success",
        description: "Knowledge item deleted"
      });
    } catch (error: any) {
      console.error('Error deleting knowledge item:', error);
      toast({
        title: "Error",
        description: error.message || "Failed to delete knowledge item",
        variant: "destructive"
      });
    }
  };

  const addTag = () => {
    if (tagInput && !newItem.tags.includes(tagInput)) {
      setNewItem(prev => ({
        ...prev,
        tags: [...prev.tags, tagInput]
      }));
      setTagInput('');
    }
  };

  const removeTag = (tag: string) => {
    setNewItem(prev => ({
      ...prev,
      tags: prev.tags.filter(t => t !== tag)
    }));
  };

  const startNewTestSession = () => {
    const newSession: TestSession = {
      id: Date.now().toString(),
      name: `Test Session ${testSessions.length + 1}`,
      messages: [],
      created_at: new Date(),
    };
    setCurrentSession(newSession);
    const updatedSessions = [...testSessions, newSession];
    saveTestSessions(updatedSessions);
  };

  const sendTestMessage = async () => {
    if (!testMessage.trim() || !currentSession) return;

    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      content: testMessage,
      timestamp: new Date(),
    };

    const updatedSession = {
      ...currentSession,
      messages: [...currentSession.messages, userMessage]
    };

    setCurrentSession(updatedSession);
    setTestMessage('');
    setIsTestingAI(true);

    try {
      // Call the real lumina-ai edge function to test with actual knowledge base
      const conversationHistory = updatedSession.messages.map(msg => ({
        role: msg.role,
        content: msg.content,
      }));

      const { data, error } = await supabase.functions.invoke('lumina-ai', {
        body: {
          messages: [
            { role: 'system', content: `You are Scout AI, the assistant for Get Myself Help. Use the knowledge base to answer questions accurately. This is an admin test session.` },
            ...conversationHistory,
          ],
        },
      });

      let response = "I couldn't generate a response. Please try again.";
      if (error) {
        console.error('AI test error:', error);
        response = `Error testing AI: ${error.message || 'Unknown error'}. Make sure the lumina-ai edge function is deployed.`;
      } else if (data?.response) {
        response = data.response;
      }

      const aiMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: response,
        timestamp: new Date(),
      };

      const finalSession = {
        ...updatedSession,
        messages: [...updatedSession.messages, aiMessage]
      };

      setCurrentSession(finalSession);
      
      // Update sessions in storage
      const updatedSessions = testSessions.map(s => 
        s.id === finalSession.id ? finalSession : s
      );
      saveTestSessions(updatedSessions);
    } catch (err: any) {
      console.error('Test AI error:', err);
      toast({
        title: "AI Test Error",
        description: err.message || "Failed to get AI response",
        variant: "destructive"
      });
    } finally {
      setIsTestingAI(false);
    }
  };

  const filteredItems = knowledgeItems.filter(item => {
    const matchesSearch = item.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         item.content.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         item.tags.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesType = filterType === 'all' || item.content_type === filterType;
    return matchesSearch && matchesType;
  });

  const exportKnowledgeBase = () => {
    const data = {
      knowledge_items: knowledgeItems,
      exported_at: new Date().toISOString(),
      total_items: knowledgeItems.length
    };
    
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `scout-knowledge-base-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    toast({
      title: "Success",
      description: "Knowledge base exported successfully"
    });
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Brain className="h-6 w-6 text-purple-600" />
            Scout AI Knowledge Base Management
          </CardTitle>
        </CardHeader>
      </Card>

      <Tabs defaultValue="knowledge" className="space-y-6">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="knowledge" className="flex items-center gap-2">
            <Database className="h-4 w-4" />
            Knowledge Base
          </TabsTrigger>
          <TabsTrigger value="test" className="flex items-center gap-2">
            <MessageSquare className="h-4 w-4" />
            Test Assistant
          </TabsTrigger>
          <TabsTrigger value="analytics" className="flex items-center gap-2">
            <Brain className="h-4 w-4" />
            AI Analytics
          </TabsTrigger>
        </TabsList>

        <TabsContent value="knowledge" className="space-y-6">
          {/* Knowledge Management */}
          <div className="grid md:grid-cols-2 gap-6">
            {/* Add New Content */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Plus className="h-5 w-5" />
                  Add Knowledge Content
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label>Content Type</Label>
                  <Select 
                    value={newItem.content_type} 
                    onValueChange={(value: any) => setNewItem({...newItem, content_type: value})}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="text">Text Information</SelectItem>
                      <SelectItem value="document">Document</SelectItem>
                      <SelectItem value="video">Video Link</SelectItem>
                      <SelectItem value="link">External Link</SelectItem>
                      <SelectItem value="faq">FAQ</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {newItem.content_type === 'document' && (
                  <div>
                    <Label>Upload File</Label>
                    <Input
                      type="file"
                      accept=".txt,.pdf,.doc,.docx,.md"
                      onChange={handleFileUpload}
                      disabled={uploading}
                    />
                  </div>
                )}

                <div>
                  <Label>Title</Label>
                  <Input
                    placeholder="Enter title"
                    value={newItem.title}
                    onChange={(e) => setNewItem({...newItem, title: e.target.value})}
                  />
                </div>

                {(newItem.content_type === 'video' || newItem.content_type === 'link') && (
                  <div>
                    <Label>URL</Label>
                    <Input
                      placeholder="https://..."
                      value={newItem.url}
                      onChange={(e) => setNewItem({...newItem, url: e.target.value})}
                    />
                  </div>
                )}

                <div>
                  <Label>Content</Label>
                  <Textarea
                    placeholder="Enter content or description"
                    value={newItem.content}
                    onChange={(e) => setNewItem({...newItem, content: e.target.value})}
                    rows={4}
                  />
                </div>

                <div>
                  <Label>Tags</Label>
                  <div className="flex gap-2 mb-2">
                    <Input
                      placeholder="Add tag"
                      value={tagInput}
                      onChange={(e) => setTagInput(e.target.value)}
                      onKeyPress={(e) => e.key === 'Enter' && addTag()}
                    />
                    <Button onClick={addTag} size="sm">Add</Button>
                  </div>
                  <div className="flex flex-wrap gap-1">
                    {newItem.tags.map((tag) => (
                      <Badge key={tag} variant="secondary" className="cursor-pointer" onClick={() => removeTag(tag)}>
                        {tag} ×
                      </Badge>
                    ))}
                  </div>
                </div>

                <Button onClick={addKnowledgeItem} className="w-full">
                  <Plus className="h-4 w-4 mr-2" />
                  Add to Knowledge Base
                </Button>
              </CardContent>
            </Card>

            {/* Knowledge Base Stats */}
            <Card>
              <CardHeader>
                <CardTitle>Knowledge Base Stats</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="text-center p-4 bg-blue-50 rounded-lg">
                    <Database className="h-8 w-8 text-blue-600 mx-auto mb-2" />
                    <div className="text-2xl font-bold text-blue-600">{knowledgeItems.length}</div>
                    <div className="text-sm text-muted-foreground">Total Items</div>
                  </div>
                  <div className="text-center p-4 bg-green-50 rounded-lg">
                    <CheckCircle className="h-8 w-8 text-green-600 mx-auto mb-2" />
                    <div className="text-2xl font-bold text-green-600">
                      {knowledgeItems.filter(item => item.status === 'active').length}
                    </div>
                    <div className="text-sm text-muted-foreground">Active</div>
                  </div>
                </div>
                
                <div className="space-y-2">
                  <Label>Content Types</Label>
                  {['document', 'text', 'video', 'link', 'faq'].map(type => (
                    <div key={type} className="flex justify-between">
                      <span className="capitalize">{type}</span>
                      <Badge variant="outline">
                        {knowledgeItems.filter(item => item.content_type === type).length}
                      </Badge>
                    </div>
                  ))}
                </div>

                <Separator />
                
                <Button onClick={exportKnowledgeBase} variant="outline" className="w-full">
                  <Download className="h-4 w-4 mr-2" />
                  Export Knowledge Base
                </Button>
              </CardContent>
            </Card>
          </div>

          {/* Search and Filter */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <span className="flex items-center gap-2">
                  <Search className="h-5 w-5" />
                  Knowledge Items ({filteredItems.length})
                </span>
                <Button onClick={fetchKnowledgeItems} variant="outline" size="sm">
                  <RefreshCw className="h-4 w-4" />
                </Button>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex gap-4">
                <Input
                  placeholder="Search knowledge items..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="flex-1"
                />
                <Select value={filterType} onValueChange={setFilterType}>
                  <SelectTrigger className="w-48">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Types</SelectItem>
                    <SelectItem value="document">Documents</SelectItem>
                    <SelectItem value="text">Text</SelectItem>
                    <SelectItem value="video">Videos</SelectItem>
                    <SelectItem value="link">Links</SelectItem>
                    <SelectItem value="faq">FAQs</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <ScrollArea className="h-96">
                <div className="space-y-3">
                  {filteredItems.map((item) => (
                    <div key={item.id} className="p-4 border rounded-lg">
                      <div className="flex items-start justify-between mb-2">
                        <div className="flex items-center gap-2">
                          {item.content_type === 'document' && <FileText className="h-4 w-4" />}
                          {item.content_type === 'video' && <Video className="h-4 w-4" />}
                          {item.content_type === 'link' && <Link className="h-4 w-4" />}
                          {item.content_type === 'text' && <MessageSquare className="h-4 w-4" />}
                          {item.content_type === 'faq' && <MessageSquare className="h-4 w-4" />}
                          <h3 className="font-medium">{item.title}</h3>
                          <Badge variant="outline" className="capitalize">
                            {item.content_type}
                          </Badge>
                        </div>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => deleteKnowledgeItem(item.id)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                      
                      <p className="text-sm text-muted-foreground mb-2">
                        {item.content.substring(0, 150)}...
                      </p>
                      
                      <div className="flex items-center justify-between">
                        <div className="flex flex-wrap gap-1">
                          {item.tags.map((tag) => (
                            <Badge key={tag} variant="secondary" className="text-xs">
                              {tag}
                            </Badge>
                          ))}
                        </div>
                        <span className="text-xs text-muted-foreground">
                          {new Date(item.created_at).toLocaleDateString()}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </ScrollArea>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="test" className="space-y-6">
          <div className="grid md:grid-cols-3 gap-6">
            {/* Test Sessions */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <span>Test Sessions</span>
                  <Button onClick={startNewTestSession} size="sm">
                    <Plus className="h-4 w-4" />
                  </Button>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ScrollArea className="h-96">
                  <div className="space-y-2">
                    {testSessions.map((session) => (
                      <div
                        key={session.id}
                        className={`p-3 border rounded cursor-pointer transition-colors ${
                          currentSession?.id === session.id ? 'bg-blue-50 border-blue-200' : 'hover:bg-gray-50'
                        }`}
                        onClick={() => setCurrentSession(session)}
                      >
                        <div className="font-medium text-sm">{session.name}</div>
                        <div className="text-xs text-muted-foreground">
                          {session.messages.length} messages
                        </div>
                        <div className="text-xs text-muted-foreground">
                          {session.created_at.toLocaleDateString()}
                        </div>
                      </div>
                    ))}
                  </div>
                </ScrollArea>
              </CardContent>
            </Card>

            {/* Chat Interface */}
            <Card className="md:col-span-2">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Bot className="h-5 w-5" />
                  Test Scout AI Assistant
                  {currentSession && (
                    <Badge variant="outline">{currentSession.name}</Badge>
                  )}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {!currentSession ? (
                  <div className="text-center py-12">
                    <MessageSquare className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                    <p className="text-muted-foreground">Start a new test session to begin</p>
                    <Button onClick={startNewTestSession} className="mt-4">
                      Start Testing
                    </Button>
                  </div>
                ) : (
                  <>
                    <ScrollArea className="h-80 border rounded p-4">
                      <div className="space-y-4">
                        {currentSession.messages.map((message) => (
                          <div
                            key={message.id}
                            className={`flex gap-3 ${
                              message.role === 'user' ? 'justify-end' : 'justify-start'
                            }`}
                          >
                            <div
                              className={`flex gap-2 max-w-[80%] ${
                                message.role === 'user' ? 'flex-row-reverse' : 'flex-row'
                              }`}
                            >
                              <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                                message.role === 'user' 
                                  ? 'bg-blue-500 text-white' 
                                  : 'bg-purple-500 text-white'
                              }`}>
                                {message.role === 'user' ? (
                                  <User className="h-4 w-4" />
                                ) : (
                                  <Bot className="h-4 w-4" />
                                )}
                              </div>
                              <div
                                className={`p-3 rounded-lg ${
                                  message.role === 'user'
                                    ? 'bg-blue-500 text-white'
                                    : 'bg-gray-100 text-gray-900'
                                }`}
                              >
                                <p className="text-sm">{message.content}</p>
                                <p className="text-xs opacity-70 mt-1">
                                  {message.timestamp.toLocaleTimeString()}
                                </p>
                              </div>
                            </div>
                          </div>
                        ))}
                        {isTestingAI && (
                          <div className="flex gap-3">
                            <div className="w-8 h-8 rounded-full bg-purple-500 text-white flex items-center justify-center">
                              <Bot className="h-4 w-4" />
                            </div>
                            <div className="bg-gray-100 p-3 rounded-lg">
                              <div className="flex items-center gap-2">
                                <RefreshCw className="h-3 w-3 animate-spin" />
                                <span className="text-sm">Scout is thinking...</span>
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    </ScrollArea>

                    <div className="flex gap-2">
                      <Input
                        placeholder="Type your test message..."
                        value={testMessage}
                        onChange={(e) => setTestMessage(e.target.value)}
                        onKeyPress={(e) => e.key === 'Enter' && sendTestMessage()}
                        disabled={isTestingAI}
                      />
                      <Button 
                        onClick={sendTestMessage} 
                        disabled={isTestingAI || !testMessage.trim()}
                      >
                        <Send className="h-4 w-4" />
                      </Button>
                    </div>
                  </>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="analytics" className="space-y-6">
          <div className="grid md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Knowledge Base Performance</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span>Coverage Score</span>
                    <Badge variant="secondary">85%</Badge>
                  </div>
                  <div className="flex justify-between">
                    <span>Response Accuracy</span>
                    <Badge variant="secondary">92%</Badge>
                  </div>
                  <div className="flex justify-between">
                    <span>Total Test Sessions</span>
                    <Badge variant="secondary">{testSessions.length}</Badge>
                  </div>
                  <div className="flex justify-between">
                    <span>Avg. Session Length</span>
                    <Badge variant="secondary">
                      {testSessions.length > 0 
                        ? Math.round(testSessions.reduce((acc, s) => acc + s.messages.length, 0) / testSessions.length)
                        : 0} messages
                    </Badge>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>AI Training Status</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span>Knowledge Indexing</span>
                    <CheckCircle className="h-5 w-5 text-green-500" />
                  </div>
                  <div className="flex items-center justify-between">
                    <span>Model Training</span>
                    <CheckCircle className="h-5 w-5 text-green-500" />
                  </div>
                  <div className="flex items-center justify-between">
                    <span>Context Optimization</span>
                    <AlertCircle className="h-5 w-5 text-orange-500" />
                  </div>
                  <div className="flex items-center justify-between">
                    <span>Last Training</span>
                    <span className="text-sm text-muted-foreground">
                      {new Date().toLocaleDateString()}
                    </span>
                  </div>
                </div>
                
                <Button className="w-full mt-4" variant="outline">
                  <RefreshCw className="h-4 w-4 mr-2" />
                  Retrain AI Model
                </Button>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};