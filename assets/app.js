/* منصة تعليمية بلا حدود — الوصول الشامل والأدوات */
(function () {
  'use strict';

  var KEY = 'bh-prefs-v1';
  var prefs = { fs: 1, hc: false, calm: false };
  try {
    var saved = JSON.parse(localStorage.getItem(KEY) || '{}');
    if (saved && typeof saved === 'object') {
      prefs.fs = saved.fs || 1;
      prefs.hc = !!saved.hc;
      prefs.calm = !!saved.calm;
    }
  } catch (e) {}

  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(prefs)); } catch (e) {}
  }

  function applyPrefs() {
    document.documentElement.setAttribute('data-fs', String(prefs.fs));
    document.body.classList.toggle('hc', prefs.hc);
    document.body.classList.toggle('calm', prefs.calm);
    document.querySelectorAll('[data-fs-btn]').forEach(function (b) {
      b.setAttribute('aria-pressed', String(Number(b.getAttribute('data-fs-btn')) === prefs.fs));
    });
    var hcBtn = document.getElementById('hcBtn');
    if (hcBtn) hcBtn.setAttribute('aria-pressed', String(prefs.hc));
    var calmBtn = document.getElementById('calmBtn');
    if (calmBtn) calmBtn.setAttribute('aria-pressed', String(prefs.calm));
  }

  /* ---------- لوحة الوصول الشامل ---------- */
  var a11yBtn = document.getElementById('a11yBtn');
  var a11yPanel = document.getElementById('a11yPanel');
  if (a11yBtn && a11yPanel) {
    a11yPanel.hidden = true;
    a11yBtn.addEventListener('click', function () {
      var open = a11yPanel.hidden;
      a11yPanel.hidden = !open;
      a11yBtn.setAttribute('aria-expanded', String(open));
      if (open) {
        var first = a11yPanel.querySelector('button, a');
        if (first) first.focus();
      }
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !a11yPanel.hidden) {
        a11yPanel.hidden = true;
        a11yBtn.setAttribute('aria-expanded', 'false');
        a11yBtn.focus();
      }
    });
  }

  document.querySelectorAll('[data-fs-btn]').forEach(function (b) {
    b.addEventListener('click', function () {
      prefs.fs = Number(b.getAttribute('data-fs-btn')) || 1;
      save(); applyPrefs();
    });
  });
  var hcBtn = document.getElementById('hcBtn');
  if (hcBtn) hcBtn.addEventListener('click', function () { prefs.hc = !prefs.hc; save(); applyPrefs(); });
  var calmBtn = document.getElementById('calmBtn');
  if (calmBtn) calmBtn.addEventListener('click', function () { prefs.calm = !prefs.calm; save(); applyPrefs(); });
  var resetBtn = document.getElementById('resetA11y');
  if (resetBtn) resetBtn.addEventListener('click', function () {
    prefs = { fs: 1, hc: false, calm: false }; save(); applyPrefs(); stopReading();
  });

  /* ---------- القراءة الصوتية ---------- */
  var speakBtn = document.getElementById('speakBtn');
  var speaking = false;

  function arabicVoice() {
    if (!window.speechSynthesis) return null;
    var voices = window.speechSynthesis.getVoices() || [];
    for (var i = 0; i < voices.length; i++) {
      if ((voices[i].lang || '').toLowerCase().indexOf('ar') === 0) return voices[i];
    }
    return null;
  }

  function stopReading() {
    speaking = false;
    if (window.speechSynthesis) window.speechSynthesis.cancel();
    if (speakBtn) {
      speakBtn.setAttribute('aria-pressed', 'false');
      var lbl = speakBtn.querySelector('.lbl');
      if (lbl) lbl.textContent = 'قراءة الصفحة بصوت عالٍ';
    }
  }

  function readPage() {
    if (!window.speechSynthesis) {
      alert('متصفحك لا يدعم القراءة الصوتية. جرّب متصفح كروم أو إيدج أو سفاري.');
      return;
    }
    var main = document.getElementById('main') || document.body;
    var text = (main.innerText || '').replace(/\s+/g, ' ').trim();
    if (!text) return;
    if (text.length > 6000) text = text.slice(0, 6000);
    var u = new SpeechSynthesisUtterance(text);
    var v = arabicVoice();
    if (v) u.voice = v;
    u.lang = 'ar-EG';
    u.rate = 0.95;
    u.onend = function () { stopReading(); };
    u.onerror = function () { stopReading(); };
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(u);
    speaking = true;
    speakBtn.setAttribute('aria-pressed', 'true');
    var lbl = speakBtn.querySelector('.lbl');
    if (lbl) lbl.textContent = 'إيقاف القراءة';
  }

  if (speakBtn) {
    speakBtn.addEventListener('click', function () {
      if (speaking) { stopReading(); } else { readPage(); }
    });
    if (window.speechSynthesis) {
      window.speechSynthesis.onvoiceschanged = function () {};
      window.speechSynthesis.getVoices();
    }
  }

  /* ---------- قائمة الموبايل ---------- */
  var navBtn = document.getElementById('navBtn');
  var siteNav = document.getElementById('siteNav');
  if (navBtn && siteNav) {
    navBtn.addEventListener('click', function () {
      var open = !siteNav.classList.contains('open');
      siteNav.classList.toggle('open', open);
      navBtn.setAttribute('aria-expanded', String(open));
    });
  }

  /* ---------- تمييز الصفحة الحالية ---------- */
  var here = location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.site-nav a').forEach(function (a) {
    var target = (a.getAttribute('href') || '').split('/').pop();
    if (target === here) a.setAttribute('aria-current', 'page');
  });

  /* ---------- أداة كشف الدرجات ---------- */
  var sheetTool = document.getElementById('sheetTool');
  if (sheetTool) {
    var pasteBox = document.getElementById('pasteBox');
    var sheetOut = document.getElementById('sheetOut');
    var sheetMsg = document.getElementById('sheetMsg');

    function showMsg(el, text, ok) {
      if (!el) return;
      el.textContent = text;
      el.className = 'msg ' + (ok ? 'ok' : 'err');
    }

    function splitCells(line) {
      if (line.indexOf('\t') > -1) return line.split('\t');
      if (line.indexOf(';') > -1) return line.split(';');
      if (line.indexOf(',') > -1) return line.split(',');
      return line.split(/\s{2,}/);
    }

    function build() {
      var raw = (pasteBox.value || '').replace(/\r/g, '').trim();
      if (!raw) { showMsg(sheetMsg, 'الصق بيانات الطلاب أولًا من إكسل.', false); return; }
      var rows = raw.split('\n').map(function (l) { return splitCells(l).map(function (c) { return c.trim(); }); })
        .filter(function (r) { return r.join('').length > 0; });
      if (rows.length < 2) { showMsg(sheetMsg, 'محتاج صف العناوين وصف طالب واحد على الأقل.', false); return; }
      var head = rows[0];
      var body = rows.slice(1);
      var numericCols = [];
      for (var c = 0; c < head.length; c++) {
        var isNum = body.every(function (r) { var v = (r[c] || '').replace(/[٠-٩]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'.indexOf(d); }); return v === '' || !isNaN(Number(v)); });
        if (isNum && c > 0) numericCols.push(c);
      }
      var html = '<div class="table-wrap"><table><caption class="visually-hidden" style="position:absolute;right:-9999px">كشف درجات</caption><thead><tr>';
      head.forEach(function (h) { html += '<th scope="col">' + esc(h || '') + '</th>'; });
      if (numericCols.length > 1) html += '<th scope="col">المجموع</th>';
      html += '</tr></thead><tbody>';
      body.forEach(function (r) {
        html += '<tr>';
        head.forEach(function (_, i) { html += '<td>' + esc(r[i] || '') + '</td>'; });
        if (numericCols.length > 1) {
          var sum = 0;
          numericCols.forEach(function (i) { sum += Number((r[i] || '0').replace(/[٠-٩]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'.indexOf(d); })) || 0; });
          html += '<td><strong>' + sum + '</strong></td>';
        }
        html += '</tr>';
      });
      html += '</tbody></table></div>';
      sheetOut.innerHTML = html;
      showMsg(sheetMsg, 'تم تجهيز الكشف: ' + body.length + ' طالبًا. راجعه ثم اطبعه.', true);
      var t = document.getElementById('sheetTitle');
      if (t) {
        var cls = document.getElementById('clsName').value || '';
        var sub = document.getElementById('subjName').value || '';
        var tea = document.getElementById('teaName').value || '';
        t.innerHTML = '<h2>كشف درجات' + (sub ? ' — ' + esc(sub) : '') + '</h2>' +
          '<p>' + (cls ? 'الصف: ' + esc(cls) + ' — ' : '') + (tea ? 'المعلم: ' + esc(tea) : '') + '</p>';
      }
    }

    function esc(s) {
      return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    }

    document.getElementById('buildSheet').addEventListener('click', build);
    document.getElementById('printSheet').addEventListener('click', function () {
      if (!sheetOut.querySelector('table')) { showMsg(sheetMsg, 'جهّز الكشف الأول وبعدين اطبعه.', false); return; }
      window.print();
    });
  }

  /* ---------- مخطط المذاكرة ---------- */
  var planner = document.getElementById('planner');
  if (planner) {
    var days = ['السبت', 'الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة'];
    document.getElementById('makePlan').addEventListener('click', function () {
      var nDays = Math.max(1, Math.min(7, Number(document.getElementById('planDays').value) || 5));
      var hours = Math.max(0.5, Math.min(8, Number(document.getElementById('planHours').value) || 2));
      var subs = (document.getElementById('planSubjects').value || '').split('\n')
        .map(function (s) { return s.trim(); }).filter(Boolean);
      var out = document.getElementById('planOut');
      var msg = document.getElementById('planMsg');
      if (!subs.length) { msg.textContent = 'اكتب مادة واحدة على الأقل.'; msg.className = 'msg err'; out.innerHTML = ''; return; }
      var blocks = Math.max(1, Math.floor((hours * 60) / 50));
      var html = '<div class="table-wrap"><table><thead><tr><th scope="col">اليوم</th><th scope="col">الحصة</th><th scope="col">المادة</th><th scope="col">المدة</th></tr></thead><tbody>';
      var k = 0;
      for (var d = 0; d < nDays; d++) {
        for (var b = 0; b < blocks; b++) {
          html += '<tr><td>' + days[d] + '</td><td>' + (b + 1) + '</td><td>' + subs[k % subs.length] + '</td><td>٤٠ دقيقة + ١٠ راحة</td></tr>';
          k++;
        }
      }
      html += '</tbody></table></div>';
      out.innerHTML = html;
      msg.textContent = 'الخطة جاهزة: ' + k + ' حصة على ' + nDays + ' أيام. ابدأ بأصعب مادة في أول حصة.';
      msg.className = 'msg ok';
    });
  }

  /* ---------- رأيك يهمنا ---------- */
  var fb = document.getElementById('fbForm');
  if (fb) {
    fb.addEventListener('submit', function (e) {
      e.preventDefault();
      var msgEl = document.getElementById('fbMsg');
      var btn = document.getElementById('fbSend');
      var name = (document.getElementById('fbName').value || '').trim();
      var kind = document.getElementById('fbKind').value;
      var text = (document.getElementById('fbText').value || '').trim();
      var mail = (document.getElementById('fbMail').value || '').trim();
      if (text.length < 5) {
        msgEl.className = 'msg err';
        msgEl.textContent = 'اكتب ملاحظتك في جملة واحدة على الأقل.';
        return;
      }
      btn.disabled = true;
      btn.textContent = 'جاري الإرسال…';
      fetch('https://formsubmit.co/ajax/AshrafEltaherofficial@outlook.com', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify({
          'الاسم': name || 'بدون اسم',
          'نوع الملاحظة': kind,
          'الرسالة': text,
          'البريد': mail || 'لم يُكتب',
          '_subject': 'منصة تعليمية بلا حدود — ملاحظة جديدة',
          '_template': 'table'
        })
      }).then(function (r) { return r.json(); }).then(function () {
        msgEl.className = 'msg ok';
        msgEl.textContent = 'وصلتنا ملاحظتك، شكرًا لك. هنقراها وناخد بها في التحديث الجاي.';
        fb.reset();
        btn.disabled = false;
        btn.textContent = 'إرسال الملاحظة';
      }).catch(function () {
        msgEl.className = 'msg err';
        msgEl.textContent = 'الإرسال ما نجحش. جرّب تاني، أو ابعتلنا على واتساب من الزر اللي تحت.';
        btn.disabled = false;
        btn.textContent = 'إرسال الملاحظة';
      });
    });
  }

  var yr = document.getElementById('year');
  if (yr) yr.textContent = String(new Date().getFullYear());

  applyPrefs();
  window.addEventListener('beforeunload', stopReading);
})();
