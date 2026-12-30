// Creates the Socket.IO server and its settings, such as which frontend may connect.
import { Server } from 'socket.io';

export function createSocketServer(httpServer, clientOrigin) {
  // Socket.IO hangt zich aan dezelfde httpServer als Express en neemt alleen
  // de requests onder /socket.io/ voor zijn rekening.
  // Het heeft een eigen CORS-instelling: die van Express geldt hier niet.
  return new Server(httpServer, { cors: { origin: clientOrigin } });
}
