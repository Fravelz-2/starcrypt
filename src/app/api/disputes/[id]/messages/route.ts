import { z } from "zod";
import type { NextRequest } from "next/server";

import { handleApiError, jsonError, jsonOk } from "@/lib/api/response";
import { DisputeError, sendDisputeTextMessage } from "@/lib/disputes/server";
import { isAdminConfigured } from "@/lib/firebase/admin";
import { getRequestUser, requireUser } from "@/lib/firebase/server-auth";

const schema = z.object({
  body: z.string().trim().min(1).max(2000),
});

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    if (!isAdminConfigured()) return jsonError("Backend no configurado", 503);

    const user = requireUser(await getRequestUser(request));
    const { id } = await params;
    const { body } = schema.parse(await request.json());

    const message = await sendDisputeTextMessage(user, id, body);
    return jsonOk({ message });
  } catch (error) {
    if (error instanceof DisputeError) return jsonError(error.message, 400);
    return handleApiError(error);
  }
}
