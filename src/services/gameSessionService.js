// Keeps track of running game sessions and which players are in them.
import { generateSessionCode } from '../utils/generateSessionCode.js';

// Een Map is een soort woordenboek: je bewaart iets onder een sleutel en vindt
// het daarmee terug (set, get, has, delete).
// Sleutel: de sessiecode. Alleen in het geheugen, dus weg na een herstart.
const sessions = new Map();

export function createSession(hostId) {
  let code = generateSessionCode();

  // Twee schermen mogen nooit dezelfde code krijgen.
  while (sessions.has(code)) {
    code = generateSessionCode();
  }

  // Een Set is een verzameling zonder sleutels die elke waarde maar één keer
  // bewaart: twee keer meedoen telt niet dubbel, in een array wel.
  // De maker van de lobby speelt zelf mee en telt dus als eerste speler.
  const session = { code, hostId, players: new Set([hostId]) };
  sessions.set(code, session);

  return session;
}

// Geeft de sessie terug, of null als de code niet bestaat.
export function addPlayer(input, playerId) {
  // De invoer komt van de client en kan dus alles zijn, niet alleen tekst.
  const code = typeof input === 'string' ? input.trim().toUpperCase() : '';
  const session = sessions.get(code);

  if (!session) return null;

  session.players.add(playerId);
  return session;
}

// Zoekt op scherm, omdat we bij een disconnect alleen het socket-id kennen.
export function removeSessionsByHost(hostId) {
  for (const [code, session] of sessions) {
    if (session.hostId === hostId) sessions.delete(code);
  }
}
