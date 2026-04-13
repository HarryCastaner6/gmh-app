import { useState } from "react";
import { Header } from "@/components/navigation/Header";
import { SupportTicketForm } from "@/components/support/SupportTicketForm";
import { useSupportTickets, useSupportTicketResponses, SupportTicket } from "@/hooks/useSupportTickets";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { MessageSquare, Bug, Lightbulb, HelpCircle, Clock, CheckCircle, AlertCircle, Send } from "lucide-react";
import { format } from "date-fns";
import { useAuth } from "@/hooks/useAuth";
import { Navigate } from "react-router-dom";

const statusColors: Record<string, string> = {
  New: "bg-blue-100 text-blue-800",
  In_Review: "bg-yellow-100 text-yellow-800",
  In_Progress: "bg-purple-100 text-purple-800",
  Resolved: "bg-green-100 text-green-800",
  Wont_Fix: "bg-gray-100 text-gray-800",
};

const typeIcons: Record<string, typeof Bug> = {
  Bug: Bug,
  Frustration: AlertCircle,
  Feature_Request: Lightbulb,
  Other: HelpCircle,
};

function TicketCard({ ticket, onSelect, isSelected }: { 
  ticket: SupportTicket; 
  onSelect: () => void;
  isSelected: boolean;
}) {
  const Icon = typeIcons[ticket.ticket_type] || HelpCircle;
  
  return (
    <Card 
      className={`cursor-pointer transition-all hover:shadow-md ${isSelected ? 'ring-2 ring-primary' : ''}`}
      onClick={onSelect}
    >
      <CardHeader className="pb-2">
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-2">
            <Icon className="h-4 w-4 text-muted-foreground" />
            <CardTitle className="text-base line-clamp-1">{ticket.title}</CardTitle>
          </div>
          <Badge className={statusColors[ticket.status] || "bg-gray-100"}>
            {ticket.status.replace('_', ' ')}
          </Badge>
        </div>
        <CardDescription className="line-clamp-2">{ticket.description}</CardDescription>
      </CardHeader>
      <CardContent className="pt-0">
        <div className="flex items-center gap-4 text-xs text-muted-foreground">
          <span className="flex items-center gap-1">
            <Clock className="h-3 w-3" />
            {format(new Date(ticket.created_at), "MMM d, yyyy")}
          </span>
          <Badge variant="outline" className="text-xs">
            {ticket.ticket_type.replace('_', ' ')}
          </Badge>
        </div>
      </CardContent>
    </Card>
  );
}

