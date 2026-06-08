import { Request, Response, NextFunction } from 'express';
import { Log } from '../services/logger';

export function requestLogger(req: Request, res: Response, next: NextFunction) {
  const start = Date.now();
  
  // Log incoming request
  Log('backend', 'info', 'middleware', `Incoming API Call: ${req.method} ${req.url}`);

  res.on('finish', () => {
    const duration = Date.now() - start;
    if (res.statusCode >= 400) {
      Log('backend', 'error', 'middleware', `API Failure: ${req.method} ${req.url} - Status: ${res.statusCode} (${duration}ms)`);
    } else {
      Log('backend', 'info', 'middleware', `API Success: ${req.method} ${req.url} - Status: ${res.statusCode} (${duration}ms)`);
    }
  });

  next();
}
