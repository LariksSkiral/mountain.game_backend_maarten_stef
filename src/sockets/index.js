// Listens for new socket connections and registers the socket handlers.
export function registerSockets(io) {
  io.on('connection', (socket) => {
    // Elke verbinding krijgt een eigen id; na herladen is het een nieuwe.
    console.log(`Socket verbonden: ${socket.id}`);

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
