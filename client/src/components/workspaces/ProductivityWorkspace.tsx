import { useState, useEffect } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import ProjectsSection from "@/components/ProjectsSection";
import ProjectDirectoryDialog from "@/components/ProjectDirectoryDialog";
import GitSection from "@/components/GitSection";
import { useToast } from "@/components/ui/use-toast";
import { 
  Folder, 
  Brain, 
  Key, 
  ExternalLink,
  Clock,
  Code2,
  FileText,
  Settings,
  Palette,
  Film,
  Flame,
  Code,
  Home,
  ArrowLeft,
  Laptop,
  Server,
  GitBranch
} from "lucide-react";
import { Link } from "wouter";



interface ProductivityWorkspaceProps {
  projectDirectory?: string | null;
}

const ProductivityWorkspace = ({ projectDirectory: propDirectory }: ProductivityWorkspaceProps) => {
  // State for the selected project directory
  const [projectDirectory, setProjectDirectory] = useState<string>('');
  const { toast } = useToast();
  
  // Update local state when prop changes
  useEffect(() => {
    if (propDirectory) {
      setProjectDirectory(propDirectory);
      console.log('ProductivityWorkspace: Project directory updated:', propDirectory);
    }
  }, [propDirectory]);


  // Empty array for AI tools - will be populated dynamically
  const [aiTools] = useState([]);

  // Front-end development tools
  const frontendApps = [
    { id: 'lovable', name: 'Lovable.dv', icon: Palette, color: 'text-cyber-purple', url: 'https://lovable.dev' },
    { id: 'firebase', name: 'Firebase Studio', icon: Flame, color: 'text-cyber-pink', url: 'https://console.firebase.google.com' },
  ];
  
  // Back-end development tools
  const backendApps = [
    { id: 'trae', name: 'Trae AI', icon: Code, color: 'text-cyber-blue', url: 'trae://' },
    { id: 'replit', name: 'Replit', icon: Code2, color: 'text-cyber-green', url: 'https://replit.com' },
  ];
  
  // Git section is now handled by the GitSection component


  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Productivity</h1>
          <p className="text-muted-foreground">Manage your projects, tasks, and AI tools</p>
        </div>
        <div className="flex gap-2">
          <ProjectDirectoryDialog 
            onSelectDirectory={(path) => {
              setProjectDirectory(path);
              toast({
                title: "Project Directory Added",
                description: `Added ${path} to your projects.`,
              });
            }}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
        {/* Projects Section */}
        <div>
          <ProjectsSection 
            initialLimit={3} 
            directoryPath={projectDirectory}
          />
        </div>

        {/* Code Editor Section */}
        <div>
          <Card className="p-6 bg-card border-primary/20">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Code2 className="h-5 w-5 text-cyber-purple" />
                <h2 className="text-xl font-semibold">Code Editor Links</h2>
              </div>
            </div>
            
            {/* Front-end Development Tools */}
            <div className="space-y-3">
              <div className="flex items-center gap-2 mb-3">
                <Laptop className="h-4 w-4 text-cyber-pink" />
                <h3 className="text-sm font-medium text-muted-foreground">Front-end Development</h3>
              </div>
              
              {frontendApps.map((app) => {
                const Icon = app.icon;
                return (
                  <a 
                    key={app.id}
                    href={app.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between p-3 rounded-lg bg-secondary/30 border border-primary/10 hover:border-primary/30 hover:bg-secondary/50 transition-colors cursor-pointer"
                  >
                    <div className="flex items-center gap-2">
                      <Icon className={`h-5 w-5 ${app.color}`} />
                      <span className="text-sm font-medium">{app.name}</span>
                    </div>
                    <ExternalLink className="h-4 w-4 text-muted-foreground" />
                  </a>
                );
              })}
              
              {/* Back-end Development Tools */}
              <div className="flex items-center gap-2 mt-6 mb-3">
                <Server className="h-4 w-4 text-cyber-blue" />
                <h3 className="text-sm font-medium text-muted-foreground">Back-end Development</h3>
              </div>
              
              {backendApps.map((app) => {
                const Icon = app.icon;
                return (
                  <a 
                    key={app.id}
                    href={app.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between p-3 rounded-lg bg-secondary/30 border border-primary/10 hover:border-primary/30 hover:bg-secondary/50 transition-colors cursor-pointer"
                  >
                    <div className="flex items-center gap-2">
                      <Icon className={`h-5 w-5 ${app.color}`} />
                      <span className="text-sm font-medium">{app.name}</span>
                    </div>
                    <ExternalLink className="h-4 w-4 text-muted-foreground" />
                  </a>
                );
              })}
            </div>
          </Card>
        </div>
        
        {/* Git Repository Section */}
        <div>
          <GitSection projectDirectory={projectDirectory} />
        </div>

        {/* AI Tools Section */}
        <div>
          <Card className="p-6 bg-card border-primary/20">
            <div className="flex items-center gap-2 mb-4">
              <Brain className="h-5 w-5 text-cyber-pink" />
              <h2 className="text-xl font-semibold">AI Tools</h2>
            </div>
            
            <div className="space-y-3">
              {aiTools.length > 0 ? (
                aiTools.map((tool) => (
                  <div 
                    key={tool.id}
                    className="p-3 rounded-lg bg-secondary/30 border border-primary/10"
                  >
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <div className={`h-2 w-2 rounded-full ${
                          tool.status === "active" ? "bg-cyber-green" : "bg-cyber-blue"
                        }`} />
                        <span className="text-sm font-medium">{tool.name}</span>
                      </div>
                      <Button size="sm" variant="ghost">
                        <ExternalLink className="h-3 w-3" />
                      </Button>
                    </div>
                    
                    <div className="text-xs text-muted-foreground">
                      {tool.usage}
                    </div>
                  </div>
                ))
              ) : (
                <div className="p-4 text-center text-muted-foreground text-sm bg-secondary/20 rounded-lg mb-3">
                  <Brain className="h-5 w-5 mx-auto mb-2 opacity-50" />
                  <p>No AI tools configured</p>
                </div>
              )}
              
              <Button variant="outline" size="sm" className="w-full">
                <Key className="h-3 w-3 mr-2" />
                Manage API Keys
              </Button>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default ProductivityWorkspace;