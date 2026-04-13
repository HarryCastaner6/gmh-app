import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import { 
  Code, 
  Database, 
  TrendingUp, 
  Calendar, 
  MessageSquare, 
  Users,
  Copy,
  ExternalLink,
  CheckCircle,
  Play
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const apiEndpoints = [
  {
    method: "GET",
    endpoint: "/api/mentors",
    description: "Retrieve all verified mentors with filtering options",
    parameters: ["expertise", "rating", "availability", "location"],
    response: "Array of mentor objects with profile data"
  },
  {
    method: "POST",
    endpoint: "/api/matching/analyze",
    description: "Get AI-powered mentor recommendations for a user",
    parameters: ["user_goals", "learning_style", "preferences"],
    response: "Ranked list of mentor matches with compatibility scores"
  },
  {
    method: "POST",
    endpoint: "/api/sessions/schedule",
    description: "Schedule a mentorship session",
    parameters: ["mentor_id", "date_time", "duration", "session_type"],
    response: "Session confirmation with calendar integration"
  },
  {
    method: "GET",
    endpoint: "/api/analytics/user",
    description: "User progress and engagement analytics",
    parameters: ["time_range", "metrics"],
    response: "Analytics data with progress tracking"
  }
];

const integrations = [
  {
    name: "Calendar Integration",
    icon: Calendar,
    description: "Google Calendar, Outlook, and Apple Calendar sync",
    status: "available",
    endpoints: ["/api/calendar/sync", "/api/calendar/events"]
  },
  {
    name: "CRM Integration",
    icon: Database,
    description: "Salesforce, HubSpot, and Pipedrive integration",
    status: "beta",
    endpoints: ["/api/crm/contacts", "/api/crm/opportunities"]
  },
  {
    name: "Communication",
    icon: MessageSquare,
    description: "Slack, Teams, and Discord integration",
    status: "coming-soon",
    endpoints: ["/api/messaging/send", "/api/messaging/channels"]
  },
  {
    name: "Analytics",
    icon: TrendingUp,
    description: "Google Analytics and Mixpanel integration",
    status: "available",
    endpoints: ["/api/analytics/track", "/api/analytics/report"]
  }
];

export const APIPreview = () => {
  const [selectedEndpoint, setSelectedEndpoint] = useState(apiEndpoints[0]);
  const [copied, setCopied] = useState(false);
  const { toast } = useToast();

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    toast({
      title: "Copied!",
      description: "API endpoint copied to clipboard",
    });
    setTimeout(() => setCopied(false), 2000);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'available': return 'bg-green-100 text-green-700 border-green-200';
      case 'beta': return 'bg-blue-100 text-blue-700 border-blue-200';
      case 'coming-soon': return 'bg-gray-100 text-gray-700 border-gray-200';
      default: return 'bg-gray-100 text-gray-700 border-gray-200';
    }
  };

  const exampleResponse = {
    "mentors": [
      {
        "id": "mentor_123",
        "name": "Sarah Chen",
        "title": "VP of Product at Stripe",
        "expertise": ["Product Strategy", "Team Leadership", "Fintech"],
        "rating": 4.9,
        "sessions_completed": 47,
        "availability": "weekends",
        "match_score": 94
      }
    ]
  };

  return (
    <div className="max-w-6xl mx-auto p-6 space-y-6">
      <div className="text-center mb-8">
        <h2 className="text-3xl font-bold text-foreground mb-4">API & Integration Preview</h2>
        <p className="text-muted-foreground">
          Explore our developer ecosystem and integration capabilities
        </p>
        <Badge className="mt-2 bg-gradient-to-r from-purple-600 to-blue-600 text-white">
          <Code className="w-3 h-3 mr-1" />
          Developer Preview
        </Badge>
      </div>

      <Tabs defaultValue="endpoints" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="endpoints">API Endpoints</TabsTrigger>
          <TabsTrigger value="integrations">Integrations</TabsTrigger>
          <TabsTrigger value="playground">API Playground</TabsTrigger>
        </TabsList>

        <TabsContent value="endpoints" className="space-y-6">
          <div className="grid md:grid-cols-2 gap-6">
            {/* Endpoint List */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Database className="w-5 h-5" />
                  Available Endpoints
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {apiEndpoints.map((endpoint, index) => (
                    <div
                      key={index}
                      onClick={() => setSelectedEndpoint(endpoint)}
                      className={`cursor-pointer p-3 rounded-lg border transition-colors ${
                        selectedEndpoint === endpoint
                          ? 'border-blue-500 bg-blue-50 dark:bg-blue-950'
                          : 'border-border hover:bg-muted'
                      }`}
                    >
                      <div className="flex items-center gap-2 mb-1">
                        <Badge
                          variant={endpoint.method === 'GET' ? 'secondary' : 'default'}
                          className="text-xs"
                        >
                          {endpoint.method}
                        </Badge>
                        <code className="text-sm font-mono">{endpoint.endpoint}</code>
                      </div>
                      <p className="text-xs text-muted-foreground">{endpoint.description}</p>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Endpoint Details */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <span>Endpoint Details</span>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => copyToClipboard(selectedEndpoint.endpoint)}
                  >
                    {copied ? <CheckCircle className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                  </Button>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <Badge>{selectedEndpoint.method}</Badge>
                    <code className="font-mono text-sm bg-muted px-2 py-1 rounded">
                      {selectedEndpoint.endpoint}
                    </code>
                  </div>
                  <p className="text-sm text-muted-foreground">{selectedEndpoint.description}</p>
                </div>

                <div>
                  <h4 className="font-medium mb-2">Parameters</h4>
                  <div className="flex flex-wrap gap-1">
                    {selectedEndpoint.parameters.map((param) => (
                      <Badge key={param} variant="secondary" className="text-xs">
                        {param}
                      </Badge>
                    ))}
                  </div>
                </div>

                <div>
                  <h4 className="font-medium mb-2">Example Response</h4>
                  <ScrollArea className="h-32 border rounded-lg p-3 bg-muted">
                    <pre className="text-xs">
                      {JSON.stringify(exampleResponse, null, 2)}
                    </pre>
                  </ScrollArea>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="integrations" className="space-y-6">
          <div className="grid md:grid-cols-2 gap-6">
            {integrations.map((integration, index) => (
              <Card key={index} className="relative">
                <CardHeader>
                  <CardTitle className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-gradient-to-r from-purple-600 to-blue-600 rounded-lg flex items-center justify-center">
                      <integration.icon className="w-5 h-5 text-white" />
                    </div>
                    <div>
                      <span>{integration.name}</span>
                      <Badge className={`ml-2 text-xs ${getStatusColor(integration.status)}`}>
                        {integration.status.replace('-', ' ')}
                      </Badge>
                    </div>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground mb-4">
                    {integration.description}
                  </p>
                  
                  <div className="space-y-2">
                    <h5 className="text-sm font-medium">Available Endpoints:</h5>
                    {integration.endpoints.map((endpoint) => (
                      <code
                        key={endpoint}
                        className="block text-xs font-mono bg-muted px-2 py-1 rounded"
                      >
                        {endpoint}
                      </code>
                    ))}
                  </div>

                  <Button 
                    variant="outline" 
                    size="sm" 
                    className="w-full mt-4"
                    disabled={integration.status === 'coming-soon'}
                  >
                    <ExternalLink className="w-3 h-3 mr-2" />
                    {integration.status === 'coming-soon' ? 'Coming Soon' : 'View Documentation'}
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="playground" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Play className="w-5 h-5" />
                API Playground
              </CardTitle>
              <p className="text-sm text-muted-foreground">
                Test API endpoints with live data (Coming Soon)
              </p>
            </CardHeader>
            <CardContent>
              <div className="text-center py-12 bg-gradient-to-r from-purple-50 to-blue-50 dark:from-purple-950 dark:to-blue-950 rounded-lg">
                <div className="w-16 h-16 bg-gradient-to-r from-purple-600 to-blue-600 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Code className="w-8 h-8 text-white" />
                </div>
                <h3 className="text-lg font-semibold text-foreground mb-2">Interactive API Testing</h3>
                <p className="text-muted-foreground mb-4">
                  Try our APIs with real-time responses and interactive documentation
                </p>
                <Badge className="bg-gradient-to-r from-purple-600 to-blue-600 text-white">
                  Available at Launch
                </Badge>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};