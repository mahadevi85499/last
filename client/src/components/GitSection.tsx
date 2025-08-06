import { useState } from 'react';
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/components/ui/use-toast";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  GitBranch,
  GitCommit,
  GitPullRequest,
  AlertCircle,
  Github,
  Plus,
  Upload,
  ExternalLink,
  Clock,
  FileCode,
  FilePlus,
  FileX,
  FileQuestion
} from "lucide-react";
import { useGitRepo, type GitRepoInfo } from '@/hooks/useGitRepo';

interface GitSectionProps {
  projectDirectory?: string;
}

const GitSection = ({ projectDirectory }: GitSectionProps) => {
  const { toast } = useToast();
  const { gitInfo, loading, error, createAndPushToGitHub, pushToExistingRepo } = useGitRepo(projectDirectory);
  
  // State for dialogs
  const [isNewRepoDialogOpen, setIsNewRepoDialogOpen] = useState(false);
  const [isExistingRepoDialogOpen, setIsExistingRepoDialogOpen] = useState(false);
  const [newRepoName, setNewRepoName] = useState('');
  const [accessToken, setAccessToken] = useState('');
  const [remoteUrl, setRemoteUrl] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  // Debug output
  console.log('GitSection rendered with:', { projectDirectory, gitInfo, loading, error });

  // Handle creating a new repository
  const handleCreateRepo = async () => {
    if (!newRepoName || !accessToken) {
      toast({
        title: 'Missing information',
        description: 'Please provide both repository name and GitHub access token.',
        variant: 'destructive'
      });
      return;
    }

    setIsSubmitting(true);
    try {
      const result = await createAndPushToGitHub(newRepoName, accessToken);
      toast({
        title: 'Success',
        description: result.message,
      });
      setIsNewRepoDialogOpen(false);
      setNewRepoName('');
      setAccessToken('');
    } catch (err) {
      toast({
        title: 'Error',
        description: err instanceof Error ? err.message : 'Failed to create repository',
        variant: 'destructive'
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  // Handle pushing to an existing repository
  const handlePushToExisting = async () => {
    if (!remoteUrl || !accessToken) {
      toast({
        title: 'Missing information',
        description: 'Please provide both remote URL and GitHub access token.',
        variant: 'destructive'
      });
      return;
    }

    setIsSubmitting(true);
    try {
      const result = await pushToExistingRepo(remoteUrl, accessToken);
      toast({
        title: 'Success',
        description: result.message,
      });
      setIsExistingRepoDialogOpen(false);
      setRemoteUrl('');
      setAccessToken('');
    } catch (err) {
      toast({
        title: 'Error',
        description: err instanceof Error ? err.message : 'Failed to push to repository',
        variant: 'destructive'
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  // Render status badges
  const renderStatusBadges = (status?: GitRepoInfo['status']) => {
    if (!status) return null;
    
    return (
      <div className="flex flex-wrap gap-2 mt-2">
        {status.modified.length > 0 && (
          <Badge variant="outline" className="flex items-center gap-1 bg-amber-50 text-amber-700 border-amber-200">
            <FileCode className="h-3 w-3" />
            {status.modified.length} modified
          </Badge>
        )}
        {status.added.length > 0 && (
          <Badge variant="outline" className="flex items-center gap-1 bg-green-50 text-green-700 border-green-200">
            <FilePlus className="h-3 w-3" />
            {status.added.length} added
          </Badge>
        )}
        {status.deleted.length > 0 && (
          <Badge variant="outline" className="flex items-center gap-1 bg-red-50 text-red-700 border-red-200">
            <FileX className="h-3 w-3" />
            {status.deleted.length} deleted
          </Badge>
        )}
        {status.untracked.length > 0 && (
          <Badge variant="outline" className="flex items-center gap-1 bg-gray-50 text-gray-700 border-gray-200">
            <FileQuestion className="h-3 w-3" />
            {status.untracked.length} untracked
          </Badge>
        )}
      </div>
    );
  };

  return (
    <Card className="p-4 shadow-md">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-semibold flex items-center gap-2">
          <GitBranch className="h-5 w-5 text-cyber-blue" />
          Git Repository
        </h2>
        
        {gitInfo?.isGitRepo && (
          <div className="flex gap-2">
            <Dialog open={isNewRepoDialogOpen} onOpenChange={setIsNewRepoDialogOpen}>
              <DialogTrigger asChild>
                <Button size="sm" className="flex items-center gap-1">
                  <Plus className="h-4 w-4" />
                  New Repo
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Create New GitHub Repository</DialogTitle>
                  <DialogDescription>
                    Create a new GitHub repository and push your code.
                  </DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                  <div className="grid gap-2">
                    <label htmlFor="repo-name">Repository Name</label>
                    <Input
                      id="repo-name"
                      value={newRepoName}
                      onChange={(e) => setNewRepoName(e.target.value)}
                      placeholder="my-awesome-project"
                    />
                  </div>
                  <div className="grid gap-2">
                    <label htmlFor="access-token">GitHub Access Token</label>
                    <Input
                      id="access-token"
                      type="password"
                      value={accessToken}
                      onChange={(e) => setAccessToken(e.target.value)}
                      placeholder="ghp_xxxxxxxxxxxx"
                    />
                    <p className="text-xs text-muted-foreground">
                      Create a token with 'repo' scope at{' '}
                      <a 
                        href="https://github.com/settings/tokens/new" 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="text-cyber-blue hover:underline"
                      >
                        GitHub Settings
                      </a>
                    </p>
                  </div>
                </div>
                <DialogFooter>
                  <Button variant="outline" onClick={() => setIsNewRepoDialogOpen(false)}>Cancel</Button>
                  <Button onClick={handleCreateRepo} disabled={isSubmitting}>
                    {isSubmitting ? 'Creating...' : 'Create Repository'}
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>

            <Dialog open={isExistingRepoDialogOpen} onOpenChange={setIsExistingRepoDialogOpen}>
              <DialogTrigger asChild>
                <Button size="sm" variant="outline" className="flex items-center gap-1">
                  <Upload className="h-4 w-4" />
                  Push Code
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Push to Existing Repository</DialogTitle>
                  <DialogDescription>
                    Push your code to an existing GitHub repository.
                  </DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                  <div className="grid gap-2">
                    <label htmlFor="remote-url">Repository URL</label>
                    <Input
                      id="remote-url"
                      value={remoteUrl}
                      onChange={(e) => setRemoteUrl(e.target.value)}
                      placeholder="https://github.com/username/repo.git"
                    />
                  </div>
                  <div className="grid gap-2">
                    <label htmlFor="access-token-existing">GitHub Access Token</label>
                    <Input
                      id="access-token-existing"
                      type="password"
                      value={accessToken}
                      onChange={(e) => setAccessToken(e.target.value)}
                      placeholder="ghp_xxxxxxxxxxxx"
                    />
                    <p className="text-xs text-muted-foreground">
                      Create a token with 'repo' scope at{' '}
                      <a 
                        href="https://github.com/settings/tokens/new" 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="text-cyber-blue hover:underline"
                      >
                        GitHub Settings
                      </a>
                    </p>
                  </div>
                </div>
                <DialogFooter>
                  <Button variant="outline" onClick={() => setIsExistingRepoDialogOpen(false)}>Cancel</Button>
                  <Button onClick={handlePushToExisting} disabled={isSubmitting}>
                    {isSubmitting ? 'Pushing...' : 'Push Code'}
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>
        )}
      </div>

      {loading ? (
        <div className="space-y-2">
          <Skeleton className="h-4 w-3/4" />
          <Skeleton className="h-4 w-1/2" />
          <Skeleton className="h-4 w-2/3" />
        </div>
      ) : error ? (
        <div className="p-4 bg-red-50 text-red-700 rounded-md flex items-center gap-2">
          <AlertCircle className="h-5 w-5" />
          <span>Error: {error}</span>
        </div>
      ) : !gitInfo?.isGitRepo ? (
        <div className="text-center py-6">
          <Github className="h-12 w-12 mx-auto text-muted-foreground mb-2" />
          <h3 className="text-lg font-medium">No Git Repository Found</h3>
          <p className="text-muted-foreground mb-4">This directory is not a Git repository.</p>
          <div className="flex justify-center gap-2">
            <Dialog open={isNewRepoDialogOpen} onOpenChange={setIsNewRepoDialogOpen}>
              <DialogTrigger asChild>
                <Button className="flex items-center gap-1">
                  <Plus className="h-4 w-4" />
                  Create New Repository
                </Button>
              </DialogTrigger>
              {/* Dialog content is the same as above */}
            </Dialog>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <GitBranch className="h-4 w-4 text-cyber-blue" />
                <span className="font-medium">Current Branch:</span>
                <Badge variant="outline" className="bg-cyber-blue/10 text-cyber-blue">
                  {gitInfo.currentBranch || 'unknown'}
                </Badge>
              </div>
              
              {gitInfo.uncommittedChanges !== undefined && (
                <div className="flex items-center gap-2">
                  <GitCommit className="h-4 w-4 text-cyber-green" />
                  <span className="font-medium">Uncommitted Changes:</span>
                  <Badge variant="outline" className={gitInfo.uncommittedChanges > 0 ? 'bg-amber-50 text-amber-700' : 'bg-green-50 text-green-700'}>
                    {gitInfo.uncommittedChanges}
                  </Badge>
                </div>
              )}
              
              {gitInfo.remoteUrl && (
                <div className="flex items-center gap-2">
                  <GitPullRequest className="h-4 w-4 text-cyber-pink" />
                  <span className="font-medium">Remote:</span>
                  <a 
                    href={gitInfo.remoteUrl} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="text-cyber-blue hover:underline flex items-center gap-1"
                  >
                    {gitInfo.remoteUrl.replace(/^https?:\/\/github\.com\//, '').replace(/\.git$/, '')}
                    <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
              )}
            </div>
            
            {gitInfo.lastCommit && (
              <div className="space-y-2">
                <h3 className="font-medium">Last Commit</h3>
                <div className="text-sm space-y-1">
                  <div className="flex items-center gap-1">
                    <Clock className="h-3 w-3 text-muted-foreground" />
                    <span className="text-muted-foreground">{new Date(gitInfo.lastCommit.date).toLocaleString()}</span>
                  </div>
                  <p className="font-medium truncate">{gitInfo.lastCommit.message}</p>
                  <div className="flex items-center gap-1">
                    <span className="text-xs text-muted-foreground">by {gitInfo.lastCommit.author}</span>
                    <Badge variant="outline" className="text-xs">{gitInfo.lastCommit.hash.substring(0, 7)}</Badge>
                  </div>
                </div>
              </div>
            )}
          </div>
          
          {gitInfo.status && renderStatusBadges(gitInfo.status)}
        </div>
      )}
    </Card>
  );
};

export default GitSection;