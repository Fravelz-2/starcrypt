import { NextRequest } from "next/server";

import { handleApiError, jsonError, jsonOk } from "@/lib/api/response";
import { getAdminAuth, isAdminConfigured } from "@/lib/firebase/admin";
import { verifyIdToken, SESSION_COOKIE } from "@/lib/firebase/server-auth";

const SESSION_MAX_AGE_SEC = 60 * 60 * 24 * 5;
const SESSION_EXPIRES_MS = SESSION_MAX_AGE_SEC * 1000;

export async function POST(request: NextRequest) {
  try {
    const { idToken } = (await request.json()) as { idToken?: string };
    if (!idToken) return jsonError("Token requerido", 400);

    const response = jsonOk({ ok: true });

    if (isAdminConfigured()) {
      const user = await verifyIdToken(idToken);
      if (!user) return jsonError("Token inválido", 401);

      const sessionCookie = await (
        await getAdminAuth()
      ).createSessionCookie(idToken, {
        expiresIn: SESSION_EXPIRES_MS,
      });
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
