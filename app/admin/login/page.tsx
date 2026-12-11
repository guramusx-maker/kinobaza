import type { Metadata } from 'next';
import { loginAction } from '../actions';

export const metadata: Metadata = { title: 'შესვლა', robots: { index: false } };

export default async function Login({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { error } = await searchParams;
  const configured = !!process.env.ADMIN_PASSWORD && !!process.env.SESSION_SECRET;
  return (
    <div className="wrap" style={{ paddingTop: 40 }}>
    <form action={loginAction} className="form" style={{ maxWidth: 360 }}>
      <h1>ადმინ-პანელი</h1>
      {!configured && <p className="note">.env-ში მიუთითე ADMIN_PASSWORD და SESSION_SECRET.</p>}
      {error && <p className="note">პაროლი არასწორია.</p>}
      <label>პაროლი<input name="password" type="password" required autoFocus /></label>
      <button className="pri">შესვლა</button>
    </form>
    </div>
  );
}
