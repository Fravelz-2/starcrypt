const ALLOWED_EXTENSIONS = new Set(["jpg", "jpeg", "png", "webp"]);

export const MAX_LISTING_IMAGE_BYTES = 5 * 1024 * 1024;
export const MAX_LISTING_IMAGES = 5;
export const MAX_AVATAR_BYTES = 2 * 1024 * 1024;

export function imageExtension(fileName: string, mimeType: string): string | null {
  const fromName = fileName.split(".").pop()?.toLowerCase();
  if (fromName && ALLOWED_EXTENSIONS.has(fromName)) return fromName;

  switch (mimeType) {
    case "image/jpeg":
      return "jpg";
    case "image/png":
      return "png";
    case "image/webp":
      return "webp";
    default:
      return null;
  }
}

export function resolveImageContentType(extension: string, fileType: string): string {
  if (fileType) return fileType;
  if (extension === "png") return "image/png";
  return `image/${extension}`;
}

export function sanitizeFileStem(fileName: string): string {
  return fileName.replace(/[^a-zA-Z0-9.-]/g, "_");
}
