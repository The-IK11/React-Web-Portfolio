const AUTH = 'http://127.0.0.1:9099/identitytoolkit.googleapis.com/v1/accounts:signUp?key=fake-api-key';
const FS = 'http://127.0.0.1:8080/v1/projects/demo-rules-test/databases/(default)/documents';
async function signUp(email) {
  const res = await fetch(AUTH, { method: 'POST', headers: {'Content-Type':'application/json'}, body: JSON.stringify({ email, password: 'password123', returnSecureToken: true }) });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}
const admin = await signUp('admin@rules.test');
await signUp('viewer@rules.test');
const res = await fetch(`${FS}/admins/${admin.localId}`, {
  method: 'PATCH',
  headers: { 'Content-Type':'application/json', Authorization: 'Bearer owner' },
  body: JSON.stringify({ fields: {
    uid: { stringValue: admin.localId }, email: { stringValue: admin.email },
    displayName: { stringValue: 'Rules Admin' }, createdAt: { timestampValue: '2026-01-01T00:00:00Z' },
  }}),
});
if (!res.ok) throw new Error(await res.text());
// Ensure a clean settings document for the create test.
await fetch(`${FS}/siteSettings/general`, { method: 'DELETE', headers: { Authorization: 'Bearer owner' } });
console.log('emulator fixtures ready');
