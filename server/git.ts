import { simpleGit, SimpleGit, SimpleGitOptions } from 'simple-git';
import fs from 'fs';
import path from 'path';
import { promisify } from 'util';

const stat = promisify(fs.stat);

export interface GitRepoInfo {
  isGitRepo: boolean;
  currentBranch?: string;
  remoteUrl?: string;
  lastCommit?: {
    hash: string;
    date: string;
    message: string;
    author: string;
  };
  uncommittedChanges?: number;
  status?: {
    modified: string[];
    added: string[];
    deleted: string[];
    untracked: string[];
  };
}

/**
 * Get Git repository information for a given directory
 * @param directoryPath The directory to check for Git repository
 * @returns Git repository information
 */
export async function getGitRepoInfo(directoryPath: string): Promise<GitRepoInfo> {
  try {
    // Check if directory exists
    try {
      const dirStats = await stat(directoryPath);
      if (!dirStats.isDirectory()) {
        console.error(`Path is not a directory: ${directoryPath}`);
        return { isGitRepo: false };
      }
    } catch (error) {
      console.error(`Directory does not exist: ${directoryPath}`);
      return { isGitRepo: false };
    }

    // Configure simple-git
    const options: SimpleGitOptions = {
      baseDir: directoryPath,
      binary: 'git',
      maxConcurrentProcesses: 1,
    };

    const git: SimpleGit = simpleGit(options);

    // Check if directory is a Git repository
    const isRepo = await git.checkIsRepo();
    if (!isRepo) {
      return { isGitRepo: false };
    }

    // Get current branch
    const branchSummary = await git.branch();
    const currentBranch = branchSummary.current;

    // Get remote URL (if available)
    let remoteUrl: string | undefined;
    try {
      const remotes = await git.getRemotes(true);
      if (remotes.length > 0) {
        remoteUrl = remotes[0].refs.fetch;
      }
    } catch (error) {
      console.error('Error getting remote URL:', error);
    }

    // Get last commit
    let lastCommit: GitRepoInfo['lastCommit'] | undefined;
    try {
      const log = await git.log({ maxCount: 1 });
      if (log.latest) {
        lastCommit = {
          hash: log.latest.hash,
          date: log.latest.date,
          message: log.latest.message,
          author: log.latest.author_name,
        };
      }
    } catch (error) {
      console.error('Error getting last commit:', error);
    }

    // Get status (modified, added, deleted, untracked files)
    let status: GitRepoInfo['status'] | undefined;
    let uncommittedChanges = 0;
    try {
      const statusResult = await git.status();
      status = {
        modified: statusResult.modified,
        added: statusResult.created,
        deleted: statusResult.deleted,
        untracked: statusResult.not_added,
      };
      uncommittedChanges = statusResult.files.length;
    } catch (error) {
      console.error('Error getting status:', error);
    }

    return {
      isGitRepo: true,
      currentBranch,
      remoteUrl,
      lastCommit,
      uncommittedChanges,
      status,
    };
  } catch (error) {
    console.error('Error getting Git repository information:', error);
    return { isGitRepo: false };
  }
}

/**
 * Create a new GitHub repository and push the code
 * @param directoryPath The directory containing the code to push
 * @param repoName The name of the new repository
 * @param accessToken GitHub personal access token
 * @returns Result of the operation
 */
export async function createAndPushToGitHub(directoryPath: string, repoName: string, accessToken: string): Promise<{ success: boolean; message: string }> {
  try {
    // Check if directory exists
    try {
      const dirStats = await stat(directoryPath);
      if (!dirStats.isDirectory()) {
        return { success: false, message: `Path is not a directory: ${directoryPath}` };
      }
    } catch (error) {
      return { success: false, message: `Directory does not exist: ${directoryPath}` };
    }

    // Configure simple-git
    const options: SimpleGitOptions = {
      baseDir: directoryPath,
      binary: 'git',
      maxConcurrentProcesses: 1,
    };

    const git: SimpleGit = simpleGit(options);

    // Check if directory is already a Git repository
    const isRepo = await git.checkIsRepo();
    if (!isRepo) {
      // Initialize Git repository
      await git.init();
      await git.add('.');
      await git.commit('Initial commit');
    }

    // Create remote URL with access token
    const remoteUrl = `https://${accessToken}@github.com/${accessToken.split(':')[0]}/${repoName}.git`;

    // Add remote and push
    await git.addRemote('origin', remoteUrl);
    await git.push('origin', 'master', ['--force']);

    return { success: true, message: 'Repository created and code pushed successfully' };
  } catch (error) {
    console.error('Error creating and pushing to GitHub:', error);
    return { success: false, message: `Error: ${error instanceof Error ? error.message : String(error)}` };
  }
}

/**
 * Push code to an existing GitHub repository
 * @param directoryPath The directory containing the code to push
 * @param remoteUrl The URL of the existing repository
 * @param accessToken GitHub personal access token
 * @returns Result of the operation
 */
export async function pushToExistingRepo(directoryPath: string, remoteUrl: string, accessToken: string): Promise<{ success: boolean; message: string }> {
  try {
    // Check if directory exists
    try {
      const dirStats = await stat(directoryPath);
      if (!dirStats.isDirectory()) {
        return { success: false, message: `Path is not a directory: ${directoryPath}` };
      }
    } catch (error) {
      return { success: false, message: `Directory does not exist: ${directoryPath}` };
    }

    // Configure simple-git
    const options: SimpleGitOptions = {
      baseDir: directoryPath,
      binary: 'git',
      maxConcurrentProcesses: 1,
    };

    const git: SimpleGit = simpleGit(options);

    // Check if directory is already a Git repository
    const isRepo = await git.checkIsRepo();
    if (!isRepo) {
      // Initialize Git repository
      await git.init();
    }

    // Add all files and commit
    await git.add('.');
    
    // Check if there are changes to commit
    const status = await git.status();
    if (status.files.length > 0) {
      await git.commit('Update commit');
    }

    // Format remote URL with access token if needed
    let authenticatedRemoteUrl = remoteUrl;
    if (remoteUrl.startsWith('https://github.com/')) {
      authenticatedRemoteUrl = remoteUrl.replace('https://github.com/', `https://${accessToken}@github.com/`);
    }

    // Check if remote exists
    const remotes = await git.getRemotes();
    const originExists = remotes.some(remote => remote.name === 'origin');

    if (originExists) {
      // Set the URL for the existing remote
      await git.remote(['set-url', 'origin', authenticatedRemoteUrl]);
    } else {
      // Add the remote
      await git.addRemote('origin', authenticatedRemoteUrl);
    }

    // Push to remote
    await git.push('origin', 'master', ['--force']);

    return { success: true, message: 'Code pushed to existing repository successfully' };
  } catch (error) {
    console.error('Error pushing to existing repository:', error);
    return { success: false, message: `Error: ${error instanceof Error ? error.message : String(error)}` };
  }
}