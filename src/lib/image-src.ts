/**
 * Normalizes stored image paths so Windows backslashes, leading `public/`,
 * or missing leading slashes never crash `next/image` URL parsing.
 */
export function normalizeImageSrc(
  src: string | null | undefined,
  fallback = "/images/trips/everest.jpg"
): string {
  const raw = (src ?? "").trim();
  if (!raw) return fallback;

  let normalized = raw.replace(/\\/g, "/");
  normalized = normalized.replace(/^\/?public\//i, "/");

  if (/^https?:\/\//i.test(normalized) || normalized.startsWith("data:") || normalized.startsWith("blob:")) {
    return normalized;
  }

  // Reject local drive letters such as C:/...
  if (/^[a-zA-Z]:\//.test(normalized)) {
    return fallback;
  }

  if (!normalized.startsWith("/")) {
    normalized = `/${normalized}`;
  }

  return normalized;
}
