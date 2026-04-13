import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Calendar, Clock, Video, MessageSquare, Target, Users, Plus } from 'lucide-react';
import { format, isToday, isFuture, isPast } from 'date-fns';
import { useSessionManagement, type MentorshipSession } from '@/hooks/useSessionManagement';
import { SessionScheduler } from './SessionScheduler';
import { GoalTracker } from './GoalTracker';
import { SessionFeedbackForm, SessionFeedbackDisplay } from './SessionFeedback';

interface SessionDashboardProps {
  userRole?: 'mentor' | 'mentee';
  mentorId?: string;
  menteeId?: string;
}

export const SessionDashboard = ({ userRole = 'mentee', mentorId, menteeId }: SessionDashboardProps) => {
  const { sessions, feedback, updateSession } = useSessionManagement();
  const [showScheduler, setShowScheduler] = useState(false);
  const [selectedSession, setSelectedSession] = useState<MentorshipSession | null>(null);
  const [showFeedback, setShowFeedback] = useState(false);

  // Filter sessions
  const upcomingSessions = sessions.filter(s => isFuture(new Date(s.scheduled_at)));
  const todaySessions = sessions.filter(s => isToday(new Date(s.scheduled_at)));
  const pastSessions = sessions.filter(s => isPast(new Date(s.scheduled_at)) && !isToday(new Date(s.scheduled_at)));

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'scheduled': return 'bg-blue-100 text-blue-700 border-blue-200';
      case 'completed': return 'bg-green-100 text-green-700 border-green-200';
      case 'cancelled': return 'bg-red-100 text-red-700 border-red-200';
      case 'no_show': return 'bg-orange-100 text-orange-700 border-orange-200';
      default: return 'bg-gray-100 text-gray-700 border-gray-200';
    }
  };

  const getSessionTypeLabel = (type: string) => {
    switch (type) {
      case 'introduction': return 'Introduction';
      case 'goal_setting': return 'Goal Setting';
      case 'progress_review': return 'Progress Review';
      default: return 'Regular Session';
    }
  };

  const handleStatusUpdate = async (sessionId: string, status: MentorshipSession['status']) => {
    await updateSession(sessionId, { status });
  };

  const SessionCard = ({ session }: { session: MentorshipSession }) => (
    <Card className="p-4">
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-2">
          <Calendar className="h-4 w-4 text-muted-foreground" />
          <span className="font-medium">
            {format(new Date(session.scheduled_at), 'PPP')}
          </span>
        </div>
        <Badge className={getStatusColor(session.status)}>
          {session.status}
        </Badge>
      </div>

      <div className="space-y-2">
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Clock className="h-4 w-4" />
          <span>
            {format(new Date(session.scheduled_at), 'p')} ({session.duration_minutes} min)
          </span>
        </div>

        <div className="flex items-center gap-2 text-sm">
          <span className="font-medium">Type:</span>
          <Badge variant="outline">{getSessionTypeLabel(session.session_type)}</Badge>
        </div>

        {session.agenda && (
          <p className="text-sm text-muted-foreground">{session.agenda}</p>
        )}

        {session.meeting_link && (
          <Button
            variant="outline"
            size="sm"
            className="w-full mt-3"
            onClick={() => window.open(session.meeting_link, '_blank')}
          >
            <Video className="h-4 w-4 mr-2" />
            Join Meeting
          </Button>
        )}

        <div className="flex gap-2 mt-3">
          {session.status === 'scheduled' && (
            <>
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleStatusUpdate(session.id, 'completed')}
              >
                Mark Complete
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleStatusUpdate(session.id, 'cancelled')}
              >
                Cancel
              </Button>
            </>
          )}
          
          {session.status === 'completed' && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setSelectedSession(session);
                setShowFeedback(true);
              }}
            >
              <MessageSquare className="h-4 w-4 mr-2" />
              Give Feedback
            </Button>
          )}
        </div>
      </div>
    </Card>
  );

  const SessionStats = () => {
    const totalSessions = sessions.length;
    const completedSessions = sessions.filter(s => s.status === 'completed').length;
    const upcomingCount = upcomingSessions.length;
    const averageRating = feedback.length > 0 
      ? (feedback.reduce((sum, f) => sum + f.rating, 0) / feedback.length).toFixed(1)
      : 'N/A';

    return (
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <Card>
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold text-primary">{totalSessions}</div>
            <div className="text-sm text-muted-foreground">Total Sessions</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold text-green-600">{completedSessions}</div>
            <div className="text-sm text-muted-foreground">Completed</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold text-blue-600">{upcomingCount}</div>
            <div className="text-sm text-muted-foreground">Upcoming</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold text-yellow-600">{averageRating}</div>
            <div className="text-sm text-muted-foreground">Avg Rating</div>
          </CardContent>
        </Card>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Session Management</h1>
        <Button onClick={() => setShowScheduler(true)} className="flex items-center gap-2">
          <Plus className="h-4 w-4" />
          Schedule Session
        </Button>
      </div>

      <SessionStats />

      <Tabs defaultValue="sessions" className="space-y-6">
        <TabsList>
          <TabsTrigger value="sessions">Sessions</TabsTrigger>
          <TabsTrigger value="goals">Goals</TabsTrigger>
          <TabsTrigger value="feedback">Feedback</TabsTrigger>
        </TabsList>

        <TabsContent value="sessions" className="space-y-6">
          {todaySessions.length > 0 && (
            <div>
              <h2 className="text-lg font-semibold mb-3">Today's Sessions</h2>
              <div className="grid gap-4">
                {todaySessions.map(session => (
                  <SessionCard key={session.id} session={session} />
                ))}
              </div>
            </div>
          )}

          {upcomingSessions.length > 0 && (
            <div>
              <h2 className="text-lg font-semibold mb-3">Upcoming Sessions</h2>
              <div className="grid gap-4">
                {upcomingSessions.map(session => (
                  <SessionCard key={session.id} session={session} />
                ))}
              </div>
            </div>
          )}

          {pastSessions.length > 0 && (
            <div>
              <h2 className="text-lg font-semibold mb-3">Past Sessions</h2>
              <div className="grid gap-4">
                {pastSessions.slice(0, 5).map(session => (
                  <SessionCard key={session.id} session={session} />
                ))}
              </div>
            </div>
          )}

          {sessions.length === 0 && (
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-8 text-center">
                <Calendar className="h-12 w-12 text-muted-foreground mb-4" />
                <h3 className="text-lg font-medium mb-2">No sessions scheduled</h3>
                <p className="text-muted-foreground mb-4">
                  Schedule your first mentorship session to get started
                </p>
                <Button onClick={() => setShowScheduler(true)}>
                  Schedule Session
                </Button>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="goals">
          <GoalTracker mentorId={mentorId} />
        </TabsContent>

        <TabsContent value="feedback">
          <SessionFeedbackDisplay feedback={feedback} />
        </TabsContent>
      </Tabs>

      {/* Schedule Session Dialog */}
      <Dialog open={showScheduler} onOpenChange={setShowScheduler}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Schedule New Session</DialogTitle>
          </DialogHeader>
          <SessionScheduler
            mentorId={mentorId}
            menteeId={menteeId}
            onScheduled={() => setShowScheduler(false)}
            onCancel={() => setShowScheduler(false)}
          />
        </DialogContent>
      </Dialog>

      {/* Feedback Dialog */}
      <Dialog open={showFeedback} onOpenChange={setShowFeedback}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Session Feedback</DialogTitle>
          </DialogHeader>
          {selectedSession && (
            <SessionFeedbackForm
              session={selectedSession}
              onFeedbackSubmitted={() => {
                setShowFeedback(false);
                setSelectedSession(null);
              }}
            />
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};