// სესიის ტოკენი = SHA-256(პაროლი:საიდუმლო). Web Crypto — მუშაობს middleware-შიც.
export const COOKIE = 'kb_admin';

export async function sessionToken(): Promise<string | null> {
  const pass = process.env.ADMIN_PASSWORD, secret = process.env.SESSION_SECRET;
  if (!pass || !secret) return null;
  const hash = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(`${pass}:${secret}`));
  return Array.from(new Uint8Array(hash), b => b.toString(16).padStart(2, '0')).join('');
}
