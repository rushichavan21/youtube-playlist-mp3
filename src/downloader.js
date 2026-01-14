import { spawn } from 'child_process';
import path from 'path';
import { createPlaylistFilename } from './utils/sanitize.js';
import Logger from './utils/logger.js';

const logger = new Logger();

/**
 * Quality presets mapping
 * yt-dlp audio-quality format:
 * 0 = best, 128 = 128kbps, etc.
 */
const QUALITY_PRESETS = {
  128: '128',
  192: '192',
  256: '256',
  320: '320',
  'best': '0',
  'worst': '9',
};

/**
 * Download a YouTube playlist using yt-dlp
 * Uses child_process.spawn for efficient streaming of output
 * 
 * @param {string} playlistUrl - YouTube playlist URL
 * @param {object} options - Download options
 * @param {string} options.outputDir - Output directory for MP3 files
 * @param {string|number} options.quality - Audio quality (128, 192, 256, 320, 'best')
 * @param {boolean} options.quiet - Suppress yt-dlp output
 * @returns {Promise<object>} Result object with stats and metadata
 */
export async function downloadPlaylist(playlistUrl, options = {}) {
  const {
    outputDir = './downloads',
    quality = 'best',
    quiet = false,
  } = options;

  return new Promise((resolve, reject) => {
    try {
      // Validate and resolve quality setting
      const qualityValue = QUALITY_PRESETS[quality] || QUALITY_PRESETS['best'];

      // Output template with playlist index preservation
      // Format: "001 - Video Title.mp3"
      const outputTemplate = path.join(
        outputDir,
        '%(playlist_title)s',
        '%(playlist_index)s - %(title)s.%(ext)s'
      );

      // Build yt-dlp command arguments
      const args = [
        '-x',                           // Extract audio
        '--audio-format', 'mp3',        // Convert to MP3
        '--audio-quality', qualityValue, // Audio quality (0=best, 128/192/256/320)
        '--progress',                   // Show progress
        '-o', outputTemplate,           // Output file template
        '--no-warnings',                // Suppress warnings
        playlistUrl,                    // Playlist URL
      ];

      logger.info(`Starting download: ${playlistUrl}`);
      logger.info(`Quality: ${quality}kbps | Output: ${outputDir}`);

      // Spawn yt-dlp process
      const ytdlpProcess = spawn('yt-dlp', args, {
        stdio: ['ignore', 'pipe', 'pipe'],  // stdin=ignore, capture stdout/stderr
      });

      let stdoutData = '';
      let stderrData = '';
      let downloadedCount = 0;
      let skippedCount = 0;
      let erroredCount = 0;
      const errors = [];

      // Handle stdout - real-time progress streaming
      ytdlpProcess.stdout.on('data', (chunk) => {
        const data = chunk.toString();
        stdoutData += data;

        // Parse progress information
        const lines = data.split('\n');
        lines.forEach((line) => {
          if (line.includes('[info]') || line.includes('[download]')) {
            if (!quiet) {
              logger.debug(line.trim());
            }
            // Count successful downloads
            if (line.includes('100%')) {
              downloadedCount++;
            }
          }
        });

        // Stream to console for real-time feedback
        if (!quiet && data.trim()) {
          process.stdout.write('.');
        }
      });

      // Handle stderr - errors and warnings
      ytdlpProcess.stderr.on('data', (chunk) => {
        const data = chunk.toString();
        stderrData += data;

        // Log errors but continue processing
        if (data.includes('ERROR') || data.includes('error')) {
          erroredCount++;
          const errorMsg = data.trim();
          errors.push(errorMsg);
          logger.warn(`Video error detected: ${errorMsg}`);
        } else if (data.includes('skipped') || data.includes('Skipping')) {
          skippedCount++;
          logger.warn(`Video skipped: ${data.trim()}`);
        }
      });

      // Handle process close event
      ytdlpProcess.on('close', (code) => {
        console.log(''); // New line after progress dots

        // Parse results
        const result = {
          success: code === 0,
          code: code,
          downloaded: downloadedCount,
          skipped: skippedCount,
          errored: erroredCount,
          errors: errors,
          stdout: stdoutData,
          stderr: stderrData,
          outputDir: outputDir,
        };

        if (code === 0) {
          logger.success(`Download completed successfully!`);
          logger.info(`Files saved to: ${outputDir}`);
          resolve(result);
        } else if (code === 1) {
          // Exit code 1 usually means some videos failed, but process continued
          logger.warn(`Download completed with errors (exit code: ${code})`);
          resolve(result); // Still resolve - partial success
        } else {
          logger.error(`yt-dlp failed with exit code: ${code}`);
          reject(new Error(`yt-dlp process failed (exit code: ${code})`));
        }
      });

      // Handle process error (e.g., yt-dlp not found)
      ytdlpProcess.on('error', (err) => {
        logger.error(`Failed to spawn yt-dlp: ${err.message}`);
        logger.error(`Make sure yt-dlp is installed and in your PATH`);
        reject(err);
      });

      // Handle timeout (optional: set 30-minute timeout)
      const timeout = setTimeout(() => {
        ytdlpProcess.kill();
        logger.error('Download timeout - killing process after 30 minutes');
        reject(new Error('Download timeout'));
      }, 30 * 60 * 1000);

      // Clear timeout on process exit
      ytdlpProcess.on('close', () => clearTimeout(timeout));

    } catch (err) {
      logger.error(`Unexpected error in downloader: ${err.message}`);
      reject(err);
    }
  });
}

/**
 * Validate YouTube playlist URL format
 * @param {string} url - URL to validate
 * @returns {boolean} True if valid playlist URL
 */
export function isValidPlaylistUrl(url) {
  if (!url || typeof url !== 'string') {
    return false;
  }

  const patterns = [
    /youtube\.com\/playlist/i,
    /youtu\.be.*list=/i,
    /youtube\.com.*list=/i,
  ];

  return patterns.some((pattern) => pattern.test(url));
}

export default {
  downloadPlaylist,
  isValidPlaylistUrl,
  QUALITY_PRESETS,
};
