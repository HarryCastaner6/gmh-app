import { UnifiedLayout } from "@/components/layout/UnifiedLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";


const GoldenCircle = () => {
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    recommenderName: "",
    recommenderEmail: "",
    recommendeeName: "",
    recommendeeEmail: "",
    relationship: "",
    reason: "",
    additionalInfo: "",
  });

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.recommenderName || !formData.recommenderEmail || !formData.recommendeeName || !formData.relationship || !formData.reason) {
      toast({
        title: "Missing Information",
        description: "Please fill in all required fields.",
        variant: "destructive",
      });
      return;
    }

    setIsSubmitting(true);

    try {
      const { error } = await supabase.functions.invoke('golden-circle-recommendation', {
        body: formData
      });

      if (error) throw error;

      toast({
        title: "Recommendation Submitted",
        description: "Thank you for your recommendation! The Golden Circle team will review it soon.",
      });

      // Reset form
      setFormData({
        recommenderName: "",
        recommenderEmail: "",
        recommendeeName: "",
        recommendeeEmail: "",
        relationship: "",
        reason: "",
        additionalInfo: "",
      });
    } catch (error) {
      console.error('Error submitting recommendation:', error);
      toast({
        title: "Submission Failed",
        description: "There was an error submitting your recommendation. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };
  return (
    <UnifiedLayout>
      <div className="min-h-screen bg-background">
        {/* Golden Circle Overview */}
        <section className="relative">
          <img 
            src="/lovable-uploads/golden-circle-overview.png" 
            alt="The Golden Circle - Get Myself Help's WHY Council featuring Ethics, Innovation, Community, and Growth pillars"
            className="w-full h-auto object-cover"
          />
        </section>

        {/* Skye Jensen Section */}
        <section className="relative">
          <img 
            src="/lovable-uploads/skye-jensen-golden-circle.png" 
            alt="Meet Skye Jensen - Head Chair of the Golden Circle and WHY Council"
            className="w-full h-auto object-cover"
          />
        </section>

        {/* Recommendation Form Section */}
        <section className="py-16 bg-muted-light">
          <div className="container mx-auto px-4">
            <div className="max-w-4xl mx-auto">
              <div className="text-center mb-12">
                <h2 className="text-3xl font-bold text-gmh-slate mb-4">
                  Recommend Someone for the Golden Circle
                </h2>
                <p className="text-lg text-gray-600 max-w-2xl mx-auto">
                  Know someone who would be perfect for the Golden Circle? We'd love to hear about them! 
                  Help us identify exceptional individuals who embody our values of Ethics, Innovation, Community, and Growth.
                </p>
              </div>

              <Card className="shadow-elegant">
                <CardHeader>
                  <CardTitle className="text-gmh-slate">Submit Your Recommendation</CardTitle>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleSubmit} className="space-y-6">
                    {/* Recommender Information */}
                    <div className="space-y-4">
                      <h3 className="text-lg font-semibold text-gmh-slate border-b border-muted pb-2">
                        Your Information
                      </h3>
                      <div className="grid md:grid-cols-2 gap-4">
                        <div>
                          <Label htmlFor="recommenderName">Your Name *</Label>
                          <Input
                            id="recommenderName"
                            value={formData.recommenderName}
                            onChange={(e) => handleInputChange("recommenderName", e.target.value)}
                            placeholder="Enter your full name"
                            required
                          />
                        </div>
                        <div>
                          <Label htmlFor="recommenderEmail">Your Email *</Label>
                          <Input
                            id="recommenderEmail"
                            type="email"
                            value={formData.recommenderEmail}
                            onChange={(e) => handleInputChange("recommenderEmail", e.target.value)}
                            placeholder="your.email@example.com"
                            required
                          />
                        </div>
                      </div>
                    </div>

                    {/* Recommended Person Information */}
                    <div className="space-y-4">
                      <h3 className="text-lg font-semibold text-gmh-slate border-b border-muted pb-2">
                        Person You're Recommending
                      </h3>
                      <div className="grid md:grid-cols-2 gap-4">
                        <div>
                          <Label htmlFor="recommendeeName">Their Name *</Label>
                          <Input
                            id="recommendeeName"
                            value={formData.recommendeeName}
                            onChange={(e) => handleInputChange("recommendeeName", e.target.value)}
                            placeholder="Enter their full name"
                            required
                          />
                        </div>
                        <div>
                          <Label htmlFor="recommendeeEmail">Their Email (if known)</Label>
                          <Input
                            id="recommendeeEmail"
                            type="email"
                            value={formData.recommendeeEmail}
                            onChange={(e) => handleInputChange("recommendeeEmail", e.target.value)}
                            placeholder="their.email@example.com"
                          />
                        </div>
                      </div>
                      <div>
                        <Label htmlFor="relationship">Your Relationship to Them *</Label>
                        <Select value={formData.relationship} onValueChange={(value) => handleInputChange("relationship", value)}>
                          <SelectTrigger>
                            <SelectValue placeholder="Select your relationship" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="colleague">Colleague</SelectItem>
                            <SelectItem value="business-partner">Business Partner</SelectItem>
                            <SelectItem value="mentor">Mentor</SelectItem>
                            <SelectItem value="mentee">Mentee</SelectItem>
                            <SelectItem value="friend">Friend</SelectItem>
                            <SelectItem value="industry-contact">Industry Contact</SelectItem>
                            <SelectItem value="other">Other</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>

                    {/* Recommendation Details */}
                    <div className="space-y-4">
                      <h3 className="text-lg font-semibold text-gmh-slate border-b border-muted pb-2">
                        Why Should They Be Considered?
                      </h3>
                      <div>
                        <Label htmlFor="reason">Tell us why they'd be perfect for the Golden Circle *</Label>
                        <Textarea
                          id="reason"
                          value={formData.reason}
                          onChange={(e) => handleInputChange("reason", e.target.value)}
                          placeholder="Describe their qualities, achievements, and how they align with our values of Ethics, Innovation, Community, and Growth..."
                          className="min-h-[120px]"
                          required
                        />
                      </div>
                      <div>
                        <Label htmlFor="additionalInfo">Additional Information (Optional)</Label>
                        <Textarea
                          id="additionalInfo"
                          value={formData.additionalInfo}
                          onChange={(e) => handleInputChange("additionalInfo", e.target.value)}
                          placeholder="Any other relevant details about their background, accomplishments, or potential contributions..."
                          className="min-h-[80px]"
                        />
                      </div>
                    </div>

                    <div className="flex justify-center pt-4">
                      <Button
                        type="submit"
                        disabled={isSubmitting}
                        className="bg-gmh-amber hover:bg-gmh-amber/90 text-white px-8 py-3 text-lg"
                      >
                        {isSubmitting ? "Submitting..." : "Submit Recommendation"}
                      </Button>
                    </div>
                  </form>
                </CardContent>
              </Card>

              <div className="text-center mt-8">
                <p className="text-sm text-gray-600 italic">
                  "Guardians of the Compass • Keepers of the Golden Codex"
                </p>
              </div>
            </div>
          </div>
        </section>
      </div>
    </UnifiedLayout>
  );
};

export default GoldenCircle;