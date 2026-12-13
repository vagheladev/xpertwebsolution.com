import crypto from "crypto";

// =========================================================================
// SEO ENCRYPTION MODULE (PHASE 3 MODULE 1)
// AES-256-GCM authenticated encryption for sensitive OAuth tokens & API keys.
// Zero plain-text tokens are stored in the database or exposed over APIs.
// =========================================================================

const MASTER_SECRET =
  process.env.ADMIN_SECURITY_KEY ||
  process.env.DB_PASSWORD ||
  "xws-seo-secure-master-salt-2026-production";

const ALGORITHM = "aes-256-gcm";
const SALT = "xws-seo-salt-v1-production";
const DERIVED_KEY = crypto.scryptSync(MASTER_SECRET, SALT, 32);

/**
 * Encrypt a plain-text OAuth token or API secret using AES-256-GCM.
 * Formatted as: ivHex:authTagHex:cipherTextHex
 */
export function encryptSeoToken(plainText: string): string {
  if (!plainText) return "";
  try {
    const iv = crypto.randomBytes(12);
    const cipher = crypto.createCipheriv(ALGORITHM, DERIVED_KEY, iv);
    let encrypted = cipher.update(plainText, "utf8", "hex");
    encrypted += cipher.final("hex");
    const authTag = cipher.getAuthTag().toString("hex");
    return `${iv.toString("hex")}:${authTag}:${encrypted}`;
  } catch (error) {
    console.error("[SEO Crypto] Encryption failed:", error);
    throw new Error("Failed to securely encrypt token");
  }
}

/**
 * Decrypt an AES-256-GCM encrypted token string.
 * Returns null if decryption fails or authentication tag does not match.
 */
export function decryptSeoToken(cipherText: string | null | undefined): string | null {
  if (!cipherText || !cipherText.includes(":")) return null;
  try {
    const parts = cipherText.split(":");
    if (parts.length !== 3) return null;
    const [ivHex, authTagHex, encryptedHex] = parts;
    const decipher = crypto.createDecipheriv(ALGORITHM, DERIVED_KEY, Buffer.from(ivHex, "hex"));
    decipher.setAuthTag(Buffer.from(authTagHex, "hex"));
    let decrypted = decipher.update(encryptedHex, "hex", "utf8");
    decrypted += decipher.final("utf8");
    return decrypted;
  } catch (error) {
    console.error("[SEO Crypto] Decryption verification failed:", error);
    return null;
  }
}
