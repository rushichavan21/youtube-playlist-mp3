import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import chalk from 'chalk';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

/**
 * Logger utility with colored console output and file logging
 * Supports: info, warn, error, success levels
 * Automatically creates error.log for failures
 */
class Logger {
  constructor(logsDir = './logs') {
    this.logsDir = logsDir;
    this.errorLogFile = path.join(logsDir, 'error.log');
    this.initLogsDir();
  }

  /**
   * Ensure logs directory exists
   */
  initLogsDir() {
    if (!fs.existsSync(this.logsDir)) {
      fs.mkdirSync(this.logsDir, { recursive: true });
    }
  }

  /**
   * Get ISO timestamp for logging
   */
  getTimestamp() {
    return new Date().toISOString();
  }

  /**
   * Append message to error log file
   */
  writeToErrorLog(message) {
    try {
      const timestamp = this.getTimestamp();
      const logEntry = `[${timestamp}] ${message}\n`;
      fs.appendFileSync(this.errorLogFile, logEntry, 'utf-8');
    } catch (err) {
      console.error(`Failed to write to error log: ${err.message}`);
    }
  }

  /**
   * Info level - neutral blue
   */
  info(message) {
    console.log(chalk.blue(`ℹ  ${message}`));
  }

  /**
   * Success level - green
   */
  success(message) {
    console.log(chalk.green(`✓  ${message}`));
  }

  /**
   * Warning level - yellow
   */
  warn(message) {
    console.log(chalk.yellow(`⚠  ${message}`));
  }

  /**
   * Error level - red, also logs to file
   */
  error(message) {
    console.log(chalk.red(`✗  ${message}`));
    this.writeToErrorLog(message);
  }

  /**
   * Debug level - gray (useful for development)
   */
  debug(message) {
    console.log(chalk.gray(`◆  ${message}`));
  }

  /**
   * Section header - cyan with line separation
   */
  section(title) {
    console.log(chalk.cyan(`\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n${title}\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n`));
  }
}

export default Logger;
