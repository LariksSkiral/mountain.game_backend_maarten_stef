// Socket events from a player's controller, such as joining a session and sending input.
import { addPlayer, findPlayer, removePlayer } from '../services/gameSessionService.js';

export function registerControllerSocket(socket) {
  socket.on('session:join', (data, reply) => {
    if (typeof reply !== 'function') return;

    // ?. voorkomt een crash als de client geen data meestuurt (null of undefined).
    const { session, error } = addPlayer(data?.code, socket.id);

    if (error) {
      const message =
        error === 'full' ? 'Dit spel zit al vol.' : 'Geen spel gevonden met deze code.';
      reply({ ok: false, error: message });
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

  socket.on('player:input', (data) => {
    const player = findPlayer(socket.id);
    if (!player) return;

    // x is de richting: -1 is links, 0 is stil, 1 is rechts. Een joystick mag
    // alles daartussen sturen. Ongeldige input negeren we zonder antwoord,
    // want input komt heel vaak binnen.
    const { x, jump } = data ?? {};
    if (!Number.isFinite(x) || x < -1 || x > 1 || typeof jump !== 'boolean') return;

    // nsp.to in plaats van socket.to: socket.to slaat de afzender over, en de
    // host is zelf speler 1. We sturen alleen de gecontroleerde velden door.
    socket.nsp.to(player.session.hostId).emit('player:input', {
      playerNumber: player.playerNumber,
      x,
      jump,
    });
  });

  // Na een disconnect komt dezelfde speler terug met een nieuw socket-id,
  // dus de oude plek moet hier vrijkomen.
  socket.on('disconnect', () => {
    for (const session of removePlayer(socket.id)) {
      socket.to(session.hostId).emit('session:player-left', {
        playerId: socket.id,
        playerCount: session.players.size,
      });
    }
  });
}
