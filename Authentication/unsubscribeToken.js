  import crypto from "crypto";
  import dotenv from "dotenv";
  dotenv.config();

  const ALGORITHM = "aes-256-gcm";

  // Derive a consistent 32-byte (256-bit) key using SHA-256
  const SECRET_KEY = crypto
    .createHash("sha256")
    .update(process.env.UNSUBSCRIBE_SECRET || "unsubscribe-default-secret-key-2026")
    .digest();

  /**
   * Generate an encrypted, opaque unsubscribe token for an itemId and email address
   * @param {string|number} itemId 
   * @param {string} email 
   * @returns {string} URL-safe encrypted token string
   */
  export function generateUnsubscribeToken(itemId, email) {
    const payload = JSON.stringify({
      itemId: String(itemId),
      email: email || "",
      iat: Date.now(),
    });

    const iv = crypto.randomBytes(12); // 96-bit random IV (Initialization Vector)
    const cipher = crypto.createCipheriv(ALGORITHM, SECRET_KEY, iv);

    let encrypted = cipher.update(payload, "utf8", "base64url");
    encrypted += cipher.final("base64url");

    const authTag = cipher.getAuthTag().toString("base64url"); // 128-bit Authentication Tag
    const ivStr = iv.toString("base64url");

    // Output format: iv.encryptedPayload.authTag
    return `${ivStr}.${encrypted}.${authTag}`;
  }

  /**
   * Decrypt and verify an encrypted unsubscribe token
   * @param {string} token 
   * @returns {{ itemId: string, email: string } | null} Decrypted payload object or null if invalid/tampered
   */
  export function verifyUnsubscribeToken(token) {
    try {
      if (!token || typeof token !== "string") {
        return null;
      }

      const parts = token.split(".");
      if (parts.length !== 3) {
        return null;
      }

      const [ivStr, encrypted, authTagStr] = parts;

      const iv = Buffer.from(ivStr, "base64url");
      const authTag = Buffer.from(authTagStr, "base64url");

      const decipher = crypto.createDecipheriv(ALGORITHM, SECRET_KEY, iv);
      decipher.setAuthTag(authTag);

      let decrypted = decipher.update(encrypted, "base64url", "utf8");
      decrypted += decipher.final("utf8");

      const payload = JSON.parse(decrypted);
      if (!payload || !payload.itemId) {
        return null;
      }

      return {
        itemId: payload.itemId,
        email: payload.email,
      };
    } catch (err) {
      // Decryption or authentication check failed (e.g. invalid key, modified cipher text)
      return null;
    }
  }