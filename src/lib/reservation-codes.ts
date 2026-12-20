import { createHash, randomBytes, randomInt } from "node:crypto";

/** No 0/O, 1/I/L: easy to read aloud over the phone. */
const ALPHABET = "23456789ABCDEFGHJKMNPQRSTUVWXYZ";

/** Customer-facing reference, e.g. "SBG-K7Q2M9". Random, so it reveals nothing about volume. */
export function generateReference(length = 6): string {
  let code = "";
  for (let i = 0; i < length; i++) code += ALPHABET[randomInt(ALPHABET.length)];
  return `SBG-${code}`;
}

/** Secret token for the manage link in the confirmation email. */
export function generateManageToken(): string {
  return randomBytes(32).toString("base64url");
}

/** Only this hash is stored; a database leak does not expose working manage links. */
export function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}
