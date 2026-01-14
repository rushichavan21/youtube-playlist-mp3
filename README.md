# YouTube Playlist → MP3 Downloader [VIBE CODED]

A robust Node.js CLI tool that downloads entire YouTube playlists and converts all videos to MP3 files with customizable audio quality and error handling.

## Features

✅ **Download entire playlists** - Fetches all videos from YouTube playlists  
✅ **Preserve playlist order** - Files numbered sequentially (001, 002, etc.)  
✅ **Convert to MP3** - Automatic audio extraction and compression  
✅ **Quality selection** - Choose between 128, 192, 256, 320 kbps or best  
✅ **Error resilience** - Gracefully skips unavailable/private videos  
✅ **Live progress** - Real-time streaming of download status  
✅ **Detailed logging** - Error logs saved to `logs/error.log`  
✅ **Cross-platform** - Works on Windows, macOS, Linux  

## Prerequisites

- **Node.js** >= 18.0.0
- **yt-dlp** - YouTube downloader (must be installed and in PATH)
- **ffmpeg** - Audio processing library (must be installed and in PATH)

### Installation of Dependencies

#### Windows (using Chocolatey)
```bash
choco install yt-dlp ffmpeg
```

#### macOS (using Homebrew)
```bash
brew install yt-dlp ffmpeg
```

#### Linux (Ubuntu/Debian)
```bash
apt-get install yt-dlp ffmpeg
```

#### Manual Installation
- **yt-dlp**: https://github.com/yt-dlp/yt-dlp
- **ffmpeg**: https://ffmpeg.org/download.html

## Installation

1. **Clone or download this project**
```bash
cd youtube-playlist-mp3
```

2. **Install Node.js dependencies**
```bash
npm install
```

3. **Verify yt-dlp and ffmpeg are installed**
```bash
yt-dlp --version
ffmpeg -version
```

## Usage

### Basic Usage
```bash
npm start -- --url "https://www.youtube.com/playlist?list=PLxxxxxxxxxxxx"
```

### Advanced Usage with Options
```bash
npm start -- \
  --url "https://www.youtube.com/playlist?list=PLxxxxxxxxxxxx" \
  --quality 320 \
  --output ./my-music-folder
```

### Direct Node Execution
```bash
node src/index.js --url "PLAYLIST_URL" --quality 320 --output ./downloads
```

## CLI Options

| Option | Short | Type | Default | Description |
|--------|-------|------|---------|-------------|
| `--url` | `-u` | string | *(required)* | YouTube playlist URL |
| `--quality` | `-q` | string | `best` | Audio quality: `128`, `192`, `256`, `320`, or `best` |
| `--output` | `-o` | string | `./downloads` | Output directory for MP3 files |
| `--quiet` | | boolean | `false` | Suppress debug output |
| `--version` | `-v` | | | Show version number |
| `--help` | | | | Show help message |

## Examples

### Download with Best Quality
```bash
npm start -- --url "https://www.youtube.com/playlist?list=PLrAXtmErZgOeiKm4sgNOknGvNjby9efdf"
```

### Download 320 kbps to Custom Directory
```bash
npm start -- \
  --url "https://www.youtube.com/playlist?list=PLrAXtmErZgOeiKm4sgNOknGvNjby9efdf" \
  --quality 320 \
  --output ./Workout-Music
```

### Download with Suppressed Debug Output
```bash
npm start -- --url "PLAYLIST_URL" --quiet
```

## Project Structure

```
youtube-playlist-mp3/
├── src/
│   ├── index.js              # CLI entry point (commander parser & orchestration)
│   ├── downloader.js         # yt-dlp wrapper (core download logic)
│   └── utils/
│       ├── logger.js         # Colored console & file logging
│       └── sanitize.js       # Filename & path sanitization
├── downloads/                # Default output directory
├── logs/                     # Automatically created (error.log)
├── package.json              # Dependencies & scripts
└── README.md                 # This file
```

## Module Documentation

### `src/index.js` - CLI Entry Point
**Responsibilities:**
- Parse command-line arguments using `commander`
- Validate user inputs (URL format, quality option)
- Orchestrate the download process
- Display formatted results and error summaries

**Key Functions:**
- `main()` - Entry point that validates and starts downloads
- Handles exit codes properly (0 for success, 1 for failure)

**Example Flow:**
```
User Input → Parse Args → Validate → Call downloadPlaylist() → Display Results
```

### `src/downloader.js` - yt-dlp Wrapper
**Responsibilities:**
- Spawn yt-dlp process using `child_process.spawn()`
- Stream stdout/stderr for real-time progress
- Map quality presets to yt-dlp values
- Handle process errors without crashing
- Aggregate results (success/skip/error counts)

**Key Functions:**
- `downloadPlaylist(url, options)` - Main download orchestrator
  - Returns Promise with download statistics
  - Preserves playlist order via `%(playlist_index)s`
  - Uses output template: `"%(playlist_index)s - %(title)s.%(ext)s"`
- `isValidPlaylistUrl(url)` - Validates YouTube playlist URLs

**yt-dlp Command Built:**
```bash
yt-dlp \
  -x                              # Extract audio
  --audio-format mp3              # MP3 output format
  --audio-quality <0-9|kbps>      # Quality preset
  --progress                      # Show progress
  -o "path/%(playlist_index)s - %(title)s.%(ext)s"
  PLAYLIST_URL
```

**Quality Mapping:**
- `0` = best available
- `128`, `192`, `256`, `320` = target bitrate (kbps)
- `9` = worst available

