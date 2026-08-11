export const DEMO_SESSION_COOKIE = "systemit_demo_session";

type DemoSession = { name: "Bandhan"; role: "SYSTEM_ADMIN"; issuedAt: number };

function demoSecret() {
  return process.env.DEMO_SESSION_SECRET || "local-demo-only-not-a-production-secret";
}

function base64Url(input: Uint8Array | string) {
  const bytes = typeof input === "string" ? new TextEncoder().encode(input) : input;
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replaceAll("+", "-").replaceAll("/", "_").replaceAll("=", "");
}

function decodeBase64Url(input: string) {
  const normalized = input.replaceAll("-", "+").replaceAll("_", "/");
  const binary = atob(normalized.padEnd(Math.ceil(normalized.length / 4) * 4, "="));
  return new TextDecoder().decode(Uint8Array.from(binary, (char) => char.charCodeAt(0)));
}

async function sign(payload: string) {
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(demoSecret()), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return base64Url(new Uint8Array(await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(payload))));
}

export async function createDemoSessionToken() {
  const payload = base64Url(JSON.stringify({ name: "Bandhan", role: "SYSTEM_ADMIN", issuedAt: Date.now() } satisfies DemoSession));
  return `${payload}.${await sign(payload)}`;
}

export async function verifyDemoSessionToken(token?: string | null): Promise<DemoSession | null> {
  if (!token) return null;
  const [payload, signature] = token.split(".");
  if (!payload || !signature || signature !== await sign(payload)) return null;
  try {
    const session = JSON.parse(decodeBase64Url(payload)) as DemoSession;
    if (session.name !== "Bandhan" || session.role !== "SYSTEM_ADMIN") return null;
    if (Date.now() - session.issuedAt > 12 * 60 * 60 * 1000) return null;
    return session;
  } catch {
    return null;
  }
}

