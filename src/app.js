// Sets up the Express app: middleware and routes.
import cors from 'cors';
import express from 'express';

export function createApp(clientOrigin) {
  const app = express();

  app.use(cors({ origin: clientOrigin }));
  app.use(express.json());

  // Health check: krijg je het antwoord, dan draait de server.
  // Draait hij niet, dan krijg je niets terug.
  app.get('/api/health', (req, res) => res.json({ status: 'ok' }));

  return app;
}
