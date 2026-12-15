#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
مزامنة صفحات الدروس مع lessons-data.json.
بيقرا lessons-data.json (المصدر الوحيد للحقيقة) وبيحدّث في كل صفحة درس:
  - <title>
  - <meta name="description"> و og:title و twitter:title
  - سطر الـkicker (subject — grade · unit · minutes)
بيشتغل idempotent: لو الصفحة مطابقة مفيش تغيير.
الاستخدام:  python3 build/sync-lessons.py [--check]
  --check  يعرض الفروق بس من غير ما يكتب (للـCI/المراجعة).
"""
import json, re, sys, pathlib

ROOT = pathlib.Path(__file__).resolve().parent.parent
DATA = ROOT / 'lessons' / 'lessons-data.json'
CHECK = '--check' in sys.argv

LATIN = re.compile(r'^[A-Za-z]')

def kicker(d):
    # الاسم اللاتيني (English) بيتوصل بالصف بشرطة، والعربي بنقطة وسطية زي باقي الموقع
    sep = ' — ' if LATIN.match(d['subject']) else ' · '
    head = d['subject'] + sep + d['grade']
    parts = [head]
    if d.get('unit'):
        parts.append(d['unit'])
    parts.append(d['minutes'])
    return ' · '.join(parts)

def sync(html, d):
    t = d['title']
    html = re.sub(r'<title>.*?</title>',
                  f'<title>{t} — منصة تعليمية بلا حدود</title>', html, count=1, flags=re.S)
    html = re.sub(r'<meta property="og:title" content="[^"]*">', f'<meta property="og:title" content="{t} — منصة تعليمية بلا حدود">', html, count=1)
    html = re.sub(r'<meta name="twitter:title" content="[^"]*">', f'<meta name="twitter:title" content="{t} — منصة تعليمية بلا حدود">', html, count=1)
    if d.get('meta'):   # الوصف بيتغيّر بس لو مكتوب في البيانات
        html = re.sub(r'<meta name="description" content="[^"]*">', f'<meta name="description" content="{d["meta"]}">', html, count=1)
    html = re.sub(r'<span class="kicker">[^<]*</span>', f'<span class="kicker">{kicker(d)}</span>', html, count=1)
    return html

def main():
    data = json.loads(DATA.read_text(encoding='utf-8'))
    changed = 0
    for d in data:
        p = ROOT / 'lessons' / (d['slug'] + '.html')
        if not p.exists():
            print('MISSING page:', d['slug'])
            continue
        old = p.read_text(encoding='utf-8')
        new = sync(old, d)
        if new != old:
            changed += 1
            print(('would update ' if CHECK else 'updated ') + d['slug'])
            if not CHECK:
                p.write_text(new, encoding='utf-8')
    print(('would change %d' if CHECK else 'changed %d') % changed + ' of %d lessons' % len(data))

if __name__ == '__main__':
    main()
