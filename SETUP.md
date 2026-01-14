# YouTube Playlist MP3 Downloader - Setup & Run Guide

## Quick Start (5 minutes)

### 1. Prerequisites Installation

#### Windows (Recommended: Chocolatey)
```powershell
# Install Chocolatey if not already installed
# Then run:
choco install nodejs yt-dlp ffmpeg

# Verify installations
node --version      # Should show v18.0.0 or higher
yt-dlp --version    # Should show version number
ffmpeg -version     # Should show ffmpeg version
```

#### macOS (Using Homebrew)
```bash
brew install node yt-dlp ffmpeg

# Verify installations
node --version
yt-dlp --version
ffmpeg -version
```

#### Linux (Ubuntu/Debian)
```bash
sudo apt-get update
sudo apt-get install nodejs npm yt-dlp ffmpeg

# Verify
node --version
yt-dlp --version
ffmpeg --version
```

### 2. Install Project Dependencies

```bash
cd youtube-playlist-mp3
npm install
```

This installs:
- `commander` - CLI argument parsing
- `chalk` - Colored console output

### 3. Run Your First Download

```bash
# Simple test - get help
npm start -- --help

# Download a playlist
npm start -- --url "https://youtube.com/playlist?list=PL71gzSkiT0QkByFoGuRrMfeWQhywnyGDO&si=w10dtNxeEF2wm4B_"

# Download with options
npm start -- \
  --url "https://youtube.com/playlist?list=PL71gzSkiT0QkByFoGuRrMfeWQhywnyGDO&si=w10dtNxeEF2wm4B_" \
  --quality 320 \
  --output ./my-playlists
```

---

## Detailed Usage Examples

### Example 1: Download with Default Settings
```bash
npm start -- --url "https://www.youtube.com/playlist?list=PLrAXtmErZgOeiKm4sgNOknGvNjby9efdf"
```
- Downloads to `./downloads` directory
- Uses best available audio quality
- Shows real-time progress

### Example 2: High-Quality Download
```bash
npm start -- \
  --url "https://www.youtube.com/playlist?list=PLrAXtmErZgOeiKm4sgNOknGvNjby9efdf" \
  --quality 320 \
  --output "./Music/My Favorite Songs"
```
- Downloads at 320 kbps (highest quality)
- Saves to custom directory with spaces (automatically sanitized)

### Example 3: Lower Quality for Mobile
```bash
npm start -- \
  --url "https://www.youtube.com/playlist?list=PLrAXtmErZgOeiKm4sgNOknGvNjby9efdf" \
  --quality 128 \
  --output ./phone-music
```
- Downloads at 128 kbps (smallest files, ~1 MB per minute)
- Ideal for mobile devices with limited storage

### Example 4: Silent Mode (No Debug Output)
```bash
npm start -- \
  --url "https://www.youtube.com/playlist?list=PLrAXtmErZgOeiKm4sgNOknGvNjby9efdf" \
  --quiet
```
- Suppresses debug progress dots
- Errors still display with full details

### Example 5: Direct Node Execution (Advanced)
```bash
node src/index.js --url "PLAYLIST_URL" --quality 192 --output ./downloads
```
- Runs without npm wrapper
- Useful for scripting and automation

---

## Output Structure

After a successful download, your files will be organized like this:

```
downloads/
└── Playlist Title/
    ├── 01 - First Video Title.mp3
    ├── 02 - Second Video Title.mp3
    ├── 03 - Third Video Title.mp3
    └── ...
```

**Features:**
- Videos numbered in playlist order (01, 02, 03, etc.)
- Directory named after playlist title
- Special characters removed from filenames
- Files ready to use in any media player

---

## Logs and Error Tracking

### View Error Log
```bash
# Windows
type logs/error.log

# macOS/Linux
cat logs/error.log
```

### Error Log Format
```
[2026-01-14T10:30:45.123Z] Failed to download video: Private video
[2026-01-14T10:35:12.456Z] Skipped: Age-restricted content
```

---

## Testing the Installation

### Test 1: Verify yt-dlp
```bash
# List yt-dlp version and features
yt-dlp --version

# Test downloading a single video (not required, just verification)
yt-dlp -x --audio-format mp3 "https://youtu.be/dQw4w9WgXcQ"
```

### Test 2: Verify ffmpeg
```bash
# Check ffmpeg installation
ffmpeg -version

# Or check if audio conversion works
ffmpeg -h encoder=libmp3lame
```

### Test 3: Run Help Command
```bash
npm start -- --help
```

Should display all available options and examples.

---

## Troubleshooting Common Issues

### Issue: "command not found: yt-dlp"
**Solution:**
```bash
# macOS/Linux - reinstall via Homebrew
brew install yt-dlp

# Windows - reinstall via Chocolatey
choco install yt-dlp

# Or download directly from: https://github.com/yt-dlp/yt-dlp/releases
```

### Issue: "ffmpeg not found"
**Solution:**
```bash
# macOS
brew install ffmpeg

# Linux (Ubuntu)
sudo apt-get install ffmpeg

# Windows
choco install ffmpeg
```

### Issue: "No module named pip" or npm install fails
**Solution:**
```bash
# Update npm
npm install -g npm

# Clear npm cache
npm cache clean --force

# Reinstall dependencies
rm -rf node_modules package-lock.json
npm install
```

