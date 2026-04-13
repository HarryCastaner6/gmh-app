import { Header } from "@/components/navigation/Header";
import { FooterSection } from "@/components/sections/FooterSection";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Save, Trash2 } from "lucide-react";
import { toast } from "sonner";

export default function CircleSettings() {
  const navigate = useNavigate();
  const { id } = useParams();

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="pt-[88px] pb-16">
        <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8">
          <Button variant="ghost" onClick={() => navigate(-1)} className="mb-4">
            <ArrowLeft className="w-4 h-4 mr-2" />Back
          </Button>

          <h1 className="text-2xl font-extrabold text-foreground mb-6">Listing Settings</h1>

          <div className="space-y-6">
            <Card>
              <CardHeader><CardTitle>Basic Information</CardTitle></CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <label className="text-sm font-medium mb-2 block">Service Name</label>
                  <Input defaultValue="Interior & Exterior Painting" />
                </div>
                <div>
                  <label className="text-sm font-medium mb-2 block">Description</label>
                  <Textarea rows={4} defaultValue="Professional painting services for residential and commercial properties." />
                </div>
                <div>
                  <label className="text-sm font-medium mb-2 block">Price Range</label>
                  <div className="flex gap-3">
                    <Input placeholder="Min ($)" defaultValue="200" />
                    <Input placeholder="Max ($)" defaultValue="5000" />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader><CardTitle>Visibility</CardTitle></CardHeader>
              <CardContent>
                <div className="flex items-center justify-between p-3 bg-muted rounded-lg">
                  <div>
                    <p className="font-medium text-sm">Listing Status</p>
                    <p className="text-xs text-muted-foreground">Active listings appear in search results</p>
                  </div>
                  <Button variant="outline" size="sm" className="rounded-full">Active</Button>
                </div>
              </CardContent>
            </Card>

            <div className="flex gap-3">
              <Button onClick={() => toast.success("Settings saved!")} className="flex-1 bg-gmh-emerald hover:bg-gmh-emerald-dark text-white rounded-full h-11 font-semibold">
                <Save className="w-4 h-4 mr-2" />Save Changes
              </Button>
              <Button variant="outline" className="text-destructive hover:text-destructive rounded-full h-11">
                <Trash2 className="w-4 h-4 mr-2" />Delete Listing
              </Button>
            </div>
          </div>
        </div>
      </main>
      <FooterSection />
    </div>
  );
}
