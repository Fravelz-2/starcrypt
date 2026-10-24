import { NextRequest } from "next/server";

import { handleApiError, jsonError, jsonOk } from "@/lib/api/response";
import { getAdminAuth, isAdminConfigured } from "@/lib/firebase/admin";
import { SESSION_COOKIE } from "@/lib/firebase/server-auth";

const SESSION_MAX_AGE_SEC = 60 * 60 * 24 * 5;
const SESSION_EXPIRES_MS = SESSION_MAX_AGE_SEC * 1000;

function configuredProjectId(): string | null {
  const raw = process.env.FIREBASE_SERVICE_ACCOUNT;
  if (!raw) return null;
  try {
    const trimmed = raw.trim();
    const text = trimmed.startsWith("{")
      ? trimmed
      : Buffer.from(trimmed, "base64").toString("utf8");
    const parsed = JSON.parse(text) as { project_id?: string };
    return parsed.project_id?.trim() || null;
  } catch {
    return null;
  }
}

function readErrorCode(error: unknown): string | null {
  if (typeof error !== "object" || !error || !("code" in error)) return null;
  const code = (error as { code?: unknown }).code;
  if (typeof code === "string" && code.length > 0 && code.length < 80) return code;
  return null;
}

function authErrorCode(error: unknown): string {
  const direct = readErrorCode(error);
  if (direct) return direct;
  if (typeof error === "object" && error && "cause" in error) {
    const nested = readErrorCode((error as { cause?: unknown }).cause);
    if (nested) return nested;
  }
  const message = error instanceof Error ? error.message : "";
  if (message.includes("audience") || message.includes("aud"))
    return "project-mismatch";
  if (message.includes("DECODER") || message.includes("1E08010C"))
    return "bad-private-key";
  if (message.includes("Invalid JWT Signature")) return "invalid-jwt-signature";
  return "verify-failed";
}

function authErrorDetail(error: unknown): string {
  const message = error instanceof Error ? error.message : "";
  return message
    .replace(/eyJ[A-Za-z0-9_-]{10,}/g, "[jwt]")
    .replace(/\s+/g, " ")
    .slice(0, 180);
}

export async function POST(request: NextRequest) {
  try {
    const { idToken } = (await request.json()) as { idToken?: string };
    if (!idToken) return jsonError("Token requerido", 400);

    const response = jsonOk({ ok: true });

    if (isAdminConfigured()) {
      let sessionCookie: string;
      try {
        const auth = await getAdminAuth();
        const decoded = await auth.verifyIdToken(idToken);
        if (!decoded.uid) return jsonError("Token inválido", 401);
        sessionCookie = await auth.createSessionCookie(idToken, {
          expiresIn: SESSION_EXPIRES_MS,
        });
      } catch (error) {
        return jsonError("Token inválido", 401, {
          code: authErrorCode(error),
          projectId: configuredProjectId(),
          detail: authErrorDetail(error),
        });
      }
      response.cookies.set(SESSION_COOKIE, sessionCookie, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        maxAge: SESSION_MAX_AGE_SEC,
        path: "/",
      });
      return response;
    }

    if (process.env.NODE_ENV === "production") {
      return jsonError("Servidor de auth no configurado", 503);
    }

    response.cookies.set(SESSION_COOKIE, idToken, {
      httpOnly: true,
      secure: false,
      sameSite: "lax",
      maxAge: SESSION_MAX_AGE_SEC,
      path: "/",
    });
    return response;
  } catch (error) {
    return handleApiError(error);
  }
}

export async function DELETE(request: NextRequest) {
  const session = request.cookies.get(SESSION_COOKIE)?.value;
  if (!session) return jsonError("No hay sesión activa", 401);

  const response = jsonOk({ ok: true });
  response.cookies.set(SESSION_COOKIE, "", { maxAge: 0, path: "/" });
  return response;
}
