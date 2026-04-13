import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { CircleRequestData } from '../CircleRequestFlow';
import { ArrowLeft, ArrowRight, Circle, Loader2 } from 'lucide-react';
import { SmartTagInput } from '@/components/smarttags/SmartTagInput';
import { SmartTag } from '@/hooks/useSmartTags';

interface CircleProposalStepProps {
  formData: CircleRequestData;
  onComplete: (data: Partial<CircleRequestData>) => void;
  onBack?: () => void;
  onClose: () => void;
}

export const CircleProposalStep = ({ formData, onComplete, onBack }: CircleProposalStepProps) => {
  const [localData, setLocalData] = useState({
    proposed_circle_name: formData.proposed_circle_name || '',
    proposed_topic: formData.proposed_topic || '',
    proposed_description: formData.proposed_description || '',
    proposed_price_cents: formData.proposed_price_cents || 9900,
    proposed_max_members: formData.proposed_max_members || 9999,
    target_audience: formData.target_audience || '',
    unique_value_proposition: formData.unique_value_proposition || '',
    proposed_tags: formData.proposed_tags || [],
  });
  const [smartTags, setSmartTags] = useState<SmartTag[]>([]);

  const isValid = localData.proposed_circle_name.length >= 3 && 
    localData.proposed_topic.length >= 3 && 
    localData.proposed_description.length >= 50;

  const handleContinue = () => {
    if (isValid) {
      onComplete({
        ...localData,
        proposed_tags: smartTags.map(t => t.name),
      });
    }
  };

  return (
    <div className="bg-white rounded-[22px] shadow-[0_14px_32px_rgba(0,0,0,0.06)] border border-[#E8E9F1] p-8">
      {/* Header */}
      <div className="flex items-center gap-4 mb-8">
        <div className="w-12 h-12 rounded-full flex items-center justify-center"
          style={{
            background: "radial-gradient(circle at 30% 20%, #FFF9E9 0%, #EAAA21 45%, #B2780D 100%)"
          }}
        >
          <Circle className="w-6 h-6 text-white" />
        </div>
        <div>
          <h2 className="text-2xl font-bold text-[hsl(240,92%,11%)]">Propose Your Circle</h2>
          <p className="text-[hsl(237,17%,37%)]">Describe the community you want to create</p>
        </div>
      </div>

      <div className="space-y-6">
        {/* Circle Name & Topic */}
        <div className="grid md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="proposed_circle_name" className="text-[hsl(240,92%,11%)]">Circle Name *</Label>
            <Input
              id="proposed_circle_name"
              value={localData.proposed_circle_name}
              onChange={(e) => setLocalData(prev => ({ ...prev, proposed_circle_name: e.target.value }))}
              placeholder="e.g., Digital Marketing Mastery"
              className="border-[#D7D9E6] focus:border-[hsl(41,82%,52%)] focus:ring-[hsl(41,82%,52%)]"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="proposed_topic" className="text-[hsl(240,92%,11%)]">Main Topic *</Label>
            <Input
              id="proposed_topic"
              value={localData.proposed_topic}
              onChange={(e) => setLocalData(prev => ({ ...prev, proposed_topic: e.target.value }))}
              placeholder="e.g., Marketing & Growth"
              className="border-[#D7D9E6] focus:border-[hsl(41,82%,52%)] focus:ring-[hsl(41,82%,52%)]"
            />
          </div>
        </div>

        {/* Description */}
        <div className="space-y-2">
          <Label htmlFor="proposed_description" className="text-[hsl(240,92%,11%)]">
            Circle Description * <span className="text-[hsl(237,17%,37%)] font-normal">(minimum 50 characters)</span>
          </Label>
          <Textarea
            id="proposed_description"
            value={localData.proposed_description}
            onChange={(e) => setLocalData(prev => ({ ...prev, proposed_description: e.target.value }))}
            placeholder="Describe what members will learn, the format of your sessions, and the outcomes they can expect..."
            rows={4}
            className="border-[#D7D9E6] focus:border-[hsl(41,82%,52%)] focus:ring-[hsl(41,82%,52%)]"
          />
          <p className="text-xs text-[hsl(237,17%,37%)]">{localData.proposed_description.length}/50 characters minimum</p>
        </div>

        {/* SmartTags */}
        <div className="space-y-2 p-5 rounded-2xl bg-[#F8F8FC] border border-[#E8E9F1]">
          <Label className="text-[hsl(240,92%,11%)]">SmartTags (AI-Powered)</Label>
          <p className="text-xs text-[hsl(237,17%,37%)] mb-3">
            These tags help members discover your Circle and enable AI-powered recommendations
          </p>
          <SmartTagInput
            entityType="circle"
            description={`${localData.proposed_circle_name} - ${localData.proposed_topic}. ${localData.proposed_description}`}
            onTagsChange={setSmartTags}
            maxTags={8}
          />
        </div>

        {/* Target Audience */}
        <div className="space-y-2">
          <Label htmlFor="target_audience" className="text-[hsl(240,92%,11%)]">Target Audience (optional)</Label>
          <Textarea
            id="target_audience"
            value={localData.target_audience}
            onChange={(e) => setLocalData(prev => ({ ...prev, target_audience: e.target.value }))}
            placeholder="Who is this Circle ideal for? What level of experience should members have?"
            rows={2}
            className="border-[#D7D9E6] focus:border-[hsl(41,82%,52%)] focus:ring-[hsl(41,82%,52%)]"
          />
        </div>

        {/* Unique Value */}
        <div className="space-y-2">
          <Label htmlFor="unique_value_proposition" className="text-[hsl(240,92%,11%)]">What Makes Your Circle Unique? (optional)</Label>
          <Textarea
            id="unique_value_proposition"
            value={localData.unique_value_proposition}
            onChange={(e) => setLocalData(prev => ({ ...prev, unique_value_proposition: e.target.value }))}
            placeholder="What sets your Circle apart from others? What unique perspective or approach do you bring?"
            rows={2}
            className="border-[#D7D9E6] focus:border-[hsl(41,82%,52%)] focus:ring-[hsl(41,82%,52%)]"
          />
        </div>

        {/* Pricing & Size */}
        <div className="grid md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="proposed_price" className="text-[hsl(240,92%,11%)]">Suggested Monthly Price ($)</Label>
            <Input
              id="proposed_price"
              type="number"
              value={localData.proposed_price_cents / 100}
              onChange={(e) => setLocalData(prev => ({ ...prev, proposed_price_cents: parseInt(e.target.value) * 100 || 0 }))}
              placeholder="99"
              className="border-[#D7D9E6] focus:border-[hsl(41,82%,52%)] focus:ring-[hsl(41,82%,52%)]"
            />
            <p className="text-xs text-[hsl(237,17%,37%)]">You earn 90% of this amount (10% platform fee)</p>
          </div>
          <div className="space-y-2">
            <Label htmlFor="proposed_max_members" className="text-[hsl(240,92%,11%)]">Maximum Members</Label>
            <Select
              value={localData.proposed_max_members.toString()}
              onValueChange={(value) => setLocalData(prev => ({ ...prev, proposed_max_members: parseInt(value) }))}
            >
              <SelectTrigger className="border-[#D7D9E6] focus:ring-[hsl(41,82%,52%)]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="10">10 members (intimate)</SelectItem>
                <SelectItem value="20">20 members</SelectItem>
                <SelectItem value="30">30 members (recommended)</SelectItem>
                <SelectItem value="50">50 members</SelectItem>
                <SelectItem value="100">100 members (large)</SelectItem>
              </SelectContent>
            </Select>
            <p className="text-xs text-[hsl(237,17%,37%)]">Smaller circles allow more intimate interactions</p>
          </div>
        </div>

        {/* Revenue Info */}
        <div className="p-5 rounded-2xl bg-[#FFF9EC] border border-[hsl(41,82%,52%)]/20">
          <h4 className="font-semibold text-[hsl(240,92%,11%)] mb-2">💰 Revenue Potential</h4>
          <p className="text-sm text-[hsl(237,17%,37%)]">
            At ${localData.proposed_price_cents / 100}/month with {localData.proposed_max_members} members, 
            you could earn up to <strong className="text-[hsl(41,82%,52%)]">
              ${Math.round((localData.proposed_price_cents / 100) * localData.proposed_max_members * 0.91).toLocaleString()}/month
            </strong> (91–100% revenue share depending on your account plan).
          </p>
        </div>
      </div>

      {/* Actions */}
      <div className="flex justify-between mt-8 pt-6 border-t border-[#E8E9F1]">
        <Button
          variant="ghost"
          onClick={onBack}
          className="text-[hsl(237,17%,37%)]"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back
        </Button>
        <Button
          onClick={handleContinue}
          disabled={!isValid}
          className="px-6 rounded-full bg-[hsl(240,92%,11%)] hover:bg-[hsl(240,92%,15%)] text-white disabled:opacity-50"
        >
          Review & Submit
          <ArrowRight className="w-4 h-4 ml-2" />
        </Button>
      </div>
    </div>
  );
};
