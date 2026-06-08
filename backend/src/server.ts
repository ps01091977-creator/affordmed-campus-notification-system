import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import { validateEnv, env } from './config/env';
import notificationRoutes from './routes/notificationRoutes';
import { requestLogger } from './middleware/loggingMiddleware';
import { handleClientLog } from './controllers/clientLogController';
import { Log } from './services/logger';

// Validate environment variables on startup
validateEnv();

const app = express();
app.use(cors());
app.use(express.json());

// Log incoming requests
app.use(requestLogger);

// Frontend relay log endpoint
app.post('/api/logs', handleClientLog);

// Main notification routes
app.use('/api/notifications', notificationRoutes);

// Exposed Priority route at root /api/priority-notifications as requested
import { getPriorityInbox } from './controllers/notificationController';
app.get('/api/priority-notifications', getPriorityInbox);

// Exception handling middleware
app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  Log('backend', 'fatal', 'middleware', `Unhandled Exception: ${err.message}`);
  res.status(500).json({ error: 'Internal Server Error' });
});

mongoose.connect(env.mongoUri)
  .then(() => {
    Log('backend', 'info', 'db', 'Connected to MongoDB');
    app.listen(env.port, () => {
      Log('backend', 'info', 'service', `Server running on http://localhost:${env.port}`);
    });
  })
  .catch((err) => {
    Log('backend', 'fatal', 'db', `MongoDB connection error: ${err.message}`);
  });
