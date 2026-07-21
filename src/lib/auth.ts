const JWT_SECRET = process.env.ADMIN_PASSWORD || "";
const isBuildPhase = process.env.NEXT_PHASE === "phase-production-build" || process.env.CI === "1";

if (!JWT_SECRET && !isBuildPhase) {
  if (process.env.NODE_ENV === "production") {
    throw new Error("CRITICAL SECURITY ERROR: ADMIN_PASSWORD environment variable is not defined!");
  } else {
    console.warn("WARNING: ADMIN_PASSWORD is not defined. Admin token signing/verification will fail. Please configure ADMIN_PASSWORD in your .env.local file.");
  }
}
const encoder = new TextEncoder();

async function getCryptoKey(): Promise<CryptoKey> {
  const keyData = encoder.encode(JWT_SECRET);
  return crypto.subtle.importKey(
    "raw",
    keyData,
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign", "verify"]
  );
}

/**
 * Creates a cryptographically signed token representing a 7-day session.
 */
export async function signToken(): Promise<string> {
  const expiry = Date.now() + 1000 * 60 * 60 * 24 * 7;
  const payload = `${expiry}`;
  const key = await getCryptoKey();
  
  const signatureBuffer = await crypto.subtle.sign(
    "HMAC",
    key,
    encoder.encode(payload)
  );
  
  // Convert signature ArrayBuffer to a hex string
  const hashArray = Array.from(new Uint8Array(signatureBuffer));
  const signatureHex = hashArray
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
    
  return `${payload}.${signatureHex}`;
}

/**
 * Verifies a token's integrity, expiration, and signature using constant-time Web Crypto verify.
 */
export async function verifyToken(token: string | undefined): Promise<boolean> {
  if (!token) return false;
  
  const parts = token.split(".");
  if (parts.length !== 2) return false;
  
  const [payload, signatureHex] = parts;
  const expiry = parseInt(payload, 10);
  
  // Check if token has expired
  if (isNaN(expiry) || expiry < Date.now()) return false;

  const key = await getCryptoKey();
  
  // Convert hex string back to Uint8Array bytes
  const signatureBytes = new Uint8Array(
    signatureHex.match(/.{1,2}/g)?.map((byte) => parseInt(byte, 16)) || []
  );

  try {
    const isValid = await crypto.subtle.verify(
      "HMAC",
      key,
      signatureBytes,
      encoder.encode(payload)
    );
    return isValid;
  } catch (err) {
    console.error("Token verification error:", err);
    return false;
  }
}
