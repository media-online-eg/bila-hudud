#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
بيحدّث صفحة الدروس lessons.html من lessons-data.json:
- كروت كل مادة/صف جوه بلوك المادة
- أعداد الفلاتر (chips)
- خيارات فلتر الصف الناقصة
وشغّله بعد أي دروس جديدة: python3 build/update-index.py
"""
import json, pathlib, re, html

ROOT = pathlib.Path(__file__).resolve().parent.parent
DATA = ROOT / 'lessons' / 'lessons-data.json'
INDEX = ROOT / 'lessons.html'
MAP = {'English': 'إنجليزي'}   # اسم المادة في البيانات → اسم البلوك في الصفحة

def card(subject_block, d):
    third = d.get('unit') or d.get('minutes') or ''
    return f'''      <article class="card lesson-card" data-subject="{subject_block}" data-grade="{d['grade']}">
        <div class="meta"><span>{subject_block}</span><span>{d['grade']}</span><span>{third}</span></div>
        <h3><a href="lessons/{d['slug']}.html">{d['title']}</a></h3>
        <p>{d['summary']}</p>
        <a class="more" href="lessons/{d['slug']}.html">افتح الدرس</a>
      </article>'''

def main():
    data = json.loads(DATA.read_text(encoding='utf-8'))
    h = INDEX.read_text(encoding='utf-8')

    # 1) كروت لكل بلوك مادة
    blocks = re.findall(r'<section class="subject-block" data-subject="([^"]*)"', h)
    for b in blocks:
        items = [d for d in data if MAP.get(d['subject'], d['subject']) == b]
        if not items:
            continue
        cards = '\n'.join(card(b, d) for d in items)
        pat = re.compile(r'(<section class="subject-block" data-subject="%s"[^>]*>\s*<h2[^>]*>[^<]*</h2>\s*<div class="grid cols-3">)(.*?)(\n    </div>)' % re.escape(b), re.S)
        h, n = pat.subn(lambda m: m.group(1) + '\n' + cards + m.group(3), h, count=1)
        print('block', b, 'cards', len(items), 'replaced' if n else 'NOT FOUND')

    # 2) أعداد الفلاتر
    counts = {}
    for d in data:
        s = MAP.get(d['subject'], d['subject'])
        counts[s] = counts.get(s, 0) + 1
    def chip(m):
        subj = m.group(1)
        return m.group(0).replace('<span>%s</span>' % m.group(3), '<span>%d</span>' % counts.get(subj, 0))
    h = re.sub(r'data-subject="([^"]*)" aria-pressed="false">([^<]*)<span>(\d+)</span>', chip, h)
    h = re.sub(r'data-subject="" aria-pressed="true">([^<]*)<span>\d+</span>',
               lambda m: m.group(0).replace(re.search(r'<span>\d+</span>', m.group(0)).group(0), '<span>%d</span>' % len(data)), h)

    # 3) خيارات الصف الناقصة
    have = set(re.findall(r'<option value="([^"]*)">', h))
    grades = sorted({d['grade'] for d in data})
    missing = [g for g in grades if g and g not in have]
    if missing:
        opts = ''.join(f'        <option value="{g}">{g}</option>\n' for g in missing)
        h = h.replace('      </select>', opts + '      </select>', 1)
    INDEX.write_text(h, encoding='utf-8')
    print('cards total', h.count('lesson-card'), 'missing grades added', missing)

if __name__ == '__main__':
    main()
