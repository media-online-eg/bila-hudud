/* منصة تعليمية بلا حدود — الوصول الشامل والأدوات */
(function () {
  'use strict';

  var KEY = 'bh-prefs-v1';
  var prefs = { fs: 1, hc: false, calm: false };
  var savedRaw = null;
  try {
    savedRaw = localStorage.getItem(KEY);
    var saved = JSON.parse(savedRaw || '{}');
    if (saved && typeof saved === 'object') {
      prefs.fs = saved.fs || 1;
      prefs.hc = !!saved.hc;
      prefs.calm = !!saved.calm;
    }
  } catch (e) {}

  /* مسار المكفوفين: خط كبير وتباين عالي افتراضيًا، من غير ما يتحفظ على باقي الموقع */
  if (!savedRaw && document.body && document.body.classList.contains('track-blind')) {
    prefs.fs = 3;
    prefs.hc = true;
  }

  /* مسار ضعاف السمع: نص أكبر افتراضيًا، من غير تباين عالي ومن غير ما يتحفظ على باقي الموقع */
  if (!savedRaw && document.body && document.body.classList.contains('track-hearing')) {
    prefs.fs = 3;
  }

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

  // نقسّم نص الصفحة لجمل قصيرة، ونقراها ورا بعض. كده الدرس الطويل بيتقرا كله
  // (المتصفحات بتبطّل الصوت لو النص أطول من حد معيّن).
  function splitForSpeech(text) {
    var parts = text.replace(/([.!؟?؛])\s+/g, '$1\u0001').split('\u0001');
    var chunks = [];
    var buf = '';
    for (var i = 0; i < parts.length; i++) {
      var p = parts[i].trim();
      if (!p) continue;
      if ((buf + ' ' + p).length > 180 && buf) { chunks.push(buf); buf = p; }
      else { buf = buf ? buf + ' ' + p : p; }
    }
    if (buf) chunks.push(buf);
    return chunks;
  }

  function readPage() {
    if (!window.speechSynthesis) {
      alert('متصفحك لا يدعم القراءة الصوتية. جرّب متصفح كروم أو إيدج أو سفاري.');
      return;
    }
    var main = document.getElementById('main') || document.body;
    var text = (main.innerText || '').replace(/\s+/g, ' ').trim();
    if (!text) return;
    var chunks = splitForSpeech(text);
    if (!chunks.length) return;
    var v = arabicVoice();
    window.speechSynthesis.cancel();
    speaking = true;
    speakBtn.setAttribute('aria-pressed', 'true');
    var lbl = speakBtn.querySelector('.lbl');
    if (lbl) lbl.textContent = 'إيقاف القراءة';
    var idx = 0;
    var speakNext = function () {
      if (!speaking || idx >= chunks.length) { stopReading(); return; }
      var u = new SpeechSynthesisUtterance(chunks[idx++]);
      if (v) u.voice = v;
      u.lang = 'ar-EG';
      u.rate = 0.95;
      u.onend = function () { if (speaking) speakNext(); };
      u.onerror = function () { stopReading(); };
      window.speechSynthesis.speak(u);
    };
    speakNext();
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

  /* ---------- تثبيت التطبيق (PWA) ---------- */
  var installBtn = document.getElementById('installBtn');
  // النافذة ممكن تكون متحطّة بعد السكربت في الصفحة، فبنجيبها وقت الحاجة
  function helpEl() { return document.getElementById('installHelp'); }
  function helpCloseEl() { return document.getElementById('installHelpClose'); }
  var deferredPrompt = null;
  var lastFocus = null;

  function isStandalone() {
    return (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) ||
      window.navigator.standalone === true;
  }

  function showInstallBtn() {
    if (installBtn && !isStandalone()) installBtn.hidden = false;
  }

  function openInstallHelp() {
    var dlg = helpEl();
    if (!dlg) return;
    lastFocus = document.activeElement;
    dlg.hidden = false;
    var closeBtn = helpCloseEl();
    if (closeBtn) closeBtn.focus();
  }

  function closeInstallHelp() {
    var dlg = helpEl();
    if (!dlg) return;
    dlg.hidden = true;
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  window.addEventListener('beforeinstallprompt', function (e) {
    e.preventDefault();
    deferredPrompt = e;
    showInstallBtn();
  });

  window.addEventListener('appinstalled', function () {
    deferredPrompt = null;
    if (installBtn) installBtn.hidden = true;
    closeInstallHelp();
  });

  if (installBtn) {
    installBtn.addEventListener('click', function () {
      if (deferredPrompt && typeof deferredPrompt.prompt === 'function') {
        deferredPrompt.prompt();
        var choice = deferredPrompt.userChoice;
        var done = function () { deferredPrompt = null; };
        if (choice && typeof choice.then === 'function') choice.then(done, done); else done();
      } else {
        openInstallHelp();
      }
    });
    // لو المتصفح مش بيبعت beforeinstallprompt (سفاري مثلًا)، بنعرض الزرار
    // وبيفتح تعليمات التثبيت بدل ما يفضل مخفي.
    setTimeout(function () {
      if (!deferredPrompt && !isStandalone()) showInstallBtn();
    }, 2500);
  }

  document.addEventListener('click', function (e) {
    if (e.target && e.target.id === 'installHelpClose') closeInstallHelp();
    else if (e.target && e.target.id === 'installHelp') closeInstallHelp();
  });
  document.addEventListener('keydown', function (e) {
    var dlg = helpEl();
    if (e.key === 'Escape' && dlg && !dlg.hidden) closeInstallHelp();
  });

  /* ---------- service worker: تشغيل أوفلاين ---------- */
  var swAllowed = location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1';
  if ('serviceWorker' in navigator && swAllowed) {
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('/sw.js').catch(function () {});
    });
  }

  /* ---------- فهرس الدروس: تصفية ---------- */
  var lessonList = document.getElementById('lessonList');
  if (lessonList) {
    var lSearch = document.getElementById('lessonSearch');
    var lGrade = document.getElementById('gradeFilter');
    var lCount = document.getElementById('lessonCount');
    var lEmpty = document.getElementById('lessonEmpty');
    var lChips = Array.prototype.slice.call(document.querySelectorAll('.lf-subjects .chip'));
    var subject = '';

    var norm = function (t) {
      return (t || '').replace(/[\u064B-\u0652\u0640]/g, '').replace(/[\u0623\u0625\u0622]/g, '\u0627')
        .replace(/\u0649/g, '\u064A').replace(/\u0629/g, '\u0647').replace(/\s+/g, ' ').trim().toLowerCase();
    };

    var applyFilter = function () {
      var q = norm(lSearch ? lSearch.value : '');
      var g = lGrade ? lGrade.value : '';
      var shown = 0;
      var blocks = lessonList.querySelectorAll('.subject-block');
      Array.prototype.forEach.call(blocks, function (block) {
        var cards = block.querySelectorAll('.lesson-card');
        var vis = 0;
        Array.prototype.forEach.call(cards, function (card) {
          var okSub = !subject || card.getAttribute('data-subject') === subject;
          var okGrade = !g || card.getAttribute('data-grade') === g;
          var okText = !q || norm(card.textContent).indexOf(q) !== -1;
          var show = okSub && okGrade && okText;
          card.hidden = !show;
          if (show) vis++;
        });
        block.hidden = vis === 0;
        shown += vis;
      });
      if (lCount) {
        lCount.textContent = shown === 0 ? 'مفيش دروس مطابقة' : (shown === 1 ? 'درس واحد ظاهر' : (shown === 2 ? 'درسان ظاهران' : shown + ' دروس ظاهرة'));
      }
      if (lEmpty) lEmpty.hidden = shown !== 0;
    };

    lChips.forEach(function (chip) {
      chip.addEventListener('click', function () {
        subject = chip.getAttribute('data-subject') || '';
        lChips.forEach(function (c) {
          var on = c === chip;
          c.classList.toggle('is-on', on);
          c.setAttribute('aria-pressed', String(on));
        });
        applyFilter();
      });
    });
    if (lSearch) lSearch.addEventListener('input', applyFilter);
    if (lGrade) lGrade.addEventListener('change', applyFilter);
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

  var yr = document.getElementById('year');
  if (yr) yr.textContent = String(new Date().getFullYear());

  applyPrefs();
  window.addEventListener('beforeunload', stopReading);
})();

/* زرار «اختبر نفسك» جوه كل صفحة درس: بيدوّر على مجموعة أسئلة الدرس دي في بنك الأسئلة */
(function () {
  var m = location.pathname.match(/\/lessons\/([a-z0-9-]+)\.html$/i);
  if (!m) return;
  var slug = m[1].toLowerCase();
  if (slug === 'index' || slug === 'lessons-data') return;
  var nav = document.querySelector('.lesson-nav');
  if (!nav) return;
  fetch('../questions-data.json', { cache: 'no-cache' })
    .then(function (r) { return r.ok ? r.json() : []; })
    .then(function (list) {
      var set = (list || []).filter(function (s) {
        return s.lessonSlug === slug && s.questions && s.questions.length;
      })[0];
      if (!set) return;
      var box = document.createElement('div');
      box.className = 'panel soft';
      box.style.margin = '26px auto';
      box.style.maxWidth = '520px';
      box.style.padding = '18px 20px';
      box.style.textAlign = 'center';
      box.innerHTML = '<p class="cap" style="margin:0 0 12px">جرّب نفسك في الدرس ده.</p>';
      var a = document.createElement('a');
      a.className = 'btn';
      a.href = '../test.html?set=' + encodeURIComponent(slug);
      a.textContent = 'اختبر نفسك: ' + set.questions.length + ' أسئلة';
      box.appendChild(a);
      nav.parentNode.insertBefore(box, nav);
    })
    .catch(function () {});
})();


/* روابط بين المواقع — تُضاف لفوتر كل الصفحات */
(function () {
  'use strict';
  function addCrossLinks() {
    var lists = document.querySelectorAll('footer.site-foot .foot-grid > div:last-child ul');
    if (!lists.length) return;
    Array.prototype.forEach.call(lists, function (ul) {
      if (ul.querySelector('a[href*="media-online-eg.github.io/media-online"]')) return;
      [['https://media-online-eg.github.io/media-online/', 'موقع ميديا أون لاين'],
       ['https://media-online-eg.github.io/salati/', 'تطبيق صلاتي']].forEach(function (it) {
        var li = document.createElement('li');
        var a = document.createElement('a');
        a.href = it[0]; a.textContent = it[1];
        a.target = '_blank'; a.rel = 'noopener';
        li.appendChild(a); ul.appendChild(li);
      });
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', addCrossLinks);
  else addCrossLinks();
})();
