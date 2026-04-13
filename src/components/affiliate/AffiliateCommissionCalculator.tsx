import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Calculator, DollarSign } from 'lucide-react';
import { Slider } from '@/components/ui/slider';

export function AffiliateCommissionCalculator() {
  const [referrals, setReferrals] = useState(10);
  const [conversionRate, setConversionRate] = useState(30);
  
  const foundingMemberPrice = 1497;
  const commissionRate = 0.20; // 20%
  const commissionPerSale = foundingMemberPrice * commissionRate;
  
  const expectedConversions = (referrals * conversionRate) / 100;
  const monthlyEarnings = expectedConversions * commissionPerSale;
  const yearlyEarnings = monthlyEarnings * 12;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Calculator className="w-5 h-5" />
          Earnings Calculator
        </CardTitle>
        <p className="text-sm text-muted-foreground">
          Estimate your potential earnings based on referrals
        </p>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-4">
          <div className="space-y-2">
            <Label>Monthly Referrals: {referrals}</Label>
            <Slider
              value={[referrals]}
              onValueChange={(value) => setReferrals(value[0])}
              min={1}
              max={100}
              step={1}
              className="w-full"
            />
          </div>
          
          <div className="space-y-2">
            <Label>Conversion Rate: {conversionRate}%</Label>
            <Slider
              value={[conversionRate]}
              onValueChange={(value) => setConversionRate(value[0])}
              min={1}
              max={100}
              step={1}
              className="w-full"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-4 border-t">
          <div className="text-center p-4 bg-gradient-subtle rounded-lg">
            <DollarSign className="w-6 h-6 text-gmh-amber mx-auto mb-2" />
            <div className="text-sm text-muted-foreground mb-1">Per Sale</div>
            <div className="text-2xl font-bold text-gmh-slate">
              ${commissionPerSale.toFixed(2)}
            </div>
          </div>
          
          <div className="text-center p-4 bg-gradient-subtle rounded-lg">
            <DollarSign className="w-6 h-6 text-gmh-amber mx-auto mb-2" />
            <div className="text-sm text-muted-foreground mb-1">Monthly</div>
            <div className="text-2xl font-bold text-gmh-slate">
              ${monthlyEarnings.toFixed(2)}
            </div>
          </div>
          
          <div className="text-center p-4 bg-gradient-subtle rounded-lg">
            <DollarSign className="w-6 h-6 text-gmh-amber mx-auto mb-2" />
            <div className="text-sm text-muted-foreground mb-1">Yearly</div>
            <div className="text-2xl font-bold text-gmh-slate">
              ${yearlyEarnings.toFixed(2)}
            </div>
          </div>
        </div>

        <div className="text-xs text-muted-foreground pt-4 border-t">
          <p>* Based on ${foundingMemberPrice} Partnership (introductory price) at 20% commission</p>
          <p>* Actual results may vary based on your marketing efforts</p>
        </div>
      </CardContent>
    </Card>
  );
}
