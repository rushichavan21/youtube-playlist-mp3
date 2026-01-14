#!/usr/bin/env node

import { Command } from 'commander';
import { downloadPlaylist, isValidPlaylistUrl } from './downloader.js';
import Logger from './utils/logger.js';
import { sanitizeDirPath } from './utils/sanitize.js';
import path from 'path';

const logger = new Logger();
const program = new Command();

program
  .name('youtube-playlist-mp3')
  .description('Download entire YouTube playlists and convert videos to MP3 files')
  .version('1.0.0', '-v, --version', 'show version')
  .usage('--url <PLAYLIST_URL> [OPTIONS]');

program
  .option(
    '-u, --url <url>',
    'YouTube playlist URL (required)'
  )
  .option(
    '-q, --quality <quality>',
    'Audio quality in kbps: 128, 192, 256, 320 (default: best)',
    'best'
  )
  .option(
    '-o, --output <dir>',
    'Output directory for MP3 files (default: ./downloads)',
    './downloads'
  )
  .option(
    '--quiet',
    'Suppress debug output',
    false
  )
  .on('--help', () => {
    console.log('');
    console.log('Examples:');
    console.log('  # Download playlist with best quality');
    console.log('  $ node src/index.js --url "https://youtube.com/playlist?list=PLxxxx"');
    console.log('');
    console.log('  # Download with 320kbps quality to custom directory');
    console.log('  $ node src/index.js --url "https://youtube.com/playlist?list=PLxxxx" \\');
    console.log('    --quality 320 --output ./my-music');
    console.log('');
    console.log('Quality Options: 128, 192, 256, 320, best (default)');
    console.log('');
  });

program.parse(process.argv);

const options = program.opts();

/**
 * Main entry point - orchestrates the download process
 */
async function main() {
  try {
    logger.section('YouTube Playlist → MP3 Downloader');

    // Validate required arguments
    if (!options.url) {
      logger.error('Missing required option: --url <PLAYLIST_URL>');
      logger.info('Use --help to see usage examples');
      process.exit(1);
    }

    // Validate URL format
    if (!isValidPlaylistUrl(options.url)) {
      logger.error(`Invalid YouTube playlist URL: ${options.url}`);
      logger.info('Expected format: https://youtube.com/playlist?list=PLxxxx');
      process.exit(1);
    }

    // Validate quality option
    const validQualities = ['128', '192', '256', '320', 'best', 'worst'];
    if (!validQualities.includes(String(options.quality))) {
      logger.error(`Invalid quality: ${options.quality}`);
      logger.info(`Valid options: ${validQualities.join(', ')}`);
      process.exit(1);
    }

    // Sanitize output directory
    const outputDir = sanitizeDirPath(options.output);

    logger.info(`Playlist URL: ${options.url}`);
    logger.info(`Audio Quality: ${options.quality}kbps`);
    logger.info(`Output Directory: ${outputDir}`);
    logger.info('Starting download process...');
    console.log('');

    // Execute download
    const result = await downloadPlaylist(options.url, {
      outputDir: outputDir,
      quality: options.quality,
      quiet: options.quiet,
    });

    // Print summary
    logger.section('Download Summary');
    logger.success(`Downloaded: ${result.downloaded} videos`);
    if (result.skipped > 0) {
      logger.warn(`Skipped: ${result.skipped} videos (unavailable/private)`);
    }
    if (result.errored > 0) {
      logger.error(`Errors: ${result.errored} videos failed`);
      if (result.errors.length > 0) {
        console.log('Error details:');
        result.errors.slice(0, 5).forEach((err) => {
          logger.error(`  - ${err}`);
        });
        if (result.errors.length > 5) {
          logger.info(`  ... and ${result.errors.length - 5} more errors`);
        }
      }
    }

    logger.info(`Check logs/error.log for detailed error information`);
    console.log('');

    // Exit with appropriate code
    process.exit(result.success ? 0 : 1);

  } catch (error) {
    logger.section('Download Failed');
    logger.error(`${error.message}`);
    logger.info('Ensure yt-dlp and ffmpeg are installed:');
    logger.info('  Windows: choco install yt-dlp ffmpeg');
    logger.info('  macOS: brew install yt-dlp ffmpeg');
    logger.info('  Linux: apt-get install yt-dlp ffmpeg');
    console.log('');
    process.exit(1);
  }
}

// Run main function
main();
