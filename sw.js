/* منصة تعليمية بلا حدود — service worker
   بيدّي الموقع إنه يفتح من غير نت: الصفحات الأساسية محفوظة، والدروس اللي اتفتحت
   قبل كده محفوظة كمان. أي تعديل جديد بيوصل أول ما يكون فيه نت. */
var VERSION = 'bh-v1';
var CORE = [
  '/',
  '/index.html',
  '/lessons.html',
  '/ai.html',
  '/students.html',
  '/parents.html',
  '/teachers.html',
  '/inclusion.html',
  '/resources.html',
  '/feedback.html',
  '/404.html',
  '/assets/style.css',
  '/assets/app.js',
  '/site.webmanifest',
  '/icons/seal-160.webp',
  '/icons/icon-192.png',
  '/icons/icon-512.png',
  '/icons/maskable-192.png',
  '/icons/maskable-512.png',
  '/icons/apple-touch-icon.png',
  '/icons/banner-800.webp'
];

/* LESSONS:START */
var LESSONS = ["/lessons/division-area-model.html", "/lessons/chemical-changes.html", "/lessons/khamaseen-winds.html", "/lessons/poem-vocabulary.html", "/lessons/ai-basics.html", "/lessons/ai-study.html", "/lessons/digital-safety.html", "/lessons/digital-skills-teacher.html", "/lessons/arabic-word-types.html", "/lessons/english-five-senses.html", "/lessons/ict-computer-parts.html", "/lessons/math-g1-numbers-to-10.html", "/lessons/math-place-value.html", "/lessons/science-living-things.html", "/lessons/social-directions.html", "/lessons/tokkatsu-class-discussion.html"];
/* LESSONS:END */

var CACHE = VERSION + '-core';
var RUNTIME = VERSION + '-runtime';

self.addEventListener('install', function (e) {
  e.waitUntil((async function () {
    var c = await caches.open(CACHE);
    var all = CORE.concat(LESSONS);
    await Promise.all(all.map(function (u) {
      return c.add(new Request(u, {cache: 'reload'})).catch(function () {});
    }));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', function (e) {
  e.waitUntil((async function () {
    var keys = await caches.keys();
    await Promise.all(keys.map(function (k) {
      if (k !== CACHE && k !== RUNTIME) return caches.delete(k);
    }));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return;
  var url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  // التنقل بين الصفحات: نحاول الشبكة الأول، ولو مفيش نت نرجّع النسخة المحفوظة
  if (req.mode === 'navigate') {
    e.respondWith((async function () {
      try {
        var fresh = await fetch(req);
        var c = await caches.open(RUNTIME);
        c.put(req, fresh.clone());
        return fresh;
      } catch (err) {
        var hit = await caches.match(req, {ignoreSearch: true});
        if (hit) return hit;
        var core = await caches.match('/index.html');
        if (core) return core;
        return new Response('مفيش اتصال بالإنترنت.', {status: 503, headers: {'content-type': 'text/plain; charset=utf-8'}});
      }
    })());
    return;
  }

  // الملفات (CSS/JS/الصور): بنجيب الجديد من الشبكة الأول عشان التعديلات تبان
  // فورًا، ولو مفيش نت بنرجّع النسخة المحفوظة.
  e.respondWith((async function () {
    try {
      var res = await fetch(req);
      if (res && res.status === 200 && res.type === 'basic') {
        var c = await caches.open(RUNTIME);
        c.put(req, res.clone());
      }
      return res;
    } catch (err) {
      var hit = await caches.match(req);
      if (hit) return hit;
      return new Response('', {status: 504});
    }
  })());
});
