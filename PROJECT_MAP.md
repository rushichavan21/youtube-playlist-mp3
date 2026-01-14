# Project File Map & Overview

## Complete File Structure

```
youtube-playlist-mp3/
│
├── 📄 package.json                          (36 lines) ⭐ NPM configuration
│   ├─ Dependencies: commander, chalk
│   ├─ Scripts: start, download, dev
│   ├─ Node version: >=18.0.0
│   └─ License: MIT
│
├── 📄 .gitignore                            ⭐ Git ignore patterns
│   ├─ Ignores: node_modules, logs, downloads
│   ├─ Preserves: .gitkeep files for directories
│   └─ Excludes: OS files, IDE files, build artifacts
│
├── 📁 src/                                  (Project source code)
│   ├── 📄 index.js                          (140 lines) ⭐ CLI ENTRY POINT
│   │   ├─ Purpose: Parse CLI args, validate input, orchestrate download
│   │   ├─ Uses: commander, Logger, Sanitizer
│   │   ├─ Functions: main()
│   │   ├─ Exports: None (executed directly)
│   │   └─ Flow: Args → Validate → Call downloadPlaylist → Display Results
│   │
│   ├── 📄 downloader.js                     (200 lines) ⭐ CORE LOGIC
│   │   ├─ Purpose: yt-dlp wrapper, process spawning, output streaming
│   │   ├─ Dependencies: child_process.spawn, path, Logger, Sanitizer
│   │   ├─ Exports:
│   │   │   ├─ downloadPlaylist(url, options) → Promise<Result>
│   │   │   ├─ isValidPlaylistUrl(url) → Boolean
│   │   │   └─ QUALITY_PRESETS → Map
│   │   ├─ Functions:
│   │   │   ├─ downloadPlaylist() - Main download orchestrator
│   │   │   │   ├─ Builds yt-dlp command
│   │   │   │   ├─ Spawns child process
│   │   │   │   ├─ Streams & parses output
│   │   │   │   ├─ Aggregates statistics
│   │   │   │   └─ Returns Promise with results
│   │   │   └─ isValidPlaylistUrl() - URL format validation
│   │   └─ Output Template: "%(playlist_index)s - %(title)s.%(ext)s"
│   │
│   └── 📁 utils/                            (Utility modules)
│       ├── 📄 logger.js                     (100 lines) ⭐ LOGGING
│       │   ├─ Purpose: Colored logging + file persistence
│       │   ├─ Dependencies: fs, path, chalk
│       │   ├─ Class: Logger
│       │   ├─ Methods:
│       │   │   ├─ info(msg) - Blue ℹ
│       │   │   ├─ success(msg) - Green ✓
│       │   │   ├─ warn(msg) - Yellow ⚠
│       │   │   ├─ error(msg) - Red ✗ + file log
│       │   │   ├─ debug(msg) - Gray ◆
│       │   │   ├─ section(title) - Cyan header
│       │   │   ├─ initLogsDir() - Create logs/ dir
│       │   │   └─ writeToErrorLog(msg) - Persist errors
│       │   └─ Output: Console (colored) + logs/error.log
│       │
│       └── 📄 sanitize.js                   (110 lines) ⭐ FILE SAFETY
│           ├─ Purpose: Filename sanitization, filesystem safety
│           ├─ Exports:
│           │   ├─ sanitizeFilename(name, replaceSpaces) → String
│           │   ├─ createPlaylistFilename(idx, title, ext, total) → String
│           │   └─ sanitizeDirPath(path) → String
│           ├─ Functions:
│           │   ├─ sanitizeFilename()
│           │   │   ├─ Removes: < > : " / \ | ? *
│           │   │   ├─ Max length: 255 chars
│           │   │   ├─ Preserves: Unicode, extensions
│           │   │   └─ Returns: Safe filename
│           │   ├─ createPlaylistFilename()
│           │   │   ├─ Format: "001 - Title.mp3"
│           │   │   ├─ Padding: Based on total video count
│           │   │   └─ Returns: Ordered playlist filename
│           │   └─ sanitizeDirPath()
│           │       ├─ Like sanitizeFilename() but preserves /
│           │       └─ Returns: Safe directory path
│           └─ Focus: Cross-platform filesystem safety
│
├── 📁 downloads/                            (Output directory)
│   ├─ .gitkeep - Ensures folder tracked by git
│   └─ Contents: Generated MP3 files (organized by playlist)
│       Example:
│       └── Playlist Title/
│           ├── 001 - Song A.mp3
│           ├── 002 - Song B.mp3
│           └── 003 - Song C.mp3
│
├── 📁 logs/                                 (Error logs directory)
│   ├─ .gitkeep - Ensures folder tracked by git
│   └─ error.log - Auto-created, persists errors
│       Format: [ISO-8601 TIMESTAMP] Error message
│
├── 📖 README.md                             (300+ lines) ⭐ USER GUIDE
│   ├─ Purpose: Complete documentation for users
│   ├─ Sections:
│   │   ├─ Features overview
│   │   ├─ Prerequisites & installation
│   │   ├─ Project setup steps
│   │   ├─ CLI usage & options
│   │   ├─ Examples (basic to advanced)
│   │   ├─ Output structure
│   │   ├─ Module documentation
│   │   ├─ Error handling details
│   │   ├─ Performance notes
│   │   ├─ Troubleshooting guide
│   │   ├─ Best practices
│   │   ├─ Extension ideas
│   │   └─ Performance benchmarks
│   └─ Audience: End users
│
├── 📖 SETUP.md                              (400+ lines) ⭐ SETUP GUIDE
│   ├─ Purpose: Detailed setup walkthrough
│   ├─ Sections:
│   │   ├─ Quick start (5 minutes)
│   │   ├─ Prerequisite installation (per OS)
│   │   ├─ Project setup
│   │   ├─ First download example
│   │   ├─ Usage examples (5 scenarios)
│   │   ├─ Output structure explanation
│   │   ├─ Error log viewing
│   │   ├─ Testing the installation
│   │   ├─ Troubleshooting with solutions
│   │   ├─ Performance tips
│   │   ├─ Development commands
│   │   ├─ Integration examples (Bash, Batch, Node)
│   │   └─ Disk space requirements
│   └─ Audience: Developers setting up the tool
│
├── 📖 ARCHITECTURE.md                       (500+ lines) ⭐ TECHNICAL DOCS
│   ├─ Purpose: Deep technical design documentation
│   ├─ Sections:
│   │   ├─ System overview with diagrams
│   │   ├─ Data flow diagrams
│   │   ├─ Detailed module specifications
│   │   ├─ Step-by-step process flow
│   │   ├─ Error handling strategy
│   │   ├─ Performance characteristics
│   │   ├─ Extension points with code
│   │   ├─ Best practices implemented
│   │   ├─ Security & reliability measures
│   │   └─ Future roadmap
│   └─ Audience: Developers, architects
│
├── 📖 QUICK_REFERENCE.md                    (250+ lines) ⭐ CHEAT SHEET
│   ├─ Purpose: Quick lookup guide
│   ├─ Sections:
│   │   ├─ One-liner setup & run
│   │   ├─ Command syntax variations
│   │   ├─ Quality guidelines table
│   │   ├─ Output structure
│   │   ├─ Error log location
│   │   ├─ Troubleshooting quick fixes
│   │   ├─ File organization
│   │   ├─ Module responsibilities
│   │   ├─ Data flow summary
│   │   ├─ Example workflows
│   │   └─ Performance notes
│   └─ Audience: Everyone (quick lookups)
│
└── 📖 IMPLEMENTATION_SUMMARY.md              (500+ lines) ⭐ PROJECT SUMMARY
    ├─ Purpose: Complete implementation overview
    ├─ Sections:
    │   ├─ Project status & deliverables
    │   ├─ Full implementation details
    │   ├─ Architecture highlights
    │   ├─ Design patterns used
    │   ├─ Testing verification
    │   ├─ File structure overview
    │   ├─ Dependencies list
    │   ├─ Usage examples
    │   ├─ Error handling flow
    │   ├─ Performance benchmarks
    │   ├─ Extension opportunities
    │   ├─ Maintenance & support
    │   ├─ Production readiness checklist
    │   └─ Success metrics
    └─ Audience: Project stakeholders, maintainers
```

