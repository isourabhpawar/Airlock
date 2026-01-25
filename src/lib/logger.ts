import fs from 'fs';
import path from 'path';

export type LogLevel = 'debug' | 'info' | 'warn' | 'error';

interface LogConfig {
    level: LogLevel;
    logToFile: boolean;
    logPath: string;
    logFileName: string;
}

const LOG_LEVELS: Record<LogLevel, number> = {
    debug: 0,
    info: 1,
    warn: 2,
    error: 3,
};

class Logger {
    private config: LogConfig;
    private logFilePath: string;

    constructor() {
        this.config = {
            level: (process.env.LOG_LEVEL as LogLevel) || 'info',
            logToFile: process.env.LOG_TO_FILE === 'true',
            logPath: process.env.LOG_PATH || './logs',
            logFileName: process.env.LOG_FILE_NAME || 'airlock.log',
        };

        this.logFilePath = path.join(this.config.logPath, this.config.logFileName);

        // Ensure log directory exists if file logging is enabled
        if (this.config.logToFile) {
            this.ensureLogDirectory();
        }
    }

    private ensureLogDirectory(): void {
        try {
            if (!fs.existsSync(this.config.logPath)) {
                fs.mkdirSync(this.config.logPath, { recursive: true });
            }
        } catch (error) {
            console.error('[Logger] Failed to create log directory:', error);
        }
    }

    private shouldLog(level: LogLevel): boolean {
        return LOG_LEVELS[level] >= LOG_LEVELS[this.config.level];
    }

    private formatMessage(level: LogLevel, message: string, context?: string, data?: any): string {
        const timestamp = new Date().toISOString();
        const contextStr = context ? `[${context}]` : '';
        const dataStr = data ? `\n  Data: ${JSON.stringify(data, null, 2)}` : '';
        return `[${timestamp}] [${level.toUpperCase()}] ${contextStr} ${message}${dataStr}`;
    }

    private writeToFile(formattedMessage: string): void {
        if (!this.config.logToFile) return;

        try {
            fs.appendFileSync(this.logFilePath, formattedMessage + '\n');
        } catch (error) {
            console.error('[Logger] Failed to write to log file:', error);
        }
    }

    private log(level: LogLevel, message: string, context?: string, data?: any): void {
        if (!this.shouldLog(level)) return;

        const formattedMessage = this.formatMessage(level, message, context, data);

        // Console output with colors
        switch (level) {
            case 'debug':
                console.debug('\x1b[36m%s\x1b[0m', formattedMessage); // Cyan
                break;
            case 'info':
                console.info('\x1b[32m%s\x1b[0m', formattedMessage); // Green
                break;
            case 'warn':
                console.warn('\x1b[33m%s\x1b[0m', formattedMessage); // Yellow
                break;
            case 'error':
                console.error('\x1b[31m%s\x1b[0m', formattedMessage); // Red
                break;
        }

        // File output
        this.writeToFile(formattedMessage);
    }

    debug(message: string, context?: string, data?: any): void {
        this.log('debug', message, context, data);
    }

    info(message: string, context?: string, data?: any): void {
        this.log('info', message, context, data);
    }

    warn(message: string, context?: string, data?: any): void {
        this.log('warn', message, context, data);
    }

    error(message: string, context?: string, data?: any): void {
        this.log('error', message, context, data);
    }

    // API-specific helper that includes request info
    api(level: LogLevel, message: string, req?: { method?: string; url?: string }, data?: any): void {
        const context = req ? `API:${req.method}:${req.url}` : 'API';
        this.log(level, message, context, data);
    }

    // Performance logging helper
    startTimer(label: string): () => void {
        const start = Date.now();
        this.debug(`Timer started: ${label}`, 'Performance');

        return () => {
            const duration = Date.now() - start;
            this.info(`Timer ended: ${label} - ${duration}ms`, 'Performance');
        };
    }
}

// Singleton instance
const logger = new Logger();

export default logger;
