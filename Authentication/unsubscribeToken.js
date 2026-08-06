import crypto from "crypto";
import dotenv from "dotenv";
dotenv.config();

const SECRET_KEY =
  process.env.UNSUBSCRIBE_SECRET ||
  "unsubscribe-default-secret-key-2026";


function base64UrlEncode(obj) {
  return Buffer.from(JSON.stringify(obj))
    .toString("base64")
    .replace(/=/g, "")
    .replace(/\+/g, "-")
    .replace(/\//g, "_");
}


function base64UrlDecode(str) {
  let base64 = str.replace(/-/g, "+").replace(/_/g, "/");
  while (base64.length % 4 !== 0) {
    base64 += "=";
  }
  return JSON.parse(Buffer.from(base64, "base64").toString("utf-8"));
}


function generateSignature(str) {
  return crypto
    .createHmac("sha256", SECRET_KEY)
    .update(str)
    .digest("base64")
    .replace(/=/g, "")
    .replace(/\+/g, "-")
    .replace(/\//g, "_");
}

/**
 * Generate a secure unsubscribe JWT/token for a given itemId and email address
 * @param {string|number} itemId 
 * @param {string} email 
 * @returns {string} Signed token
 */
export function generateUnsubscribeToken(itemId, email) {
  const header = { alg: "HS256", typ: "JWT" };
  const payload = {
    itemId: String(itemId),
    email: email || "",
    iat: Math.floor(Date.now() / 1000),
  };

  const encodedHeader = base64UrlEncode(header);
  const encodedPayload = base64UrlEncode(payload);

  const signature = generateSignature(`${encodedHeader}.${encodedPayload}`);
  return `${encodedHeader}.${encodedPayload}.${signature}`;
}

/**
 * Verify and decode an unsubscribe token
 * @param {string} token 
 * @returns {{ itemId: string, email: string } | null}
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

    const [encodedHeader, encodedPayload, signature] = parts;
    const expectedSignature = generateSignature(`${encodedHeader}.${encodedPayload}`);

    // Timing safe comparison to protect against timing attacks
    const sigBuffer = Buffer.from(signature);
    const expectedSigBuffer = Buffer.from(expectedSignature);

    if (
      sigBuffer.length !== expectedSigBuffer.length ||
      !crypto.timingSafeEqual(sigBuffer, expectedSigBuffer)
    ) {
      return null;
    }

    const payload = base64UrlDecode(encodedPayload);
    if (!payload || !payload.itemId) {
      return null;
    }

    return {
      itemId: payload.itemId,
      email: payload.email,
    };
  } catch (err) {
    console.error("Token verification error:", err.message);
    return null;
  }
}
