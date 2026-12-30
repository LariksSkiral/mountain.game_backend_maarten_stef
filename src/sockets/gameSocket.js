// Socket events from the game screen, such as creating and ending a session.
import { createSession, removeSessionsByHost } from '../services/gameSessionService.js';

export function registerGameSocket(socket) {
  function closeHostedSessions() {
    for (const code of removeSessionsByHost(socket.id)) {
      // socket.to stuurt naar iedereen in de room behalve de host zelf.
      socket.to(code).emit('session:closed', { code });
      // De room leegmaken: komt dezelfde code later terug, dan horen de oude
      // spelers daar niet meer bij.
      socket.nsp.socketsLeave(code);
    }
  }

  // reply is de acknowledgement: de functie die de client meestuurt om het
  // antwoord te ontvangen.
  socket.on('session:create', (reply) => {
    // Stuurt de client geen functie mee, dan zou reply() de server laten crashen.
    if (typeof reply !== 'function') return;

    // Eén sessie per scherm: een oude code van dit scherm vervalt.
    closeHostedSessions();
    const { code } = createSession(socket.id);

    // De room heet zoals de code, zodat we later de hele sessie kunnen bereiken.
    socket.join(code);
    reply({ ok: true, code });
  });

  socket.on('disconnect', closeHostedSessions);
}
