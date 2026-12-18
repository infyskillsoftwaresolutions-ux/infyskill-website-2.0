#!/usr/bin/env python3
"""Connects the website to the mailbox that sends certificates and enquiry emails.

Run on the server (the password is typed there and is never shown):
    python3 /opt/infyskill-website/src/deploy/vps/setup-email.py info@infyskill.in

It signs in to the mailbox first. Nothing is saved or restarted if that fails.
Only the website's own container is restarted.
"""
import base64
import getpass
import os
import re
import smtplib
import ssl
import subprocess
import sys
from email.message import EmailMessage

BASE = '/opt/infyskill-website'
HOST, PORT = 'smtpout.secureserver.net', 465  # GoDaddy


def with_settings(text, settings):
    lines = [l for l in text.splitlines() if l.split('=', 1)[0].strip() not in (*settings, 'SMTP_PASS')]
    return '\n'.join(lines + [f"{k}='{v}'" for k, v in settings.items()]) + '\n'


def write_private(path, text):
    tmp = path + '.new'
    fd = os.open(tmp, os.O_WRONLY | os.O_CREAT | os.O_TRUNC, 0o600)
    with os.fdopen(fd, 'w', encoding='utf-8') as f:
        f.write(text)
    os.chmod(tmp, 0o600)
    os.replace(tmp, path)


def main():
    user = sys.argv[1] if len(sys.argv) > 1 else input('Mailbox (for example info@infyskill.in): ')
    user = user.strip().lower()
    if not re.fullmatch(r'[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}', user):
        sys.exit('That is not an email address. Nothing was changed.')
    print(f'Mailbox: {user}')
    password = getpass.getpass('Mailbox password (nothing appears while you type): ')
    if not password:
        sys.exit('No password typed. Nothing was changed.')
    to = input('Send a test email to (your own address): ').strip()
    if '@' not in to:
        sys.exit('That is not an email address. Nothing was changed.')

    mail = EmailMessage()
    mail['From'], mail['To'], mail['Subject'] = f'InfySkill EduTech <{user}>', to, 'InfySkill website: test email'
    mail.set_content('This is a test. The InfySkill website can now send emails from this mailbox.')
    print('Signing in to the mailbox...')
    try:
        with smtplib.SMTP_SSL(HOST, PORT, timeout=30, context=ssl.create_default_context()) as server:
            server.login(user, password)
            server.send_message(mail)
    except smtplib.SMTPAuthenticationError:
        sys.exit('GoDaddy refused this email or password. Nothing was changed. Check that you can sign in to the mailbox, then run this again.')
    except (smtplib.SMTPException, OSError) as error:
        sys.exit(f'The test email could not be sent: {error}\nNothing was changed.')
    print('Test email sent.')

    env = f'{BASE}/.env'
    old = open(env, encoding='utf-8').read() if os.path.exists(env) else ''
    write_private(f'{env}.bak-email', old)
    # Base64, so symbols in the password can't break the file.
    secret = base64.b64encode(password.encode()).decode()
    new = with_settings(old, {
        'SMTP_HOST': HOST, 'SMTP_PORT': str(PORT), 'SMTP_USER': user, 'SMTP_PASS_B64': secret, 'EMAIL_FROM': f'InfySkill EduTech <{user}>',
    })
    folder = f'{BASE}/src/deploy/vps'
    write_private(env, new)
    write_private(f'{folder}/.env', new)

    print('Restarting the website (a few seconds)...')
    done = subprocess.run(['docker', 'compose', '-p', 'infyskill-website', 'up', '-d', '--wait'], cwd=folder, capture_output=True, text=True)
    if done.returncode:
        write_private(env, old)
        write_private(f'{folder}/.env', old)
        subprocess.run(['docker', 'compose', '-p', 'infyskill-website', 'up', '-d', '--wait'], cwd=folder)
        sys.exit(f'The website did not restart, so the old settings were put back.\n{done.stderr[-600:]}')

    # Make sure the website received exactly what was typed (without showing it).
    seen = subprocess.run(['docker', 'exec', 'infyskill-website', 'printenv', 'SMTP_PASS_B64'], capture_output=True, text=True).stdout.strip()
    if seen != secret:
        sys.exit('The password was not stored correctly. Tell Claude: "the password check failed". Do not send the password.')
    print(f'\nDone. The website now sends from {user}. Check that the test email arrived (also look in Spam).')


if __name__ == '__main__':
    try:
        main()
    except KeyboardInterrupt:
        sys.exit('\nStopped.')
