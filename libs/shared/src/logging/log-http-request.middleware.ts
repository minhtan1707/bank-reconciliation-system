import { HttpStatus, Logger } from '@nestjs/common';
import type { NextFunction, Request, Response } from 'express';

const logger: Logger = new Logger('HTTP');

/**
 * Logs the method, path, status code, and duration of each HTTP request.
 */
export function logHttpRequest(
  req: Request,
  res: Response,
  next: NextFunction,
): void {
  const startedAt: number = Date.now();
  const path: string = req.originalUrl.split('?')[0];
  res.once('finish', () => {
    const durationMs: number = Date.now() - startedAt;
    const message: string = `${req.method} ${path} ${res.statusCode} ${durationMs}ms`;
    if (res.statusCode >= HttpStatus.INTERNAL_SERVER_ERROR) {
      logger.error(message);
      return;
    }
    if (res.statusCode >= HttpStatus.BAD_REQUEST) {
      logger.warn(message);
      return;
    }
    logger.log(message);
  });
  next();
}
