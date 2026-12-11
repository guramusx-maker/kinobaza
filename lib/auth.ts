import { cookies } from 'next/headers';
import { COOKIE, sessionToken } from './session';

export { COOKIE, sessionToken };

export async function isAdmin(): Promise<boolean> {
  const token = await sessionToken();
  return !!token && (await cookies()).get(COOKIE)?.value === token;
}

export async function requireAdmin() {
  if (!(await isAdmin())) throw new Error('ავტორიზაცია საჭიროა');
}
