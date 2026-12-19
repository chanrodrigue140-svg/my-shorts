"""Builds channel/SCRIPT-WRITER-PROMPT.md: the user's profile + format + script rules as ONE text to paste into ChatGPT or another AI.
usage: python3 tools/writer_prompt.py      (run again after changing the profile or the rules)"""
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent


def build(root=ROOT):
    def read(p):
        f = root / p
        if not f.exists():
            raise SystemExit(f'{p} is missing: run /setup first')
        return f.read_text('utf-8').strip()
    profile = read('channel/PROFILE.md')
    m = re.search(r'^- Format:\s*([\w-]+)\s*$', profile, re.M)
    if not m:
        raise SystemExit('channel/PROFILE.md needs a line like "- Format: knowledge"')
    head = ('You are the script writer for the channel described below. You find ideas and write scripts; another team makes the animation, '
            'so never plan shots, camera or sound.\nFollow everything below. Wait for me to say "start" (give me 6 ideas) or to name a topic.')
    return '\n\n---\n\n'.join([head, profile, read(f'formats/{m[1]}.md'), read('rules/SCRIPT.md')]) + '\n'


if __name__ == '__main__':
    out = ROOT / 'channel' / 'SCRIPT-WRITER-PROMPT.md'
    text = build()
    out.write_text(text, 'utf-8')
    print(f'{out}  ({len(text)} characters)')
