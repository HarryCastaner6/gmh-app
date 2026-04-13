import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Calendar as CalendarIcon, Clock, Users, Video, MapPin, Plus, Check, X, Loader2, ExternalLink, Lock, Sparkles, ImageIcon } from "lucide-react";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { format, isPast, isFuture, addHours, setHours, setMinutes } from "date-fns";
import { cn } from "@/lib/utils";
import { CozyBody, CozyCard } from "./CozyCircleShell";

interface Meeting {
  id: string;
  title: string;
  description: string | null;
  meeting_date: string;
  duration_minutes: number | null;
  meeting_link: string | null;
  location: string | null;
  meeting_type: string | null;
  max_attendees: number | null;
  is_cancelled: boolean;
  created_at: string;
  attendee_count?: number;
  user_rsvp?: string;
}

interface CircleMeetProps {
  circleId: string | undefined;
  isMember: boolean;
  isGuide?: boolean;
  canManageEvents?: boolean;
}

export function CircleMeet({ circleId, isMember, isGuide = false, canManageEvents = false }: CircleMeetProps) {
  const canCreateEvents = isGuide || canManageEvents;
  const { user } = useAuth();
  const { toast } = useToast();
  const [meetings, setMeetings] = useState<Meeting[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [filter, setFilter] = useState<"upcoming" | "past" | "all">("upcoming");

  useEffect(() => {
    if (circleId) {
      fetchMeetings();
    }
  }, [circleId, filter]);

  const fetchMeetings = async () => {
    if (!circleId) return;

    try {
      let query = supabase
        .from("circle_meetings")
        .select("*")
        .eq("circle_id", circleId)
        .eq("is_cancelled", false)
        .order("meeting_date", { ascending: filter === "past" ? false : true });

      if (filter === "upcoming") {
        query = query.gte("meeting_date", new Date().toISOString());
      } else if (filter === "past") {
        query = query.lt("meeting_date", new Date().toISOString());
      }

      const { data, error } = await query;

      if (error) throw error;

      const meetingsWithDetails = await Promise.all(
        (data || []).map(async (meeting) => {
          const { count } = await supabase
            .from("circle_meeting_attendees")
            .select("*", { count: "exact", head: true })
            .eq("meeting_id", meeting.id)
            .in("rsvp_status", ["confirmed", "attended"]);

          let userRsvp = null;
          if (user) {
            const { data: rsvpData } = await supabase
              .from("circle_meeting_attendees")
              .select("rsvp_status")
              .eq("meeting_id", meeting.id)
              .eq("user_id", user.id)
              .single();
            userRsvp = rsvpData?.rsvp_status;
          }

          return {
            ...meeting,
            attendee_count: count || 0,
            user_rsvp: userRsvp,
          };
        })
      );

      setMeetings(meetingsWithDetails);
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleRSVP = async (meetingId: string, status: "confirmed" | "declined") => {
    if (!user) return;

    try {
      const { error } = await supabase
        .from("circle_meeting_attendees")
        .upsert({
          meeting_id: meetingId,
          user_id: user.id,
          rsvp_status: status,
          rsvp_at: new Date().toISOString(),
        });

      if (error) throw error;

      toast({
        title: status === "confirmed" ? "RSVP Confirmed" : "RSVP Declined",
        description: status === "confirmed" 
          ? "You're registered for this meeting" 
          : "You've declined this meeting",
      });

      fetchMeetings();
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    }
  };

  // Non-member preview (guides always have access)
  if (!isMember && !isGuide) {
    return (
      <CozyBody>
        <CozyCard className="text-center py-12">
          <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-[hsl(41,82%,52%)]/10 flex items-center justify-center">
            <Lock className="h-8 w-8 text-[hsl(41,82%,52%)]" />
          </div>
          <h3 className="text-lg font-semibold text-[hsl(240,92%,11%)] mb-2">Events</h3>
          <p className="text-[hsl(237,17%,37%)] mb-4">
            Join this Circle to attend online and offline events
          </p>
          <div className="space-y-2 max-w-sm mx-auto">
            {[1, 2].map((i) => (
              <div key={i} className="h-16 rounded-xl bg-[hsl(48,23%,96%)] animate-pulse" />
            ))}
          </div>
        </CozyCard>
      </CozyBody>
    );
  }

  // Find next upcoming meeting
  const nextMeeting = meetings.find(m => isFuture(new Date(m.meeting_date)));

  return (
    <CozyBody>
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-[hsl(41,82%,52%)]/10 flex items-center justify-center">
            <CalendarIcon className="h-5 w-5 text-[hsl(41,82%,52%)]" />
          </div>
          <div>
            <h2 className="text-xl font-semibold text-[hsl(240,92%,11%)]">Events</h2>
            <p className="text-sm text-[hsl(237,17%,37%)]">Online and offline events</p>
          </div>
        </div>
        {canCreateEvents && (
          <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
            <DialogTrigger asChild>
              <Button className="rounded-full bg-[hsl(41,82%,52%)] text-[#2A2209] hover:bg-[hsl(41,82%,48%)]">
                <Plus className="h-4 w-4 mr-2" />
                Schedule
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-lg bg-[#F7F7F2] border-white/50 max-h-[85vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle className="text-[hsl(240,92%,11%)]">Schedule a Gathering</DialogTitle>
                <DialogDescription className="text-[hsl(237,17%,37%)]">
                  Create a new live session for your Circle members
                </DialogDescription>
              </DialogHeader>
              <AddMeetingForm
                circleId={circleId!}
                onSuccess={() => {
                  setShowAddDialog(false);
                  fetchMeetings();
                }}
              />
            </DialogContent>
          </Dialog>
        )}
      </div>

      {/* Next Meeting Hero */}
      {nextMeeting && (
        <CozyCard className="mb-6 bg-gradient-to-br from-[hsl(240,92%,11%)] to-[hsl(240,92%,18%)] text-white">
          <div className="flex items-center gap-2 mb-3">
            <Badge className="bg-[hsl(41,82%,52%)] text-[#2A2209] rounded-full">Next Gathering</Badge>
          </div>
          <h3 className="text-xl font-semibold mb-2">{nextMeeting.title}</h3>
          {nextMeeting.description && (
            <p className="text-white/80 text-sm mb-4">{nextMeeting.description}</p>
          )}
          <div className="flex flex-wrap gap-4 text-sm text-white/70 mb-4">
            <div className="flex items-center gap-1.5">
              <CalendarIcon className="h-4 w-4" />
              {format(new Date(nextMeeting.meeting_date), "MMM d, yyyy")}
            </div>
            <div className="flex items-center gap-1.5">
              <Clock className="h-4 w-4" />
              {format(new Date(nextMeeting.meeting_date), "h:mm a")}
            </div>
            <div className="flex items-center gap-1.5">
              <Users className="h-4 w-4" />
              {nextMeeting.attendee_count} attending
            </div>
          </div>
          <div className="flex gap-2">
            {nextMeeting.user_rsvp !== "confirmed" ? (
              <Button
                onClick={() => handleRSVP(nextMeeting.id, "confirmed")}
                className="rounded-full bg-[hsl(41,82%,52%)] text-[#2A2209] hover:bg-[hsl(41,82%,48%)]"
              >
                <Check className="h-4 w-4 mr-1.5" />
                RSVP Yes
              </Button>
            ) : (
              <>
                <Badge className="bg-white/20 text-white rounded-full py-2 px-4">
                  <Check className="h-3 w-3 mr-1" />
                  You're going
                </Badge>
                {nextMeeting.meeting_link && (
                  <Button asChild size="sm" className="rounded-full bg-white/20 text-white hover:bg-white/30">
                    <a href={nextMeeting.meeting_link} target="_blank" rel="noopener noreferrer">
                      <ExternalLink className="h-4 w-4 mr-1.5" />
                      Join
                    </a>
                  </Button>
                )}
              </>
            )}
          </div>
        </CozyCard>
      )}

      {/* Filter Tabs */}
      <div className="flex gap-2 mb-6">
        {(["upcoming", "past", "all"] as const).map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
              filter === f
                ? "bg-[hsl(240,92%,11%)] text-white"
                : "bg-white text-[hsl(237,17%,37%)] hover:bg-[hsl(48,23%,96%)]"
            }`}
          >
            {f.charAt(0).toUpperCase() + f.slice(1)}
          </button>
        ))}
      </div>

      {/* Meetings List */}
      {loading ? (
        <div className="flex justify-center py-8">
          <Loader2 className="h-8 w-8 animate-spin text-[hsl(237,17%,37%)]" />
        </div>
      ) : meetings.length === 0 ? (
        <CozyCard className="text-center py-12">
          <CalendarIcon className="h-12 w-12 mx-auto text-[hsl(237,17%,37%)]/40 mb-4" />
          <p className="text-[hsl(237,17%,37%)]">
            {filter === "upcoming" 
              ? "No upcoming gatherings scheduled" 
              : filter === "past" 
              ? "No past gatherings" 
              : "No gatherings yet"}
          </p>
          {isGuide && filter === "upcoming" && (
            <Button 
              className="mt-4 rounded-full bg-[hsl(41,82%,52%)] text-[#2A2209]" 
              onClick={() => setShowAddDialog(true)}
            >
              Schedule First Gathering
            </Button>
          )}
        </CozyCard>
      ) : (
        <div className="space-y-3">
          {meetings.filter(m => m.id !== nextMeeting?.id || filter !== "upcoming").map((meeting) => (
            <MeetingCard
              key={meeting.id}
              meeting={meeting}
              isGuide={isGuide}
              onRSVP={handleRSVP}
            />
          ))}
        </div>
      )}
    </CozyBody>
  );
}

function MeetingCard({
  meeting,
  isGuide,
  onRSVP,
}: {
  meeting: Meeting;
  isGuide: boolean;
  onRSVP: (meetingId: string, status: "confirmed" | "declined") => void;
}) {
  const meetingDate = new Date(meeting.meeting_date);
  const isUpcoming = isFuture(meetingDate);
  const isPastMeeting = isPast(meetingDate);

  return (
    <CozyCard className={`flex items-center gap-4 ${isPastMeeting ? "opacity-60" : ""}`}>
      {/* Date Badge */}
      <div className="flex-shrink-0 w-14 h-14 rounded-xl bg-[hsl(41,82%,52%)]/10 flex flex-col items-center justify-center">
        <span className="text-xs font-medium text-[hsl(41,82%,52%)] uppercase">{format(meetingDate, "MMM")}</span>
        <span className="text-xl font-bold text-[hsl(240,92%,11%)]">{format(meetingDate, "d")}</span>
      </div>

      {/* Details */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-1">
          <h4 className="font-semibold text-[hsl(240,92%,11%)] truncate">{meeting.title}</h4>
          {meeting.user_rsvp === "confirmed" && (
            <Badge className="bg-green-100 text-green-700 rounded-full text-xs">Going</Badge>
          )}
        </div>
        <div className="flex flex-wrap gap-3 text-xs text-[hsl(237,17%,37%)]">
          <span className="flex items-center gap-1">
            <Clock className="h-3 w-3" />
            {format(meetingDate, "h:mm a")}
          </span>
          {meeting.location && (
            <span className="flex items-center gap-1">
              <MapPin className="h-3 w-3" />
              {meeting.location}
            </span>
          )}
          <span className="flex items-center gap-1">
            <Users className="h-3 w-3" />
            {meeting.attendee_count}
          </span>
        </div>
      </div>

      {/* Actions */}
      {isUpcoming && (
        <div className="flex gap-2">
          {meeting.user_rsvp !== "confirmed" ? (
            <Button
              size="sm"
              onClick={() => onRSVP(meeting.id, "confirmed")}
              className="rounded-full bg-[hsl(240,92%,11%)] text-white"
            >
              RSVP
            </Button>
          ) : meeting.meeting_link ? (
            <Button asChild size="sm" className="rounded-full bg-[hsl(41,82%,52%)] text-[#2A2209]">
              <a href={meeting.meeting_link} target="_blank" rel="noopener noreferrer">
                Join
              </a>
            </Button>
          ) : null}
        </div>
      )}
    </CozyCard>
  );
}

function AddMeetingForm({
  circleId,
  onSuccess,
}: {
  circleId: string;
  onSuccess: () => void;
}) {
  const { user } = useAuth();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(undefined);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [selectedHour, setSelectedHour] = useState("10");
  const [selectedMinute, setSelectedMinute] = useState("00");
  const [selectedAmPm, setSelectedAmPm] = useState("AM");
  const [duration, setDuration] = useState("60");
  const [meetingLink, setMeetingLink] = useState("");
  const [calendarOpen, setCalendarOpen] = useState(false);
  const [meetingType, setMeetingType] = useState<"online" | "in-person" | "hybrid">("online");
  const [isRecurring, setIsRecurring] = useState(false);
  const [recurringCount, setRecurringCount] = useState("4");
  const [recurringFrequency, setRecurringFrequency] = useState<"weekly" | "monthly">("weekly");
  const [coverImageUrl, setCoverImageUrl] = useState("");
  const [uploadingImage, setUploadingImage] = useState(false);

  const handleCoverImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !user) return;
    if (file.size > 5 * 1024 * 1024) {
      toast({ title: "File too large", description: "Max 5MB", variant: "destructive" });
      return;
    }
    setUploadingImage(true);
    try {
      const ext = file.name.split('.').pop();
      const path = `circle-events/${circleId}/${Date.now()}.${ext}`;
      const { error: uploadError } = await supabase.storage.from("documents").upload(path, file);
      if (uploadError) throw uploadError;
      const { data: { publicUrl } } = supabase.storage.from("documents").getPublicUrl(path);
      setCoverImageUrl(publicUrl);
    } catch (err: any) {
      toast({ title: "Upload failed", description: err.message, variant: "destructive" });
    } finally {
      setUploadingImage(false);
    }
  };

  // Generate time options
  const hours = Array.from({ length: 12 }, (_, i) => String(i + 1).padStart(2, '0'));
  const minutes = ["00", "15", "30", "45"];

  const quickDurations = [
    { label: "30 min", value: "30" },
    { label: "1 hour", value: "60" },
    { label: "1.5 hrs", value: "90" },
    { label: "2 hours", value: "120" },
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !selectedDate) return;

    setLoading(true);
    try {
      // Build the date-time
      let hour = parseInt(selectedHour);
      if (selectedAmPm === "PM" && hour !== 12) hour += 12;
      if (selectedAmPm === "AM" && hour === 12) hour = 0;
      
      const dateTime = setMinutes(setHours(selectedDate, hour), parseInt(selectedMinute));

      const meetingsToInsert = [];
      const totalOccurrences = isRecurring ? parseInt(recurringCount) : 1;

      for (let i = 0; i < totalOccurrences; i++) {
        const eventDate = new Date(dateTime);
        if (recurringFrequency === "weekly") {
          eventDate.setDate(eventDate.getDate() + i * 7);
        } else {
          eventDate.setMonth(eventDate.getMonth() + i);
        }
        meetingsToInsert.push({
          circle_id: circleId,
          created_by: user.id,
          title,
          description: description || null,
          meeting_date: eventDate.toISOString(),
          duration_minutes: parseInt(duration),
          meeting_link: meetingLink || null,
          location: meetingType === "online" ? "Online" : meetingType === "hybrid" ? "Hybrid" : "In-Person",
          meeting_type: meetingType,
          max_attendees: null,
          cover_image_url: coverImageUrl || null,
        });
      }

      const { error } = await supabase.from("circle_meetings").insert(meetingsToInsert);

      if (error) throw error;

      toast({
        title: "Event Scheduled! 🎉",
        description: isRecurring 
          ? `${title} — ${totalOccurrences} ${recurringFrequency} events starting ${format(dateTime, "MMM d 'at' h:mm a")}`
          : `${title} on ${format(dateTime, "MMM d 'at' h:mm a")}`,
      });

      onSuccess();
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {/* Title */}
      <div className="space-y-2">
        <Label className="text-[hsl(240,92%,11%)] font-medium">Event Name</Label>
        <Input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="e.g. Weekly Q&A, Workshop, Office Hours"
          className="rounded-xl border-[hsl(237,17%,37%)]/20 h-11"
          required
        />
      </div>

      {/* Date Picker */}
      <div className="space-y-2">
        <Label className="text-[hsl(240,92%,11%)] font-medium">Date</Label>
        <Popover open={calendarOpen} onOpenChange={setCalendarOpen}>
          <PopoverTrigger asChild>
            <Button
              variant="outline"
              className={cn(
                "w-full justify-start text-left font-normal rounded-xl h-11 border-[hsl(237,17%,37%)]/20",
                !selectedDate && "text-muted-foreground"
              )}
            >
              <CalendarIcon className="mr-2 h-4 w-4" />
              {selectedDate ? format(selectedDate, "EEEE, MMMM d, yyyy") : "Pick a date"}
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-auto p-0" align="start">
            <Calendar
              mode="single"
              selected={selectedDate}
              onSelect={(date) => {
                setSelectedDate(date);
                setCalendarOpen(false);
              }}
              disabled={(date) => date < new Date(new Date().setHours(0, 0, 0, 0))}
              initialFocus
              className="p-3 pointer-events-auto"
            />
          </PopoverContent>
        </Popover>
      </div>

      {/* Time Picker - Simple dropdowns */}
      <div className="space-y-2">
        <Label className="text-[hsl(240,92%,11%)] font-medium">Time</Label>
        <div className="flex items-center gap-2">
          <Select value={selectedHour} onValueChange={setSelectedHour}>
            <SelectTrigger className="w-20 rounded-xl border-[hsl(237,17%,37%)]/20 h-11">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {hours.map(h => (
                <SelectItem key={h} value={h}>{h}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <span className="text-lg font-bold text-[hsl(237,17%,37%)]">:</span>
          <Select value={selectedMinute} onValueChange={setSelectedMinute}>
            <SelectTrigger className="w-20 rounded-xl border-[hsl(237,17%,37%)]/20 h-11">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {minutes.map(m => (
                <SelectItem key={m} value={m}>{m}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={selectedAmPm} onValueChange={setSelectedAmPm}>
            <SelectTrigger className="w-20 rounded-xl border-[hsl(237,17%,37%)]/20 h-11">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="AM">AM</SelectItem>
              <SelectItem value="PM">PM</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Duration Quick Select */}
      <div className="space-y-2">
        <Label className="text-[hsl(240,92%,11%)] font-medium">Duration</Label>
        <div className="flex gap-2">
          {quickDurations.map(d => (
            <button
              key={d.value}
              type="button"
              onClick={() => setDuration(d.value)}
              className={cn(
                "flex-1 py-2 px-3 rounded-xl text-sm font-medium transition-colors border",
                duration === d.value
                  ? "bg-[hsl(240,92%,11%)] text-white border-[hsl(240,92%,11%)]"
                  : "bg-white text-[hsl(237,17%,37%)] border-[hsl(237,17%,37%)]/20 hover:bg-[hsl(48,23%,96%)]"
              )}
            >
              {d.label}
            </button>
          ))}
        </div>
      </div>

      {/* Event Type */}
      <div className="space-y-2">
        <Label className="text-[hsl(240,92%,11%)] font-medium">Event Type</Label>
        <div className="flex gap-2">
          {([
            { label: "Online", value: "online" as const },
            { label: "In-Person", value: "in-person" as const },
            { label: "Hybrid", value: "hybrid" as const },
          ]).map(t => (
            <button
              key={t.value}
              type="button"
              onClick={() => setMeetingType(t.value)}
              className={cn(
                "flex-1 py-2 px-3 rounded-xl text-sm font-medium transition-colors border",
                meetingType === t.value
                  ? "bg-[hsl(240,92%,11%)] text-white border-[hsl(240,92%,11%)]"
                  : "bg-white text-[hsl(237,17%,37%)] border-[hsl(237,17%,37%)]/20 hover:bg-[hsl(48,23%,96%)]"
              )}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* Meeting Link */}
      <div className="space-y-2">
        <Label className="text-[hsl(240,92%,11%)] font-medium">Meeting Link <span className="text-[hsl(237,17%,37%)] font-normal">(optional)</span></Label>
        <Input
          type="url"
          value={meetingLink}
          onChange={(e) => setMeetingLink(e.target.value)}
          placeholder="https://zoom.us/j/..."
          className="rounded-xl border-[hsl(237,17%,37%)]/20 h-11"
        />
      </div>

      {/* Description */}
      <div className="space-y-2">
        <Label className="text-[hsl(240,92%,11%)] font-medium">Description <span className="text-[hsl(237,17%,37%)] font-normal">(optional)</span></Label>
        <Textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="What will this event cover?"
          rows={2}
          className="rounded-xl border-[hsl(237,17%,37%)]/20"
        />
      </div>

      {/* Cover Image */}
      <div className="space-y-2">
        <Label className="text-[hsl(240,92%,11%)] font-medium">Cover Image <span className="text-[hsl(237,17%,37%)] font-normal">(optional)</span></Label>
        {coverImageUrl ? (
          <div className="relative rounded-xl overflow-hidden h-32">
            <img src={coverImageUrl} alt="Event cover" className="w-full h-full object-cover" />
            <button
              type="button"
              onClick={() => setCoverImageUrl("")}
              className="absolute top-2 right-2 bg-black/60 text-white rounded-full p-1 hover:bg-black/80 text-xs px-2"
            >
              Remove
            </button>
          </div>
        ) : (
          <label className="flex items-center justify-center gap-2 h-24 border-2 border-dashed border-[hsl(237,17%,37%)]/20 rounded-xl cursor-pointer hover:bg-[hsl(48,23%,96%)] transition-colors">
            {uploadingImage ? (
              <Loader2 className="h-5 w-5 animate-spin text-[hsl(237,17%,37%)]" />
            ) : (
              <>
                <ImageIcon className="h-5 w-5 text-[hsl(237,17%,37%)]" />
                <span className="text-sm text-[hsl(237,17%,37%)]">Upload cover image</span>
              </>
            )}
            <input type="file" accept="image/*" className="hidden" onChange={handleCoverImageUpload} disabled={uploadingImage} />
          </label>
        )}
      </div>

      {/* Recurring */}
      <div className="space-y-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setIsRecurring(!isRecurring)}
            className={cn(
              "w-10 h-6 rounded-full transition-colors relative",
              isRecurring ? "bg-[hsl(240,92%,11%)]" : "bg-[hsl(237,17%,37%)]/20"
            )}
          >
            <span className={cn(
              "absolute top-1 w-4 h-4 rounded-full bg-white transition-transform",
              isRecurring ? "left-5" : "left-1"
            )} />
          </button>
           <Label className="text-[hsl(240,92%,11%)] font-medium cursor-pointer" onClick={() => setIsRecurring(!isRecurring)}>
            Recurring event
          </Label>
        </div>
        {isRecurring && (
          <div className="flex items-center gap-2 pl-13 flex-wrap">
            <span className="text-sm text-[hsl(237,17%,37%)]">Every</span>
            <Select value={recurringFrequency} onValueChange={(v) => setRecurringFrequency(v as "weekly" | "monthly")}>
              <SelectTrigger className="w-28 rounded-xl border-[hsl(237,17%,37%)]/20 h-9">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="weekly">Week</SelectItem>
                <SelectItem value="monthly">Month</SelectItem>
              </SelectContent>
            </Select>
            <span className="text-sm text-[hsl(237,17%,37%)]">for</span>
            <Select value={recurringCount} onValueChange={setRecurringCount}>
              <SelectTrigger className="w-20 rounded-xl border-[hsl(237,17%,37%)]/20 h-9">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {(recurringFrequency === "weekly" ? ["2","3","4","6","8","12"] : ["2","3","4","6","12"]).map(n => (
                  <SelectItem key={n} value={n}>{n}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <span className="text-sm text-[hsl(237,17%,37%)]">{recurringFrequency === "weekly" ? "weeks" : "months"}</span>
          </div>
        )}
      </div>

      {/* Preview */}
      {selectedDate && title && (
        <div className="bg-[hsl(48,23%,96%)] rounded-xl p-3 text-sm text-[hsl(237,17%,37%)]">
          <span className="font-medium text-[hsl(240,92%,11%)]">Preview:</span>{" "}
          {title} — {format(selectedDate, "MMM d, yyyy")} at {selectedHour}:{selectedMinute} {selectedAmPm} ({duration} min)
        </div>
      )}

      <Button 
        type="submit" 
        className="w-full rounded-full bg-[hsl(41,82%,52%)] text-[#2A2209] hover:bg-[hsl(41,82%,48%)] h-11" 
        disabled={loading || !selectedDate || !title}
      >
        {loading && <Loader2 className="h-4 w-4 animate-spin mr-2" />}
        <CalendarIcon className="h-4 w-4 mr-2" />
        Schedule Event
      </Button>
    </form>
  );
}