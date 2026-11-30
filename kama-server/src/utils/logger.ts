import { loggerConfig } from '../config/env.js';

type LogLevel = 'debug' | 'info' | 'warn' | 'error';
type LogContext = Record<string, unknown>;

const priorities: Record<LogLevel, number> = { debug: 10, info: 20, warn: 30, error: 40 };
const sensitiveKey = /password|token|authorization|cookie|secret|credential|api[-_]?key/i;

const redact = (value: unknown): unknown => {
  if (Array.isArray(value)) return value.map(redact);
  if (!value || typeof value !== 'object') return value;
  return Object.fromEntries(
    Object.entries(value).map(([key, entry]) => [
      key,
      sensitiveKey.test(key) ? '[REDACTED]' : redact(entry),
    ]),
  );
};

export function writeLog(level: LogLevel, message: string, context: LogContext = {}): void {
  if (priorities[level] < priorities[loggerConfig.level]) return;
  const record = JSON.stringify({
    timestamp: new Date().toISOString(),
    level,
    message,
    ...(redact(context) as LogContext),
  });
  const output = level === 'error' ? console.error : level === 'warn' ? console.warn : console.log;
  output(record);
}

export const logger = {
  debug: (message: string, context?: LogContext) => writeLog('debug', message, context),
  info: (message: string, context?: LogContext) => writeLog('info', message, context),
  warn: (message: string, context?: LogContext) => writeLog('warn', message, context),
  error: (message: string, context?: LogContext) => writeLog('error', message, context),
};

export const redactLogValue = redact;
