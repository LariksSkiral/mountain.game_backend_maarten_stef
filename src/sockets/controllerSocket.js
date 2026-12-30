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

    // x en y zijn de richting, zoals een joystick: x van links (-1) naar rechts
    // (1), y van achteruit (-1) naar vooruit (1). Alles daartussen mag ook.
    // Ongeldige input negeren we zonder antwoord, want input komt heel vaak binnen.
    const { x, y, jump } = data ?? {};
    const isAxis = (value) => Number.isFinite(value) && value >= -1 && value <= 1;
    if (!isAxis(x) || !isAxis(y) || typeof jump !== 'boolean') return;

    // De room met de sessiecode bevat beide spelers. nsp.to in plaats van
    // socket.to, want socket.to slaat de afzender over en die moet de input ook
    // zien. We sturen alleen de gecontroleerde velden door.
    socket.nsp.to(player.session.code).emit('player:input', {
      playerNumber: player.playerNumber,
      x,
      y,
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
