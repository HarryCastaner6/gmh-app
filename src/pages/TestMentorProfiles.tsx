import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Users, CheckCircle, XCircle, Loader2, ExternalLink, Eye } from 'lucide-react';
import { createTestMentorProfiles, cleanupTestMentors, testMentorProfileViews } from '@/utils/testMentorProfiles';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';

export default function TestMentorProfiles() {
  const [isLoading, setIsLoading] = useState(false);
  const [testResults, setTestResults] = useState<any>(null);
  const [mentorsList, setMentorsList] = useState<any>(null);
  const { user } = useAuth();
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);

  useEffect(() => {
    const checkAdmin = async () => {
      if (!user) { setIsAdmin(false); return; }
      const { data } = await supabase
        .from('profiles')
        .select('is_admin')
        .eq('id', user.id)
        .maybeSingle();
      setIsAdmin(!!data?.is_admin);
    };
    checkAdmin();
  }, [user]);

  const createMentors = async () => {
    setIsLoading(true);
    setTestResults(null);
    
    const results = await createTestMentorProfiles();
    setTestResults(results);
    
    setIsLoading(false);
  };

  const cleanup = async () => {
    setIsLoading(true);
    await cleanupTestMentors();
    setTestResults(null);
    setMentorsList(null);
    setIsLoading(false);
  };

  const testViews = async () => {
    setIsLoading(true);
    const results = await testMentorProfileViews();
    setMentorsList(results);
    setIsLoading(false);
  };

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-8">
          <div className="flex justify-center items-center gap-2 mb-4">
            <Users className="h-8 w-8 text-gmh-amber" />
            <h1 className="text-3xl font-bold">Business Profiles Test</h1>
          </div>
          <p className="text-lg text-muted-foreground">
            Test the live mentor profile system to ensure public profiles work correctly
          </p>
        </div>

        <div className="grid gap-6">
{isAdmin === false && (
            <div className="p-4 rounded-lg border bg-amber-50 text-amber-800">
              You can create and clean up test mentors without logging in. This is restricted to test data only.
            </div>
          )}
          <Card>
            <CardHeader>
              <CardTitle>Test Controls</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex flex-wrap gap-4">
                <Button 
                  onClick={createMentors} 
                  disabled={isLoading}
                  className="flex items-center gap-2"
                >
                  {isLoading ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Users className="h-4 w-4" />
                  )}
                  Create Test Mentors
                </Button>
                
                <Button 
                  onClick={testViews} 
                  disabled={isLoading}
                  variant="outline"
                  className="flex items-center gap-2"
                >
                  {isLoading ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                  Test Profile Views
                </Button>
                
                <Button 
                  onClick={cleanup} 
                  disabled={isLoading}
                  variant="destructive"
                  className="flex items-center gap-2"
                >
                  {isLoading ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <XCircle className="h-4 w-4" />
                  )}
                  Cleanup Test Data
                </Button>
              </div>
              
              <div className="text-sm text-muted-foreground">
                <p><strong>What this test does:</strong></p>
                <ul className="list-disc list-inside space-y-1 mt-2">
                  <li>Creates 3 comprehensive mentor profiles (Alice Smith, David Chen, Sarah Johnson)</li>
                  <li>Sets up complete mentor verification data</li>
                  <li>Tests that profiles are accessible via public URLs</li>
                  <li>Verifies all profile sections display correctly</li>
                </ul>
              </div>
            </CardContent>
          </Card>

          {testResults && (
            <Card>
              <CardHeader>
                <CardTitle>Mentor Creation Results</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {testResults.map((result: any, index: number) => (
                    <div key={index} className="flex items-center justify-between p-4 border rounded-lg">
                      <div className="flex items-center gap-3">
                        {result.success ? (
                          <CheckCircle className="h-5 w-5 text-green-500" />
                        ) : (
                          <XCircle className="h-5 w-5 text-red-500" />
                        )}
                        <div>
                          <p className="font-medium">{result.name}</p>
                          {result.success && (
                            <p className="text-sm text-muted-foreground">
                              Profile URL: {result.profileUrl}
                            </p>
                          )}
                          {result.error && (
                            <p className="text-sm text-red-600">{result.error}</p>
                          )}
                        </div>
                      </div>
                      {result.success && (
                        <Button
                          variant="outline"
                          size="sm"
                          asChild
                        >
                          <a href={result.profileUrl} target="_blank" rel="noopener noreferrer">
                            <ExternalLink className="h-4 w-4 mr-2" />
                            View Profile
                          </a>
                        </Button>
                      )}
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {mentorsList && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  {mentorsList.success ? (
                    <CheckCircle className="h-5 w-5 text-green-500" />
                  ) : (
                    <XCircle className="h-5 w-5 text-red-500" />
                  )}
                  Available Business Profiles
                </CardTitle>
              </CardHeader>
              <CardContent>
                {mentorsList.success ? (
                  <div className="space-y-4">
                    <div className="p-4 bg-green-50 rounded-lg">
                      <p className="text-green-800 font-medium">
                        ✅ {mentorsList.message}
                      </p>
                    </div>
                    
                    {mentorsList.mentors?.length > 0 ? (
                      <div className="grid gap-4">
                        {mentorsList.mentors.map((mentor: any, index: number) => (
                          <div key={index} className="flex items-center justify-between p-4 border rounded-lg">
                            <div className="flex items-center gap-3">
                              <Users className="h-5 w-5 text-gmh-amber" />
                              <div>
                                <p className="font-medium">{mentor.name}</p>
                                <p className="text-sm text-muted-foreground">
                                  Username: {mentor.username}
                                </p>
                                <div className="flex items-center gap-2 mt-1">
                                  <Badge variant={mentor.hasVerificationData ? "default" : "secondary"}>
                                    {mentor.hasVerificationData ? "Complete Profile" : "Basic Profile"}
                                  </Badge>
                                </div>
                              </div>
                            </div>
                            <div className="flex gap-2">
                              <Button
                                variant="outline"
                                size="sm"
                                asChild
                              >
                                <a href={mentor.url} target="_blank" rel="noopener noreferrer">
                                  <ExternalLink className="h-4 w-4 mr-2" />
                                  View Profile
                                </a>
                              </Button>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="text-center py-8">
                        <Users className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                        <p className="text-muted-foreground">No mentor profiles found</p>
                        <p className="text-sm text-muted-foreground mt-2">
                          Create test mentors first to see their profiles
                        </p>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="p-4 bg-red-50 rounded-lg">
                    <p className="text-red-800">❌ Error: {mentorsList.error}</p>
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          {/* Instructions */}
          <Card>
            <CardHeader>
              <CardTitle>How to Test Business Profiles</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="text-sm space-y-2">
                <p><strong>Step 1:</strong> Click "Create Test Mentors" to generate 3 diverse mentor profiles</p>
                <p><strong>Step 2:</strong> Click "Test Profile Views" to see all available mentor profiles</p>
                <p><strong>Step 3:</strong> Click "View Profile" on any mentor to test their public profile page</p>
                <p><strong>Step 4:</strong> Verify all sections are displayed correctly (bio, expertise, achievements, etc.)</p>
                <p><strong>Step 5:</strong> When done testing, click "Cleanup Test Data" to remove test mentors</p>
              </div>
              
              <div className="p-4 bg-blue-50 rounded-lg">
                <p className="text-blue-800 text-sm">
                  <strong>Note:</strong> The mentor profile URLs follow the format <code>/mentor/firstname-lastname</code>
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}