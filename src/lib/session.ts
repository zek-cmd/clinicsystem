// Session tokens are signed with Web Crypto (HMAC-SHA256), so the same helpers
// work in the middleware, in route handlers and in server components.
// A token looks like "<payload>.<signature>", both base64url encoded.

export const SESSION_COOKIE = "clinic_session";
export const SESSION_AGE = 60 * 60 * 8; // 8 hours, in seconds

export type Session = {
  adminId: number;
  username: string;
  fullName: string | null;
  role: string;
  exp: number; // unix seconds
};

const SECRET = process.env.SESSION_SECRET ?? "clinic-dev-secret-change-me";
const encoder = new TextEncoder();

function toBase64Url(bytes: Uint8Array): string {
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function fromBase64Url(value: string): Uint8Array {
  const normal = value.replace(/-/g, "+").replace(/_/g, "/");
  const padding = (4 - (normal.length % 4)) % 4;
  const binary = atob(normal + "=".repeat(padding));
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);
  return bytes;
}

async function signatureFor(payload: string): Promise<string> {
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(SECRET),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const signature = await crypto.subtle.sign("HMAC", key, encoder.encode(payload));
  return toBase64Url(new Uint8Array(signature));
}

export async function createSession(
  input: Omit<Session, "exp">,
): Promise<string> {
  const session: Session = { ...input, exp: Date.now() / 1000 + SESSION_AGE };
  const payload = toBase64Url(encoder.encode(JSON.stringify(session)));
  const signature = await signatureFor(payload);
  return `${payload}.${signature}`;
}

export async function readSession(
  token: string | undefined | null,
): Promise<Session | null> {
  if (!token) return null;

  const [payload, signature] = token.split(".");
  if (!payload || !signature) return null;

  // Compare the signature we expect with the one that came in the cookie.
  const expected = await signatureFor(payload);
  if (expected.length !== signature.length) return null;
  let mismatch = 0;
  for (let i = 0; i < expected.length; i += 1) {
    mismatch |= expected.charCodeAt(i) ^ signature.charCodeAt(i);
  }
  if (mismatch !== 0) return null;

  try {
    const session = JSON.parse(
      new TextDecoder().decode(fromBase64Url(payload)),
    ) as Session;

    if (!session?.adminId || !session.username) return null;
    if (session.exp <= Date.now() / 1000) return null; // expired
    return session;
  } catch {
    return null;
  }
}
