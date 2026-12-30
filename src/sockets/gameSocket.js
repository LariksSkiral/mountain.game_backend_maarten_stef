// Socket events from the game screen, such as creating and ending a session.
import { createSession, removeSessionsByHost } from '../services/gameSessionService.js';

export function registerGameSocket(socket) {
  // reply is de acknowledgement: de functie die de client meestuurt om het
  // antwoord te ontvangen.
  socket.on('session:create', (reply) => {
    // Stuurt de client geen functie mee, dan zou reply() de server laten crashen.
    if (typeof reply !== 'function') return;

    // Eén sessie per scherm: een oude code van dit scherm vervalt.
    removeSessionsByHost(socket.id);
    const { code } = createSession(socket.id);

    // De room heet zoals de code, zodat we later de hele sessie kunnen bereiken.
    socket.join(code);
    reply({ ok: true, code });
  });

  socket.on('disconnect', () => removeSessionsByHost(socket.id));
}
