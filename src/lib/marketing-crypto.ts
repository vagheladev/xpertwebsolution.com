import crypto from "crypto";

const ALGORITHM = "aes-256-gcm";
const IV_LENGTH = 16;
const KEY_SALT = "xws-mkt-aes-salt-2026";

/**
 * Derives a 32-byte key using scrypt from system environment variables.
 */
function getEncryptionKey(): Buffer {
  const secret =
    process.env.ENCRYPTION_KEY ||
    process.env.JWT_SECRET ||
    process.env.DB_PASSWORD ||
    "xpert-marketing-secret-master-key-2026-fallback";
  return crypto.scryptSync(secret, KEY_SALT, 32);
}

/**
 * Encrypts a sensitive string (e.g. OAuth access token, client secret)
 * using AES-256-GCM authenticated encryption.
 * Output format: iv:authTag:ciphertext (hex encoded)
 */
export function encryptToken(plainText: string): string {
  if (!plainText) return "";
  const iv = crypto.randomBytes(IV_LENGTH);
  const key = getEncryptionKey();
  const cipher = crypto.createCipheriv(ALGORITHM, key, iv);
  let encrypted = cipher.update(plainText, "utf8", "hex");
  encrypted += cipher.final("hex");
  const authTag = cipher.getAuthTag().toString("hex");
  return `${iv.toString("hex")}:${authTag}:${encrypted}`;
}

/**
 * Decrypts an AES-256-GCM ciphertext.
 */
export function decryptToken(encryptedText: string): string {
  if (!encryptedText) return "";
  try {
    const parts = encryptedText.split(":");
    if (parts.length !== 3) {
      // In case plaintext or legacy unencrypted token was stored
      return encryptedText;
    }
    const iv = Buffer.from(parts[0], "hex");
    const authTag = Buffer.from(parts[1], "hex");
    const ciphertext = parts[2];
    const key = getEncryptionKey();
    const decipher = crypto.createDecipheriv(ALGORITHM, key, iv);
    decipher.setAuthTag(authTag);
    let decrypted = decipher.update(ciphertext, "hex", "utf8");
    decrypted += decipher.final("utf8");
    return decrypted;
  } catch (err) {
    console.error("Token decryption failed:", err);
    return "";
  }
}

/**
 * Masks an access token for safe UI display (e.g. "EAAG...3a8f").
 */
export function maskToken(token: string): string {
  if (!token) return "••••••••••••••••";
  if (token.length <= 10) return "••••••••";
  return `${token.substring(0, 4)}••••••••${token.substring(token.length - 4)}`;
}

/**
 * Checks whether an expiration timestamp is within daysThreshold days.
 */
export function isTokenExpiringSoon(expiresAt: string | null, daysThreshold = 7): boolean {
  if (!expiresAt) return false;
  const expiry = new Date(expiresAt).getTime();
  if (isNaN(expiry)) return false;
  const now = Date.now();
  const thresholdMs = daysThreshold * 24 * 60 * 60 * 1000;
  return expiry - now <= thresholdMs;
}
