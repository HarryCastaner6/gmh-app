import { useNavigate } from 'react-router-dom';
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Rocket, Star, Shield } from 'lucide-react';

const AlphaLaunch = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-gradient-to-br from-gmh-slate to-gmh-slate-light flex items-center justify-center p-4">
      <Card className="max-w-md w-full p-8 text-center">
        <div className="w-16 h-16 rounded-2xl bg-gmh-emerald/10 flex items-center justify-center mx-auto mb-6">
          <Rocket className="w-8 h-8 text-gmh-emerald" />
        </div>
        <h1 className="text-2xl font-extrabold mb-2">GMH is Live!</h1>
        <p className="text-muted-foreground mb-6">
          Get Myself Help is now available. Find trusted local service pros for any job.
        </p>

        <div className="space-y-3 text-left mb-6">
          <div className="flex items-center gap-2 text-sm">
            <Star className="w-4 h-4 text-gmh-amber" />
            <span>Verified, rated professionals</span>
          </div>
          <div className="flex items-center gap-2 text-sm">
            <Shield className="w-4 h-4 text-gmh-emerald" />
            <span>Licensed & insured pros</span>
          </div>
          <div className="flex items-center gap-2 text-sm">
            <Rocket className="w-4 h-4 text-gmh-sky" />
            <span>Connect instantly for just $2</span>
          </div>
        </div>

        <div className="space-y-3">
          <Button onClick={() => navigate("/directory")} className="w-full bg-gmh-emerald hover:bg-gmh-emerald-dark text-white rounded-full h-11 font-semibold">
            Find a Pro Now
          </Button>
          <Button onClick={() => navigate("/get-started")} variant="outline" className="w-full rounded-full h-11">
            List Your Business
          </Button>
        </div>
      </Card>
    </div>
  );
};

export default AlphaLaunch;
