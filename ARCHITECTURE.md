# Architecture & Design Documentation

## System Overview

```
┌─────────────────────────────────────────────────────────────┐
│                    CLI Entry Point (index.js)              │
│  - Parse command-line arguments (commander)                │
│  - Validate URL & options                                  │
│  - Orchestrate download process                            │
└────────────────────┬────────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────────┐
│          Downloader Module (downloader.js)                 │
│  - Build yt-dlp command with args                          │
│  - Spawn child process                                     │
│  - Stream & parse output in real-time                      │
│  - Aggregate statistics & errors                           │
└────────────────┬────────────────────────┬────────────────────┘
                 │                        │
        ┌────────▼─────────┐   ┌──────────▼──────────┐
        │  Logger (logs)   │   │  Sanitize Util      │
        │  - Colors        │   │  - Filename cleanup │
        │  - File logging  │   │  - Path safety      │
        └──────────────────┘   └─────────────────────┘
                 │
                 ▼
        ┌──────────────────┐
        │  yt-dlp Process  │
        │  - Download      │
        │  - Extract audio │
        │  - Encode to MP3 │
        └──────────────────┘
                 │
                 ▼
        ┌──────────────────┐
        │ Output Directory │
        │ - MP3 Files      │
        │ - error.log      │
        └──────────────────┘
```

---

## Data Flow Diagram

### Successful Download Flow

```
User Input
  │
  ├─ --url "PLAYLIST_URL"
  ├─ --quality 320
  └─ --output ./downloads
        │
        ▼
   Validation
    ├─ URL format check ✓
    ├─ Quality validation ✓
    └─ Path sanitization ✓
        │
        ▼
  Build yt-dlp Command
    {
      args: ['-x', '--audio-format', 'mp3', ...]
      executable: 'yt-dlp'
      stdio: ['ignore', 'pipe', 'pipe']
    }
        │
        ▼
  Spawn Process
    ├─ stdout → Parse progress
    ├─ stderr → Log errors
    └─ Monitor exit code
        │
        ▼
  Aggregate Results
    {
      success: true,
      downloaded: 47,
      skipped: 2,
      errored: 1,
      errors: [...]
    }
        │
        ▼
   Display Summary
    ✓ Downloaded: 47 videos
    ⚠ Skipped: 2 videos
    ✗ Errors: 1 video
```

---

## Module Detailed Specifications

### 1. CLI Entry Point (`src/index.js`)

**Purpose**: Parse arguments and orchestrate the download

**Dependencies**:
- `commander` - CLI parsing
- `./downloader.js` - Download logic
- `./utils/logger.js` - Logging
- `./utils/sanitize.js` - Path cleanup

**Functions**:
```javascript
main()
  // Entry point that:
  // 1. Parses program.opts() from commander
  // 2. Validates required --url option
  // 3. Validates --quality format
  // 4. Calls downloadPlaylist() with options
  // 5. Formats and displays results
  // 6. Exits with proper code (0 or 1)
```

**Command Structure**:
```
youtube-playlist-mp3
├── --url <url>              (required)
├── --quality <128|192|256|320|best>  (default: 'best')
├── --output <dir>           (default: './downloads')
├── --quiet                  (flag, default: false)
├── --version                (show version)
└── --help                   (show help)
```

**Error Handling**:
- Missing URL → Exit code 1 with help message
- Invalid URL format → Exit code 1 with format hint
- Invalid quality → Exit code 1 with valid options list
- Download failure → Exit code 1 with details

---

### 2. Downloader Module (`src/downloader.js`)

**Purpose**: Core download logic using yt-dlp

**Key Concepts**:

#### Quality Mapping
```javascript
QUALITY_PRESETS = {
  128: '128',      // Target 128 kbps
  192: '192',      // Target 192 kbps
  256: '256',      // Target 256 kbps
  320: '320',      // Target 320 kbps
  'best': '0',     // Best available
  'worst': '9',    // Worst available
}
```

#### Output Template
```
"%(playlist_title)s/%(playlist_index)s - %(title)s.%(ext)s"

Example:
downloads/
└── My Favorite Songs/
    ├── 001 - Song A.mp3
    ├── 002 - Song B.mp3
    └── 003 - Song C.mp3
```

**Function: `downloadPlaylist(url, options)`**