---

## Quick Statistics

### Code
- **Total Production Code**: ~550 lines
  - index.js: 140 lines
  - downloader.js: 200 lines
  - logger.js: 100 lines
  - sanitize.js: 110 lines

- **Total Documentation**: ~1,500+ lines
  - README.md: 300+ lines
  - SETUP.md: 400+ lines
  - ARCHITECTURE.md: 500+ lines
  - QUICK_REFERENCE.md: 250+ lines
  - IMPLEMENTATION_SUMMARY.md: 500+ lines

- **Code-to-Doc Ratio**: 1:3 (550 lines code, 1,500+ lines docs)

### Dependencies
- **Production**: 2 packages (commander, chalk)
- **Built-in Node Modules**: fs, path, child_process, url, stream
- **External Requirements**: yt-dlp, ffmpeg (CLI tools)

### Modules
- **Core Modules**: 2 (index.js, downloader.js)
- **Utility Modules**: 2 (logger.js, sanitize.js)
- **Total Modules**: 4

---

## Module Dependency Graph

```
index.js (CLI Entry)
    ├── imports: commander
    ├── imports: downloader.js
    │               ├── imports: child_process, path, fs
    │               ├── uses: logger.js
    │               └── uses: sanitize.js
    ├── imports: logger.js
    │               ├── imports: chalk, fs, path
    │               └── creates: logs/error.log
    ├── imports: sanitize.js
    │               └── no external deps
    └── calls: downloadPlaylist()
                └── spawns: yt-dlp (external process)
                    └── uses: ffmpeg (external process)
                        └── generates: MP3 files
```

---

## Data Flow at a Glance

