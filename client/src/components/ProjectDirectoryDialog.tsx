import { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import DirectoryBrowser from "./DirectoryBrowser";
import { Plus } from "lucide-react";

interface ProjectDirectoryDialogProps {
  onSelectDirectory: (path: string) => void;
  trigger?: React.ReactNode;
}

const ProjectDirectoryDialog = ({ 
  onSelectDirectory,
  trigger
}: ProjectDirectoryDialogProps) => {
  const [open, setOpen] = useState(false);
  const [selectedPath, setSelectedPath] = useState<string>('');
  
  const handleSelect = (path: string) => {
    setSelectedPath(path);
  };
  
  const handleConfirm = () => {
    if (selectedPath) {
      onSelectDirectory(selectedPath);
      setOpen(false);
    }
  };
  
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {trigger || (
          <Button className="bg-gradient-primary hover:shadow-glow">
            <Plus className="h-4 w-4 mr-2" />
            Add Project Directory
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle>Select Project Directory</DialogTitle>
          <DialogDescription>
            Browse and select a directory to add as a project.
          </DialogDescription>
        </DialogHeader>
        
        <div className="py-4">
          <DirectoryBrowser 
            onSelectDirectory={handleSelect} 
          />
        </div>
        
        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)}>
            Cancel
          </Button>
          <Button onClick={handleConfirm} disabled={!selectedPath}>
            Add Project
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default ProjectDirectoryDialog;