import { LogLevel, LoggerOptions, LogEntry } from './logger.types';

export class Logger {
  private static instance: Logger;
  private options: Required<LoggerOptions>;
  private isEnabled: boolean;

  private constructor(options: LoggerOptions = { level: LogLevel.INFO, timestamp: true }) {
    this.options = {
      level: options.level ?? LogLevel.INFO,
      timestamp: options.timestamp ?? true,
      context: options.context ?? 'APP',
    };
    this.isEnabled = true;
  }

  public static getInstance(options?: LoggerOptions): Logger {
    if (!Logger.instance) {
      Logger.instance = new Logger(options);
    }
    return Logger.instance;
  }

  public setLevel(level: LogLevel): void {
    this.options.level = level;
  }

  public setContext(context: string): void {
    this.options.context = context;
  }

  public enable(): void {
    this.isEnabled = true;
  }

  public disable(): void {
    this.isEnabled = false;
  }

  private formatTimestamp(): string {
    return new Date().toISOString();
  }

  private shouldLog(level: LogLevel): boolean {
    return this.isEnabled && level >= this.options.level;
  }

  private log(level: LogLevel, message: string, metadata?: Record<string, unknown>): void {
    if (!this.shouldLog(level)) return;

    const entry: LogEntry = {
      level,
      message,
      timestamp: this.options.timestamp ? this.formatTimestamp() : '',
      context: this.options.context,
      ...(metadata && { metadata }),
    };

    // In production, you might want to send logs to a service
    // For now, we'll use console with appropriate styling
    const timestampStr = entry.timestamp ? `[${entry.timestamp}] ` : '';
    const contextStr = entry.context ? `[${entry.context}] ` : '';
    const levelStr = this.getLevelString(level);

    let consoleMethod = console.log;
    switch (level) {
      case LogLevel.ERROR:
        consoleMethod = console.error;
        break;
      case LogLevel.WARN:
        consoleMethod = console.warn;
        break;
      case LogLevel.DEBUG:
        consoleMethod = console.debug;
        break;
      default:
        consoleMethod = console.log;
    }

    consoleMethod(`${timestampStr}${contextStr}${levelStr} ${message}`, entry.metadata);
  }

  private getLevelString(level: LogLevel): string {
    switch (level) {
      case LogLevel.DEBUG: return '[DEBUG]';
      case LogLevel.INFO:  return '[INFO]';
      case LogLevel.WARN:  return '[WARN]';
      case LogLevel.ERROR: return '[ERROR]';
      default: return '[LOG]';
    }
  }

  public debug(message: string, metadata?: Record<string, unknown>): void {
    this.log(LogLevel.DEBUG, message, metadata);
  }

  public info(message: string, metadata?: Record<string, unknown>): void {
    this.log(LogLevel.INFO, message, metadata);
  }

  public warn(message: string, metadata?: Record<string, unknown>): void {
    this.log(LogLevel.WARN, message, metadata);
  }

  public error(message: string, metadata?: Record<string, unknown>): void {
    this.log(LogLevel.ERROR, message, metadata);
  }
}

// Export a default logger instance for convenience
export const logger = Logger.getInstance();