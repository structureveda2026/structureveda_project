import { randomBytes } from "node:crypto";

// Crockford base32: no I, L, O, U — avoids look-alike characters in support calls.
const ALPHABET = "0123456789ABCDEFGHJKMNPQRSTVWXYZ";

/** Booking reference, e.g. AR27-7K2M9Q4XT8B3D. 64 bits of randomness: not guessable. */
export const generateReference = () => {
  const bytes = randomBytes(8);
  let value = 0n;
  for (const byte of bytes) value = (value << 8n) | BigInt(byte);

  let out = "";
  for (let i = 0; i < 13; i += 1) {
    out = ALPHABET[Number(value & 31n)] + out;
    value >>= 5n;
  }
  return `AR27-${out}`;
};

export const REFERENCE_PATTERN = /^AR27-[0-9A-HJKMNP-TV-Z]{13}$/;