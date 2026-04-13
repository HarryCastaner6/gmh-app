import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "sonner";

export type TicketType = 'Bug' | 'Frustration' | 'Feature_Request' | 'Other';
export type TicketStatus = 'New' | 'In_Review' | 'In_Progress' | 'Resolved' | 'Wont_Fix';
export type TicketPriority = 'Low' | 'Medium' | 'High' | 'Urgent';

export interface SupportTicket {
  id: string;
  user_id: string;
  ticket_type: TicketType;
  title: string;
  description: string;
  status: TicketStatus;
  priority: TicketPriority;
  screenshot_urls: string[] | null;
  metadata: Record<string, unknown>;
  created_at: string;
  updated_at: string;
  resolved_at: string | null;
}

export interface SupportResponse {
  id: string;
  ticket_id: string;
  responder_id: string;
  message: string;
  is_staff_response: boolean;
  created_at: string;
}

export function useSupportTickets() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  // Fetch user's tickets
  const tickets = useQuery({
    queryKey: ["support-tickets", user?.id],
    queryFn: async () => {
      if (!user?.id) return [];

      const { data, error } = await supabase
        .from("support_tickets")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });

      if (error) throw error;
      return data as SupportTicket[];
    },
    enabled: Boolean(user?.id),
  });

  // Create a new ticket
  const createTicket = useMutation({
    mutationFn: async (ticket: {
      ticket_type: TicketType;
      title: string;
      description: string;
      priority?: TicketPriority;
      screenshot_urls?: string[];
      metadata?: Record<string, unknown>;
    }) => {
      if (!user?.id) throw new Error("Not authenticated");

      const { data, error } = await supabase
        .from("support_tickets")
        .insert([{
          user_id: user.id,
          ticket_type: ticket.ticket_type,
          title: ticket.title,
          description: ticket.description,
          priority: ticket.priority || 'Medium',
          screenshot_urls: ticket.screenshot_urls || [],
          metadata: (ticket.metadata || {}) as Record<string, string | number | boolean>,
        }])
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["support-tickets"] });
      toast.success("Ticket submitted successfully. We'll get back to you soon!");
    },
    onError: (error) => {
      console.error("Error creating ticket:", error);
      toast.error("Failed to submit ticket. Please try again.");
    },
  });

  return {
    tickets: tickets.data || [],
    isLoading: tickets.isLoading,
    createTicket,
  };
}

export function useSupportTicketResponses(ticketId: string | null) {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  // Fetch responses for a ticket
  const responses = useQuery({
    queryKey: ["support-responses", ticketId],
    queryFn: async () => {
      if (!ticketId) return [];

      const { data, error } = await supabase
        .from("support_responses")
        .select("*")
        .eq("ticket_id", ticketId)
        .order("created_at", { ascending: true });

      if (error) throw error;
      return data as SupportResponse[];
    },
    enabled: Boolean(ticketId),
  });

  // Add a response to a ticket
  const addResponse = useMutation({
    mutationFn: async (message: string) => {
      if (!user?.id || !ticketId) throw new Error("Missing user or ticket");

      const { data, error } = await supabase
        .from("support_responses")
        .insert({
          ticket_id: ticketId,
          responder_id: user.id,
          message,
          is_staff_response: false,
        })
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["support-responses", ticketId] });
      toast.success("Response added");
    },
    onError: (error) => {
      console.error("Error adding response:", error);
      toast.error("Failed to add response");
    },
  });

  return {
    responses: responses.data || [],
    isLoading: responses.isLoading,
    addResponse,
  };
}
