import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { 
  MessageSquare, 
  Users, 
  BookOpen, 
  Plus, 
  TrendingUp, 
  Clock, 
  Eye,
  Heart,
  MessageCircle,
  Pin,
  Lock,
  Star
} from 'lucide-react';
import { format } from 'date-fns';
import { useCommunity, type DiscussionForum, type ForumPost, type MentorshipGroup, type ResourceItem } from '@/hooks/useCommunity';
import { CreateForumDialog } from './CreateForumDialog';
import { CreatePostDialog } from './CreatePostDialog';
import { CreateGroupDialog } from './CreateGroupDialog';
import { CreateResourceDialog } from './CreateResourceDialog';

export const CommunityHub = () => {
  const { forums, posts, groups, resources, loading } = useCommunity();
  const [selectedForum, setSelectedForum] = useState<string | null>(null);
  const [showCreateForum, setShowCreateForum] = useState(false);
  const [showCreatePost, setShowCreatePost] = useState(false);
  const [showCreateGroup, setShowCreateGroup] = useState(false);
  const [showCreateResource, setShowCreateResource] = useState(false);

  const getCategoryColor = (category: string) => {
    const colors: Record<string, string> = {
      general: 'bg-blue-100 text-blue-700 border-blue-200',
      career_advice: 'bg-green-100 text-green-700 border-green-200',
      skill_development: 'bg-purple-100 text-purple-700 border-purple-200',
      industry_specific: 'bg-orange-100 text-orange-700 border-orange-200',
      networking: 'bg-pink-100 text-pink-700 border-pink-200',
      mentorship_tips: 'bg-yellow-100 text-yellow-700 border-yellow-200',
    };
    return colors[category] || 'bg-gray-100 text-gray-700 border-gray-200';
  };

  const getPostTypeIcon = (type: string) => {
    switch (type) {
      case 'question': return <MessageCircle className="h-4 w-4" />;
      case 'announcement': return <Star className="h-4 w-4" />;
      case 'resource_share': return <BookOpen className="h-4 w-4" />;
      default: return <MessageSquare className="h-4 w-4" />;
    }
  };

  const ForumCard = ({ forum }: { forum: DiscussionForum }) => (
    <Card className="cursor-pointer hover:shadow-md transition-shadow" onClick={() => setSelectedForum(forum.id)}>
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <CardTitle className="text-lg flex items-center gap-2">
              {forum.is_private && <Lock className="h-4 w-4" />}
              {forum.title}
            </CardTitle>
            <Badge className={getCategoryColor(forum.category)}>
              {forum.category.replace('_', ' ')}
            </Badge>
          </div>
          <div className="text-right text-sm text-muted-foreground">
            <div className="flex items-center gap-2">
              <MessageSquare className="h-4 w-4" />
              {forum.post_count}
            </div>
            <div className="flex items-center gap-2 mt-1">
              <Users className="h-4 w-4" />
              {forum.member_count}
            </div>
          </div>
        </div>
      </CardHeader>
      {forum.description && (
        <CardContent className="pt-0">
          <p className="text-sm text-muted-foreground line-clamp-2">
            {forum.description}
          </p>
        </CardContent>
      )}
    </Card>
  );

  const PostCard = ({ post }: { post: ForumPost }) => (
    <Card className="hover:shadow-sm transition-shadow">
      <CardContent className="p-4">
        <div className="flex items-start gap-3">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-2">
              {post.is_pinned && <Pin className="h-4 w-4 text-yellow-600" />}
              {post.is_locked && <Lock className="h-4 w-4 text-red-600" />}
              {getPostTypeIcon(post.post_type)}
              <Badge variant="outline" className="text-xs">
                {post.post_type.replace('_', ' ')}
              </Badge>
            </div>
            
            <h3 className="font-semibold mb-2 line-clamp-1">{post.title}</h3>
            <p className="text-sm text-muted-foreground line-clamp-2 mb-3">
              {post.content}
            </p>
            
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-1">
                  <Eye className="h-3 w-3" />
                  {post.view_count}
                </div>
                <div className="flex items-center gap-1">
                  <Heart className="h-3 w-3" />
                  {post.like_count}
                </div>
                <div className="flex items-center gap-1">
                  <MessageCircle className="h-3 w-3" />
                  {post.reply_count}
                </div>
              </div>
              <span>{format(new Date(post.created_at), 'MMM d')}</span>
            </div>
          </div>
          
          {post.author && (
            <div className="text-right">
              <div className="text-sm font-medium">{post.author.full_name}</div>
              {post.author.is_mentor && (
                <Badge variant="secondary" className="text-xs mt-1">
                  Mentor
                </Badge>
              )}
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );

  const GroupCard = ({ group }: { group: MentorshipGroup }) => (
    <Card>
      <CardHeader>
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <CardTitle className="text-lg flex items-center gap-2">
              {group.is_private && <Lock className="h-4 w-4" />}
              {group.name}
            </CardTitle>
            <Badge variant="outline">
              {group.group_type.replace('_', ' ')}
            </Badge>
          </div>
          <div className="text-right text-sm text-muted-foreground">
            <div className="flex items-center gap-2">
              <Users className="h-4 w-4" />
              {group.current_members}{group.max_members ? `/${group.max_members}` : ''} members
            </div>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <p className="text-sm text-muted-foreground mb-3">{group.description}</p>
        <div className="flex items-center justify-between">
          <Badge className="bg-blue-100 text-blue-700 border-blue-200">
            {group.focus_area}
          </Badge>
          <Button variant="outline" size="sm">
            {group.requires_approval ? 'Request to Join' : 'Join Group'}
          </Button>
        </div>
      </CardContent>
    </Card>
  );

  const ResourceCard = ({ resource }: { resource: ResourceItem }) => (
    <Card>
      <CardHeader>
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <CardTitle className="text-lg">{resource.title}</CardTitle>
            <div className="flex items-center gap-2 mt-2">
              <Badge variant="outline">
                {resource.content_type}
              </Badge>
              {resource.difficulty_level && (
                <Badge className={
                  resource.difficulty_level === 'beginner' 
                    ? 'bg-green-100 text-green-700 border-green-200'
                    : resource.difficulty_level === 'intermediate'
                    ? 'bg-yellow-100 text-yellow-700 border-yellow-200'
                    : 'bg-red-100 text-red-700 border-red-200'
                }>
                  {resource.difficulty_level}
                </Badge>
              )}
              {resource.is_featured && (
                <Badge className="bg-gold text-white">
                  Featured
                </Badge>
              )}
            </div>
          </div>
          {resource.estimated_time && (
            <div className="flex items-center gap-1 text-sm text-muted-foreground">
              <Clock className="h-4 w-4" />
              {resource.estimated_time}m
            </div>
          )}
        </div>
      </CardHeader>
      <CardContent>
        <p className="text-sm text-muted-foreground mb-3">{resource.description}</p>
        <div className="flex items-center justify-between">
          <div className="flex flex-wrap gap-1">
            {resource.tags.slice(0, 3).map((tag, index) => (
              <Badge key={index} variant="secondary" className="text-xs">
                {tag}
              </Badge>
            ))}
          </div>
          <div className="flex items-center gap-3 text-xs text-muted-foreground">
            <div className="flex items-center gap-1">
              <Eye className="h-3 w-3" />
              {resource.view_count}
            </div>
            <div className="flex items-center gap-1">
              <Heart className="h-3 w-3" />
              {resource.like_count}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );

  const CommunityStats = () => (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
      <Card>
        <CardContent className="p-4 text-center">
          <div className="text-2xl font-bold text-primary">{forums.length}</div>
          <div className="text-sm text-muted-foreground">Forums</div>
        </CardContent>
      </Card>
      <Card>
        <CardContent className="p-4 text-center">
          <div className="text-2xl font-bold text-green-600">{posts.length}</div>
          <div className="text-sm text-muted-foreground">Discussions</div>
        </CardContent>
      </Card>
      <Card>
        <CardContent className="p-4 text-center">
          <div className="text-2xl font-bold text-blue-600">{groups.length}</div>
          <div className="text-sm text-muted-foreground">Groups</div>
        </CardContent>
      </Card>
      <Card>
        <CardContent className="p-4 text-center">
          <div className="text-2xl font-bold text-purple-600">{resources.length}</div>
          <div className="text-sm text-muted-foreground">Resources</div>
        </CardContent>
      </Card>
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Community Hub</h1>
        <div className="flex items-center gap-2">
          <TrendingUp className="h-5 w-5 text-primary" />
          <span className="text-sm text-muted-foreground">Growing community</span>
        </div>
      </div>

      <CommunityStats />

      <Tabs defaultValue="forums" className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="forums">Forums</TabsTrigger>
          <TabsTrigger value="posts">Recent Posts</TabsTrigger>
          <TabsTrigger value="groups">Groups</TabsTrigger>
          <TabsTrigger value="resources">Resources</TabsTrigger>
        </TabsList>

        <TabsContent value="forums" className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold">Discussion Forums</h2>
            <Button onClick={() => setShowCreateForum(true)} className="flex items-center gap-2">
              <Plus className="h-4 w-4" />
              Create Forum
            </Button>
          </div>
          
          <div className="grid gap-4">
            {forums.map(forum => (
              <ForumCard key={forum.id} forum={forum} />
            ))}
            
            {forums.length === 0 && (
              <Card>
                <CardContent className="flex flex-col items-center justify-center py-8 text-center">
                  <MessageSquare className="h-12 w-12 text-muted-foreground mb-4" />
                  <h3 className="text-lg font-medium mb-2">No forums yet</h3>
                  <p className="text-muted-foreground mb-4">
                    Create the first forum to start community discussions
                  </p>
                  <Button onClick={() => setShowCreateForum(true)}>
                    Create Forum
                  </Button>
                </CardContent>
              </Card>
            )}
          </div>
        </TabsContent>

        <TabsContent value="posts" className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold">Recent Discussions</h2>
            <Button onClick={() => setShowCreatePost(true)} className="flex items-center gap-2">
              <Plus className="h-4 w-4" />
              New Post
            </Button>
          </div>
          
          <div className="grid gap-4">
            {posts.map(post => (
              <PostCard key={post.id} post={post} />
            ))}
          </div>
        </TabsContent>

        <TabsContent value="groups" className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold">Mentorship Groups</h2>
            <Button onClick={() => setShowCreateGroup(true)} className="flex items-center gap-2">
              <Plus className="h-4 w-4" />
              Create Group
            </Button>
          </div>
          
          <div className="grid md:grid-cols-2 gap-4">
            {groups.map(group => (
              <GroupCard key={group.id} group={group} />
            ))}
          </div>
        </TabsContent>

        <TabsContent value="resources" className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold">Resource Library</h2>
            <Button onClick={() => setShowCreateResource(true)} className="flex items-center gap-2">
              <Plus className="h-4 w-4" />
              Add Resource
            </Button>
          </div>
          
          <div className="grid md:grid-cols-2 gap-4">
            {resources.map(resource => (
              <ResourceCard key={resource.id} resource={resource} />
            ))}
          </div>
        </TabsContent>
      </Tabs>

      {/* Create Dialogs */}
      <CreateForumDialog open={showCreateForum} onOpenChange={setShowCreateForum} />
      <CreatePostDialog open={showCreatePost} onOpenChange={setShowCreatePost} />
      <CreateGroupDialog open={showCreateGroup} onOpenChange={setShowCreateGroup} />
      <CreateResourceDialog open={showCreateResource} onOpenChange={setShowCreateResource} />
    </div>
  );
};