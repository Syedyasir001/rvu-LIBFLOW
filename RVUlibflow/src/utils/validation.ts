export function isValidUniversityEmail(email: string, domain: string) {
  const normalized = email.trim().toLowerCase();
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(normalized) && normalized.endsWith(domain);
}

export function extractNameFromEmail(email: string) {
  const localPart = email.split('@')[0] ?? 'rvu.user';
  return localPart
    .replace(/[._-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/\b\w/g, (ch) => ch.toUpperCase());
}
