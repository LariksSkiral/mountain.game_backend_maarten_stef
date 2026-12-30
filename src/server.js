// Starting point: connects to the database and starts the HTTP server.
import 'dotenv/config';
import { createServer } from 'node:http';
import { createApp } from './app.js';
import { connectDatabase } from './config/database.js';
import { createSocketServer } from './config/socket.js';
import { registerSockets } from './sockets/index.js';

// process.env bevat de omgevingsvariabelen. De = erachter betekent:
// "bestaat deze variabele niet, neem dan deze waarde."
const {
  PORT = 3000,
  MONGODB_URI,
  CLIENT_ORIGIN = 'http://localhost:5173',
} = process.env;


try {
  await connectDatabase(MONGODB_URI);

  const httpServer = createServer(createApp(CLIENT_ORIGIN));
  registerSockets(createSocketServer(httpServer, CLIENT_ORIGIN));

  httpServer.listen(PORT, () => console.log(`Server listening on http://localhost:${PORT}`));
} catch (error) {
  console.error('Failed to start server:', error.message);
  process.exit(1);
}