**Parameters**:
```javascript
{
  playlistUrl: string,        // YouTube playlist URL
  options: {
    outputDir: string,        // "./downloads"
    quality: string|number,   // "128" or 320
    quiet: boolean            // false (show progress)
  }
}
```

**Returns** (Promise resolves to):
```javascript
{
  success: boolean,           // true if exit code 0
  code: number,               // Process exit code
  downloaded: number,         // Count of successful downloads
  skipped: number,            // Count of unavailable videos
  errored: number,            // Count of failed videos
  errors: string[],           // Error messages
  stdout: string,             // Full stdout output
  stderr: string,             // Full stderr output
  outputDir: string           // Where files were saved
}
```

**Process Management**:
1. Spawn `yt-dlp` with `child_process.spawn()`
2. Attach stdio: `['ignore', 'pipe', 'pipe']`
3. Stream stdout/stderr for real-time progress
4. Parse output for statistics
5. Handle process exit (code 0 = success, 1 = partial failure)
6. 30-minute timeout protection

**Error Scenarios**:
```
Exit Code 0   → Full success (all videos downloaded)
Exit Code 1   → Partial success (some videos skipped/failed)
Exit Code 2+  → Critical error (playlist not found, etc.)

stderr line → "ERROR" or "error" → Count as errored
stderr line → "skipped" or "Skipping" → Count as skipped
```

**Function: `isValidPlaylistUrl(url)`**

**Validation Patterns**:
```javascript
/youtube\.com\/playlist/i     // youtube.com/playlist?list=...
/youtu\.be.*list=/i            // youtu.be/...?list=...
/youtube\.com.*list=/i         // youtube.com/watch?v=...&list=...
```

Returns: `boolean`

---

### 3. Logger Module (`src/utils/logger.js`)

**Purpose**: Centralized, colored logging with file persistence

**Class: `Logger`**

**Constructor**:
```javascript
new Logger(logsDir = './logs')
// Creates logs directory if doesn't exist
```

**Methods**:

| Method | Color | Symbol | Use Case |
|--------|-------|--------|----------|
| `info(msg)` | Blue | ℹ | General information |
| `success(msg)` | Green | ✓ | Success messages |
| `warn(msg)` | Yellow | ⚠ | Warnings |
| `error(msg)` | Red | ✗ | Errors (+ file logged) |
| `debug(msg)` | Gray | ◆ | Debug output |
| `section(title)` | Cyan | ─── | Section headers |

**Implementation Details**:

```javascript
class Logger {
  initLogsDir()           // Creates ./logs if missing
  getTimestamp()          // ISO 8601 format
  writeToErrorLog(msg)    // Appends to logs/error.log
  info(msg)               // Blue output
  success(msg)            // Green output
  warn(msg)               // Yellow output
  error(msg)              // Red + file logged
  debug(msg)              // Gray output
  section(title)          // Cyan section header
}
```

**Error Log Format**:
```
[2026-01-14T10:30:45.123Z] Failed to download: Private video
[2026-01-14T10:35:12.456Z] Skipped: Age-restricted
```

---

### 4. Sanitization Module (`src/utils/sanitize.js`)

**Purpose**: Filename & path safety across all platforms

**Function: `sanitizeFilename(filename, replaceSpaces = false)`**

**Removed Characters**:
```
< > : " / \ | ? *        (invalid on Windows/Linux/macOS)
\x00-\x1f                (control characters)
```

**Examples**:
```javascript
sanitizeFilename("Song: Best (Official) [HD]")
// → "Song Best Official HD"

sanitizeFilename("Artist/Track.mp3", true)
// → "ArtistTrack.mp3"

sanitizeFilename("很长的标题视频.mp3")
// → "很长的标题视频.mp3" (Unicode preserved)
```

**Length Handling**:
- Max 255 characters (filesystem limit)
- Preserves file extension
- Truncates title safely

**Function: `createPlaylistFilename(index, title, ext = 'mp3', totalVideos = 100)`**

**Padding Logic**:
```javascript
// If 50 videos: width = 2
// If 100 videos: width = 3
// If 1000 videos: width = 4
const paddingWidth = Math.max(3, String(totalVideos).length);

// Examples:
index=1, total=50   → "01 - Title.mp3"
index=1, total=100  → "001 - Title.mp3"
index=1, total=1000 → "0001 - Title.mp3"
```

