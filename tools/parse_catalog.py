#!/usr/bin/env python3
"""Parse Minerva's course catalog PDF (as text) into data/catalog/catalog-*.json.

    pdftotext -layout course-catalog-rev-411.pdf catalog.txt
    python3 tools/parse_catalog.py catalog.txt data/catalog/catalog-2026.v411.json

The latest catalog PDF: https://minerva.edu/academics/course-catalog-pdf/
Section pages are found from the catalog's own headings (a page that opens
with "Majors", "Concentrations", "Minors" or "Course Offerings"), and the
revision and date from its footer, so a new revision needs no edits here.
Checked: Revision 2026.v410 still parses to the same JSON as with the old fixed ranges.
"""
import re, sys, json
src, out = sys.argv[1], sys.argv[2]
pages = {}; pg = 0; last = 0; revision = None
for line in open(src, encoding='utf-8'):
    m = re.search(r'Page (\d+) of (\d+)', line)
    if m: pg, last = int(m.group(1)), int(m.group(2)); continue
    r = re.match(r'\s*Revision (\d{4}\.v\d+) - (\d{4}-\d{2}-\d{2})', line)
    if r: revision = revision or (r.group(1), r.group(2)); continue
    if not line.strip(): continue
    pages.setdefault(pg, []).append(line.rstrip('\n'))
if not revision: sys.exit('no "Revision YYYY.vNNN - date" footer found')

def heading_page(title):
    found = [p for p in sorted(pages) if p > 1 and pages[p] and pages[p][0].strip() == title]
    if not found: sys.exit(f'no page opens with "{title}"')
    return found[0]
MAJ, CON, MIN, CRS = (heading_page(t) for t in ('Majors', 'Concentrations', 'Minors', 'Course Offerings'))
def lines(a, b):
    return [l.strip() for p in range(a, b + 1) for l in pages.get(p, [])]
def paged_lines(a, b):
    return [(p, l.strip()) for p in range(a, b + 1) for l in pages.get(p, [])]
CODE = r'[A-Z]{1,3}\d{2,5}[A-Z]?'
FIELDS = ('College:', 'Program Requirement:', 'Course Requirements:')

def parse_programs(ls, suffix):
    progs, cur, mode = [], None, None
    for l in ls:
        m = re.fullmatch(rf'(.+) {suffix}', l)
        if m and not l.startswith(('This program', 'Arts & Humanities majors')) and len(l) < 90:
            cur = {'name': m.group(1), 'description': '', 'college': None, 'courses': [], 'rules': []}
            progs.append(cur); mode = 'desc'; continue
        if cur is None: continue
        if l.startswith('College:'): cur['college'] = l.split(':', 1)[1].strip(); mode = None; continue
        if l.startswith('Program Requirement:'): mode = None; continue
        if l.startswith('Course Requirements:'): mode = 'courses'; continue
        mc = re.fullmatch(rf'({CODE}): (.+)', l)
        if mode == 'courses' and mc: cur['courses'].append({'code': mc.group(1), 'title': mc.group(2)}); continue
        if mode == 'courses' and cur['courses'] and not l.startswith(('This program', 'Arts & Humanities majors')) and not re.match(CODE, l) and cur['rules'] == []:
            cur['courses'][-1]['title'] += ' ' + l; continue
        if l.startswith(('This program', 'Arts & Humanities majors')) or mode == 'rules':
            if l.startswith(('This program', 'Arts & Humanities majors')): cur['rules'].append(l)
            else: cur['rules'][-1] += ' ' + l
            mode = 'rules'; continue
        if mode == 'desc': cur['description'] += (' ' if cur['description'] else '') + l
    return progs

majors = parse_programs(lines(MAJ + 1, CON - 1), 'Major')
concs = parse_programs(lines(CON + 1, MIN - 1), 'Concentration')
minors = parse_programs(lines(MIN + 1, CRS - 1), 'Minor')
print(f'Revision {revision[0]} ({revision[1]}): majors {MAJ + 1}-{CON - 1}, concentrations {CON + 1}-{MIN - 1}, minors {MIN + 1}-{CRS - 1}, courses {CRS}-{last}')

courses, cur, mode = [], None, None
for page, l in paged_lines(CRS, last):
    m = re.fullmatch(rf'({CODE}) / (.+)', l)
    if m:
        cur = {'code': m.group(1), 'title': m.group(2), 'page': page, 'description': '', 'note': '', 'prerequisites': '', 'corequisites': '', 'type': '', 'credits': None}
        courses.append(cur); mode = 'desc'; continue
    if cur is None or l == 'Course Offerings': continue
    for key, field in (('Note:', 'note'), ('Prerequisites:', 'prerequisites'), ('Corequisites:', 'corequisites'), ('Co-requisites:', 'corequisites'), ('Course Type:', 'type')):
        if l.startswith(key): cur[field] = l[len(key):].strip(); mode = field; break
    else:
        if l.startswith('Credit Units:'): cur['credits'] = float(l.split(':')[1]); mode = None
        elif mode in ('desc', 'note', 'prerequisites', 'corequisites'):
            k = 'description' if mode == 'desc' else mode
            joined = re.search(r'[a-z]-$', cur[k]) and not re.match(r'(and|or|to)\b', l)
            cur[k] = (cur[k] + ('' if joined else ' ') + l).strip()
json.dump({'source': f'Minerva University Course Catalog, Revision {revision[0]} ({revision[1]})', 'majors': majors, 'concentrations': concs, 'minors': minors, 'courses': courses}, open(out, 'w'), indent=1, ensure_ascii=False)
print('majors', len(majors), [x['name'] for x in majors])
print('concentrations', len(concs), 'minors', len(minors), 'courses', len(courses))
bad = [c['name'] for c in concs if len(c['courses']) != 3]
print('concentrations without exactly 3 courses:', bad)
codes = {c['code'] for c in courses}
missing = sorted({x['code'] for c in concs + majors for x in c['courses']} - codes)
print('required codes missing from course list:', missing)
print('course types:', sorted({c['type'] for c in courses}))
print('courses with empty description:', [c['code'] for c in courses if not c['description']][:40])
