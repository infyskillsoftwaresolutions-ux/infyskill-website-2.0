#!/usr/bin/env python3
"""Connects the website to the mailbox that sends certificates and enquiry emails.

Run on the server (the password is typed there and is never shown):
    python3 /opt/infyskill-website/src/deploy/vps/setup-email.py info@infyskill.in

It signs in to the mailbox first. Nothing is saved or restarted if that fails.
Only the website's own container is restarted.
"""
import base64
import getpass
import re
import smtplib
import ssl
import sys
from email.message import EmailMessage

import settings

HOST, PORT = 'smtpout.secureserver.net', 465  # GoDaddy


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

    # Base64, so symbols in the password can't break the settings file.
    secret = base64.b64encode(password.encode()).decode()
    settings.apply({
        'SMTP_HOST': HOST, 'SMTP_PORT': str(PORT), 'SMTP_USER': user, 'SMTP_PASS_B64': secret, 'EMAIL_FROM': f'InfySkill EduTech <{user}>',
    }, drop=['SMTP_PASS'])

    # Make sure the website received exactly what was typed (without showing it).
    if settings.seen('SMTP_PASS_B64') != secret:
        sys.exit('The password was not stored correctly. Tell Claude: "the password check failed". Do not send the password.')
    print(f'\nDone. The website now sends from {user}. Check that the test email arrived (also look in Spam).')


if __name__ == '__main__':
    try:
        main()
    except KeyboardInterrupt:
        sys.exit('\nStopped.')