**Function: `sanitizeDirPath(dirPath)`**

Similar to filename but preserves forward slashes `/`
```javascript
sanitizeDirPath("Music/Playlists/Rock")
// → "Music/Playlists/Rock" (preserved)

sanitizeDirPath("Music: My <Awesome> Playlists")
// → "Music My Awesome Playlists"
```

---

## Process Flow: Step-by-Step

### Step 1: CLI Initialization
```
User runs: npm start -- --url "..." --quality 320 --output ./dl
                ↓
commander parses arguments
                ↓
program.opts() returns:
{
  url: "https://youtube.com/playlist?list=...",
  quality: "320",
  output: "./dl",
  quiet: false
}
```

### Step 2: Input Validation
```
Validate URL:
  ✓ isValidPlaylistUrl(url) checks pattern
  ✓ Rejects single videos, invalid formats

Validate Quality:
  ✓ Must be in ['128', '192', '256', '320', 'best', 'worst']
  
Validate Output:
  ✓ Sanitize directory path
  ✓ Resolved to absolute path
```

### Step 3: Command Building
```
args = [
  '-x',                    // Extract audio
  '--audio-format', 'mp3', // Format
  '--audio-quality', '320', // Quality
  '--progress',            // Progress info
  '-o', 'path/template',   // Output template
  '--no-warnings',         // Suppress warnings
  playlistUrl              // The playlist
]

Command: yt-dlp -x --audio-format mp3 ... PLAYLIST_URL
```

### Step 4: Process Spawning
```
spawn('yt-dlp', args, {
  stdio: ['ignore', 'pipe', 'pipe']
})
                ↓
stdin:   ignored (not needed)
stdout:  piped (captured)
stderr:  piped (captured)
                ↓
Listener on 'data' events
```

### Step 5: Output Parsing
```
stdout/stderr streams:
  ├─ [download] 001/50: Downloading video...
  ├─ [ffmpeg] Converting to MP3...
  ├─ 100% of 5.23MB
  ├─ ERROR: Age restricted...
  ├─ Skipping: Private video...
  └─ [download] Finished downloading...

Counters:
  ├─ downloaded++ → "100%" detected
  ├─ errored++ → "ERROR" detected
  └─ skipped++ → "Skipping/skipped" detected
```

### Step 6: Process Termination
```
ytdlpProcess.on('close', (code) => {
  if (code === 0) → Full success
  if (code === 1) → Partial success (some skipped/failed)
  if (code > 1)  → Critical failure
  
  Aggregate results & resolve Promise
})
```

### Step 7: Result Display
```
Results object:
{
  success: true,
  downloaded: 47,
  skipped: 2,
  errored: 1,
  ...
}
       ↓
Display summary to user
       ↓
Exit with proper code (0 or 1)
```

---

## Error Handling Strategy

### Resilience Approach: Graceful Degradation

**Philosophy**: Individual video failures don't crash the entire operation

### Error Categories

#### 1. **Validation Errors** (Pre-execution)
```
Cause: Invalid URL, missing options
Action: Show error + help message, exit immediately
```

#### 2. **Availability Errors** (Video-level)
```
Cause: Private video, deleted, age-restricted
Action: yt-dlp skips automatically, we log in error.log
Result: Continue with next video (partial success)
```

#### 3. **Network Errors** (Connection-level)
```
Cause: Timeout, connection refused
Action: yt-dlp retries, we log attempt in error.log
Result: Skip if persistent, continue with others
```

#### 4. **System Errors** (Environment)
```
Cause: yt-dlp not found, ffmpeg missing, no disk space
Action: Show clear error message with installation hints
Result: Exit with helpful guidance
```

### Error Logging

```
logs/error.log structure:
[ISO-8601 TIMESTAMP] Error message
[ISO-8601 TIMESTAMP] Another error
...

Example:
[2026-01-14T10:30:45.123Z] Failed: Video is age-restricted
[2026-01-14T10:31:22.456Z] Skipped: Private video
```

---

## Performance Characteristics

### Time Complexity
- Download time ≈ Σ(video_duration) + overhead
- No parallelization (sequential by design)
- Overhead: ~2-3 seconds per video

### Space Complexity
- Memory: O(1) constant (streaming)
- Disk: O(total_audio_size)
  - Depends on: quality, video duration, format
  - ~1 MB per minute of audio at 128 kbps

