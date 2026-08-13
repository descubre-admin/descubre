export function getSafeRedirectPath(
  value: string | null | undefined,
  fallback = "/dashboard",
): string {
  const normalized = value?.trim() ?? "";

  if (
    !normalized.startsWith("/") ||
    normalized.startsWith("//")
  ) {
    return fallback;
  }

  return normalized;
}
