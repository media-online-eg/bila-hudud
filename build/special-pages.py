#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
بيبني قسم «قدرات خاصة» على منصة بلا حدود، ويوحّد الهيدر/الفوتر، ويولّد sitemap.xml و robots.txt.

المصدر الوحيد للدروس هو lessons/lessons-data.json (ملك فريق المحتوى).
السكربت بيقرأ المداخل اللي فيها track == "special" أو "blind" وبيعمل منها كروت ثابتة،
زي ما build/update-index.py بيعمل في lessons.html.

شغّله بعد أي دفعة دروس جديدة للقسم:
    python3 build/special-pages.py

عقد البيانات مع فريق المحتوى:
  track      "special" (ذوي الهمم) أو "blind" (المكفوفين وضعاف البصر) — إلزامي لدروس القسم
  grade      نص الصف زي باقي الدروس: "الصف الأول الابتدائي" … "الصف السادس الابتدائي"
  activity   اختياري: true أو كائن — بيعرض شارة «نشاط» على الكارت
  quiz       اختياري: true أو كائن — بيعرض شارة «اختبار» على الكارت
  الملفات:   lessons/special-<slug>.html و lessons/blind-<slug>.html
  أي مدخل من غير track بيفضل درس مناهج عادي ومالوش علاقة بالقسم.
