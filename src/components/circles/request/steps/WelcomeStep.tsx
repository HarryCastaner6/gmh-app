import { Button } from '@/components/ui/button';
import { CircleRequestData } from '../CircleRequestFlow';
import { Sparkles, Users, DollarSign, Heart, ArrowRight, X } from 'lucide-react';

interface WelcomeStepProps {
  formData: CircleRequestData;
  onComplete: (data: Partial<CircleRequestData>) => void;
  onBack?: () => void;
  onClose: () => void;
}

export const WelcomeStep = ({ onComplete, onClose }: WelcomeStepProps) => {
  return (
    <div className="bg-white rounded-[22px] shadow-[0_14px_32px_rgba(0,0,0,0.06)] border border-[#E8E9F1] overflow-hidden">
      {/* Header with close button */}
      <div className="flex justify-end p-4">
        <button 
          onClick={onClose}
          className="p-2 rounded-full hover:bg-[#F3F4FB] transition-colors text-[hsl(237,17%,37%)]"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="px-8 pb-10">
        {/* Hero */}
        <div className="text-center mb-10">
          <div className="w-20 h-20 mx-auto mb-6 rounded-full flex items-center justify-center"
            style={{
              background: "radial-gradient(circle at 30% 20%, #FFF9E9 0%, #EAAA21 45%, #B2780D 100%)"
            }}
          >
            <Sparkles className="w-10 h-10 text-white" />
          </div>
          <h2 className="text-3xl font-bold text-[hsl(240,92%,11%)] mb-3">
            Become a Circle Guide
          </h2>
          <p className="text-lg text-[hsl(237,17%,37%)] max-w-xl mx-auto leading-relaxed">
            Create your own intimate learning community. Guide members through meaningful growth while building sustainable income.
          </p>
        </div>

        {/* Benefits Grid */}
        <div className="grid md:grid-cols-2 gap-4 mb-10">
          <div className="p-5 rounded-2xl bg-[#F8F8FC] border border-[#E8E9F1]">
            <div className="w-10 h-10 rounded-full bg-[hsl(41,82%,52%)]/10 flex items-center justify-center mb-3">
              <Users className="w-5 h-5 text-[hsl(41,82%,52%)]" />
            </div>
            <h3 className="font-semibold text-[hsl(240,92%,11%)] mb-1">Build Your Community</h3>
            <p className="text-sm text-[hsl(237,17%,37%)]">
              Create an intimate space for like-minded individuals to learn and grow together
            </p>
          </div>

          <div className="p-5 rounded-2xl bg-[#F8F8FC] border border-[#E8E9F1]">
            <div className="w-10 h-10 rounded-full bg-[hsl(240,92%,11%)]/10 flex items-center justify-center mb-3">
              <DollarSign className="w-5 h-5 text-[hsl(240,92%,11%)]" />
            </div>
            <h3 className="font-semibold text-[hsl(240,92%,11%)] mb-1">Earn Revenue</h3>
            <p className="text-sm text-[hsl(237,17%,37%)]">
              Set your own pricing and earn 90% of subscription revenue from your Circle
            </p>
          </div>

          <div className="p-5 rounded-2xl bg-[#F8F8FC] border border-[#E8E9F1]">
            <div className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center mb-3">
              <Heart className="w-5 h-5 text-green-600" />
            </div>
            <h3 className="font-semibold text-[hsl(240,92%,11%)] mb-1">Make an Impact</h3>
            <p className="text-sm text-[hsl(237,17%,37%)]">
              Share your expertise and help others achieve their goals through personalized guidance
            </p>
          </div>

          <div className="p-5 rounded-2xl bg-[#F8F8FC] border border-[#E8E9F1]">
            <div className="w-10 h-10 rounded-full bg-purple-100 flex items-center justify-center mb-3">
              <Sparkles className="w-5 h-5 text-purple-600" />
            </div>
            <h3 className="font-semibold text-[hsl(240,92%,11%)] mb-1">Scout AI Support</h3>
            <p className="text-sm text-[hsl(237,17%,37%)]">
              Our AI assistant helps facilitate discussions, summarize conversations, and recommend content
            </p>
          </div>
        </div>

        {/* What to Expect */}
        <div className="p-6 rounded-2xl bg-[#FFF9EC] border border-[hsl(41,82%,52%)]/20 mb-8">
          <h3 className="font-semibold text-[hsl(240,92%,11%)] mb-3">What happens next?</h3>
          <ol className="space-y-2 text-sm text-[hsl(237,17%,37%)]">
            <li className="flex items-start gap-3">
              <span className="w-6 h-6 rounded-full bg-[hsl(41,82%,52%)] text-white text-xs font-medium flex items-center justify-center flex-shrink-0">1</span>
              <span>Tell us about yourself and your expertise</span>
            </li>
            <li className="flex items-start gap-3">
              <span className="w-6 h-6 rounded-full bg-[hsl(41,82%,52%)] text-white text-xs font-medium flex items-center justify-center flex-shrink-0">2</span>
              <span>Propose your Circle concept and details</span>
            </li>
            <li className="flex items-start gap-3">
              <span className="w-6 h-6 rounded-full bg-[hsl(41,82%,52%)] text-white text-xs font-medium flex items-center justify-center flex-shrink-0">3</span>
              <span>Our team reviews your application (usually within 48 hours)</span>
            </li>
            <li className="flex items-start gap-3">
              <span className="w-6 h-6 rounded-full bg-[hsl(41,82%,52%)] text-white text-xs font-medium flex items-center justify-center flex-shrink-0">4</span>
              <span>Once approved, your Circle goes live and you can start inviting members!</span>
            </li>
          </ol>
        </div>

        {/* CTA */}
        <div className="flex justify-center">
          <Button
            onClick={() => onComplete({})}
            className="px-8 py-6 text-lg rounded-full bg-[hsl(240,92%,11%)] hover:bg-[hsl(240,92%,15%)] text-white shadow-[0_8px_24px_rgba(3,6,54,0.25)]"
          >
            Let's Get Started
            <ArrowRight className="w-5 h-5 ml-2" />
          </Button>
        </div>
      </div>
    </div>
  );
};
