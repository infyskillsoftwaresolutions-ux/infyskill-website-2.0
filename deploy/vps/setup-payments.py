#!/usr/bin/env python3
"""Connects the website to Razorpay, so students can pay for exams.

Run on the server (the key secret is typed there and is never shown):
    python3 /opt/infyskill-website/src/deploy/vps/setup-payments.py
    python3 /opt/infyskill-website/src/deploy/vps/setup-payments.py off     (switches payments off)

It checks the keys with Razorpay first. Nothing is saved or restarted if that fails.
Only the website's own container is restarted.
"""
import base64
import getpass
import re
import sys
import urllib.error
import urllib.request

import settings

NAMES = ['RAZORPAY_KEY_ID', 'RAZORPAY_KEY_SECRET']


def main():
    if sys.argv[1:] == ['off']:
        settings.apply({}, drop=NAMES)
        print('\nDone. Students can no longer pay. Earlier payments are kept.')
        return
    key = input('Razorpay Key ID (starts with rzp_test_ or rzp_live_): ').strip()
    if not re.fullmatch(r'rzp_(test|live)_[A-Za-z0-9]+', key):
        sys.exit('That is not a Razorpay Key ID. Nothing was changed.')
    secret = getpass.getpass('Razorpay Key Secret (nothing appears while you type or paste): ').strip()
    if not re.fullmatch(r'[A-Za-z0-9_-]{10,}', secret):
        sys.exit('That does not look like a Key Secret. Nothing was changed.')

    print('Checking the keys with Razorpay...')
    token = base64.b64encode(f'{key}:{secret}'.encode()).decode()
    request = urllib.request.Request('https://api.razorpay.com/v1/orders?count=1', headers={'Authorization': f'Basic {token}'})
    try:
        urllib.request.urlopen(request, timeout=30).close()
    except urllib.error.HTTPError as error:
        if error.code == 401:
            sys.exit('Razorpay refused these keys. Nothing was changed. Check that both belong together, then run this again.')
        sys.exit(f'Razorpay answered with error {error.code}. Nothing was changed. Try again later.')
    except OSError as error:
        sys.exit(f'Could not reach Razorpay: {error}\nNothing was changed.')

    settings.apply({'RAZORPAY_KEY_ID': key, 'RAZORPAY_KEY_SECRET': secret})
    if settings.seen('RAZORPAY_KEY_ID') != key or settings.seen('RAZORPAY_KEY_SECRET') != secret:
        sys.exit('The keys were not stored correctly. Tell Claude: "the key check failed". Do not send the keys.')
    if key.startswith('rzp_live_'):
        print('\nDone. LIVE payments are on: students can now pay for exams.')
    else:
        print('\nDone. TEST mode is on: sign in to your admin, then try paying on an exam page. No real money moves.')


if __name__ == '__main__':
    try:
        main()
    except KeyboardInterrupt:
        sys.exit('\nStopped.')
