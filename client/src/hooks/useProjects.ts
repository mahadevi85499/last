import { useState, useEffect } from 'react';

export interface Project {
  id: string;
  name: string;
  path: string;
  lastModified: string;
}

export interface Pagination {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface ProjectsResponse {
  projects: Project[];
  path: string;
  pagination: Pagination;
}

export function useProjects(directoryPath?: string, initialPage = 1, initialLimit = 10) {
  const [projects, setProjects] = useState<Project[]>([]);
  const [path, setPath] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [pagination, setPagination] = useState<Pagination>({
    total: 0,
    page: initialPage,
    limit: initialLimit,
    totalPages: 0
  });

  const fetchProjects = async (page = pagination.page, limit = pagination.limit) => {
    try {
      setLoading(true);
      setError(null);
      
      let queryParams = `?page=${page}&limit=${limit}`;
      if (directoryPath) {
        queryParams += `&path=${encodeURIComponent(directoryPath)}`;
      }
      
      const response = await fetch(`/api/projects${queryParams}`);
      
      if (!response.ok) {
        throw new Error(`Failed to fetch projects: ${response.status}`);
      }
      
      const data: ProjectsResponse = await response.json();
      
      // Convert ISO date strings to Date objects for sorting
      const projectsWithDates = data.projects.map(project => ({
        ...project,
        lastModified: new Date(project.lastModified).toLocaleString()
      }));
      
      setProjects(projectsWithDates);
      setPath(data.path);
      setPagination(data.pagination);
    } catch (err) {
      console.error('Error fetching projects:', err);
      setError(err instanceof Error ? err.message : 'Unknown error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProjects(initialPage, initialLimit);
  }, [directoryPath, initialPage, initialLimit]);

  const nextPage = () => {
    if (pagination.page < pagination.totalPages) {
      fetchProjects(pagination.page + 1);
    }
  };

  const prevPage = () => {
    if (pagination.page > 1) {
      fetchProjects(pagination.page - 1);
    }
  };

  const goToPage = (page: number) => {
    if (page >= 1 && page <= pagination.totalPages) {
      fetchProjects(page);
    }
  };

  return { 
    projects, 
    path, 
    loading, 
    error, 
    pagination,
    nextPage,
    prevPage,
    goToPage,
    fetchProjects
  };
}