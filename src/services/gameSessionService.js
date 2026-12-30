// Keeps track of running game sessions and which players are in them.
import { generateSessionCode } from '../utils/generateSessionCode.js';

// Een Map is een soort woordenboek: je bewaart iets onder een sleutel en vindt
// het daarmee terug (set, get, has, delete).
// Sleutel: de sessiecode. Alleen in het geheugen, dus weg na een herstart.
const sessions = new Map();

// De host telt mee: host plus één speler die joint.
const MAX_PLAYERS = 2;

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

// Geeft { session } terug, of { error } als meedoen niet kan.
export function addPlayer(input, playerId) {
  // De invoer komt van de client en kan dus alles zijn, niet alleen tekst.
  const code = typeof input === 'string' ? input.trim().toUpperCase() : '';
  const session = sessions.get(code);

  if (!session) return { error: 'not-found' };

  // Wie al meedoet neemt geen extra plek in en mag dus opnieuw joinen.
  if (!session.players.has(playerId) && session.players.size >= MAX_PLAYERS) {
    return { error: 'full' };
  }

  session.players.add(playerId);
  return { session };
}

// Zoekt de sessie van een speler. De server bepaalt zo zelf de sessie en het
// spelernummer, zodat een client zich niet als iemand anders kan voordoen.
export function findPlayer(playerId) {
  for (const session of sessions.values()) {
    if (session.players.has(playerId)) {
      // Met maximaal 2 spelers is wie niet de host is altijd speler 2.
      return { session, playerNumber: playerId === session.hostId ? 1 : 2 };
    }
  }

  return null;
}

// Maakt de plek vrij van een vertrokken speler. We kennen alleen het socket-id,
// dus zoeken we in alle sessies. De host slaan we over: als die vertrekt,
// stopt de hele sessie (removeSessionsByHost).
export function removePlayer(playerId) {
  const left = [];

  for (const session of sessions.values()) {
    // delete geeft true terug als de speler echt in de Set zat.
    if (session.hostId !== playerId && session.players.delete(playerId)) {
      left.push(session);
    }
  }

  return left;
}

// Geeft de verwijderde codes terug, zodat de spelers een melding kunnen krijgen.
export function removeSessionsByHost(hostId) {
  const removed = [];

  for (const [code, session] of sessions) {
    if (session.hostId === hostId) {
      sessions.delete(code);
      removed.push(code);
    }
  }

  return removed;
}
