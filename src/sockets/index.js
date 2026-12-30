// Listens for new socket connections and registers the socket handlers.
import { registerControllerSocket } from './controllerSocket.js';
import { registerGameSocket } from './gameSocket.js';

export function registerSockets(io) {
  io.on('connection', (socket) => {
    // Elke verbinding krijgt een eigen id; na herladen is het een nieuwe.
    console.log(`Socket verbonden: ${socket.id}`);

    // Bij het verbinden weten we nog niet of dit een scherm of een speler is,
    // dus krijgt elke socket beide soorten events.
    registerGameSocket(socket);
    registerControllerSocket(socket);

    socket.on('ping', () => {
      console.log(`ping van ${socket.id}`);

      // Wie krijgt de pong? Dat bepaalt op welk object je emit aanroept:
      //   socket.emit            alleen de afzender
      //   io.emit                iedereen, ook de afzender
      //   socket.broadcast.emit  iedereen behalve de afzender
      socket.emit('pong');
    });

    socket.on('disconnect', (reason) => {
      console.log(`Socket weg: ${socket.id} (${reason})`);
    });
  });
}
