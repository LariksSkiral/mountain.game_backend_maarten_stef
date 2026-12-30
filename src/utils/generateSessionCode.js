// Creates the short code players type to join a game session.
import { randomInt } from 'node:crypto';

// Zonder 0/O en 1/I/L: die verwar je makkelijk als je een code overtypt.
const ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
const CODE_LENGTH = 4;

export function generateSessionCode() {
  let code = '';

  for (let i = 0; i < CODE_LENGTH; i++) {
    // randomInt(n) geeft een geheel getal van 0 tot en met n - 1.
    code += ALPHABET[randomInt(ALPHABET.length)];
  }

  return code;
}
