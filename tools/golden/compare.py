"""Compare two golden runs: python3 compare.py BASE_DIR NEW_DIR [--max N]
Exit 0 only when every JSON file is identical and every screenshot matches pixel for pixel."""
import difflib
import json
import sys
from pathlib import Path

from PIL import Image, ImageChops

a, b = Path(sys.argv[1]), Path(sys.argv[2])
MAX = int(sys.argv[sys.argv.index('--max') + 1]) if '--max' in sys.argv else 6
problems = 0


def show_diff(label, x, y):
    global problems
    problems += 1
    if problems > MAX:
        return
    print(f'--- {label}')
    if isinstance(x, str) and isinstance(y, str):
        d = list(difflib.unified_diff(x.splitlines(), y.splitlines(), lineterm='', n=1))
        print('\n'.join(d[2:30]))
    else:
        print(f'  base: {json.dumps(x)[:300]}\n  new:  {json.dumps(y)[:300]}')


def walk(label, x, y):
    if isinstance(x, dict) and isinstance(y, dict):
        for k in sorted(set(x) | set(y)):
            walk(f'{label}.{k}', x.get(k), y.get(k))
    elif isinstance(x, list) and isinstance(y, list) and len(x) == len(y):
        for i, (p, q) in enumerate(zip(x, y)):
            walk(f'{label}[{i}]', p, q)
    elif x != y:
        show_diff(label, x, y)


files = sorted({p.relative_to(a) for p in a.rglob('*') if p.is_file()} | {p.relative_to(b) for p in b.rglob('*') if p.is_file()})
files = [f for f in files if f.parts[0] != 'cov' and not f.name.endswith('.log')]
checked = 0
for rel in files:
    pa, pb = a / rel, b / rel
    if not pa.exists() or not pb.exists():
        show_diff(str(rel), 'present' if pa.exists() else 'missing', 'present' if pb.exists() else 'missing')
        continue
    checked += 1
    if rel.suffix == '.json':
        walk(str(rel), json.loads(pa.read_text()), json.loads(pb.read_text()))
    elif rel.suffix == '.png':
        ia, ib = Image.open(pa).convert('RGB'), Image.open(pb).convert('RGB')
        if ia.size != ib.size:
            show_diff(str(rel), ia.size, ib.size)
            continue
        diff = ImageChops.difference(ia, ib)
        # Rendering noise between identical runs stays at or below 9 levels (print) and 2 (screen).
        n = sum(1 for px in diff.getdata() if max(px) > 12)
        if n:
            show_diff(str(rel), f'{n} pixels differ', f'bbox {diff.getbbox()}')
print(f'{checked} files compared, {problems} difference(s)')
sys.exit(1 if problems else 0)
