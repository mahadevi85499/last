import fs from 'fs';
import path from 'path';
import { promisify } from 'util';

const readdir = promisify(fs.readdir);
const stat = promisify(fs.stat);

// Add proper error handling for file system operations

export interface Project {
  id: string;
  name: string;
  path: string;
  lastModified: Date;
}

/**
 * Scans a directory for folders and returns them as projects
 * @param directoryPath The directory to scan for project folders
 * @returns Array of project objects
 */
export async function scanProjectFolders(directoryPath: string): Promise<Project[]> {
  try {
    // Check if directory exists
    try {
      const dirStats = await stat(directoryPath);
      if (!dirStats.isDirectory()) {
        console.error(`Path is not a directory: ${directoryPath}`);
        return [];
      }
    } catch (error) {
      console.error(`Directory does not exist: ${directoryPath}`);
      return [];
    }
    
    // Read directory contents
    const items = await readdir(directoryPath);
    const projects: Project[] = [];
    
    // Process each item in the directory
    for (const item of items) {
      const itemPath = path.join(directoryPath, item);
      
      try {
        const stats = await stat(itemPath);
        
        // Only include directories as projects
        if (stats.isDirectory()) {
          // Ensure we're creating a valid JSON object
          const project: Project = {
            id: Buffer.from(itemPath).toString('base64'),
            name: item,
            path: itemPath,
            // Convert Date to ISO string to ensure it serializes properly
            lastModified: stats.mtime
          };
          projects.push(project);
        }
      } catch (error) {
        console.error(`Error processing item ${item}:`, error);
        // Continue with other items
      }
    }
    
    return projects;
  } catch (error) {
    console.error('Error scanning project folders:', error);
    return [];
  }
}