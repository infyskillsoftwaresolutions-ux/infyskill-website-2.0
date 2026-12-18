"""Shared by setup-email.py and setup-payments.py: saves settings and restarts only the website's container."""
import os
import subprocess
import sys

BASE = '/opt/infyskill-website'
ENV = f'{BASE}/.env'
FOLDER = f'{BASE}/src/deploy/vps'


def with_settings(text, settings, drop=()):
    gone = {*settings, *drop}
    lines = [l for l in text.splitlines() if l.split('=', 1)[0].strip() not in gone]
    return '\n'.join(lines + [f"{k}='{v}'" for k, v in settings.items()]) + '\n'


def write_private(path, text):
    tmp = path + '.new'
    fd = os.open(tmp, os.O_WRONLY | os.O_CREAT | os.O_TRUNC, 0o600)
    with os.fdopen(fd, 'w', encoding='utf-8') as f:
        f.write(text)
    os.chmod(tmp, 0o600)
    os.replace(tmp, path)


def restart():
    return subprocess.run(['docker', 'compose', '-p', 'infyskill-website', 'up', '-d', '--wait'], cwd=FOLDER, capture_output=True, text=True)


def seen(name):
    """The value the running website has."""
    return subprocess.run(['docker', 'exec', 'infyskill-website', 'printenv', name], capture_output=True, text=True).stdout.strip()


def apply(settings, drop=()):
    """Saves the settings and restarts the website. Puts the old ones back if it doesn't start."""
    old = ''
    if os.path.exists(ENV):
        with open(ENV, encoding='utf-8') as f:
            old = f.read()
    write_private(f'{ENV}.bak', old)
    new = with_settings(old, settings, drop)
    write_private(ENV, new)
    write_private(f'{FOLDER}/.env', new)
    print('Restarting the website (a few seconds)...')
    done = restart()
    if done.returncode:
        write_private(ENV, old)
        write_private(f'{FOLDER}/.env', old)
        restart()
        sys.exit(f'The website did not restart, so the old settings were put back.\n{done.stderr[-600:]}')
