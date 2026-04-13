import { useState, useEffect, useRef } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Loader2, Sparkles, X, Plus, Search } from 'lucide-react';
import { useSmartTags, SmartTag } from '@/hooks/useSmartTags';
import { cn } from '@/lib/utils';

interface SmartTagInputProps {
  entityType: 'profile' | 'circle' | 'content' | 'event';
  entityId?: string;
  description: string;
  onTagsChange?: (tags: SmartTag[]) => void;
  className?: string;
  maxTags?: number;
}

export function SmartTagInput({
  entityType,
  entityId,
  description,
  onTagsChange,
  className,
  maxTags = 10,
}: SmartTagInputProps) {
  const {
    tags,
    suggestedTags,
    loading,
    error,
    setTags,
    fetchEntityTags,
    generateTags,
    addCustomTag,
    acceptTag,
    removeTag,
    searchTags,
    clearError,
  } = useSmartTags({ entityType, entityId });

  const [customInput, setCustomInput] = useState('');
  const [searchResults, setSearchResults] = useState<SmartTag[]>([]);
  const [showSearch, setShowSearch] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);

  // Notify parent of tag changes
  useEffect(() => {
    onTagsChange?.(tags);
  }, [tags, onTagsChange]);

  // Load existing tags from DB when entityId is available
  useEffect(() => {
    if (entityId) {
      fetchEntityTags();
    }
  }, [entityId, fetchEntityTags]);

  // Handle click outside search dropdown
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setShowSearch(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleGenerateTags = async () => {
    if (description.length < 10) {
      return;
    }
    await generateTags(description);
  };

  const handleSearchInput = async (value: string) => {
    setCustomInput(value);
    if (value.length >= 2) {
      const results = await searchTags(value);
      setSearchResults(results.filter(r => !tags.some(t => t.id === r.id)));
      setShowSearch(true);
    } else {
      setSearchResults([]);
      setShowSearch(false);
    }
  };

  const handleAddCustom = async () => {
    if (customInput.trim().length >= 2 && tags.length < maxTags) {
      await addCustomTag(customInput.trim());
      setCustomInput('');
      setShowSearch(false);
    }
  };

  const handleSelectSearchResult = async (tag: SmartTag) => {
    if (tags.length < maxTags) {
      await acceptTag(tag);
      setCustomInput('');
      setShowSearch(false);
    }
  };

  const getCategoryColor = (category: string) => {
    const colors: Record<string, string> = {
      'Career & Business': 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200',
      'Personal Growth': 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200',
      'Technology': 'bg-cyan-100 text-cyan-800 dark:bg-cyan-900 dark:text-cyan-200',
      'Creative': 'bg-pink-100 text-pink-800 dark:bg-pink-900 dark:text-pink-200',
      'Finance': 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200',
      'Relationships': 'bg-rose-100 text-rose-800 dark:bg-rose-900 dark:text-rose-200',
      'Health & Wellness': 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900 dark:text-emerald-200',
      'Spirituality': 'bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-200',
      'Education': 'bg-indigo-100 text-indigo-800 dark:bg-indigo-900 dark:text-indigo-200',
      'Life Transitions': 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200',
    };
    return colors[category] || 'bg-muted text-muted-foreground';
  };

  return (
    <div className={cn('space-y-4', className)}>
      {/* AI Generate Button */}
      <div className="flex items-center gap-2">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={handleGenerateTags}
          disabled={loading || description.length < 10}
          className="gap-2"
        >
          {loading ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Sparkles className="h-4 w-4 text-gmh-amber" />
          )}
          Generate SmartTags
        </Button>
        <span className="text-xs text-muted-foreground">
          {description.length < 10 ? 'Add more description text' : 'AI will suggest relevant tags'}
        </span>
      </div>

      {/* Error Message */}
      {error && (
        <div className="flex items-center justify-between text-sm text-destructive bg-destructive/10 p-2 rounded">
          <span>{error}</span>
          <Button variant="ghost" size="sm" onClick={clearError}>
            <X className="h-3 w-3" />
          </Button>
        </div>
      )}

      {/* Selected Tags */}
      {tags.length > 0 && (
        <div className="space-y-2">
          <label className="text-sm font-medium">Selected Tags ({tags.length}/{maxTags})</label>
          <div className="flex flex-wrap gap-2">
            {tags.map((tag) => (
              <Badge
                key={tag.id}
                variant="secondary"
                className={cn('gap-1 pr-1', getCategoryColor(tag.category))}
              >
                {tag.name}
                <button
                  type="button"
                  onClick={() => removeTag(tag.id)}
                  className="ml-1 rounded-full hover:bg-black/10 p-0.5"
                >
                  <X className="h-3 w-3" />
                </button>
              </Badge>
            ))}
          </div>
        </div>
      )}

      {/* Suggested Tags */}
      {suggestedTags.length > 0 && (
        <div className="space-y-2">
          <label className="text-sm font-medium text-muted-foreground">
            AI Suggestions (click to add)
          </label>
          <div className="flex flex-wrap gap-2">
            {suggestedTags.map((tag) => (
              <Badge
                key={tag.id}
                variant="outline"
                className={cn(
                  'cursor-pointer transition-all hover:scale-105',
                  getCategoryColor(tag.category),
                  'opacity-70 hover:opacity-100'
                )}
                onClick={() => tags.length < maxTags && acceptTag(tag)}
              >
                <Plus className="h-3 w-3 mr-1" />
                {tag.name}
                <span className="ml-1 text-xs opacity-60">
                  {Math.round(tag.confidence * 100)}%
                </span>
              </Badge>
            ))}
          </div>
        </div>
      )}

      {/* Custom Tag Input */}
      <div className="relative" ref={searchRef}>
        <div className="flex gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              value={customInput}
              onChange={(e) => handleSearchInput(e.target.value)}
              placeholder="Search or add custom tag..."
              className="pl-9"
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  handleAddCustom();
                }
              }}
            />
          </div>
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={handleAddCustom}
            disabled={customInput.trim().length < 2 || tags.length >= maxTags}
          >
            <Plus className="h-4 w-4" />
          </Button>
        </div>

        {/* Search Results Dropdown */}
        {showSearch && searchResults.length > 0 && (
          <div className="absolute z-10 w-full mt-1 bg-background border rounded-md shadow-lg max-h-48 overflow-y-auto">
            {searchResults.map((tag) => (
              <button
                key={tag.id}
                type="button"
                className="w-full px-3 py-2 text-left hover:bg-muted flex items-center justify-between"
                onClick={() => handleSelectSearchResult(tag)}
              >
                <span>{tag.name}</span>
                <Badge variant="outline" className="text-xs">
                  {tag.category}
                </Badge>
              </button>
            ))}
          </div>
        )}
      </div>

      {tags.length >= maxTags && (
        <p className="text-xs text-muted-foreground">
          Maximum of {maxTags} tags reached
        </p>
      )}
    </div>
  );
}
