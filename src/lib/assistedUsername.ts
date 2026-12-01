const suffix = "@usuarios.descubre.invalid";

export function normalizeAssistedUsername(value: string) {
  const username = value.trim().toLowerCase();
  return /^[a-z0-9][a-z0-9_-]{2,31}$/.test(username) ? username : null;
}

export function getAssistedLoginEmail(username: string) {
  return username + suffix;
}

export function getAssistedUsername(email?: string | null) {
  return email?.endsWith(suffix) ? normalizeAssistedUsername(email.slice(0, -suffix.length)) : null;
}
