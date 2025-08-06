import { useState, useEffect } from 'react';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { formatPath } from '@/lib/paths';
import {
  Folder,
  ChevronRight,
  ChevronLeft,
  Home,
  RefreshCw,
  AlertCircle,
  FolderOpen
} from "lucide-react";

interface DirectoryBrowserProps {
  onSelectDirectory: (path: string) => void;
  initialPath?: string;
}

interface DirectoryItem {
  name: string;
  path: string;
  isDirectory: boolean;
}

const DirectoryBrowser = ({ onSelectDirectory, initialPath }: DirectoryBrowserProps) => {
  const [currentPath, setCurrentPath] = useState<string>(initialPath || '');
  const [items, setItems] = useState<DirectoryItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [pathHistory, setPathHistory] = useState<string[]>([]);
  
  // Fetch directory contents
  const fetchDirectory = async (path: string) => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await fetch(`/api/directory?path=${encodeURIComponent(path)}`);
      
      if (!response.ok) {
        throw new Error(`Failed to fetch directory: ${response.status}`);
      }
      
      const data = await response.json();
      setItems(data.items);
      setCurrentPath(data.path);
    } catch (err) {
      console.error('Error fetching directory:', err);
      setError(err instanceof Error ? err.message : 'Unknown error');
      setItems([]);
    } finally {
      setLoading(false);
    }
  };
  
  // Initial load
  useEffect(() => {
    if (initialPath) {
      fetchDirectory(initialPath);
    }
  }, [initialPath]);
  
  // Navigate to a directory
  const navigateTo = (path: string) => {
    setPathHistory([...pathHistory, currentPath]);
    fetchDirectory(path);
  };
  
  // Navigate back
  const navigateBack = () => {
    if (pathHistory.length > 0) {
      const previousPath = pathHistory[pathHistory.length - 1];
      setPathHistory(pathHistory.slice(0, -1));
      fetchDirectory(previousPath);
    }
  };
  
  // Navigate to home directory
  const navigateHome = () => {
    setPathHistory([...pathHistory, currentPath]);
    fetchDirectory('');
  };
  
  // Refresh current directory
  const refreshDirectory = () => {
    fetchDirectory(currentPath);
  };
  
  // Select current directory
  const selectCurrentDirectory = () => {
    onSelectDirectory(currentPath);
  };
  
  return (
    <Card className="p-4 bg-card border-primary/20">
      <div className="flex items-center gap-2 mb-4">
        <Button 
          variant="outline" 
          size="icon" 
          onClick={navigateBack}
          disabled={pathHistory.length === 0}
        >
          <ChevronLeft className="h-4 w-4" />
        </Button>
        <Button 
          variant="outline" 
          size="icon"
          onClick={navigateHome}
        >
          <Home className="h-4 w-4" />
        </Button>
        <Button 
          variant="outline" 
          size="icon"
          onClick={refreshDirectory}
        >
          <RefreshCw className="h-4 w-4" />
        </Button>
        <Input 
          value={currentPath} 
          readOnly 
          className="flex-1 bg-secondary/30"
        />
        <Button onClick={selectCurrentDirectory}>
          Select
        </Button>
      </div>
      
      <div className="h-64 overflow-y-auto border rounded-md p-2">
        {loading ? (
          // Loading skeletons
          Array.from({ length: 5 }).map((_, index) => (
            <div key={index} className="flex items-center gap-2 p-2 mb-1">
              <Skeleton className="h-4 w-4 rounded-full" />
              <Skeleton className="h-4 w-full" />
            </div>
          ))
        ) : error ? (
          // Error state
          <div className="p-4 rounded-lg bg-red-500/10 border border-red-500/30 text-red-500 flex items-center gap-2">
            <AlertCircle className="h-5 w-5" />
            <div>
              <p className="font-medium">Error loading directory</p>
              <p className="text-sm">{error}</p>
            </div>
          </div>
        ) : items.length === 0 ? (
          // Empty state
          <div className="p-6 text-center">
            <FolderOpen className="h-10 w-10 mx-auto mb-2 text-muted-foreground" />
            <p className="text-muted-foreground">Empty directory</p>
          </div>
        ) : (
          // Directory items
          items.map((item, index) => (
            <div 
              key={index}
              className={`flex items-center gap-2 p-2 rounded-md ${item.isDirectory ? 'cursor-pointer hover:bg-secondary/50' : ''}`}
              onClick={() => item.isDirectory && navigateTo(item.path)}
            >
              {item.isDirectory ? (
                <Folder className="h-4 w-4 text-cyber-blue" />
              ) : (
                <div className="h-4 w-4" />
              )}
              <span className="truncate">{item.name}</span>
              {item.isDirectory && (
                <ChevronRight className="h-4 w-4 ml-auto text-muted-foreground" />
              )}
            </div>
          ))
        )}
      </div>
      
      <div className="mt-4 text-xs text-muted-foreground">
        <p>Current path: {formatPath(currentPath, 60)}</p>
      </div>
    </Card>
  );
};

export default DirectoryBrowser;