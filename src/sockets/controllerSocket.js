// Socket events from a player's controller, such as joining a session and sending input.
import { addPlayer } from '../services/gameSessionService.js';

export function registerControllerSocket(socket) {
  socket.on('session:join', (data, reply) => {
    if (typeof reply !== 'function') return;

    // ?. voorkomt een crash als de client geen data meestuurt (null of undefined).
    const session = addPlayer(data?.code, socket.id);

    if (!session) {
      reply({ ok: false, error: 'Geen spel gevonden met deze code.' });
      return;
    }

    // socket.rooms is een Set: zo melden we dezelfde speler niet twee keer.
    const isNewPlayer = !socket.rooms.has(session.code);
    socket.join(session.code);
    reply({ ok: true, code: session.code });

    if (isNewPlayer) {
      // Elke socket zit ook in een room met zijn eigen id,
      // dus dit bericht komt alleen bij het spelscherm aan.
      socket.to(session.hostId).emit('session:player-joined', {
        playerId: socket.id,
        playerCount: session.players.size,
      });
    }
  });
}
