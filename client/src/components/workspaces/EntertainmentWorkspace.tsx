import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  Play, 
  ExternalLink, 
  Star,
  Clock,
  Tv,
  Music,
  Gamepad2,
  BookOpen
} from "lucide-react";

const EntertainmentWorkspace = () => {
  const streamingServices: { 
    name: string; 
    url: string; 
    category: string; 
    status: string;
    lastWatched: string;
    icon: any;
    color: string;
  }[] = [];

  const recentActivity: {
    title: string;
    platform: string;
    time: string;
    progress: number;
  }[] = [];

  const quickActions: {
    name: string;
    icon: any;
    count: number;
  }[] = [];

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Entertainment</h1>
          <p className="text-muted-foreground">Your streaming services and media</p>
        </div>
        <div className="flex gap-2">
          {quickActions.length > 0 ? (
            quickActions.map((action, index) => (
              <Button key={index} variant="outline" className="flex items-center gap-2">
                <action.icon className="h-4 w-4" />
                <span className="hidden md:inline">{action.name}</span>
                <Badge variant="secondary" className="ml-1">
                  {action.count}
                </Badge>
              </Button>
            ))
          ) : (
            <Button variant="outline" disabled>
              No quick actions
            </Button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Streaming Services */}
        <div className="lg:col-span-2">
          <Card className="p-6 bg-card border-primary/20">
            <div className="flex items-center gap-2 mb-6">
              <Tv className="h-5 w-5 text-cyber-blue" />
              <h2 className="text-xl font-semibold">Streaming Services</h2>
            </div>
            
            {streamingServices.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {streamingServices.map((service, index) => {
                  const Icon = service.icon;
                  return (
                    <div 
                      key={index}
                      className="p-4 rounded-lg bg-secondary/30 border border-primary/10 hover:border-primary/30 transition-colors group"
                    >
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-3">
                          <div className={`p-2 rounded-lg bg-${service.color}/20`}>
                            <Icon className={`h-5 w-5 text-${service.color}`} />
                          </div>
                          <div>
                            <h3 className="font-medium text-foreground">{service.name}</h3>
                            <p className="text-xs text-muted-foreground">{service.category}</p>
                          </div>
                        </div>
                        
                        <div className="flex items-center gap-2">
                          <Badge 
                            variant={service.status === "active" ? "default" : "outline"}
                            className={service.status === "active" ? "bg-cyber-green/20 text-cyber-green border-cyber-green/30" : ""}
                          >
                            {service.status}
                          </Badge>
                          <Button size="sm" variant="ghost" className="opacity-0 group-hover:opacity-100 transition-opacity">
                            <ExternalLink className="h-3 w-3" />
                          </Button>
                        </div>
                      </div>
                      
                      <div className="text-sm text-muted-foreground">
                        Last: {service.lastWatched}
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="p-8 text-center text-muted-foreground">
                <Tv className="h-10 w-10 mx-auto mb-4 opacity-50" />
                <p>No streaming services configured</p>
              </div>
            )}
          </Card>
        </div>

        {/* Recent Activity */}
        <div>
          <Card className="p-6 bg-card border-primary/20">
            <div className="flex items-center gap-2 mb-4">
              <Clock className="h-5 w-5 text-cyber-purple" />
              <h2 className="text-xl font-semibold">Recent Activity</h2>
            </div>
            
            {recentActivity.length > 0 ? (
              <div className="space-y-4">
                {recentActivity.map((activity, index) => (
                  <div 
                    key={index}
                    className="p-3 rounded-lg bg-secondary/30 border border-primary/10"
                  >
                    <div className="space-y-2">
                      <div className="text-sm font-medium text-foreground">
                        {activity.title}
                      </div>
                      <div className="text-xs text-muted-foreground">
                        {activity.platform} • {activity.time}
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="flex-1 h-1.5 bg-secondary rounded-full overflow-hidden">
                          <div 
                            className="h-full bg-gradient-primary transition-all duration-300"
                            style={{ width: `${activity.progress}%` }}
                          />
                        </div>
                        <span className="text-xs text-muted-foreground">
                          {activity.progress}%
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-8 text-center text-muted-foreground">
                <Clock className="h-10 w-10 mx-auto mb-4 opacity-50" />
                <p>No recent activity</p>
              </div>
            )}
          </Card>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="p-4 bg-card border-primary/20">
          <div className="text-center">
            <div className="text-2xl font-bold text-cyber-blue mb-1">--</div>
            <div className="text-sm text-muted-foreground">This Week</div>
          </div>
        </Card>
        
        <Card className="p-4 bg-card border-primary/20">
          <div className="text-center">
            <div className="text-2xl font-bold text-cyber-purple mb-1">--</div>
            <div className="text-sm text-muted-foreground">Episodes Watched</div>
          </div>
        </Card>
        
        <Card className="p-4 bg-card border-primary/20">
          <div className="text-center">
            <div className="text-2xl font-bold text-cyber-green mb-1">--</div>
            <div className="text-sm text-muted-foreground">Games Played</div>
          </div>
        </Card>
        
        <Card className="p-4 bg-card border-primary/20">
          <div className="text-center">
            <div className="text-2xl font-bold text-cyber-pink mb-1">--</div>
            <div className="text-sm text-muted-foreground">Books Completed</div>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default EntertainmentWorkspace;