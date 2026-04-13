import { useState, useMemo } from "react";
import { Check, ChevronsUpDown, X, Globe } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Badge } from "@/components/ui/badge";

const LANGUAGES = [
  { value: "english", label: "English", native: "English" },
  { value: "spanish", label: "Spanish", native: "Español" },
  { value: "french", label: "French", native: "Français" },
  { value: "german", label: "German", native: "Deutsch" },
  { value: "italian", label: "Italian", native: "Italiano" },
  { value: "portuguese", label: "Portuguese", native: "Português" },
  { value: "dutch", label: "Dutch", native: "Nederlands" },
  { value: "russian", label: "Russian", native: "Русский" },
  { value: "chinese", label: "Chinese (Mandarin)", native: "中文" },
  { value: "japanese", label: "Japanese", native: "日本語" },
  { value: "korean", label: "Korean", native: "한국어" },
  { value: "arabic", label: "Arabic", native: "العربية" },
  { value: "hindi", label: "Hindi", native: "हिन्दी" },
  { value: "bengali", label: "Bengali", native: "বাংলা" },
  { value: "urdu", label: "Urdu", native: "اردو" },
  { value: "turkish", label: "Turkish", native: "Türkçe" },
  { value: "vietnamese", label: "Vietnamese", native: "Tiếng Việt" },
  { value: "thai", label: "Thai", native: "ไทย" },
  { value: "polish", label: "Polish", native: "Polski" },
  { value: "ukrainian", label: "Ukrainian", native: "Українська" },
  { value: "romanian", label: "Romanian", native: "Română" },
  { value: "greek", label: "Greek", native: "Ελληνικά" },
  { value: "czech", label: "Czech", native: "Čeština" },
  { value: "swedish", label: "Swedish", native: "Svenska" },
  { value: "hungarian", label: "Hungarian", native: "Magyar" },
  { value: "finnish", label: "Finnish", native: "Suomi" },
  { value: "danish", label: "Danish", native: "Dansk" },
  { value: "norwegian", label: "Norwegian", native: "Norsk" },
  { value: "hebrew", label: "Hebrew", native: "עברית" },
  { value: "indonesian", label: "Indonesian", native: "Bahasa Indonesia" },
  { value: "malay", label: "Malay", native: "Bahasa Melayu" },
  { value: "tagalog", label: "Tagalog", native: "Tagalog" },
  { value: "swahili", label: "Swahili", native: "Kiswahili" },
  { value: "persian", label: "Persian", native: "فارسی" },
  { value: "tamil", label: "Tamil", native: "தமிழ்" },
  { value: "telugu", label: "Telugu", native: "తెలుగు" },
  { value: "marathi", label: "Marathi", native: "मराठी" },
  { value: "punjabi", label: "Punjabi", native: "ਪੰਜਾਬੀ" },
  { value: "gujarati", label: "Gujarati", native: "ગુજરાતી" },
  { value: "kannada", label: "Kannada", native: "ಕನ್ನಡ" },
  { value: "malayalam", label: "Malayalam", native: "മലയാളം" },
  { value: "catalan", label: "Catalan", native: "Català" },
  { value: "basque", label: "Basque", native: "Euskara" },
  { value: "galician", label: "Galician", native: "Galego" },
  { value: "afrikaans", label: "Afrikaans", native: "Afrikaans" },
  { value: "icelandic", label: "Icelandic", native: "Íslenska" },
  { value: "irish", label: "Irish", native: "Gaeilge" },
  { value: "welsh", label: "Welsh", native: "Cymraeg" },
  { value: "scottish_gaelic", label: "Scottish Gaelic", native: "Gàidhlig" },
];

interface LanguageSelectorProps {
  selectedLanguages: string[];
  onLanguagesChange: (languages: string[]) => void;
  maxSelections?: number;
}

export function LanguageSelector({
  selectedLanguages,
  onLanguagesChange,
  maxSelections = 5,
}: LanguageSelectorProps) {
  const [open, setOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const filteredLanguages = useMemo(() => {
    if (!searchQuery) return LANGUAGES;
    const query = searchQuery.toLowerCase();
    return LANGUAGES.filter(
      (lang) =>
        lang.label.toLowerCase().includes(query) ||
        lang.native.toLowerCase().includes(query)
    );
  }, [searchQuery]);

  const toggleLanguage = (value: string) => {
    if (selectedLanguages.includes(value)) {
      onLanguagesChange(selectedLanguages.filter((l) => l !== value));
    } else if (selectedLanguages.length < maxSelections) {
      onLanguagesChange([...selectedLanguages, value]);
    }
  };

  const removeLanguage = (value: string) => {
    onLanguagesChange(selectedLanguages.filter((l) => l !== value));
  };

  const getLanguageLabel = (value: string) => {
    const lang = LANGUAGES.find((l) => l.value === value);
    return lang ? `${lang.label} (${lang.native})` : value;
  };

  return (
    <div className="space-y-3">
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            variant="outline"
            role="combobox"
            aria-expanded={open}
            className="w-full justify-between bg-muted border-border"
          >
            <span className="flex items-center gap-2">
              <Globe className="h-4 w-4 text-muted-foreground" />
              {selectedLanguages.length === 0
                ? "Search and select languages..."
                : `${selectedLanguages.length} language${selectedLanguages.length > 1 ? "s" : ""} selected`}
            </span>
            <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-full p-0" align="start">
          <Command>
            <CommandInput
              placeholder="Search languages..."
              value={searchQuery}
              onValueChange={setSearchQuery}
            />
            <CommandList>
              <CommandEmpty>No language found.</CommandEmpty>
              <CommandGroup className="max-h-64 overflow-auto">
                {filteredLanguages.map((lang) => (
                  <CommandItem
                    key={lang.value}
                    value={lang.value}
                    onSelect={() => toggleLanguage(lang.value)}
                    disabled={
                      !selectedLanguages.includes(lang.value) &&
                      selectedLanguages.length >= maxSelections
                    }
                  >
                    <Check
                      className={cn(
                        "mr-2 h-4 w-4",
                        selectedLanguages.includes(lang.value)
                          ? "opacity-100"
                          : "opacity-0"
                      )}
                    />
                    <span className="flex-1">{lang.label}</span>
                    <span className="text-muted-foreground text-sm">
                      {lang.native}
                    </span>
                  </CommandItem>
                ))}
              </CommandGroup>
            </CommandList>
          </Command>
        </PopoverContent>
      </Popover>

      {/* Selected Languages Display */}
      {selectedLanguages.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {selectedLanguages.map((lang) => (
            <Badge
              key={lang}
              variant="secondary"
              className="flex items-center gap-1 px-3 py-1"
            >
              {getLanguageLabel(lang)}
              <button
                type="button"
                onClick={() => removeLanguage(lang)}
                className="ml-1 rounded-full hover:bg-muted p-0.5"
              >
                <X className="h-3 w-3" />
              </button>
            </Badge>
          ))}
        </div>
      )}

      <p className="text-xs text-muted-foreground">
        Select up to {maxSelections} languages you speak or prefer
      </p>
    </div>
  );
}
