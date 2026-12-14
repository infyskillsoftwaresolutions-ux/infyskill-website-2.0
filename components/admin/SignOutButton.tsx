'use client';

export default function SignOutButton() {
  async function signOut() {
    await fetch('/api/admin/logout', { method: 'POST' }).catch(() => undefined);
    window.location.assign('/admin/login');
  }
  return (
    <button type="button" className="btn sm" onClick={signOut}>
      Sign out
    </button>
  );
}
