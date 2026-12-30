// Listens for new socket connections and registers the socket handlers.
export function registerSockets(io) {
  io.on('connection', (socket) => {
    // Elke verbinding krijgt een eigen id; na herladen is het een nieuwe.
    console.log(`Socket verbonden: ${socket.id}`);

    socket.on('disconnect', (reason) => {
      console.log(`Socket weg: ${socket.id} (${reason})`);
    });
  });
}
