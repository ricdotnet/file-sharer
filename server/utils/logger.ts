import { JsonFormatter, Logger, LogLevel, PrettyFormatter } from '@ricdotnet/logger';

const logLevel: LogLevel = process.env.NODE_ENV === 'development'
  ? LogLevel.DEBUG
  : LogLevel.INFO;

const logger = new Logger({
  level: logLevel,
  formatter:
    process.env.NODE_ENV === 'production'
    ? new JsonFormatter()
    : new PrettyFormatter(),
});

export default logger;
