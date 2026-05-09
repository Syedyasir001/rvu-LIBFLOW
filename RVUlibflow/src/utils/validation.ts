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

export function isValidPassword(password: string) {
  return (
    password.length >= 8 &&
    /[a-z]/.test(password) &&
    /[A-Z]/.test(password) &&
    /[0-9]/.test(password)
  );
}

export function isValidUSN(usn: string) {
  return /^1RUA\d{2}[A-Za-z]{2,5}\d{3,4}$/.test(usn.trim());
}