### Issue: Download gets stuck or is very slow
**Solutions:**
1. Try lower quality: `--quality 128`
2. Check internet speed: `speedtest-cli`
3. Check disk space: `df -h` (need ~1-5 GB depending on playlist)
4. Update yt-dlp: `yt-dlp --update`
5. Restart and try again

### Issue: "Invalid YouTube playlist URL"
**Solution:**
Ensure the URL contains `?list=` parameter:
```
✓ CORRECT: https://www.youtube.com/playlist?list=PLxxxxxx
✓ CORRECT: https://www.youtube.com/watch?v=xxx&list=PLxxxxxx
✗ WRONG: https://www.youtube.com/watch?v=xxx (single video)
✗ WRONG: https://youtu.be/xxx (short URL single video)
```

### Issue: Permission denied on downloads folder
**Solution:**
```bash
# Create downloads directory with proper permissions
mkdir -p downloads
chmod 755 downloads

# Or run with sudo (not recommended)
sudo npm start -- --url "PLAYLIST_URL"
```

---

## Performance Tips

### Tip 1: Quality Selection
```bash
# Fast but lower quality (1-2 MB per minute)
--quality 128

# Balanced (3-4 MB per minute)
--quality 192

# High quality (4-5 MB per minute)
--quality 320

# Automatic best quality (varies, ~2-6 MB per minute)
--quality best
```

### Tip 2: Update yt-dlp Regularly
```bash
# macOS/Linux
yt-dlp --update

# Windows (Chocolatey)
choco upgrade yt-dlp

# Or manually from: https://github.com/yt-dlp/yt-dlp/releases
```

### Tip 3: Monitor System Resources
```bash
# Windows - Open Task Manager (Ctrl+Shift+Esc)
# macOS - Open Activity Monitor (Cmd+Space, then "Activity Monitor")
# Linux - Run 'top' command
```

### Tip 4: Parallel Downloads (Advanced)
For downloading multiple playlists, run in separate terminal windows:
```bash
# Terminal 1
npm start -- --url "PLAYLIST_1_URL" --output ./downloads1

# Terminal 2
npm start -- --url "PLAYLIST_2_URL" --output ./downloads2
```

---

## Development Commands

### View Available npm Scripts
```bash
npm run
```

### Run with npm
```bash
npm start -- [OPTIONS]
npm run dev -- [OPTIONS]
npm run download -- [OPTIONS]
```

### Run Directly with Node
```bash
node src/index.js [OPTIONS]
```

### Make it Globally Executable (Optional)
```bash
# Link the package globally (development only)
npm link

# Then run from anywhere:
youtube-playlist-mp3 --url "PLAYLIST_URL"
```

---

## Integration Examples

### Bash Script (Download Multiple Playlists)
```bash
#!/bin/bash
# File: download_playlists.sh

playlists=(
  "https://www.youtube.com/playlist?list=PLxxxx1"
  "https://www.youtube.com/playlist?list=PLxxxx2"
  "https://www.youtube.com/playlist?list=PLxxxx3"
)

for url in "${playlists[@]}"; do
  echo "Downloading: $url"
  npm start -- --url "$url" --quality 192
  echo "---"
done
```

### Windows Batch Script
```batch
@echo off
REM File: download_playlists.bat

setlocal enabledelayedexpansion

set "playlists[0]=https://www.youtube.com/playlist?list=PLxxxx1"
set "playlists[1]=https://www.youtube.com/playlist?list=PLxxxx2"
set "playlists[2]=https://www.youtube.com/playlist?list=PLxxxx3"

for /L %%i in (0,1,2) do (
  echo Downloading: !playlists[%%i]!
  call npm start -- --url "!playlists[%%i]!" --quality 192
  echo ---
)

pause
```

### Node.js Script Integration
```javascript
// File: batch_download.js
import { downloadPlaylist } from './src/downloader.js';

const playlists = [
  'https://www.youtube.com/playlist?list=PLxxxx1',
  'https://www.youtube.com/playlist?list=PLxxxx2',
];

for (const url of playlists) {
  try {
    const result = await downloadPlaylist(url, {
      outputDir: './downloads',
      quality: '192',
    });
    console.log(`Downloaded ${result.downloaded} videos from ${url}`);
  } catch (error) {
    console.error(`Failed: ${error.message}`);
  }
}
```

---

## Estimated Disk Space Required

| Playlist Size | Quality | Est. Size | Duration |
|---------------|---------|-----------|----------|
| 10 videos     | 128 kbps | 100-150 MB | 20 mins |
| 10 videos     | 320 kbps | 250-400 MB | 20 mins |
| 50 videos     | 128 kbps | 500-750 MB | 1.5 hrs |
| 50 videos     | 320 kbps | 1.2-2 GB | 1.5 hrs |
| 100 videos    | 128 kbps | 1-1.5 GB | 3 hrs |
| 100 videos    | 320 kbps | 2.5-4 GB | 3 hrs |

---

## Next Steps

1. ✅ Verify all prerequisites are installed
2. ✅ Run `npm install` to install dependencies
3. ✅ Test with `npm start -- --help`
4. ✅ Download your first playlist
5. ✅ Check the generated MP3 files
6. ✅ Review `logs/error.log` for any issues

---

## Support Resources

- **yt-dlp Issues**: https://github.com/yt-dlp/yt-dlp/issues
- **ffmpeg Documentation**: https://ffmpeg.org/
- **Node.js Documentation**: https://nodejs.org/docs/
- **YouTube Playlist Format**: https://support.google.com/youtube/answer/57792

---

## License

MIT - Feel free to modify and distribute
