/**
 * Utility functions to sanitize filenames for cross-platform compatibility
 * Removes/replaces characters that are invalid in Windows/Linux/macOS filesystems
 */

/**
 * Sanitize a filename to be safe for all filesystems
 * Removes: < > : " / \ | ? *
 * Replaces spaces with underscores (optional)
 * Limits length to 255 characters (filesystem limit)
 *
 * @param {string} filename - Original filename
 * @param {boolean} replaceSpaces - If true, replace spaces with underscores
 * @returns {string} Sanitized filename
 */
export function sanitizeFilename(filename, replaceSpaces = false) {
  if (!filename || typeof filename !== 'string') {
    return 'unknown';
  }

  // Remove or replace invalid characters
  // Invalid chars: < > : " / \ | ? * and control characters
  let sanitized = filename
    .replace(/[<>:"|?*/]/g, '')     // Remove invalid chars
    .replace(/[\x00-\x1f]/g, '')    // Remove control characters
    .trim();                        // Remove leading/trailing whitespace

  // Optional: replace spaces with underscores
  if (replaceSpaces) {
    sanitized = sanitized.replace(/\s+/g, '_');
  }

  // Limit filename to 255 characters (standard filesystem limit)
  if (sanitized.length > 255) {
    // Preserve extension
    const lastDot = sanitized.lastIndexOf('.');
    if (lastDot > 0) {
      const ext = sanitized.slice(lastDot);
      sanitized = sanitized.slice(0, 255 - ext.length) + ext;
    } else {
      sanitized = sanitized.slice(0, 255);
    }
  }

  // Ensure we don't end up with empty string
  return sanitized || 'unnamed';
}

/**
 * Create a playlist-ordered filename with index and title
 * Format: "001 - Song Title.mp3"
 *
 * @param {number} index - Playlist index (1-based)
 * @param {string} title - Video/track title
 * @param {string} ext - File extension (default: mp3)
 * @param {number} totalVideos - Total count (used to pad index width)
 * @returns {string} Formatted filename
 */
export function createPlaylistFilename(index, title, ext = 'mp3', totalVideos = 100) {
  // Determine padding width based on total video count
  const paddingWidth = Math.max(3, String(totalVideos).length);
  const paddedIndex = String(index).padStart(paddingWidth, '0');

  // Sanitize title
  const sanitizedTitle = sanitizeFilename(title);

  return `${paddedIndex} - ${sanitizedTitle}.${ext}`;
}

/**
 * Sanitize directory path (similar to filename but allows forward slashes)
 * @param {string} dirPath - Directory path
 * @returns {string} Sanitized directory path
 */
export function sanitizeDirPath(dirPath) {
  if (!dirPath || typeof dirPath !== 'string') {
    return 'downloads';
  }

  return dirPath
    .replace(/[<>:"|?*]/g, '')     // Remove invalid chars (but NOT forward slashes)
    .replace(/[\x00-\x1f]/g, '')   // Remove control characters
    .trim();
}

export default {
  sanitizeFilename,
  createPlaylistFilename,
  sanitizeDirPath,
};
