# Quick Reference Guide

## One-Liner Setup & Run

```bash
# 1. Install dependencies (one-time)
npm install

# 2. Download a playlist
npm start -- --url "https://www.youtube.com/playlist?list=PLxxxxxx"

# 3. Check the output
ls -la downloads/
```

---

## Command Syntax

### Minimal (uses all defaults)
```bash
npm start -- --url "PLAYLIST_URL"
```

### With Options
```bash
npm start -- \
  --url "PLAYLIST_URL" \
  --quality 320 \
  --output ./my-music
```

### Show Help
```bash
npm start -- --help
```

---

## Quality Guidelines

| Quality | Bitrate | Size/Min | Best For |
|---------|---------|----------|----------|
| `128` | 128 kbps | ~1 MB | Mobile, storage-limited |
| `192` | 192 kbps | ~1.5 MB | **Recommended** |
| `256` | 256 kbps | ~2 MB | High-quality audio |
| `320` | 320 kbps | ~2.5 MB | Audiophile, lossless |
| `best` | Variable | 2-5 MB | Automatic (highest available) |

---

## Output Structure

```
downloads/
└── Playlist Title/
    ├── 001 - First Song.mp3
    ├── 002 - Second Song.mp3
    └── ...
```

Files are numbered in playlist order and safe for all filesystems.

---

## Error Log Location

```bash
# View errors if download partially failed
cat logs/error.log

# Windows: type logs/error.log
```

---

## Troubleshooting Quick Fixes

### yt-dlp not found
```bash
# macOS/Linux
brew install yt-dlp

# Windows
choco install yt-dlp
```

### ffmpeg not found
```bash
# macOS/Linux
brew install ffmpeg

# Windows
choco install ffmpeg
```

### npm install fails
```bash
npm cache clean --force
rm -rf node_modules package-lock.json
npm install
```

### Download stuck/slow
```bash
# Try lower quality
npm start -- --url "URL" --quality 128

# Check disk space
df -h       # macOS/Linux
dir C:\     # Windows
```

---

## File Organization

```
youtube-playlist-mp3/
├── src/                      # Source code
│   ├── index.js             # CLI entry, orchestration
│   ├── downloader.js        # yt-dlp wrapper
│   └── utils/
│       ├── logger.js        # Logging utility
│       └── sanitize.js      # Filename safety
├── downloads/               # Output directory (default)
├── logs/                    # Error logs
├── package.json             # Dependencies
├── README.md                # Full documentation
├── SETUP.md                 # Setup instructions
└── ARCHITECTURE.md          # Technical design
```

---

## Module Responsibilities at a Glance

| Module | Responsibility |
|--------|-----------------|
| `index.js` | Parse CLI args, validate, orchestrate |
| `downloader.js` | Build yt-dlp command, spawn, stream output |
| `logger.js` | Colored console + file logging |
| `sanitize.js` | Clean filenames, ensure filesystem safety |

---

## Useful Node Commands

```bash
# Install packages
npm install

# Run CLI tool
npm start
npm run download
npm run dev

# Direct execution (skip npm)
node src/index.js --url "URL"
```

---

## Environment Requirements

- **Node.js**: v18+ (`node --version`)
- **yt-dlp**: Latest (`yt-dlp --version`)
- **ffmpeg**: Latest (`ffmpeg -version`)
- **Disk Space**: ~1-5 MB per minute of audio
- **Internet**: Good connection recommended

---

## Data Flow Summary

```
User Input
    ↓
Validate (URL, quality, path)
    ↓
Build yt-dlp command
    ↓
Spawn process + stream output
    ↓
Parse progress (downloaded/skipped/errored)
    ↓
Aggregate results
    ↓
Log summary + errors
    ↓
Exit (0=success, 1=partial/failed)
```

---

## Example Workflows

### Workflow 1: Download Podcast Series
```bash
npm start -- \
  --url "https://youtube.com/playlist?list=PLxxxx" \
  --quality 128 \
  --output "./podcasts"
```

### Workflow 2: Backup Music Collection (High Quality)
```bash
npm start -- \
  --url "https://youtube.com/playlist?list=PLxxxx" \
  --quality 320 \
  --output "./music-backup"
```

### Workflow 3: Batch Multiple Playlists
```bash
# In a script
for url in "URL1" "URL2" "URL3"; do
  npm start -- --url "$url" --quality 192
done
```

---

## Performance Notes

- **Sequential downloads**: One video at a time (by design)
- **Average speed**: 2-3 videos per minute (depends on connection)
- **100 video playlist**: ~30-50 minutes total
- **Memory usage**: ~30-50 MB (constant, streaming-based)

---

## Key Features

✅ Playlist order preserved (numbered files)  
✅ Graceful error handling (one video's failure doesn't crash)  
✅ Real-time progress display  
✅ Colored console output  
✅ Error persistence to log file  
✅ Cross-platform (Windows, macOS, Linux)  
✅ Modular, extensible architecture  
✅ No deprecated APIs  

---

## Documentation Files

- **README.md** - Full user guide (setup, usage, troubleshooting)
- **SETUP.md** - Detailed setup instructions & examples
- **ARCHITECTURE.md** - Technical design, data flows, module specs
- **This file** - Quick reference cheat sheet

---

## Support

1. Check `logs/error.log` for specific error messages
2. Review README.md troubleshooting section
3. Verify yt-dlp/ffmpeg installation
4. Check internet connection & disk space
5. Try with `--quality 128` (simplified test)

---

## Next Steps

1. ✅ Run `npm install` to install dependencies
2. ✅ Verify yt-dlp & ffmpeg: `yt-dlp --version && ffmpeg -version`
3. ✅ Test with: `npm start -- --url "PLAYLIST_URL"`
4. ✅ Check `downloads/` folder for MP3 files
5. ✅ Review `logs/error.log` if needed

---

Generated: January 14, 2026  
Version: 1.0.0  
License: MIT
