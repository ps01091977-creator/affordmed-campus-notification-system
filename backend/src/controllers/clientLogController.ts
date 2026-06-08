import { Request, Response } from 'express';
import { Log, LogLevel, LogPackageFrontend } from '../services/logger';

export const handleClientLog = async (req: Request, res: Response) => {
  try {
    const { level, package: pkg, message } = req.body;
    
    // Relay the log securely
    await Log('frontend', level as LogLevel, pkg as LogPackageFrontend, message);
    
    res.status(200).json({ success: true });
  } catch (error) {
    console.error('Failed to relay client log:', error);
    res.status(500).json({ error: 'Failed to log' });
  }
};
