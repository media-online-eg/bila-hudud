#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
بيبني صفحات دروس جديدة من ملف محتوى JSON، ويزوّدها في lessons-data.json.
الاستخدام:  python3 build/new-lesson.py content.json
كل عنصر في الملف:
  slug,title,subject,grade,unit,minutes,summary,meta,lead,goals[],blocks[{h?,p?[],panel?{title,items[]}}],
  figure{svg,caption},source,qa[[q,a]],review[]
الصفحة بتاخد الهيدر/الفوتر/أدوات الوصول/زرار التثبيت من lessons/arabic-word-types.html
(صفحة درس موجودة)، فالكروم بيبقى مطابق للموقع.
"""
import json, re, sys, pathlib

ROOT = pathlib.Path(__file__).resolve().parent.parent
CHROME = ROOT / 'lessons' / 'arabic-word-types.html'
DATA = ROOT / 'lessons' / 'lessons-data.json'

def chrome():
    h = CHROME.read_text(encoding='utf-8')
    i, j = h.find('<main'), h.find('</main>')
    return h[:i], h[j:]

def kicker(d):
    sep = ' — ' if re.match(r'^[A-Za-z]', d['subject']) else ' · '
    parts = [d['subject'] + sep + d['grade']]
    if d.get('unit'):
        parts.append(d['unit'])
    parts.append(d['minutes'])
    return ' · '.join(parts)

def render(d):
    head, tail = chrome()
    t = d['title']
    head = re.sub(r'<title>.*?</title>', f'<title>{t} — منصة تعليمية بلا حدود</title>', head, count=1, flags=re.S)
    head = re.sub(r'<meta name="description" content="[^"]*">', f'<meta name="description" content="{d.get("meta") or d["summary"]}">', head, count=1)
    head = re.sub(r'<meta property="og:title" content="[^"]*">', f'<meta property="og:title" content="{t} — منصة تعليمية بلا حدود">', head, count=1)
    head = re.sub(r'<meta name="twitter:title" content="[^"]*">', f'<meta name="twitter:title" content="{t} — منصة تعليمية بلا حدود">', head, count=1)
    head = re.sub(r'<span class="kicker">[^<]*</span>', f'<span class="kicker">{kicker(d)}</span>', head, count=1)

    body = [f'''  <section class="hero">
    <div class="wrap">
      <span class="kicker">{kicker(d)}</span>
      <h1>{t}</h1>
      <p class="lead">{d['lead']}</p>
    </div>
  </section>''']
    body.append('''  <section>
    <div class="wrap">
      <div class="panel soft">
        <h2>أهداف الدرس</h2>
        <ul class="ticks">%s</ul>
      </div>
    </div>
  </section>''' % ''.join(f'<li>{g}</li>' for g in d['goals']))

    expl = ['  <section style="background:var(--bg2);border-block:1px solid var(--line)">', '    <div class="wrap">', '      <h2>الشرح المكتوب</h2>']
    for b in d['blocks']:
        if b.get('h'):
            expl.append(f'      <h3>{b["h"]}</h3>')
        for p in b.get('p', []):
            expl.append(f'      <p>{p}</p>')
        for ul in b.get('ul', []):
            expl.append('      <ul class="ticks">' + ''.join(f'<li>{x}</li>' for x in ul) + '</ul>')
        if b.get('panel'):
            pn = b['panel']
            expl.append(f'      <div class="panel gold">\n        <h3>{pn["title"]}</h3>')
            for p in pn['items']:
                expl.append(f'        <p>{p}</p>')
            expl.append('      </div>')
    expl += ['    </div>', '  </section>']
    body.append('\n'.join(expl))

    body.append(f'''  <section>
    <div class="wrap">
      <h2>الشكل التوضيحي</h2>
      <figure>
        {d['figure']['svg']}
        <figcaption>{d['figure']['caption']}</figcaption>
      </figure>
    </div>
  </section>''')

    body.append(f'''  <section style="background:var(--bg2);border-block:1px solid var(--line)">
    <div class="wrap">
      <h2>المصدر</h2>
      <div class="panel">
        {d['source']}
      </div>
    </div>
  </section>''')

    qa = ''.join(f'<details><summary>{q}</summary><p>{a}</p></details>' for q, a in d['qa'])
    body.append(f'''  <section>
    <div class="wrap">
      <h2>أسئلة وأجوبة</h2>
      {qa}
      <p class="muted" style="font-size:.9rem">حلّها بنفسك الأول قبل ما تفتح الإجابة.</p>
    </div>
  </section>''')

    body.append('''  <section style="background:var(--bg2);border-block:1px solid var(--line)">
    <div class="wrap">
      <h2>مراجعة سريعة</h2>
      <ul class="ticks">%s</ul>
      <div class="lesson-nav"><a class="btn ghost" href="../lessons.html">كل الدروس</a></div>
    </div>
  </section>''' % ''.join(f'<li>{r}</li>' for r in d['review']))

    return head + '<main id="main">\n\n' + '\n\n'.join(body) + '\n\n</main>' + tail

def main():
    items = json.loads(pathlib.Path(sys.argv[1]).read_text(encoding='utf-8'))
    data = json.loads(DATA.read_text(encoding='utf-8'))
    have = {x['slug'] for x in data}
    for d in items:
        p = ROOT / 'lessons' / (d['slug'] + '.html')
        p.write_text(render(d), encoding='utf-8')
        entry = {k: d[k] for k in ('slug', 'title', 'subject', 'grade', 'unit', 'minutes', 'summary', 'meta') if k in d}
        if d['slug'] in have:
            data = [entry if x['slug'] == d['slug'] else x for x in data]
        else:
            data.append(entry)
        print('wrote', d['slug'])
    DATA.write_text(json.dumps(data, ensure_ascii=False, indent=2), encoding='utf-8')
    print('data entries:', len(data))

if __name__ == '__main__':
    main()
