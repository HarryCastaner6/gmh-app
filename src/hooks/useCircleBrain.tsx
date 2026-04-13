import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

export interface SmartMatchConfig {
  id: string;
  circle_id: string;
  persona_name: string;
  persona_tone: "friendly_professional" | "casual" | "formal" | "encouraging" | "direct";
  persona_description: string | null;
  custom_instructions: string | null;
  key_topics: string[];
  recommended_resources: Array<{ title: string; url: string; description?: string }>;
  glossary: Record<string, string>;
  response_style: "concise" | "balanced" | "detailed";
  encourage_member_interaction: boolean;
  auto_suggest_resources: boolean;
  proactive_engagement: boolean;
  content_guidelines: string | null;
  restricted_topics: string[];
  created_at: string;
  updated_at: string;
}

export function useSmartMatch(circleId: string | undefined) {
  const [config, setConfig] = useState<SmartMatchConfig | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    if (circleId) {
      fetchConfig();
    }
  }, [circleId]);

  const fetchConfig = async () => {
    if (!circleId) return;
    
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from("smart_match_config")
        .select("*")
        .eq("circle_id", circleId)
        .single();

      if (error && error.code !== "PGRST116") {
        throw error;
      }

      if (data) {
        // Parse JSON fields safely
        const resources = Array.isArray(data.recommended_resources) 
          ? (data.recommended_resources as unknown as Array<{ title: string; url: string; description?: string }>)
          : [];
        const glossaryData = typeof data.glossary === 'object' && data.glossary !== null 
          ? (data.glossary as unknown as Record<string, string>)
          : {};
          
        setConfig({
          id: data.id,
          circle_id: data.circle_id,
          persona_name: data.persona_name || "Scout",
          persona_tone: (data.persona_tone as SmartMatchConfig["persona_tone"]) || "friendly_professional",
          persona_description: data.persona_description,
          custom_instructions: data.custom_instructions,
          key_topics: data.key_topics || [],
          recommended_resources: resources,
          glossary: glossaryData,
          response_style: (data.response_style as SmartMatchConfig["response_style"]) || "balanced",
          encourage_member_interaction: data.encourage_member_interaction ?? true,
          auto_suggest_resources: data.auto_suggest_resources ?? true,
          proactive_engagement: data.proactive_engagement ?? false,
          content_guidelines: data.content_guidelines,
          restricted_topics: data.restricted_topics || [],
          created_at: data.created_at,
          updated_at: data.updated_at,
        });
      }
    } catch (error: any) {
      console.error("Error fetching circle brain config:", error);
      toast({
        title: "Error",
        description: "Failed to load Circle Brain configuration",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const updateConfig = async (updates: Partial<SmartMatchConfig>) => {
    if (!circleId || !config) return false;

    setSaving(true);
    try {
      const { error } = await supabase
        .from("smart_match_config")
        .update({
          ...updates,
          updated_at: new Date().toISOString(),
        })
        .eq("circle_id", circleId);

      if (error) throw error;

      setConfig(prev => prev ? { ...prev, ...updates } : null);
      
      toast({
        title: "Saved",
        description: "Circle Brain configuration updated",
      });
      
      return true;
    } catch (error: any) {
      console.error("Error updating circle brain config:", error);
      toast({
        title: "Error",
        description: error.message || "Failed to save configuration",
        variant: "destructive",
      });
      return false;
    } finally {
      setSaving(false);
    }
  };

  const addResource = async (resource: { title: string; url: string; description?: string }) => {
    if (!config) return;
    const updated = [...config.recommended_resources, resource];
    await updateConfig({ recommended_resources: updated });
  };

  const removeResource = async (index: number) => {
    if (!config) return;
    const updated = config.recommended_resources.filter((_, i) => i !== index);
    await updateConfig({ recommended_resources: updated });
  };

  const addGlossaryTerm = async (term: string, definition: string) => {
    if (!config) return;
    const updated = { ...config.glossary, [term]: definition };
    await updateConfig({ glossary: updated });
  };

  const removeGlossaryTerm = async (term: string) => {
    if (!config) return;
    const updated = { ...config.glossary };
    delete updated[term];
    await updateConfig({ glossary: updated });
  };

  const addKeyTopic = async (topic: string) => {
    if (!config) return;
    if (!config.key_topics.includes(topic)) {
      const updated = [...config.key_topics, topic];
      await updateConfig({ key_topics: updated });
    }
  };

  const removeKeyTopic = async (topic: string) => {
    if (!config) return;
    const updated = config.key_topics.filter(t => t !== topic);
    await updateConfig({ key_topics: updated });
  };

  const addRestrictedTopic = async (topic: string) => {
    if (!config) return;
    if (!config.restricted_topics.includes(topic)) {
      const updated = [...config.restricted_topics, topic];
      await updateConfig({ restricted_topics: updated });
    }
  };

  const removeRestrictedTopic = async (topic: string) => {
    if (!config) return;
    const updated = config.restricted_topics.filter(t => t !== topic);
    await updateConfig({ restricted_topics: updated });
  };

  return {
    config,
    loading,
    saving,
    updateConfig,
    addResource,
    removeResource,
    addGlossaryTerm,
    removeGlossaryTerm,
    addKeyTopic,
    removeKeyTopic,
    addRestrictedTopic,
    removeRestrictedTopic,
    refetch: fetchConfig,
  };
}