### `src/utils/logger.js` - Logging Utility
**Responsibilities:**
- Provide colored console output (info, success, warn, error, debug)
- Write errors to `logs/error.log` automatically
- Add timestamps to error logs for debugging

**Log Levels:**
- `info()` - Blue ℹ (neutral information)
- `success()` - Green ✓ (success messages)
- `warn()` - Yellow ⚠ (warnings)
- `error()` - Red ✗ (errors + file logging)
- `debug()` - Gray ◆ (debug info)
- `section()` - Cyan header (section dividers)

**Example:**
```javascript
import Logger from './utils/logger.js';
const logger = new Logger('./logs');
logger.success('Download completed!');
logger.error('Video skipped: Age restricted');
```

### `src/utils/sanitize.js` - Filename Sanitization
**Responsibilities:**
- Remove invalid filesystem characters
- Preserve Unicode text where possible
- Limit filenames to 255 characters (filesystem limit)
- Create properly ordered playlist filenames

**Key Functions:**
- `sanitizeFilename(filename, replaceSpaces)` - Cleans individual filenames
  - Removes: `< > : " / \ | ? *` and control characters
  - Preserves extension safely
- `createPlaylistFilename(index, title, ext, totalVideos)` - Creates ordered names
  - Format: `"001 - Song Title.mp3"`
  - Padding width based on total video count
- `sanitizeDirPath(dirPath)` - Sanitizes directory paths (preserves `/`)

**Example:**
```javascript
import { createPlaylistFilename } from './utils/sanitize.js';
const filename = createPlaylistFilename(1, "Song: Amazing (Official)", 'mp3', 50);
// Result: "01 - Song Amazing Official.mp3"
```

## Error Handling

The tool implements **graceful degradation** - individual video failures don't crash the entire download:

1. **Private Videos** - Skipped with warning logged
2. **Age-Restricted** - Skipped, logged to error.log
3. **Removed Videos** - Skipped gracefully
4. **Network Errors** - Retried by yt-dlp, then skipped
5. **Invalid URLs** - Validated before execution, helpful error message
6. **Missing Tools** - Clear error directing user to install yt-dlp/ffmpeg

**Error Log Location:** `logs/error.log` (created automatically)

## Performance Considerations

1. **Sequential Downloads** - Playlists process one video at a time to avoid system overload
2. **30-Minute Timeout** - Download process terminates if running longer
3. **Memory Efficient** - Uses `spawn()` for streaming, not `exec()`
4. **Real-time Progress** - Streams output without buffering entire response

## Troubleshooting

### "yt-dlp: command not found"
```bash
# Reinstall yt-dlp
# Windows: choco install yt-dlp
# macOS: brew install yt-dlp
# Linux: apt-get install yt-dlp
```

### "ffmpeg: command not found"
```bash
# Reinstall ffmpeg
# Windows: choco install ffmpeg
# macOS: brew install ffmpeg
# Linux: apt-get install ffmpeg
```

### "Invalid YouTube playlist URL"
Ensure the URL includes `?list=` parameter:
```
✓ https://youtube.com/playlist?list=PLxxxx
✓ https://youtube.com/watch?v=xxx&list=PLxxxx
✗ https://youtube.com/watch?v=xxx (single video, not playlist)
```

### Downloads slow or stuck
- Check internet connection
- Try a different quality setting: `--quality 128`
- Check system resources (disk space, RAM)
- Review `logs/error.log` for specific issues

### Some videos skipped
Common reasons:
- Video is age-restricted (YouTube requires login)
- Video is private or deleted
- Regional availability restrictions
- Channel removed or restricted

## Best Practices

1. **Start with best quality** - Test with `--quality best` (default)
2. **Use smaller batches** - Download playlists in groups if very large (100+)
3. **Check disk space** - MP3 files average 3-5 MB per minute of audio
4. **Monitor error logs** - Review `logs/error.log` for recurring issues
5. **Update tools regularly** - Keep yt-dlp updated: `yt-dlp --update`

## Extension Ideas

This codebase is designed for easy extension:

### REST API
```javascript
// Add express server wrapping downloadPlaylist()
app.post('/api/download', (req, res) => {
  downloadPlaylist(req.body.url, req.body.options);
});
```

### Electron Desktop App
```javascript
// Wrap CLI in IPC handlers
ipcMain.on('download-playlist', async (event, url, options) => {
  const result = await downloadPlaylist(url, options);
  event.reply('download-result', result);
});
```

### Web UI
```javascript
// Create Next.js/React frontend consuming the REST API
// Allow drag-and-drop URL input, progress visualization, history
```

### Batch Processing
```javascript
// Add config file support
// Download multiple playlists sequentially with cron scheduling
```

## Performance Benchmarks

Typical performance on a 100 Mbps connection:

| Playlist Size | Audio Quality | Estimated Time |
|---------------|---------------|-----------------|
| 10 videos     | best          | 3-5 minutes    |
| 50 videos     | 320 kbps      | 15-20 minutes  |
| 100 videos    | 192 kbps      | 25-35 minutes  |
| 200 videos    | 128 kbps      | 40-60 minutes  |

*Times vary based on video duration, network speed, and system performance*

## License

MIT

## Contributing

Contributions are welcome! Areas for improvement:
- Parallel download support (currently sequential)
- Database for tracking downloaded playlists
- Resume interrupted downloads
- Playlist refresh functionality
- Metadata tagging (artist, album, etc.)

## Support

For issues with:
- **This tool**: Check `logs/error.log` and README troubleshooting
- **yt-dlp**: https://github.com/yt-dlp/yt-dlp/issues
- **ffmpeg**: https://ffmpeg.org/support.html