```
User
  ↓ (CLI args)
index.js (Commander)
  ↓ (validate)
downloader.js
  ├→ logger.js (log start)
  ├→ sanitize.js (clean paths)
  ├→ Build command
  └→ spawn('yt-dlp', args)
      ├→ stdout stream
      │   └→ logger.debug()
      ├→ stderr stream
      │   └→ logger.error() → error.log
      └→ exit event
          └→ Aggregate results
              ↓
              index.js (display)
              ├→ logger.success()
              ├→ logger.warn()
              ├→ logger.error()
              └→ process.exit(code)
                  ↓
                  User sees results
```

---

## Technology Stack

### Runtime
- **Node.js** v18+
- **JavaScript** (ES Modules)

### CLI Framework
- **commander** ^11.1.0
  - Argument parsing
  - Help generation
  - Version display

### Output
- **chalk** ^5.3.0
  - Colored console text
  - Cross-platform colors

### Built-in Node Modules
- **child_process** - Process spawning
- **fs** - File system operations
- **path** - Cross-platform paths
- **url** - URL utilities

### External Tools (Required)
- **yt-dlp** - YouTube downloader
- **ffmpeg** - Audio conversion

---

## Architecture Patterns

### Used Patterns
1. **Builder Pattern** - CLI option construction
2. **Strategy Pattern** - Quality selection
3. **Promise Pattern** - Async operations
4. **Stream Pattern** - Real-time output
5. **Singleton Pattern** - Logger instance
6. **Factory Pattern** - Filename generation

### Key Principles
- **Separation of Concerns** - Each module has single responsibility
- **DRY** - Reusable utilities for common tasks
- **Error Resilience** - Graceful degradation
- **Efficiency** - Stream-based processing
- **Testability** - Modular, isolated functions

---

## Usage Entry Points

### 1. CLI Direct
```bash
npm start -- --url "PLAYLIST_URL"
```

### 2. npm Scripts
```bash
npm run start     # Same as npm start
npm run download  # Same as npm start
npm run dev       # Development run
```

### 3. Node Direct
```bash
node src/index.js --url "PLAYLIST_URL"
```

### 4. Programmatic (Future)
```javascript
import { downloadPlaylist } from './src/downloader.js';
const result = await downloadPlaylist(url, options);
```

---

## Configuration Hierarchy

```
Hard-coded Defaults (src/downloader.js)
  └─ quality: 'best'
  └─ outputDir: './downloads'
  └─ quiet: false

CLI Arguments (src/index.js)
  └─ Overrides defaults from command line
  └─ Format: --quality 320 --output ./custom

User's yt-dlp Behavior
  └─ Can be affected by ~/.ytdlp-config or environment
```

---

## Error Handling Layers

```
Layer 1: Input Validation (index.js)
  └─ URL format, quality, paths

Layer 2: Command Building (downloader.js)
  └─ Template construction, arg validation

Layer 3: Process Execution (downloader.js)
  └─ Process spawn, timeout handling

Layer 4: Output Parsing (downloader.js)
  └─ Stderr analysis, error detection

Layer 5: Result Aggregation (downloader.js)
  └─ Statistics compilation

Layer 6: User Reporting (index.js)
  └─ Summary display, exit code
```

---

## Extension Points

### Level 1: Minor (Easy, ~50 lines)
- Add config file support
- Add dry-run mode
- Add metadata tagging

### Level 2: Moderate (Medium, ~200 lines)
- REST API wrapper (Express)
- Database tracking
- Cron scheduling

### Level 3: Major (Hard, ~500+ lines)
- Electron desktop app
- React/Vue web UI
- GraphQL API

---

## Maintenance Touchpoints

### Regular Maintenance
- Update yt-dlp: `yt-dlp --update`
- Update npm packages: `npm update`
- Review error logs: `cat logs/error.log`

### Potential Issues & Prevention
- **Playlists change** → Graceful handling
- **YouTube API changes** → yt-dlp handles it
- **Large playlists** → Sequential prevents overload
- **Network issues** → yt-dlp retries built-in

### Monitoring
- Check `logs/error.log` for patterns
- Monitor disk space usage
- Track failed download reasons

---

## Project Maturity

**Status: Production-Ready v1.0.0**

✅ All requirements implemented  
✅ Comprehensive error handling  
✅ Well-documented (1,500+ lines docs)  
✅ Modular architecture  
✅ Cross-platform compatible  
✅ No deprecated APIs  
✅ Extensible design  
✅ Performance optimized  

---

## Quick Navigation Guide

**Just getting started?**
→ Start with [QUICK_REFERENCE.md](QUICK_REFERENCE.md)

**Need setup instructions?**
→ Follow [SETUP.md](SETUP.md)

**Want complete user guide?**
→ Read [README.md](README.md)

**Understand the design?**
→ Study [ARCHITECTURE.md](ARCHITECTURE.md)

**Review implementation?**
→ Check [IMPLEMENTATION_SUMMARY.md](IMPLEMENTATION_SUMMARY.md)

**Understand the code?**
→ Read inline comments in:
- [src/index.js](src/index.js)
- [src/downloader.js](src/downloader.js)
- [src/utils/logger.js](src/utils/logger.js)
- [src/utils/sanitize.js](src/utils/sanitize.js)

---

**Created: January 14, 2026**  
**Version: 1.0.0**  
**License: MIT**
