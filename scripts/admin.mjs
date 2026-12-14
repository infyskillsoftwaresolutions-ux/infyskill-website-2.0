#!/usr/bin/env node
// Staff logins and backups for the website's admin area. Run on the server:
//   docker exec -it infyskill-website node scripts/admin.mjs <command>
// Commands:
//   add            create a staff login (asks for email, name and password)
//   password       set a new password for a login
//   reset-2fa      make a login set up the authenticator app again (lost phone)
//   disable|enable turn a login off or on
//   list           show all logins
//   backup         copy the database to data/backups (keeps the last 14 days)
import { mkdirSync, readdirSync, unlinkSync } from 'node:fs';
import path from 'node:path';
import { createInterface } from 'node:readline';

// Hide Node's "SQLite is experimental" notice (it must be silenced before SQLite is loaded).
process.removeAllListeners('warning');
const { dataDir, openDatabase } = await import('../lib/server/schema.mjs');
const { hashPassword, MIN_PASSWORD_LENGTH } = await import('../lib/server/password.mjs');

function ask(question, { hidden = false } = {}) {
  return new Promise(resolve => {
    const rl = createInterface({ input: process.stdin, output: process.stdout, terminal: true });
    if (hidden) {
      rl._writeToOutput = text => {
        if (text.includes(question)) rl.output.write(text);
        else if (!/[\r\n]/.test(text)) rl.output.write('*');
      };
    }
    rl.question(question, answer => {
      rl.close();
      if (hidden) process.stdout.write('\n');
      resolve(answer.trim());
    });
  });
}

async function askPassword() {
  for (;;) {
    const p1 = await ask(`Password (at least ${MIN_PASSWORD_LENGTH} characters): `, { hidden: true });
    if (p1.length < MIN_PASSWORD_LENGTH) { console.log('Too short, try again.'); continue; }
    const p2 = await ask('Type it again: ', { hidden: true });
    if (p1 !== p2) { console.log('They don’t match, try again.'); continue; }
    return p1;
  }
}

const log = (db, action, detail) => db.prepare('INSERT INTO activity (actor, action, detail) VALUES (?, ?, ?)').run('server', action, detail);

async function main() {
  const [command, arg] = process.argv.slice(2);
  const db = openDatabase();
  const byEmail = email => db.prepare('SELECT id, email FROM admins WHERE email = ?').get(email);

  if (command === 'add') {
    const email = (arg || (await ask('Email: '))).toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error('That is not an email address.');
    if (byEmail(email)) throw new Error(`${email} already has a login. Use "password" to change it.`);
    const name = await ask('Name: ');
    const hash = hashPassword(await askPassword());
    db.prepare('INSERT INTO admins (email, name, password_hash) VALUES (?, ?, ?)').run(email, name, hash);
    log(db, 'gave admin access to', email);
    console.log(`\nDone. ${email} can now sign in at /admin and will set up the authenticator app on first sign-in.`);
  } else if (command === 'password') {
    const email = (arg || (await ask('Email: '))).toLowerCase();
    const a = byEmail(email);
    if (!a) throw new Error(`No login for ${email}.`);
    db.prepare('UPDATE admins SET password_hash = ? WHERE id = ?').run(hashPassword(await askPassword()), a.id);
    db.prepare('DELETE FROM sessions WHERE admin_id = ?').run(a.id);
    log(db, 'changed the password of', email);
    console.log('Password changed. Any open sessions were signed out.');
  } else if (command === 'reset-2fa') {
    const email = (arg || (await ask('Email: '))).toLowerCase();
    const a = byEmail(email);
    if (!a) throw new Error(`No login for ${email}.`);
    db.prepare('UPDATE admins SET totp_enabled = 0, totp_secret = NULL WHERE id = ?').run(a.id);
    db.prepare('DELETE FROM sessions WHERE admin_id = ?').run(a.id);
    log(db, 'reset the authenticator app of', email);
    console.log('Done. They will scan a new QR code at their next sign-in.');
  } else if (command === 'disable' || command === 'enable') {
    const email = (arg || (await ask('Email: '))).toLowerCase();
    const a = byEmail(email);
    if (!a) throw new Error(`No login for ${email}.`);
    db.prepare('UPDATE admins SET disabled = ? WHERE id = ?').run(command === 'disable' ? 1 : 0, a.id);
    if (command === 'disable') db.prepare('DELETE FROM sessions WHERE admin_id = ?').run(a.id);
    log(db, command === 'disable' ? 'removed admin access of' : 'restored admin access of', email);
    console.log(`${email} is ${command}d.`);
  } else if (command === 'list') {
    const rows = db.prepare('SELECT email, name, totp_enabled, disabled, last_login_at FROM admins ORDER BY id').all();
    if (!rows.length) console.log('No logins yet. Run: node scripts/admin.mjs add');
    for (const r of rows) {
      console.log(`${r.email.padEnd(32)} ${String(r.name).padEnd(20)} ${r.disabled ? 'DISABLED' : r.totp_enabled ? 'active' : 'app not set up'}  last sign-in: ${r.last_login_at || 'never'}`);
    }
  } else if (command === 'backup') {
    const dir = path.join(dataDir(), 'backups');
    mkdirSync(dir, { recursive: true });
    const file = path.join(dir, `infyskill-${new Date().toISOString().slice(0, 10)}.db`);
    try { unlinkSync(file); } catch { /* first backup today */ }
    db.exec(`VACUUM INTO '${file.replace(/'/g, "''")}'`);
    const keep = 14;
    const old = readdirSync(dir).filter(f => /^infyskill-\d{4}-\d{2}-\d{2}\.db$/.test(f)).sort().slice(0, -keep);
    for (const f of old) unlinkSync(path.join(dir, f));
    console.log(`Backup saved: ${file}${old.length ? ` (removed ${old.length} older)` : ''}`);
  } else {
    console.log('Commands: add | password | reset-2fa | disable | enable | list | backup');
    process.exitCode = command ? 1 : 0;
  }
}

main().catch(error => {
  console.error(`Error: ${error.message}`);
  process.exit(1);
});
