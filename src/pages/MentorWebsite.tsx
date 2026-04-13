import { Header } from "@/components/navigation/Header";
import { FooterSection } from "@/components/sections/FooterSection";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useNavigate } from "react-router-dom";
import { Globe, Save, Eye, Paintbrush, Upload } from "lucide-react";

export default function MentorWebsite() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="pt-[88px] pb-16">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-foreground">My Business Page</h1>
              <p className="text-muted-foreground mt-1">Customize your public business page on GMH.</p>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" className="rounded-full"><Eye className="w-4 h-4 mr-1" />Preview</Button>
              <Button className="bg-gmh-emerald hover:bg-gmh-emerald-dark text-white rounded-full"><Save className="w-4 h-4 mr-1" />Save</Button>
            </div>
          </div>

          <div className="space-y-6">
            <Card>
              <CardHeader><CardTitle className="flex items-center gap-2"><Globe className="w-5 h-5" />Page Settings</CardTitle></CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <label className="text-sm font-medium mb-2 block">Custom URL</label>
                  <div className="flex items-center gap-2">
                    <span className="text-sm text-muted-foreground">gmh.com/pro/</span>
                    <Input placeholder="your-business-name" defaultValue="martinez-painting" className="flex-1" />
                  </div>
                </div>
                <div>
                  <label className="text-sm font-medium mb-2 block">Tagline</label>
                  <Input placeholder="A short tagline for your business" defaultValue="Quality painting you can trust" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader><CardTitle className="flex items-center gap-2"><Paintbrush className="w-5 h-5" />Content</CardTitle></CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <label className="text-sm font-medium mb-2 block">About Your Business</label>
                  <Textarea rows={5} placeholder="Tell customers about your business, experience, and what makes you different." />
                </div>
                <div>
                  <label className="text-sm font-medium mb-2 block">Cover Photo</label>
                  <div className="border-2 border-dashed border-border rounded-xl p-8 text-center">
                    <Upload className="w-8 h-8 text-muted-foreground mx-auto mb-2" />
                    <p className="text-sm text-muted-foreground">Upload a cover photo for your business page</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
      <FooterSection />
    </div>
  );
}