"""
import html
import json
import pathlib
import re
import shutil

ROOT = pathlib.Path(__file__).resolve().parent.parent
DATA = ROOT / 'lessons' / 'lessons-data.json'
SHELL = ROOT / 'index.html'
SITE = 'https://bila-hudud.vercel.app'
OG_SRC = pathlib.Path('/tmp/ogwork/og-new.png')

GRADES = [
    'الصف الأول الابتدائي',
    'الصف الثاني الابتدائي',
    'الصف الثالث الابتدائي',
    'الصف الرابع الابتدائي',
    'الصف الخامس الابتدائي',
    'الصف السادس الابتدائي',
]
GRADE_SHORT = {
    'الصف الأول الابتدائي': 'الصف الأول',
    'الصف الثاني الابتدائي': 'الصف الثاني',
    'الصف الثالث الابتدائي': 'الصف الثالث',
    'الصف الرابع الابتدائي': 'الصف الرابع',
    'الصف الخامس الابتدائي': 'الصف الخامس',
    'الصف السادس الابتدائي': 'الصف السادس',
}

TAGLINE = 'منصة تعليمية هادفة لطلاب ومعلمين وأولياء أمور وطلاب قدرات خاصة'
OLD_DESC = ('منصة تعليمية عربية مجانية للطلاب وأولياء الأمور والمعلمين وذوي الهمم وضعاف البصر: '
            'مصادر رسمية، أدوات جاهزة، ووصول شامل مبني من أول شاشة.')
OLD_LEAD = '<p class="lead">منصة تعليمية مجانية للمجتمع التعليمي</p>'

TRACKS = {
    'special': {
        'file': 'disabilities.html',
        'title': 'ذوي الهمم',
        'kicker': 'مسار ذوي الهمم',
        'lead': 'دروس بلغة مبسّطة وخطوات قصيرة، ومعه كل درس نشاط واختبار. المحتوى مرتب من الصف الأول للسادس الابتدائي.',
        'desc': 'دروس لذوي الهمم من الصف الأول للسادس الابتدائي: شرح مبسّط، ونشاط واختبار مع كل درس، وأدوات الوصول الشامل في كل صفحة.',
        'empty': 'لسه مفيش دروس في مسار ذوي الهمم. أول ما تتضاف دروس المسار في ملف بيانات الدروس، هتظهر هنا مرتبة بالصفوف.',
        'body_class': '',
    },
    'blind': {
        'file': 'blind.html',
        'title': 'المكفوفين وضعاف البصر',
        'kicker': 'مسار المكفوفين وضعاف البصر',
        'lead': 'نفس الدروس بترتيب يخدم قارئ الشاشة: عنوان واضح لكل جزء، وصف نصي لكل صورة، وقراءة صوتية. الصفحة بتفتح بخط كبير وتباين عالي من أول مرة.',
        'desc': 'دروس للمكفوفين وضعاف البصر من الصف الأول للسادس الابتدائي: خط كبير وتباين عالي من أول مرة، قراءة صوتية، ونشاط واختبار مع كل درس.',
        'empty': 'لسه مفيش دروس في مسار المكفوفين وضعاف البصر. أول ما تتضاف دروس المسار في ملف بيانات الدروس، هتظهر هنا مرتبة بالصفوف.',
        'body_class': 'track-blind',
    },
    'hearing': {
        'file': 'hearing.html',
        'title': 'ضعاف السمع',
        'kicker': 'مسار ضعاف السمع',
        'lead': 'دروس بنص كبير وواضح، وإشارات بصرية لكل خطوة. مفيش خطوة معتمدة على الصوت لوحدها: كل حاجة مكتوبة على الصفحة، والقراءة الصوتية اختيار مش شرط.',
        'desc': 'دروس لضعاف السمع من الصف الأول للسادس الابتدائي: نص كبير واضح، وإشارات بصرية، ونشاط واختبار مع كل درس، من غير أي خطوة تعتمد على الصوت لوحدها.',
        'empty': 'لسه مفيش دروس في مسار ضعاف السمع. أول ما تتضاف دروس المسار في ملف بيانات الدروس، هتظهر هنا مرتبة بالصفوف.',
        'body_class': 'track-hearing',
        'panel': [
            'كل تعليمات الصفحة مكتوبة على الشاشة؛ مفيش تعليمات صوتية بس.',
            'شرائح الصفوف أزرار حقيقية، والضغط عليها بيفلتر الدروس ويعلن النتيجة نصيًا.',
            'النص بيفتح أكبر من باقي الموقع، وتقدر تكبّره أكتر من لوحة «الوصول الشامل».',
            'القراءة الصوتية موجودة كاختيار في لوحة الوصول الشامل، ومش شرط لاستخدام الصفحة.',
        ],
    },
}


# ---------------------------------------------------------------- الهيدر والفوتر
def shell_parts():
    s = SHELL.read_text(encoding='utf-8')
    head_start = s.index('<header')
    head_end = s.index('</header>') + len('</header>')
    header = s[head_start:head_end]
    foot_start = s.index('<footer')
    foot_end = s.index('</footer>') + len('</footer>')
    footer = s[foot_start:foot_end]
    tail_start = s.index('<script src="assets/app.js"></script>')
    tail = s[tail_start:]
    return header, footer, tail


def rel(block):
    """يخلي المسارات النسبية شغالة من جوه مجلد فرعي."""
    def fix(m):
        attr, url = m.group(1), m.group(2)
        if re.match(r'^(https?:|mailto:|tel:|#|data:|\.\./|/)', url):
            return m.group(0)
        return f'{attr}="../{url}"'
    return re.sub(r'\b(href|src)="([^"]+)"', fix, block)


# ---------------------------------------------------------------- توحيد الهيدر
def all_pages():
    pages = []
    for p in ROOT.rglob('*.html'):
        if any(part in {'.git', 'node_modules'} for part in p.parts):
            continue
        pages.append(p)
    return sorted(pages)


def ensure_nav_links():
    """بيضيف «قدرات خاصة» لقائمة الهيدر والفوتر في كل صفحات الموقع (مرة واحدة)."""
    added = 0
    for p in all_pages():
        rel_path = p.relative_to(ROOT).as_posix()
        depth = rel_path.count('/')
        pre = '../' * depth
        s = p.read_text(encoding='utf-8')
        item = f'<li><a href="{pre}special/index.html">قدرات خاصة</a></li>'
        before = s
        m = re.search(r'<nav class="site-nav".*?</nav>', s, re.S)
        if m and item not in m.group(0):
            nav = m.group(0).replace(
                f'<li><a href="{pre}lessons.html">الدروس</a></li>',
                f'<li><a href="{pre}lessons.html">الدروس</a></li>\n        ' + item, 1)
            s = s.replace(m.group(0), nav, 1)
        m = re.search(r'<footer.*?</footer>', s, re.S)
        if m and item not in m.group(0):
            anchor = f'<li><a href="{pre}inclusion.html">ذوو الهمم وضعاف البصر</a></li>'
            if anchor in m.group(0):
                foot = m.group(0).replace(anchor, anchor + '\n          ' + item, 1)
                s = s.replace(m.group(0), foot, 1)
        if s != before:
            p.write_text(s, encoding='utf-8')
            added += 1
    print('هيدر/فوتر اتظبط في', added, 'صفحة')


def ensure_home_tile():
    """كارت الرئيسية الرابع بيبقى «طلاب القدرات الخاصة» ويدخل على صفحة القسم."""
    p = ROOT / 'index.html'
    s = p.read_text(encoding='utf-8')
    s = s.replace('<a class="card nav-tile" href="inclusion.html">',
                  '<a class="card nav-tile" href="special/index.html">', 1)
    s = s.replace('<h3>ذوو الهمم وضعاف البصر</h3>', '<h3>طلاب القدرات الخاصة</h3>', 1)
    p.write_text(s, encoding='utf-8')


def ensure_brand_line():
    """السطر التعريفي في الرئيسية + الوصف + og/twitter على نفس السطر، وصورة og الجديدة."""
    p = ROOT / 'index.html'
    s = p.read_text(encoding='utf-8')
    s = s.replace(OLD_DESC, TAGLINE)
    s = s.replace(OLD_LEAD, '<p class="lead">' + TAGLINE + '</p>')
    p.write_text(s, encoding='utf-8')
    og = ROOT / 'icons' / 'og-image.png'
    if OG_SRC.exists():
        shutil.copyfile(OG_SRC, og)


# ---------------------------------------------------------------- المسارين
def ensure_blind_scope():
    """مسار المكفوفين: خط كبير وتباين عالي افتراضيًا، محصور في المسار وصفحات دروسه."""
    p = ROOT / 'assets' / 'app.js'
    s = p.read_text(encoding='utf-8')
    if 'track-blind' not in s:
        old = """  var prefs = { fs: 1, hc: false, calm: false };
  try {
    var saved = JSON.parse(localStorage.getItem(KEY) || '{}');"""
        new = """  var prefs = { fs: 1, hc: false, calm: false };
  var savedRaw = null;
  try {
    savedRaw = localStorage.getItem(KEY);
    var saved = JSON.parse(savedRaw || '{}');"""
        s = s.replace(old, new, 1)
        anchor = """  } catch (e) {}

  function save() {"""
        inject = """  } catch (e) {}

  /* مسار المكفوفين: خط كبير وتباين عالي افتراضيًا، من غير ما يتحفظ على باقي الموقع */
  if (!savedRaw && document.body && document.body.classList.contains('track-blind')) {
    prefs.fs = 3;
    prefs.hc = true;
  }

  function save() {"""
        s = s.replace(anchor, inject, 1)
        p.write_text(s, encoding='utf-8')
    # كل صفحات دروس مسار المكفوفين بتاخد الكلاس (السلاجات ممكن تبدأ بـ blind أو blind3/blind4…)
    data = json.loads(DATA.read_text(encoding='utf-8'))
    for d in data:
        if d.get('track') != 'blind':
            continue
        f = ROOT / 'lessons' / (d['slug'] + '.html')
        if not f.exists():
            continue
        t = f.read_text(encoding='utf-8')
        if 'track-blind' in t:
            continue
        t = t.replace('<body>', '<body class="track-blind">', 1)
        f.write_text(t, encoding='utf-8')


def ensure_hearing_scope():
    """مسار ضعاف السمع: نص أكبر افتراضيًا، وإشارات بصرية واضحة، من غير أي اعتماد على الصوت."""
    p = ROOT / 'assets' / 'app.js'
    s = p.read_text(encoding='utf-8')
    if 'track-hearing' not in s:
        anchor = """  if (!savedRaw && document.body && document.body.classList.contains('track-blind')) {
    prefs.fs = 3;
    prefs.hc = true;
  }"""
        inject = anchor + """

  /* مسار ضعاف السمع: نص أكبر افتراضيًا، من غير تباين عالي ومن غير ما يتحفظ على باقي الموقع */
  if (!savedRaw && document.body && document.body.classList.contains('track-hearing')) {
    prefs.fs = 3;
  }"""
        assert anchor in s
        s = s.replace(anchor, inject, 1)
        p.write_text(s, encoding='utf-8')
    c = ROOT / 'assets' / 'style.css'
    css = c.read_text(encoding='utf-8')
    rule = ('\n/* مسار ضعاف السمع: إشارات بصرية أوضح، ومفيش اعتماد على الصوت */\n'
            'body.track-hearing .lesson-card,body.track-hearing .card{border-width:2px}\n'
            'body.track-hearing .site-nav a,body.track-hearing .chip,body.track-hearing .more{font-weight:700}\n'
            'body.track-hearing a{text-decoration:underline;text-underline-offset:3px}\n'
            'body.track-hearing :focus-visible{outline:3px solid #0b3d91;outline-offset:3px}\n')
    if 'body.track-hearing' not in css:
        css = css.rstrip('\n') + '\n' + rule
        c.write_text(css, encoding='utf-8')


def ensure_sw_core():
    """بيضيف صفحات القسم لقائمة الـCORE في sw.js (ومش بيلمس قائمة الدروس) ويحدّث رقم النسخة."""
    p = ROOT / 'sw.js'
    s = p.read_text(encoding='utf-8')
    core, sep, rest = s.partition('/* LESSONS:START */')
    wanted = ["'/special'", "'/special/index.html'", "'/special/disabilities'",
              "'/special/disabilities.html'", "'/special/blind'", "'/special/blind.html'",
              "'/special/hearing'", "'/special/hearing.html'"]
    missing = [w for w in wanted if w not in core]
    if not missing:
        return
    anchor = "  '/feedback.html',\n"
    add = ''.join(f'  {w},\n' for w in missing)
    core = core.replace(anchor, anchor + add, 1)
    m = re.search(r"var VERSION = 'bh-v(\d+)';", core)
    if m:
        core = core.replace(m.group(0), f"var VERSION = 'bh-v{int(m.group(1)) + 1}';", 1)
    p.write_text(core + sep + rest, encoding='utf-8')
    print('sw: اتضاف', len(missing), 'مسار')


def ensure_css():
    """لما الخط يتكبّر، القائمة تلتف بدل ما تتزحلق."""
    p = ROOT / 'assets' / 'style.css'
    s = p.read_text(encoding='utf-8')
    rule = ('\n/* لما الخط يتكبّر من لوحة الوصول الشامل، القائمة تلتف بدل ما تتزحلق */\n'
            'html[data-fs="3"] .site-nav ul,html[data-fs="4"] .site-nav ul{flex-wrap:wrap;row-gap:4px;overflow-x:visible}\n')
    if 'flex-wrap:wrap;row-gap:4px' in s:
        return
    s = s.replace('.site-nav ul::-webkit-scrollbar{display:none}',
                  '.site-nav ul::-webkit-scrollbar{display:none}' + rule, 1)
    p.write_text(s, encoding='utf-8')


def badge_row(d):
    out = []
    if d.get('activity'):
        out.append('<li>نشاط</li>')
    if d.get('quiz'):
        out.append('<li>اختبار</li>')
    return f'\n        <ul class="badge-row">{"".join(out)}</ul>' if out else ''


def card(d):
    subject = html.escape(str(d.get('subject', '')))
    grade = html.escape(str(d.get('grade', '')))
    third = html.escape(str(d.get('unit') or d.get('minutes') or ''))
    slug = html.escape(str(d['slug']))
    return f'''      <article class="card lesson-card" data-grade="{grade}">
        <div class="meta"><span>{subject}</span><span>{grade}</span><span>{third}</span></div>
        <h3><a href="../lessons/{slug}.html">{html.escape(str(d['title']))}</a></h3>
        <p>{html.escape(str(d.get('summary', '')))}</p>{badge_row(d)}
        <a class="more" href="../lessons/{slug}.html">افتح الدرس</a>
      </article>'''


FILTER_JS = """<script>
(function () {
  var chips = Array.prototype.slice.call(document.querySelectorAll('.sp-chips .chip'));
  var cards = Array.prototype.slice.call(document.querySelectorAll('#trackList .lesson-card'));
  var count = document.getElementById('trackCount');
  function apply(grade) {
    var shown = 0;
    cards.forEach(function (c) {
      var ok = !grade || c.getAttribute('data-grade') === grade;
      c.hidden = !ok;
      if (ok) shown++;
    });
    chips.forEach(function (c) {
      var on = (c.getAttribute('data-grade') || '') === (grade || '');
      c.classList.toggle('is-on', on);
      c.setAttribute('aria-pressed', String(on));
    });
    if (count) {
      if (shown) count.textContent = 'عدد الدروس المعروضة: ' + shown;
      else count.textContent = grade ? 'مفيش دروس في الصف ده لسه.' : 'مفيش دروس في المسار ده لسه.';
    }
  }
  chips.forEach(function (c) {
    c.addEventListener('click', function () { apply(c.getAttribute('data-grade') || ''); });
  });
  apply('');
})();
</script>"""


def track_body(key, items):
    t = TRACKS[key]
    by_grade = {}
    for d in items:
        by_grade.setdefault(d.get('grade', ''), []).append(d)
    chips = [f'      <button type="button" class="chip is-on" data-grade="" aria-pressed="true">كل الصفوف <span>{len(items)}</span></button>']
    for g in GRADES:
        n = len(by_grade.get(g, []))
        chips.append(
            f'      <button type="button" class="chip" data-grade="{html.escape(g)}" aria-pressed="false">{GRADE_SHORT[g]} <span>{n}</span></button>'
        )
    ordered = []
    for g in GRADES:
        ordered += by_grade.get(g, [])
    for g, rows in by_grade.items():
        if g not in GRADES:
            ordered += rows
    cards = '\n'.join(card(d) for d in ordered)
    empty_hidden = '' if not ordered else ' hidden'
    list_block = (
        f'      <div class="grid cols-3" id="trackList">\n{cards}\n      </div>' if ordered
        else '      <div class="grid cols-3" id="trackList"></div>'
    )
    initial_count = f'عدد الدروس المعروضة: {len(ordered)}' if ordered else 'مفيش دروس في المسار ده لسه.'
    notes = t.get('panel') or []
    panel_block = ''
    if notes:
        lis = ''.join(f'          <li>{html.escape(n)}</li>\n' for n in notes)
        panel_block = ('  <section>\n    <div class="wrap">\n      <div class="panel soft">\n'
                       '        <h2>إزاي الصفحة دي متظبطة</h2>\n        <ul class="ticks">\n'
                       + lis + '        </ul>\n      </div>\n    </div>\n  </section>\n')
    return f'''<main id="main">

  <section class="hero">
    <div class="wrap">
      <p class="muted" style="margin:0 0 10px"><a href="../index.html">الرئيسية</a> ← <a href="/special/index.html">قدرات خاصة</a> ← {html.escape(t['title'])}</p>
      <span class="kicker">{html.escape(t['kicker'])}</span>
      <h1>{html.escape(t['title'])}</h1>
      <p class="lead">{html.escape(t['lead'])}</p>
    </div>
  </section>

{panel_block}
  <section id="lessons">
    <div class="wrap">
      <div class="section-head">
        <span class="kicker">الدروس</span>
        <h2>دروس المسار</h2>
        <p class="lead" id="trackCount" aria-live="polite">{initial_count}</p>
      </div>
      <div class="lf-subjects sp-chips" role="group" aria-label="فلتر الصف">
{chr(10).join(chips)}
      </div>
{list_block}
      <div class="panel soft" id="trackEmpty"{empty_hidden} style="margin-top:18px">
        <h3>الدروس لسه بتتجهّز</h3>
        <p>{html.escape(t['empty'])}</p>
      </div>
    </div>
  </section>

</main>'''


SECTION_BODY = '''<main id="main">

  <section class="hero">
    <div class="wrap">
      <span class="kicker">قسم مستقل</span>
      <h1>قدرات خاصة</h1>
      <p class="lead">تلات مسارات منفصلة: واحد لذوي الهمم، وواحد للمكفوفين وضعاف البصر، وواحد لضعاف السمع. الدروس بلغة مبسّطة، ومع كل درس نشاط واختبار، وأدوات الوصول الشامل شغالة في القسم كله.</p>
      <div class="hero-actions">
        <a class="btn" href="/special/disabilities.html">ذوي الهمم</a>
        <a class="btn ghost" href="/special/blind.html">المكفوفين وضعاف البصر</a>
        <a class="btn ghost" href="/special/hearing.html">ضعاف السمع</a>
      </div>
    </div>
  </section>

  <section>
    <div class="wrap">
      <div class="section-head">
        <span class="kicker">المسارات</span>
        <h2>اختار المسار اللي يناسبك</h2>
        <p class="lead">الدروس في المسارات التلاتة للصفوف من الأول للسادس الابتدائي، وفي كل صفحة شرائح صفوف بتفلتر الدروس على طول.</p>
      </div>
      <div class="grid cols-3">
        <a class="card nav-tile" href="/special/disabilities.html">
          <h3>ذوي الهمم</h3>
          <p>شرح مبسّط وخطوات قصيرة، ونشاط واختبار مع كل درس، وأدوات الوصول الشامل فوق في كل صفحة.</p>
          <span class="more">افتح المسار</span>
        </a>
        <a class="card nav-tile accent-sky" href="/special/blind.html">
          <h3>المكفوفين وضعاف البصر</h3>
          <p>ترتيب يخدم قارئ الشاشة، وخط كبير وتباين عالي بيفتحوا مع الصفحة، وقراءة صوتية للمحتوى.</p>
          <span class="more">افتح المسار</span>
        </a>
        <a class="card nav-tile accent-gold" href="/special/hearing.html">
          <h3>ضعاف السمع</h3>
          <p>نص كبير وواضح، وإشارات بصرية لكل خطوة، ومفيش خطوة معتمدة على الصوت لوحدها.</p>
          <span class="more">افتح المسار</span>
        </a>
      </div>
    </div>
  </section>

  <section>
    <div class="wrap">
      <a class="card nav-tile accent-gold" href="../inclusion.html">
        <h3>الوصول الشامل: كل حاجة واضحة من أول شاشة</h3>
        <p>الصفحة دي مكتوبة بشرح مبسّط، وفيها أدوات بتغيّر شكل الموقع نفسه عشان يناسب نظرك وسمعك وحركتك. مفيش حاجة مخبّية في قايمة صغيرة.</p>
        <span class="more">افتح صفحة الوصول الشامل</span>
      </a>
    </div>
  </section>

  <section>
    <div class="wrap">
      <div class="panel soft">
        <h3>لو بتستخدم قارئ شاشة أو الكيبورد</h3>
        <ul class="ticks">
          <li>أول عنصر في أي صفحة في القسم رابط «تخطَّ إلى المحتوى الرئيسي».</li>
          <li>العناوين مرتبة من H1 لـ H2 لـ H3، وكل صورة ليها وصف نصي.</li>
          <li>شرائح الصفوف أزرار حقيقية، والضغط عليها بيفلتر الدروس فورًا ويعلن النتيجة.</li>
          <li>لوحة «الوصول الشامل» موجودة فوق في كل صفحة، والاختيار بيتحفظ على جهازك.</li>
        </ul>
      </div>
    </div>
  </section>

</main>'''


def page(title, desc, body, header, footer, tail, canonical, body_class=''):
    return f'''<!doctype html>
<html lang="ar" dir="rtl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{html.escape(title)}</title>
<meta name="description" content="{html.escape(desc)}">
<meta name="theme-color" content="#0b3d91">
<link rel="canonical" href="{canonical}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="منصة تعليمية بلا حدود">
<meta property="og:title" content="{html.escape(title)}">
<meta property="og:description" content="{html.escape(desc)}">
<meta property="og:url" content="{canonical}">
<meta property="og:image" content="https://bila-hudud.vercel.app/icons/og-image.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="{html.escape(title)}">
<meta name="twitter:description" content="{html.escape(desc)}">
<meta name="twitter:image" content="https://bila-hudud.vercel.app/icons/og-image.png">
<link rel="icon" href="../icons/favicon.svg" type="image/svg+xml">
<link rel="icon" href="../icons/favicon-32.png" sizes="32x32">
<link rel="apple-touch-icon" href="../icons/apple-touch-icon.png">
<link rel="manifest" href="../site.webmanifest">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Cairo:wght@400;600;700;800;900&display=swap" rel="stylesheet">
<link rel="stylesheet" href="../assets/style.css">
</head>
<body{f' class="{body_class}"' if body_class else ''}>
<a class="skip" href="#main">روح للمحتوى</a>

{header}

{body}

{footer}

{tail}'''


def main():
    ensure_nav_links()
    ensure_home_tile()
    ensure_brand_line()
    ensure_blind_scope()
    ensure_hearing_scope()
    ensure_sw_core()
    ensure_css()

    header, footer, tail = shell_parts()
    data = json.loads(DATA.read_text(encoding='utf-8'))
    out = ROOT / 'special'
    out.mkdir(exist_ok=True)

    h = rel(header)
    f = rel(footer)
    t = rel(tail)

    (out / 'index.html').write_text(
        page(
            'قدرات خاصة — منصة تعليمية بلا حدود',
            'قسم قدرات خاصة على منصة تعليمية بلا حدود: مسار لذوي الهمم ومسار للمكفوفين وضعاف البصر، دروس من الصف الأول للسادس الابتدائي، بنشاط واختبار مع كل درس.',
            SECTION_BODY, h, f, t, f'{SITE}/special',
        ),
        encoding='utf-8',
    )

    for key, tinfo in TRACKS.items():
        items = [d for d in data if d.get('track') == key]
        (out / tinfo['file']).write_text(
            page(
                f'{tinfo["title"]} — قدرات خاصة — منصة تعليمية بلا حدود',
                tinfo['desc'],
                track_body(key, items) + '\n' + FILTER_JS,
                h, f, t,
                f'{SITE}/special/{tinfo["file"].replace(".html", "")}',
                body_class=tinfo['body_class'],
            ),
            encoding='utf-8',
        )
        print(f'{tinfo["file"]}: {len(items)} دروس')

    write_sitemap(data)


def write_sitemap(data):
    pages = ['/', '/lessons', '/ai', '/students', '/parents', '/teachers',
             '/inclusion', '/resources', '/feedback', '/app/',
             '/special', '/special/disabilities', '/special/blind', '/special/hearing']
    urls = [f'  <url><loc>{SITE}{p}</loc><changefreq>weekly</changefreq></url>' for p in pages]
    for d in data:
        urls.append(f'  <url><loc>{SITE}/lessons/{d["slug"]}</loc><changefreq>monthly</changefreq></url>')
    xml = ('<?xml version="1.0" encoding="UTF-8"?>\n'
           '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
           + '\n'.join(urls) + '\n</urlset>\n')
    (ROOT / 'sitemap.xml').write_text(xml, encoding='utf-8')
    (ROOT / 'robots.txt').write_text(
        'User-agent: *\nAllow: /\n\nSitemap: ' + SITE + '/sitemap.xml\n', encoding='utf-8')
    print('sitemap.xml:', len(urls), 'روابط')


if __name__ == '__main__':
    main()
