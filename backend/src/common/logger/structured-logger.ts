import type { LoggerService } from '@nestjs/common';

type LogLevel = 'log' | 'error' | 'warn' | 'debug' | 'verbose';

export class StructuredLogger implements LoggerService {
  log(message: unknown, ...optionalParams: unknown[]): void {
    this.write('log', message, optionalParams);
  }

  error(message: unknown, ...optionalParams: unknown[]): void {
    this.write('error', message, optionalParams);
  }

  warn(message: unknown, ...optionalParams: unknown[]): void {
    this.write('warn', message, optionalParams);
  }

  debug(message: unknown, ...optionalParams: unknown[]): void {
    this.write('debug', message, optionalParams);
  }

  verbose(message: unknown, ...optionalParams: unknown[]): void {
    this.write('verbose', message, optionalParams);
  }

  private write(
    level: LogLevel,
    message: unknown,
    optionalParams: unknown[],
  ): void {
    const output = JSON.stringify({
      timestamp: new Date().toISOString(),
      level,
      context:
        optionalParams.find(
          (value): value is string =>
            typeof value === 'string' &&
            /^[A-Za-z0-9_.-]{1,100}$/.test(value),
        ) ?? 'app',
      message: this.redact(String(message)),
    });

    if (level === 'error') {
      console.error(output);
      return;
    }

    if (level === 'warn') {
      console.warn(output);
      return;
    }

    console.log(output);
  }

  private redact(value: string): string {
    return value
      .replace(/\bpostgres(?:ql)?:\/\/[^\s"'`]+/gi, '[REDACTED DATABASE URL]')
      .replace(/\bBearer\s+\S+/gi, 'Bearer [REDACTED]')
      .replace(
        /(["']?(?:password|secret|token|authorization|cookie|database_url|session_secret|revalidation_secret|smtp_password|smtp_user|storage_access_key|storage_secret_key|api[_-]?key)["']?\s*[:=]\s*)(?:"[^"]*"|'[^']*'|[^\s,;}]+)/gi,
        '$1[REDACTED]',
      );
  }
}
