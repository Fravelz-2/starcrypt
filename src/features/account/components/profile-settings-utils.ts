import { mapFirebaseAuthError } from "@/features/auth/map-firebase-auth-error";

const ACCEPTED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];
const ACCEPTED_EXTENSIONS = new Set(["jpg", "jpeg", "png", "webp"]);
export const MAX_AVATAR_BYTES = 2 * 1024 * 1024;

export function providerLabel(providerId: string) {
  if (providerId === "google.com") return "Google";
  if (providerId === "password") return "Correo y contraseña";
  return providerId;
}

export function isAcceptedImage(file: File): boolean {
  if (ACCEPTED_IMAGE_TYPES.includes(file.type)) return true;
  const extension = file.name.split(".").pop()?.toLowerCase();
  return extension ? ACCEPTED_EXTENSIONS.has(extension) : false;
}

export function uploadErrorMessage(err: unknown): string {
  if (err instanceof Error && err.message) return err.message;
  return mapFirebaseAuthError(err, "No se pudo subir la foto.");
}
