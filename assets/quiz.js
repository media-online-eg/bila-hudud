/* اختبر نفسك: اختبار تفاعلي بيقرا من questions-data.json */
(function () {
  var state = { mode: 'lesson', set: null, i: 0, right: 0, answered: false, query: '' };
  var $ = function (id) { return document.getElementById(id); };
  var DATA = null;

  var TITLES = {};

  function initSearch() {
    var el = $('pickSearch');
    if (!el) return;
    el.addEventListener('input', function () { state.query = el.value || ''; renderList(); });
    el.addEventListener('search', function () { state.query = el.value || ''; renderList(); });
  }

  function load() {
    initSearch();
    fetch('lessons/lessons-data.json', { cache: 'no-cache' })
      .then(function (r) { return r.ok ? r.json() : []; })
      .then(function (list) {
        (list || []).forEach(function (l) { if (l && l.slug) TITLES[l.slug] = l.title || ''; });
        if (DATA) renderList();
      })
      .catch(function () {});
    return fetch('questions-data.json', { cache: 'no-cache' })
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(function (d) { DATA = d; renderList(); openFromUrl(); })
      .catch(function () { $('pickInfo').textContent = 'مش قادرين نحمّل بنك الأسئلة دلوقتي. جرّب تحدّث الصفحة.'; });
  }

  function cadenceOf(set) {
    if (set.level === 'lesson') return 'lesson';
    if (set.level === 'unit') return 'unit';
    if (set.level === 'term') return 'term';
    return set.cadence || '';
  }

  function setsFor(mode) {
    return (DATA || []).filter(function (s) { return cadenceOf(s) === mode && s.questions && s.questions.length; });
  }

  function renderList() {
    var list = setsFor(state.mode);
    var box = $('pickList');
    box.innerHTML = '';
    var q = (state.query || '').trim();
    if (q) {
      list = list.filter(function (s) {
        var t = (s.title || TITLES[s.lessonSlug] || s.lessonSlug || '') + ' ' +
          [s.subject, s.grade, s.unit].filter(Boolean).join(' ');
        return t.indexOf(q) > -1;
      });
    }
    if (!list.length) {
      $('pickInfo').textContent = q ? 'مفيش اختبار بالاسم ده. جرّب كلمة تانية.' : 'لسه مفيش أسئلة للنوع ده. أول ما تتضاف في بنك الأسئلة هتظهر هنا.';
      return;
    }
    var total = list.reduce(function (n, s) { return n + s.questions.length; }, 0);
    $('pickInfo').textContent = list.length + ' اختبار متاح، إجمالي ' + total + ' سؤال. اختار واحد وابدأ.';
    list.forEach(function (set) {
      var a = document.createElement('button');
      a.type = 'button';
      a.className = 'card nav-tile';
      a.style.textAlign = 'start';
      a.style.alignItems = 'stretch';
      a.style.minHeight = '132px';
      var t = set.title || TITLES[set.lessonSlug] || set.lessonSlug || 'اختبار';
      var meta = [set.subject, set.grade, set.unit].filter(Boolean).join(' · ');
      a.innerHTML = '<h3>' + esc(t) + '</h3>' +
        (meta ? '<p>' + esc(meta) + '</p>' : '') +
        '<span class="more">' + set.questions.length + ' أسئلة</span>';
      a.addEventListener('click', function () { start(set); });
      box.appendChild(a);
    });
  }

  function openFromUrl() {
    var slug = (location.search.match(/[?&]set=([^&]+)/) || [])[1];
    if (!slug) return;
    slug = decodeURIComponent(slug);
    var set = (DATA || []).filter(function (s) { return s.lessonSlug === slug && s.questions && s.questions.length; })[0];
    if (!set) return;
    Array.prototype.forEach.call($('modes').children, function (c) {
      var on = c.getAttribute('data-mode') === cadenceOf(set);
      c.classList.toggle('is-on', on); c.setAttribute('aria-pressed', String(on));
    });
    start(set);
  }

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function start(set) {
    state.set = set; state.i = 0; state.right = 0;
    $('quizWrap').hidden = false; $('resultWrap').hidden = true;
    $('quizWrap').scrollIntoView({ block: 'start' });
    showQuestion();
  }

  function showQuestion() {
    state.answered = false;
    var q = state.set.questions[state.i];
    $('qMeta').textContent = 'سؤال ' + (state.i + 1) + ' من ' + state.set.questions.length;
    $('qTitle').textContent = q.q;
    $('qExplain').hidden = true;
    $('qExplain').textContent = '';
    $('btnShow').hidden = false;
    $('btnShow').disabled = false;
    $('btnNext').hidden = true;
    $('live').textContent = '';
    var box = $('qChoices');
    box.innerHTML = '';
    q.choices.forEach(function (c, idx) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'card nav-tile';
      b.style.textAlign = 'start';
      b.setAttribute('data-idx', idx);
      b.innerHTML = '<h3>' + esc(c) + '</h3>';
      b.addEventListener('click', function () { choose(idx, b); });
      box.appendChild(b);
    });
    $('qTitle').focus();
  }

  function choose(idx, btn) {
    if (state.answered) return;
    Array.prototype.forEach.call($('qChoices').children, function (el) {
      el.classList.remove('is-on');
      el.setAttribute('aria-pressed', 'false');
    });
    btn.classList.add('is-on');
    btn.setAttribute('aria-pressed', 'true');
    state.choice = idx;
  }

  function showAnswer() {
    if (state.answered) return;
    var q = state.set.questions[state.i];
    state.answered = true;
    var ok = state.choice === q.answer;
    if (ok) state.right++;
    Array.prototype.forEach.call($('qChoices').children, function (el) {
      var i = Number(el.getAttribute('data-idx'));
      if (i === q.answer) el.style.borderColor = '#2e9e5b';
      if (i === state.choice && !ok) el.style.borderColor = '#e23b3b';
    });
    $('qExplain').hidden = false;
    $('qExplain').textContent = (ok ? 'إجابة صح. ' : 'الإجابة الصح هي: ' + q.choices[q.answer] + '. ') + (q.explain || '');
    $('live').textContent = (ok ? 'إجابة صح.' : 'إجابة غلط. الإجابة الصح: ' + q.choices[q.answer]);
    $('btnShow').hidden = true;
    $('btnNext').hidden = false;
    $('btnNext').textContent = (state.i + 1 < state.set.questions.length) ? 'السؤال اللي بعده' : 'شوف النتيجة';
    $('btnNext').focus();
  }

  function next() {
    state.i++;
    if (state.i >= state.set.questions.length) return finish();
    showQuestion();
  }

  function nextStepFor(set) {
    var D = DATA || [];
    if (!set) return null;
    var want = set.level === 'lesson' ? 'unit' : (set.level === 'unit' ? 'term' : '');
    if (!want) return null;
    var c = D.filter(function (s) {
      return s.level === want && s.questions && s.questions.length &&
        s.subject === set.subject && s.grade === set.grade;
    });
    if (!c.length) return null;
    return { label: want === 'unit' ? 'اختبار الوحدة' : 'اختبار الترم', set: c[0] };
  }

  function finish() {
    var n = state.set.questions.length;
    var pct = Math.round((state.right / n) * 100);
    $('quizWrap').hidden = true;
    $('resultWrap').hidden = false;
    $('resTitle').textContent = 'نتيجتك: ' + state.right + ' من ' + n + ' (' + pct + '%)';
    $('resDetail').textContent = pct >= 80 ? 'ممتاز، خلصت الاختبار بنتيجة عالية.' :
      pct >= 50 ? 'كويس، وتقدر تعيده وتجيب أعلى.' : 'محاولة أولى، اقرا الشرح تاني وجرّب من جديد.';
    var nx = nextStepFor(state.set);
    var box = $('resNext');
    if (nx) {
      box.hidden = false;
      var meta = [nx.set.subject, nx.set.grade].filter(Boolean).join(' · ');
      box.innerHTML = '<p class="cap" style="margin:0 0 10px">اللي بعده في المسار: ' + esc(nx.label) +
        (nx.set.title ? ' — ' + esc(nx.set.title) : (meta ? ' (' + esc(meta) + ')' : '')) + '</p>';
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'btn';
      b.textContent = 'ابدأ ' + nx.label;
      b.addEventListener('click', function () { start(nx.set); });
      box.appendChild(b);
    } else { box.hidden = true; box.innerHTML = ''; }
    $('resultWrap').scrollIntoView({ block: 'start' });
    $('resTitle').focus();
    $('live').textContent = 'النتيجة: ' + state.right + ' من ' + n + '، النسبة ' + pct + '%.';
  }

  $('modes').addEventListener('click', function (e) {
    var b = e.target.closest('.chip'); if (!b) return;
    state.mode = b.getAttribute('data-mode');
    Array.prototype.forEach.call($('modes').children, function (c) {
      var on = c === b; c.classList.toggle('is-on', on); c.setAttribute('aria-pressed', String(on));
    });
    renderList();
  });
  $('btnShow').addEventListener('click', showAnswer);
  $('btnNext').addEventListener('click', next);
  $('btnQuit').addEventListener('click', function () {
    $('quizWrap').hidden = true; $('resultWrap').hidden = true; $('pickList').scrollIntoView({ block: 'start' });
  });
  $('btnAgain').addEventListener('click', function () { start(state.set); });

  load();
})();
