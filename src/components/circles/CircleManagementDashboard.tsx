import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Plus, Users, Calendar, BookOpen, MessageSquare } from "lucide-react";
import { CreateCircleDialog } from "./CreateCircleDialog";
import { MyCirclesList } from "./MyCirclesList";
import { CircleApplicationsList } from "./CircleApplicationsList";

export function CircleManagementDashboard() {
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const navigate = useNavigate();

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Circle Management</h1>
          <p className="text-muted-foreground">Manage your Circles, content, and members</p>
        </div>
        <Button onClick={() => setShowCreateDialog(true)} size="lg">
          <Plus className="h-4 w-4 mr-2" />
          Create New Circle
        </Button>
      </div>

      <Tabs defaultValue="circles" className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="circles">
            <Users className="h-4 w-4 mr-2" />
            My Services
          </TabsTrigger>
          <TabsTrigger value="applications">
            <MessageSquare className="h-4 w-4 mr-2" />
            Applications
          </TabsTrigger>
          <TabsTrigger value="content">
            <BookOpen className="h-4 w-4 mr-2" />
            Content
          </TabsTrigger>
          <TabsTrigger value="meetings">
            <Calendar className="h-4 w-4 mr-2" />
            Meetings
          </TabsTrigger>
        </TabsList>

        <TabsContent value="circles" className="space-y-4">
          <MyCirclesList />
        </TabsContent>

        <TabsContent value="applications" className="space-y-4">
          <CircleApplicationsList />
        </TabsContent>

        <TabsContent value="content" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Learning Materials</CardTitle>
              <CardDescription>Manage content for your Circles</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">Select a Circle to manage its content</p>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="meetings" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Scheduled Meetings</CardTitle>
              <CardDescription>Manage meetings for your Circles</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">Select a Circle to schedule meetings</p>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <CreateCircleDialog open={showCreateDialog} onOpenChange={setShowCreateDialog} />
    </div>
  );
}