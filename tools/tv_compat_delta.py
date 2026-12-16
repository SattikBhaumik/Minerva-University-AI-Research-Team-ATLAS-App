"""New TV-compatibility findings only.

tools/test_tv_compat.py already fails on main for older findings, so its exit
code cannot gate a pull request. This runs it in the base checkout and in this
one and fails only on a finding the base did not have, or when the check's own
planted controls go undetected.

Usage: python3 tools/tv_compat_delta.py BASE_DIR [HEAD_DIR]
"""
import subprocess
import sys
from collections import Counter
from pathlib import Path


def findings(root):
    script = Path(root) / 'tools' / 'test_tv_compat.py'
    if not script.exists():
        return None, ''
    run = subprocess.run([sys.executable, str(script)], cwd=root, capture_output=True, text=True)
    out = run.stdout + run.stderr
    return Counter(line.strip() for line in out.splitlines() if line.startswith('  ')), out


def main():
    if len(sys.argv) < 2:
        print(__doc__)
        return 2
    base_dir = sys.argv[1]
    head_dir = sys.argv[2] if len(sys.argv) > 2 else str(Path(__file__).resolve().parent.parent)
    head, head_out = findings(head_dir)
    if head is None:
        print('FAIL: tools/test_tv_compat.py is missing from this checkout')
        return 1
    if 'FAIL control' in head_out:
        print('FAIL: the TV check is blind; its planted controls went undetected')
        print(head_out)
        return 1
    base, _ = findings(base_dir)
    if base is None:
        print('::warning::The base has no tools/test_tv_compat.py; nothing to compare against.')
        return 0
    new = head - base
    if new:
        print(f'FAIL: {sum(new.values())} TV-compatibility finding(s) the base did not have:')
        for line, n in sorted(new.items()):
            print(f'  {line}' + (f' (x{n})' if n > 1 else ''))
        return 1
    print(f'PASS: no new TV-compatibility findings ({sum(head.values())} known, the same as the base)')
    return 0


if __name__ == '__main__':
    sys.exit(main())