function TicketDetail({ ticket }: { ticket: SupportTicket }) {
  const { responses, isLoading, addResponse } = useSupportTicketResponses(ticket.id);
  const [newMessage, setNewMessage] = useState("");
  const [isSending, setIsSending] = useState(false);

  const handleSendMessage = async () => {
    if (!newMessage.trim()) return;
    setIsSending(true);
    try {
      await addResponse.mutateAsync(newMessage);
      setNewMessage("");
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-start justify-between">
        <div>
          <h3 className="text-lg font-semibold">{ticket.title}</h3>
          <p className="text-sm text-muted-foreground">
            {format(new Date(ticket.created_at), "MMMM d, yyyy 'at' h:mm a")}
          </p>
        </div>
        <Badge className={statusColors[ticket.status]}>
          {ticket.status.replace('_', ' ')}
        </Badge>
      </div>

      <div className="rounded-lg bg-muted/50 p-4">
        <p className="text-sm whitespace-pre-wrap">{ticket.description}</p>
      </div>

      {ticket.screenshot_urls && ticket.screenshot_urls.length > 0 && (
        <div className="space-y-2">
          <p className="text-sm font-medium">Attachments</p>
          <div className="flex gap-2 flex-wrap">
            {ticket.screenshot_urls.map((url, i) => (
              <a 
                key={i} 
                href={url} 
                target="_blank" 
                rel="noopener noreferrer"
                className="text-sm text-primary hover:underline"
              >
                Screenshot {i + 1}
              </a>
            ))}
          </div>
        </div>
      )}

      <Separator />

      <div className="space-y-4">
        <h4 className="font-medium flex items-center gap-2">
          <MessageSquare className="h-4 w-4" />
          Conversation
        </h4>

        {isLoading ? (
          <p className="text-sm text-muted-foreground">Loading responses...</p>
        ) : responses.length === 0 ? (
          <p className="text-sm text-muted-foreground">No responses yet. Our team will get back to you soon.</p>
        ) : (
          <div className="space-y-3">
            {responses.map((response) => (
              <div 
                key={response.id}
                className={`rounded-lg p-3 ${
                  response.is_staff_response 
                    ? 'bg-primary/10 ml-4' 
                    : 'bg-muted mr-4'
                }`}
              >
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-xs font-medium">
                    {response.is_staff_response ? 'Support Team' : 'You'}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    {format(new Date(response.created_at), "MMM d 'at' h:mm a")}
                  </span>
                </div>
                <p className="text-sm whitespace-pre-wrap">{response.message}</p>
              </div>
            ))}
          </div>
        )}

        {ticket.status !== 'Resolved' && ticket.status !== 'Wont_Fix' && (
          <div className="flex gap-2">
            <Textarea
              placeholder="Add a message..."
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              className="flex-1"
              rows={2}
            />
            <Button 
              onClick={handleSendMessage} 
              disabled={!newMessage.trim() || isSending}
              size="icon"
              className="shrink-0"
            >
              <Send className="h-4 w-4" />
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}

export default function HelpFeedback() {
  const { user, loading: authLoading } = useAuth();
  const { tickets, isLoading } = useSupportTickets();
  const [selectedTicket, setSelectedTicket] = useState<SupportTicket | null>(null);

  if (authLoading) {
    return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return (
    <>
      <Header />
      
      <main className="min-h-screen bg-background pt-28 pb-16">
        <div className="container max-w-6xl mx-auto px-4">
          <div className="mb-8">
            <h1 className="text-3xl font-bold">Help & Feedback</h1>
            <p className="text-muted-foreground mt-2">
              Found a bug? Have a suggestion? We'd love to hear from you.
            </p>
          </div>

          <Tabs defaultValue="new" className="space-y-6">
            <TabsList>
              <TabsTrigger value="new" className="flex items-center gap-2">
                <MessageSquare className="h-4 w-4" />
                Submit Feedback
              </TabsTrigger>
              <TabsTrigger value="tickets" className="flex items-center gap-2">
                <CheckCircle className="h-4 w-4" />
                My Tickets ({tickets.length})
              </TabsTrigger>
            </TabsList>

            <TabsContent value="new" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Submit a Ticket</CardTitle>
                  <CardDescription>
                    Report bugs, share frustrations, or suggest new features. 
                    Only you and our team can see your submissions.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <SupportTicketForm />
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="tickets" className="space-y-6">
              {isLoading ? (
                <div className="text-center py-8">
                  <p className="text-muted-foreground">Loading your tickets...</p>
                </div>
              ) : tickets.length === 0 ? (
                <Card>
                  <CardContent className="py-8 text-center">
                    <MessageSquare className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                    <p className="text-muted-foreground">
                      You haven't submitted any tickets yet.
                    </p>
                  </CardContent>
                </Card>
              ) : (
                <div className="grid md:grid-cols-2 gap-6">
                  <div className="space-y-3">
                    <h3 className="font-medium text-sm text-muted-foreground uppercase tracking-wide">
                      Your Tickets
                    </h3>
                    {tickets.map((ticket) => (
                      <TicketCard
                        key={ticket.id}
                        ticket={ticket}
                        onSelect={() => setSelectedTicket(ticket)}
                        isSelected={selectedTicket?.id === ticket.id}
                      />
                    ))}
                  </div>

                  <div>
                    {selectedTicket ? (
                      <Card>
                        <CardContent className="pt-6">
                          <TicketDetail ticket={selectedTicket} />
                        </CardContent>
                      </Card>
                    ) : (
                      <Card className="h-full">
                        <CardContent className="h-full flex items-center justify-center py-8">
                          <p className="text-muted-foreground text-center">
                            Select a ticket to view details
                          </p>
                        </CardContent>
                      </Card>
                    )}
                  </div>
                </div>
              )}
            </TabsContent>
          </Tabs>
        </div>
      </main>
    </>
  );
}