/**
 * Utility functions for handling file paths in the client
 */

/**
 * Formats a file path for display by truncating the middle if it's too long
 * @param path The full file path
 * @param maxLength Maximum length of the displayed path
 * @returns Formatted path string
 */
export function formatPath(path: string, maxLength: number = 40): string {
  if (path.length <= maxLength) return path;
  
  const parts = path.split(/[\\\/]/);
  const fileName = parts.pop() || '';
  const extension = fileName.includes('.') ? `.${fileName.split('.').pop()}` : '';
  const fileNameWithoutExt = fileName.replace(extension, '');
  
  // Always show the drive letter or root for absolute paths
  const firstPart = parts[0] || '';
  
  // Calculate how many characters we have left for the middle part
  const usedChars = firstPart.length + fileNameWithoutExt.length + extension.length + 5; // 5 for ellipsis and slashes
  const remainingChars = maxLength - usedChars;
  
  if (remainingChars <= 0) {
    // If we don't have enough space, just truncate the filename
    return `${firstPart}/.../${fileNameWithoutExt.substring(0, 8)}${extension}`;
  }
  
  return `${firstPart}/.../${fileNameWithoutExt}${extension}`;
}

/**
 * Gets the base name (file or folder name) from a path
 * @param path The full path
 * @returns The base name
 */
export function getBaseName(path: string): string {
  const parts = path.split(/[\\\/]/);
  return parts[parts.length - 1] || path;
}

/**
 * Gets the parent directory of a path
 * @param path The full path
 * @returns The parent directory path
 */
export function getParentDir(path: string): string {
  const parts = path.split(/[\\\/]/);
  parts.pop();
  return parts.join('/');
}