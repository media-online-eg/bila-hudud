#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
فحص كامل لروابط الموقع قبل أي نشر.

بيكشط الموقع من الصفحة الرئيسية، بيمشي ورا كل href/src داخلي،
ويتأكد إن كل لينك بيرد 200 (أو redirect مقصود بيوصل 200)،
وإن كل درس في lessons/lessons-data.json ليه صفحة موجودة.

    python3 build/link-check.py            # بيفحص اللايف
    python3 build/link-check.py https://bila-hudud-special.vercel.app
"""
import collections
import concurrent.futures
import json
import pathlib
import re
import sys
import urllib.error
import urllib.parse
import urllib.request

BASE = (sys.argv[1] if len(sys.argv) > 1 else 'https://bila-hudud.vercel.app').rstrip('/')
HOST = urllib.parse.urlparse(BASE).netloc
ROOT = pathlib.Path(__file__).resolve().parent.parent
DATA = ROOT / 'lessons' / 'lessons-data.json'
UA = {'User-Agent': 'Mozilla/5.0 (link check)'}


def fetch(path):
    req = urllib.request.Request(BASE + path, headers=UA)
    try:
        with urllib.request.urlopen(req, timeout=30) as r:
            return r.status, r.geturl(), r.read(500000).decode('utf-8', 'ignore'), r.headers.get('content-type', ''), ''
    except urllib.error.HTTPError as e:
        loc = e.headers.get('Location', '') if e.headers else ''
        return e.code, BASE + path, '', '', loc
    except Exception as e:  # noqa: BLE001
        return 0, BASE + path, '', str(e), ''


def norm(base_path, href):
    href = href.split('#')[0].strip()
    if not href or href.startswith(('mailto:', 'tel:', 'javascript:', 'data:')):
        return None
    p = urllib.parse.urlparse(urllib.parse.urljoin(BASE + base_path, href))
    if p.netloc != HOST:
        return None
    return (p.path or '/') + (('?' + p.query) if p.query else '')


def main():
    seen = {}
    queue = collections.deque(['/'])
    while queue:
        batch = []
        while queue and len(batch) < 30:
            u = queue.popleft()
            if u in seen:
                continue
            seen[u] = None
            batch.append(u)
        with concurrent.futures.ThreadPoolExecutor(10) as ex:
            res = list(ex.map(fetch, batch))
        for u, (code, final, body, ctype, loc) in zip(batch, res):
            seen[u] = (code, final)
            if code == 308 and loc:
                n = norm(u, loc)
                if n and n not in seen:
                    queue.append(n)
            if code == 200 and 'html' in ctype:
                for m in re.finditer(r'(?:href|src)="([^"]+)"', body):
                    n = norm(u, m.group(1))
                    if n and n not in seen:
                        queue.append(n)

    bad = {u: v for u, v in seen.items() if v[0] not in (200, 308)}
    print('روابط اتفحصت:', len(seen))
    print('مش 200:', len(bad))
    for u, v in list(bad.items())[:25]:
        print('  ', v[0], u)
    if DATA.exists():
        data = json.loads(DATA.read_text(encoding='utf-8'))
        missing = [x['slug'] for x in data if ('/lessons/' + x['slug']) not in seen]
        print('دروس في الداتا:', len(data), '| دروس مش موصولة:', len(missing), missing[:5])
    return 1 if bad else 0


if __name__ == '__main__':
    sys.exit(main())
