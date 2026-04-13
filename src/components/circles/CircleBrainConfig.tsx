import { useState } from "react";
import { useSmartMatch } from "@/hooks/useSmartMatch";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Brain, MessageSquare, Book, Shield, Sparkles, X, Plus, Loader2 } from "lucide-react";

interface SmartMatchConfigProps {
  circleId: string;
}

export function SmartMatchConfig({ circleId }: SmartMatchConfigProps) {
  const { config, loading, saving, updateConfig, addResource, removeResource, addGlossaryTerm, removeGlossaryTerm, addKeyTopic, removeKeyTopic, addRestrictedTopic, removeRestrictedTopic } = useSmartMatch(circleId);

  const [newTopic, setNewTopic] = useState("");
  const [newRestrictedTopic, setNewRestrictedTopic] = useState("");
  const [newResource, setNewResource] = useState({ title: "", url: "", description: "" });
  const [newTerm, setNewTerm] = useState("");
  const [newDefinition, setNewDefinition] = useState("");

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!config) {
    return (
      <Card>
        <CardContent className="p-8 text-center">
          <p className="text-muted-foreground">Circle Brain configuration not found</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Brain className="h-5 w-5 text-primary" />
            Circle Brain Configuration
          </CardTitle>
          <CardDescription>
            Customize how Scout AI behaves and responds within your Circle
          </CardDescription>
        </CardHeader>
      </Card>

      <Tabs defaultValue="persona" className="space-y-4">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="persona" className="flex items-center gap-2">
            <Sparkles className="h-4 w-4" />
            Persona
          </TabsTrigger>
          <TabsTrigger value="knowledge" className="flex items-center gap-2">
            <Book className="h-4 w-4" />
            Knowledge
          </TabsTrigger>
          <TabsTrigger value="behavior" className="flex items-center gap-2">
            <MessageSquare className="h-4 w-4" />
            Behavior
          </TabsTrigger>
          <TabsTrigger value="moderation" className="flex items-center gap-2">
            <Shield className="h-4 w-4" />
            Moderation
          </TabsTrigger>
        </TabsList>

        {/* Persona Tab */}
        <TabsContent value="persona">
          <Card>
            <CardHeader>
              <CardTitle>AI Persona</CardTitle>
              <CardDescription>Define how Scout presents itself in your Circle</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="persona_name">Persona Name</Label>
                  <Input
                    id="persona_name"
                    value={config.persona_name}
                    onChange={(e) => updateConfig({ persona_name: e.target.value })}
                    placeholder="Scout"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="persona_tone">Communication Tone</Label>
                  <Select
                    value={config.persona_tone}
                    onValueChange={(value: any) => updateConfig({ persona_tone: value })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="friendly_professional">Friendly Professional</SelectItem>
                      <SelectItem value="casual">Casual & Relaxed</SelectItem>
                      <SelectItem value="formal">Formal & Polished</SelectItem>
                      <SelectItem value="encouraging">Encouraging & Motivational</SelectItem>
                      <SelectItem value="direct">Direct & Action-Oriented</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="persona_description">Persona Description</Label>
                <Textarea
                  id="persona_description"
                  value={config.persona_description || ""}
                  onChange={(e) => updateConfig({ persona_description: e.target.value })}
                  placeholder="Describe the AI's personality, expertise, or character..."
                  rows={3}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="response_style">Response Style</Label>
                <Select
                  value={config.response_style}
                  onValueChange={(value: any) => updateConfig({ response_style: value })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="concise">Concise (1-2 paragraphs)</SelectItem>
                    <SelectItem value="balanced">Balanced (2-3 paragraphs)</SelectItem>
                    <SelectItem value="detailed">Detailed (comprehensive)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Knowledge Tab */}
        <TabsContent value="knowledge">
          <div className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Key Topics</CardTitle>
                <CardDescription>Primary focus areas for your Circle</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex flex-wrap gap-2">
                  {config.key_topics.map((topic) => (
                    <Badge key={topic} variant="secondary" className="flex items-center gap-1">
                      {topic}
                      <X
                        className="h-3 w-3 cursor-pointer"
                        onClick={() => removeKeyTopic(topic)}
                      />
                    </Badge>
                  ))}
                </div>
                <div className="flex gap-2">
                  <Input
                    value={newTopic}
                    onChange={(e) => setNewTopic(e.target.value)}
                    placeholder="Add a topic..."
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && newTopic.trim()) {
                        addKeyTopic(newTopic.trim());
                        setNewTopic("");
                      }
                    }}
                  />
                  <Button
                    size="sm"
                    onClick={() => {
                      if (newTopic.trim()) {
                        addKeyTopic(newTopic.trim());
                        setNewTopic("");
                      }
                    }}
                  >
                    <Plus className="h-4 w-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Custom Instructions</CardTitle>
                <CardDescription>Special instructions for the AI about your Circle</CardDescription>
              </CardHeader>
              <CardContent>
                <Textarea
                  value={config.custom_instructions || ""}
                  onChange={(e) => updateConfig({ custom_instructions: e.target.value })}
                  placeholder="E.g., 'Always reference our 5-step framework when answering questions about strategy...'"
                  rows={4}
                />
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Recommended Resources</CardTitle>
                <CardDescription>Links the AI can suggest to members</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {config.recommended_resources.map((resource, index) => (
                  <div key={index} className="flex items-center justify-between p-2 rounded border bg-muted/30">
                    <div>
                      <p className="font-medium">{resource.title}</p>
                      <p className="text-sm text-muted-foreground">{resource.url}</p>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => removeResource(index)}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
                <div className="space-y-2 p-3 rounded border bg-muted/20">
                  <Input
                    value={newResource.title}
                    onChange={(e) => setNewResource({ ...newResource, title: e.target.value })}
                    placeholder="Resource title"
                  />
                  <Input
                    value={newResource.url}
                    onChange={(e) => setNewResource({ ...newResource, url: e.target.value })}
                    placeholder="URL"
                  />
                  <Button
                    size="sm"
                    onClick={() => {
                      if (newResource.title && newResource.url) {
                        addResource(newResource);
                        setNewResource({ title: "", url: "", description: "" });
                      }
                    }}
                  >
                    Add Resource
                  </Button>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Glossary</CardTitle>
                <CardDescription>Define Circle-specific terminology</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {Object.entries(config.glossary).map(([term, definition]) => (
                  <div key={term} className="flex items-start justify-between p-2 rounded border bg-muted/30">
                    <div>
                      <p className="font-medium">{term}</p>
                      <p className="text-sm text-muted-foreground">{definition}</p>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => removeGlossaryTerm(term)}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
                <div className="space-y-2 p-3 rounded border bg-muted/20">
                  <Input
                    value={newTerm}
                    onChange={(e) => setNewTerm(e.target.value)}
                    placeholder="Term"
                  />
                  <Textarea
                    value={newDefinition}
                    onChange={(e) => setNewDefinition(e.target.value)}
                    placeholder="Definition"
                    rows={2}
                  />
                  <Button
                    size="sm"
                    onClick={() => {
                      if (newTerm && newDefinition) {
                        addGlossaryTerm(newTerm, newDefinition);
                        setNewTerm("");
                        setNewDefinition("");
                      }
                    }}
                  >
                    Add Term
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Behavior Tab */}
        <TabsContent value="behavior">
          <Card>
            <CardHeader>
              <CardTitle>AI Behavior Settings</CardTitle>
              <CardDescription>Control how Scout interacts with Circle members</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>Encourage Member Interaction</Label>
                  <p className="text-sm text-muted-foreground">
                    AI will ask follow-up questions and encourage discussion
                  </p>
                </div>
                <Switch
                  checked={config.encourage_member_interaction}
                  onCheckedChange={(checked) => updateConfig({ encourage_member_interaction: checked })}
                />
              </div>

              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>Auto-Suggest Resources</Label>
                  <p className="text-sm text-muted-foreground">
                    AI will recommend relevant resources from your list
                  </p>
                </div>
                <Switch
                  checked={config.auto_suggest_resources}
                  onCheckedChange={(checked) => updateConfig({ auto_suggest_resources: checked })}
                />
              </div>

              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>Proactive Engagement</Label>
                  <p className="text-sm text-muted-foreground">
                    AI can initiate conversations (coming soon)
                  </p>
                </div>
                <Switch
                  checked={config.proactive_engagement}
                  onCheckedChange={(checked) => updateConfig({ proactive_engagement: checked })}
                  disabled
                />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Moderation Tab */}
        <TabsContent value="moderation">
          <div className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Content Guidelines</CardTitle>
                <CardDescription>Guidelines for AI responses in your Circle</CardDescription>
              </CardHeader>
              <CardContent>
                <Textarea
                  value={config.content_guidelines || ""}
                  onChange={(e) => updateConfig({ content_guidelines: e.target.value })}
                  placeholder="E.g., 'Always recommend consulting a professional for legal/medical advice...'"
                  rows={4}
                />
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Restricted Topics</CardTitle>
                <CardDescription>Topics the AI should avoid or redirect</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex flex-wrap gap-2">
                  {config.restricted_topics.map((topic) => (
                    <Badge key={topic} variant="destructive" className="flex items-center gap-1">
                      {topic}
                      <X
                        className="h-3 w-3 cursor-pointer"
                        onClick={() => removeRestrictedTopic(topic)}
                      />
                    </Badge>
                  ))}
                </div>
                <div className="flex gap-2">
                  <Input
                    value={newRestrictedTopic}
                    onChange={(e) => setNewRestrictedTopic(e.target.value)}
                    placeholder="Add a restricted topic..."
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && newRestrictedTopic.trim()) {
                        addRestrictedTopic(newRestrictedTopic.trim());
                        setNewRestrictedTopic("");
                      }
                    }}
                  />
                  <Button
                    size="sm"
                    variant="destructive"
                    onClick={() => {
                      if (newRestrictedTopic.trim()) {
                        addRestrictedTopic(newRestrictedTopic.trim());
                        setNewRestrictedTopic("");
                      }
                    }}
                  >
                    <Plus className="h-4 w-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>

      {saving && (
        <div className="fixed bottom-4 right-4 bg-primary text-primary-foreground px-4 py-2 rounded-lg flex items-center gap-2">
          <Loader2 className="h-4 w-4 animate-spin" />
          Saving...
        </div>
      )}
    </div>
  );
}
