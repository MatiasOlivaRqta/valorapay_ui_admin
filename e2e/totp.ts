import { createHmac } from "node:crypto";

export function generateTotpCode(secret: string): string {
  const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
  const normalizedSecret = secret.toUpperCase().replace(/=+$/, "");

  if (!/^[A-Z2-7]+$/.test(normalizedSecret)) {
    throw new Error("TOTP secret must be a non-empty base32 string");
  }

  const bytes: number[] = [];
  let buffer = 0;
  let bits = 0;

  for (const character of normalizedSecret) {
    buffer = (buffer << 5) | alphabet.indexOf(character);
    bits += 5;

    if (bits >= 8) {
      bits -= 8;
      bytes.push((buffer >>> bits) & 0xff);
      buffer &= (1 << bits) - 1;
    }
  }

  const counter = Buffer.alloc(8);
  counter.writeBigUInt64BE(BigInt(Math.floor(Date.now() / 30_000)));

  const digest = createHmac("sha1", Buffer.from(bytes)).update(counter).digest();
  const offset = digest.readUInt8(digest.length - 1) & 0x0f;
  const code = (digest.readUInt32BE(offset) & 0x7fffffff) % 1_000_000;

  return code.toString().padStart(6, "0");
}
