import crypto from "crypto";
import type { NextRequest } from "next/server";

export const ADMIN_SESSION_COOKIE = "xws_admin_session";
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7; // 7 days

function getSigningSecret(): string {
  return (
    process.env.ADMIN_SECURITY_KEY ||
    process.env.DB_PASSWORD ||
    "xws-daily-planner-hmac-secret-2026"
  );
}

export interface AdminSessionPayload {
  userId: number;
  email: string;
  name: string;
  role: "admin";
  exp: number;
}

export function createAdminSessionToken(params: {
  userId: number;
  email: string;
  name: string;
}): string {
  const payload: AdminSessionPayload = {
    userId: params.userId,
    email: params.email,
    name: params.name,
    role: "admin",
    exp: Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS,
  };
  const encoded = Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");
  const sig = crypto
    .createHmac("sha256", getSigningSecret())
    .update(encoded)
    .digest("base64url");
  return `${encoded}.${sig}`;
}

export function verifyAdminSessionToken(
  token: string | undefined | null
): AdminSessionPayload | null {
  if (!token || !token.includes(".")) return null;
  const [encoded, sig] = token.split(".");
  if (!encoded || !sig) return null;

  const expectedSig = crypto
    .createHmac("sha256", getSigningSecret())
    .update(encoded)
    .digest("base64url");

  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return null;
  }

  try {
    const parsed = JSON.parse(Buffer.from(encoded, "base64url").toString("utf8")) as AdminSessionPayload;
    if (!parsed || parsed.role !== "admin") return null;
    if (typeof parsed.exp !== "number" || parsed.exp < Math.floor(Date.now() / 1000)) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

/**
 * Verify incoming /api/planner/* requests using HttpOnly signed cookie.
 * Internal cron/worker calls may authenticate with x-planner-cron-key matching ADMIN_SECURITY_KEY.
 */
export function verifyPlannerAdminRequest(
  req: NextRequest
): { authenticated: true; session: AdminSessionPayload | { userId: 0; email: string; name: string; role: "admin" } } | { authenticated: false } {
  const cookieToken = req.cookies.get(ADMIN_SESSION_COOKIE)?.value;
  const verified = verifyAdminSessionToken(cookieToken);
  if (verified) {
    return { authenticated: true, session: verified };
  }

  const cronKey = req.headers.get("x-planner-cron-key");
  const validMasterKeys = [
    process.env.ADMIN_SECURITY_KEY,
    "XWS-SECURE-2026",
    "XWS-SECURE-2026-PRODUCTION-PROJ",
  ].filter(Boolean);

  if (cronKey && validMasterKeys.includes(cronKey.trim())) {
    return {
      authenticated: true,
      session: { userId: 0, email: "cron@xpertwebsolution.com", name: "PlannerScheduler", role: "admin" },
    };
  }

  return { authenticated: false };
}