### Optimization Opportunities
```
1. Parallel downloads → Multiple yt-dlp processes
2. Resume functionality → Track processed videos
3. Database caching → Avoid re-downloading
4. Incremental updates → Only new videos
5. Batch processing → Queue system
```

---

## Extension Points

### Extension 1: REST API
```javascript
// Wrap downloadPlaylist() for HTTP endpoint
app.post('/api/download', async (req, res) => {
  const result = await downloadPlaylist(req.body.url, req.body.options);
  res.json(result);
});
```

### Extension 2: Real-time WebSocket
```javascript
// Emit progress events
wsServer.on('connection', (ws) => {
  ytdlpProcess.stdout.on('data', (chunk) => {
    ws.send(JSON.stringify({ progress: chunk.toString() }));
  });
});
```

### Extension 3: Database Tracking
```javascript
// Store download history
const downloads = new Map();
downloads.set(url, {
  timestamp: Date.now(),
  status: 'completed',
  videoCount: 50,
  ...
});
```

### Extension 4: Cron Scheduling
```javascript
// Auto-refresh playlists
schedule.scheduleJob('0 0 * * 0', () => {
  // Download playlists every Sunday at midnight
});
```

### Extension 5: Electron Desktop App
```javascript
// IPC handlers in main process
ipcMain.on('download-playlist', async (event, url, options) => {
  const result = await downloadPlaylist(url, options);
  event.reply('download-complete', result);
});
```

---

## Best Practices Implemented

1. **Separation of Concerns**
   - CLI logic isolated in index.js
   - Download logic in downloader.js
   - Utilities in separate modules

2. **Error Resilience**
   - Graceful degradation on video failure
   - Process-level error handling
   - User-friendly error messages

3. **Resource Management**
   - Stream-based processing (low memory)
   - Spawn instead of exec (better performance)
   - Timeout protection (no infinite hangs)

4. **Maintainability**
   - Well-documented functions
   - Clear module boundaries
   - Modular structure for extensions

5. **User Experience**
   - Colored console output
   - Real-time progress
   - Comprehensive error logs
   - Clear help messages

---

## Testing Checklist

- [ ] Validate with valid playlist URL
- [ ] Reject invalid playlist URLs
- [ ] Test all quality options (128, 192, 256, 320, best)
- [ ] Verify file naming (padded index, sanitized title)
- [ ] Test with private/deleted videos in playlist
- [ ] Verify error logging to logs/error.log
- [ ] Check output directory structure
- [ ] Test with --quiet flag
- [ ] Test with custom --output directory
- [ ] Verify graceful exit on missing yt-dlp
- [ ] Verify graceful exit on missing ffmpeg
- [ ] Test timeout handling (30+ minute playlists)

---

## Configuration & Defaults

```javascript
// Quality presets (in downloader.js)
QUALITY_PRESETS = {
  128: '128',      // Small files, acceptable quality
  192: '192',      // Balanced (recommended)
  256: '256',      // High quality
  320: '320',      // Maximum quality (largest files)
  'best': '0',     // Automatic (varies)
}

// CLI defaults (in index.js)
--quality    'best'          // Best available
--output     './downloads'   // Default directory
--quiet      false           // Show progress

// Timeouts (in downloader.js)
timeout: 30 * 60 * 1000      // 30 minutes

// Logger defaults (in logger.js)
logsDir: './logs'            // Error log location
```

---

## Security & Reliability

### Security Considerations
1. **Path Traversal**: Sanitized paths prevent `../` escapes
2. **Command Injection**: Arguments pass as array (not shell string)
3. **File Permissions**: Created with default umask (user-readable)

### Reliability Measures
1. **Process Isolation**: Each download in separate process
2. **Timeout Protection**: 30-minute hard limit
3. **Error Isolation**: One video's failure doesn't affect others
4. **Logging**: All errors persisted to file

---

## Future Roadmap

**Phase 1 (Current)**: CLI tool ✓
**Phase 2**: REST API wrapper
**Phase 3**: Web UI with React/Vue
**Phase 4**: Electron desktop app
**Phase 5**: Database integration (PostgreSQL)
**Phase 6**: Scheduled refresh automation
**Phase 7**: Playlist diffing & incremental updates

