/* منصة تعليمية بلا حدود — service worker
   بيدّي الموقع إنه يفتح من غير نت: الصفحات الأساسية محفوظة، والدروس اللي اتفتحت
   قبل كده محفوظة كمان. أي تعديل جديد بيوصل أول ما يكون فيه نت. */
var VERSION = 'bh-v36';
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
  '/test.html',
  '/assets/quiz.js',
  '/feedback.html',
  '/special',
  '/special/index.html',
  '/special/disabilities',
  '/special/disabilities.html',
  '/special/blind',
  '/special/blind.html',
  '/special/hearing',
  '/special/hearing.html',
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
var LESSONS = ["/lessons/division-area-model.html", "/lessons/chemical-changes.html", "/lessons/khamaseen-winds.html", "/lessons/poem-vocabulary.html", "/lessons/ai-basics.html", "/lessons/ai-study.html", "/lessons/digital-safety.html", "/lessons/digital-skills-teacher.html", "/lessons/arabic-word-types.html", "/lessons/english-five-senses.html", "/lessons/ict-computer-parts.html", "/lessons/math-g1-numbers-to-10.html", "/lessons/math-place-value.html", "/lessons/science-living-things.html", "/lessons/social-directions.html", "/lessons/tokkatsu-class-discussion.html", "/lessons/science-insect-growth.html", "/lessons/science-plant-growth.html", "/lessons/science-light.html", "/lessons/science-sound.html", "/lessons/science-wind.html", "/lessons/science-rubber-force.html", "/lessons/science-soil-water-egypt.html", "/lessons/arabic-dream-listening.html", "/lessons/arabic-dream-box.html", "/lessons/arabic-who-am-i.html", "/lessons/arabic-eslami-ya-misr.html", "/lessons/arabic-kindness-force.html", "/lessons/arabic-precious-free.html", "/lessons/arabic-think-win.html", "/lessons/arabic-happiness-road.html", "/lessons/arabic-nature-letter.html", "/lessons/arabic-old-tree-letter.html", "/lessons/arabic-small-actions.html", "/lessons/arabic-in-the-garden.html", "/lessons/social-map-life.html", "/lessons/social-map-evolution.html", "/lessons/social-info-sources.html", "/lessons/social-our-city.html", "/lessons/social-city-evolution.html", "/lessons/social-city-services.html", "/lessons/social-city-future.html", "/lessons/social-my-governorate.html", "/lessons/social-egypt-flag.html", "/lessons/social-egypt-world-map.html", "/lessons/social-egypt-landforms.html", "/lessons/social-egypt-resources.html", "/lessons/social-egypt-landmarks.html", "/lessons/ict-scientific-tools.html", "/lessons/ict-operating-systems.html", "/lessons/ict-assistive-tech.html", "/lessons/ict-common-problems.html", "/lessons/ict-data-sources.html", "/lessons/ict-internet-risks.html", "/lessons/ict-ethical-use.html", "/lessons/ict-search-skills.html", "/lessons/ict-reporting-channels.html", "/lessons/ict-digital-safety-p4.html", "/lessons/ict-final-project.html", "/lessons/english-helping-animals.html", "/lessons/english-jobs.html", "/lessons/math-renaming-place-values.html", "/lessons/math-number-forms.html", "/lessons/math-compose-decompose.html", "/lessons/math-compare-whole-numbers.html", "/lessons/math-order-round.html", "/lessons/math-addition-properties.html", "/lessons/math-addition-regrouping.html", "/lessons/math-subtraction-regrouping.html", "/lessons/math-bar-models.html", "/lessons/math-multistep-problems.html", "/lessons/math-length-units.html", "/lessons/math-mass-units.html", "/lessons/math-capacity-units.html", "/lessons/math-time-units.html", "/lessons/math-elapsed-time.html", "/lessons/math-measurement-applications.html", "/lessons/math-similar-figures.html", "/lessons/math-area-formula.html", "/lessons/math-find-area.html", "/lessons/math-find-perimeter.html", "/lessons/math-area-perimeter-rectangle.html", "/lessons/math-compare-using-multiplication.html", "/lessons/math-forming-equations.html", "/lessons/math-solving-equations.html", "/lessons/math-multiplication-properties.html", "/lessons/math-identity-and-zero.html", "/lessons/math-associative-property.html", "/lessons/math-patterns-application.html", "/lessons/math-factors.html", "/lessons/math-prime-numbers.html", "/lessons/math-gcf.html", "/lessons/math-multiples.html", "/lessons/math-lcm.html", "/lessons/math-factors-multiples-relations.html", "/lessons/math-order-of-operations.html", "/lessons/math-order-word-problems.html", "/lessons/math-area-model-multiplication.html", "/lessons/math-estimating-products.html", "/lessons/math-partial-products.html", "/lessons/math-multiply-one-digit.html", "/lessons/math-multiply-multiples-of-ten.html", "/lessons/math-division-remainder-explore.html", "/lessons/math-divide-one-digit.html", "/lessons/math-partial-quotients.html", "/lessons/math-division-with-remainder.html", "/lessons/english-my-community.html", "/lessons/english-egypt-homeland.html", "/lessons/english-hundred-dresses.html", "/lessons/english5-food-nature-culture.html", "/lessons/english5-healthy-body.html", "/lessons/english5-when-nature-changes.html", "/lessons/english5-my-community.html", "/lessons/english5-our-resources.html", "/lessons/english5-talking-earth.html", "/lessons/ict5-peripherals.html", "/lessons/ict5-networks.html", "/lessons/ict5-smart-communication.html", "/lessons/ict5-internet-problems.html", "/lessons/ict5-digital-files.html", "/lessons/ict5-sharing-information.html", "/lessons/ict5-data-protection.html", "/lessons/ict5-password-management.html", "/lessons/ict5-fake-websites.html", "/lessons/ict5-copyright.html", "/lessons/ict5-digital-sources.html", "/lessons/ict5-documenting-information.html", "/lessons/arabic5-secret-of-life.html", "/lessons/arabic5-nile-water.html", "/lessons/arabic5-problem-solver.html", "/lessons/arabic5-story-of-giving.html", "/lessons/arabic5-direct-object.html", "/lessons/arabic5-hamza-qat-wasl.html", "/lessons/arabic5-bridge-communication.html", "/lessons/arabic5-language-of-victory.html", "/lessons/arabic5-message-through-time.html", "/lessons/arabic5-my-brother-human.html", "/lessons/arabic5-terminal-hamza.html", "/lessons/arabic5-diversity-life.html", "/lessons/arabic5-how-world-beautiful.html", "/lessons/arabic5-flower-seller.html", "/lessons/arabic5-beauty-of-diversity.html", "/lessons/arabic5-object-for-reason.html", "/lessons/arabic5-adverbs-time-place.html", "/lessons/social5-egypt-astronomy.html", "/lessons/social5-egypt-surface.html", "/lessons/social5-egypt-climate.html", "/lessons/social5-plants-animals.html", "/lessons/social5-ancient-civilization-factors.html", "/lessons/social5-prehistoric-egypt.html", "/lessons/social5-historic-egypt.html", "/lessons/social5-ptolemaic-roman.html", "/lessons/social5-mineral-wealth.html", "/lessons/social5-water-resources.html", "/lessons/social5-national-projects.html", "/lessons/math5-decimals-thousandths.html", "/lessons/math5-rename-place-values.html", "/lessons/math5-compose-decompose-decimals.html", "/lessons/math5-compare-decimals.html", "/lessons/math5-round-decimals.html", "/lessons/math5-estimate-sum-decimals.html", "/lessons/math5-model-add-decimals.html", "/lessons/math5-model-subtract-decimals.html", "/lessons/math5-estimate-difference-decimals.html", "/lessons/math5-subtract-decimals.html", "/lessons/math5-decimal-word-problems.html", "/lessons/math5-expressions-equations.html", "/lessons/math5-variables-equations.html", "/lessons/math5-stories-and-numbers.html", "/lessons/math5-prime-factorization.html", "/lessons/math5-gcf.html", "/lessons/math5-multiples.html", "/lessons/math5-lcm.html", "/lessons/math5-factors-or-multiples.html", "/lessons/math5-area-model-mult.html", "/lessons/math5-distributive-property.html", "/lessons/math5-two-digit-algorithm.html", "/lessons/math5-multidigit-multiplication.html", "/lessons/math5-multiplication-word-problems.html", "/lessons/math5-division-area-model.html", "/lessons/math5-estimate-quotient.html", "/lessons/math5-division-algorithm.html", "/lessons/math5-division-multiplication-relation.html", "/lessons/math5-multistep-word-problems.html", "/lessons/math5-multiply-powers-of-ten.html", "/lessons/math5-multiply-decimal-integer.html", "/lessons/math5-multiply-tenths-tenths.html", "/lessons/math5-multiply-decimal-area-model.html", "/lessons/math5-multiply-hundredths.html", "/lessons/math5-multiply-thousandths.html", "/lessons/math5-decimals-metric.html", "/lessons/math5-measurement-powers-ten.html", "/lessons/math5-multistep-decimal-problems.html", "/lessons/science5-bones-muscles.html", "/lessons/science5-season-changes.html", "/lessons/science5-germination.html", "/lessons/science5-growth-conditions.html", "/lessons/science5-flower-to-fruit.html", "/lessons/science5-human-growth.html", "/lessons/science5-animal-growth.html", "/lessons/science5-weather-changes.html", "/lessons/science5-water-cycle.html", "/lessons/math6-divisibility.html", "/lessons/math6-prime-factors.html", "/lessons/math6-gcf-expressions.html", "/lessons/math6-lcm-analysis.html", "/lessons/math6-number-line-data.html", "/lessons/math6-number-line-compare.html", "/lessons/math6-rational-models.html", "/lessons/math6-compare-rationals.html", "/lessons/math6-writing-expressions.html", "/lessons/math6-analyzing-expressions.html", "/lessons/math6-writing-algebraic.html", "/lessons/math6-order-exponents.html", "/lessons/math6-evaluate-expression.html", "/lessons/math6-expression-applications.html", "/lessons/math6-equivalent-expressions.html", "/lessons/math6-solving-equations.html", "/lessons/math6-inequalities-explore.html", "/lessons/math6-solving-inequalities.html", "/lessons/math6-dependent-independent.html", "/lessons/math6-dependent-applications.html", "/lessons/math6-analyze-relationship.html", "/lessons/math6-graphing-variables.html", "/lessons/math6-statistical-questions.html", "/lessons/math6-histogram-explore.html", "/lessons/math6-histogram-represent.html", "/lessons/math6-box-plot-explore.html", "/lessons/math6-graph-applications.html", "/lessons/math6-data-balance.html", "/lessons/math6-mean-interpretation.html", "/lessons/math6-median-mode-outliers.html", "/lessons/math6-range.html", "/lessons/arabic6-samar-develops.html", "/lessons/arabic6-treasure-beyond-price.html", "/lessons/arabic6-definite-indefinite.html", "/lessons/arabic6-hamza-middle-alif.html", "/lessons/arabic6-make-your-decision.html", "/lessons/arabic6-to-the-youth.html", "/lessons/arabic6-who-are-successful.html", "/lessons/arabic6-power-of-words.html", "/lessons/arabic6-secret-of-strength.html", "/lessons/arabic6-building-glory.html", "/lessons/arabic6-five-nouns.html", "/lessons/arabic6-kinds-of-predicate.html", "/lessons/arabic6-hamza-middle-ya.html", "/lessons/arabic6-from-imagination.html", "/lessons/arabic6-behind-camera.html", "/lessons/arabic6-journey-future.html", "/lessons/arabic6-happiness-of-homelands.html", "/lessons/arabic6-kana-sisters.html", "/lessons/arabic6-inna-sisters.html", "/lessons/arabic6-hamza-middle-waw.html", "/lessons/social6-arab-homeland-location.html", "/lessons/social6-arab-terrain.html", "/lessons/social6-arab-climate-plants.html", "/lessons/social6-arab-environmental-challenges.html", "/lessons/social6-arabia-before-after-islam.html", "/lessons/social6-hijra-global-message.html", "/lessons/social6-rightly-guided-caliphs.html", "/lessons/social6-umayyad-abbasid.html", "/lessons/social6-agriculture.html", "/lessons/social6-livestock-fisheries.html", "/lessons/social6-minerals-energy.html", "/lessons/social6-tourism.html", "/lessons/sci6-combustion-conditions.html", "/lessons/sci6-respiration.html", "/lessons/sci6-digestion.html", "/lessons/sci6-circulation-excretion.html", "/lessons/sci6-photosynthesis.html", "/lessons/sci6-water-transport-plants.html", "/lessons/sci6-food-chain.html", "/lessons/sci6-food-chains-egypt.html", "/lessons/sci6-solutions-properties.html", "/lessons/sci6-solutions-metals.html", "/lessons/ict6-computer-networks.html", "/lessons/ict6-future-technology.html", "/lessons/ict6-assistive-technology.html", "/lessons/ict6-digital-search-tools.html", "/lessons/ict6-operating-systems.html", "/lessons/ict6-web-designer.html", "/lessons/ict6-online-games-safety.html", "/lessons/ict6-protect-digital-data.html", "/lessons/ict6-cyber-security-hero.html", "/lessons/ict6-financial-transactions.html", "/lessons/ict6-cloud-computing.html", "/lessons/ict6-cloud-storage-apps.html", "/lessons/english6-amazing-places-egypt.html", "/lessons/english6-our-nature.html", "/lessons/english6-community-builders.html", "/lessons/english6-resources-around-us.html", "/lessons/english6-made-in-egypt.html", "/lessons/english6-water-savers.html", "/lessons/math3-multiplication-rules.html", "/lessons/math3-time-duration.html", "/lessons/math3-division.html", "/lessons/math3-add-subtract.html", "/lessons/math3-length.html", "/lessons/math3-data-organization.html", "/lessons/math3-mental-math.html", "/lessons/math3-division-remainder.html", "/lessons/math3-numbers-over-1000.html", "/lessons/math3-vertical-multiplication.html", "/lessons/math1-numbers-to-10.html", "/lessons/math1-position.html", "/lessons/math1-addition.html", "/lessons/math1-subtraction.html", "/lessons/math1-lengths.html", "/lessons/math1-data.html", "/lessons/math1-numbers-over-10.html", "/lessons/math1-clock.html", "/lessons/math1-three-numbers.html", "/lessons/special-colors.html", "/lessons/special-shapes.html", "/lessons/special-numbers.html", "/lessons/special-day-time.html", "/lessons/special-money.html", "/lessons/special-asking-help.html", "/lessons/special-safety.html", "/lessons/special-hygiene.html", "/lessons/special-calm-anger.html", "/lessons/special-pre-reading.html", "/lessons/blind-listening-skills.html", "/lessons/blind-white-cane.html", "/lessons/blind-organizing-space.html", "/lessons/blind-touch-shapes.html", "/lessons/blind-ask-direction.html", "/lessons/blind-phone-screen-reader.html", "/lessons/blind-computer-screen-reader.html", "/lessons/blind-braille-intro.html", "/lessons/blind-braille-touch-drills.html", "/lessons/blind-math-by-hearing.html", "/lessons/special3-reading-signs.html", "/lessons/special3-money-skills.html", "/lessons/special3-daily-plan.html", "/lessons/special3-friendship.html", "/lessons/special3-kitchen-safety.html", "/lessons/blind3-braille-letters.html", "/lessons/blind3-screen-reader-documents.html", "/lessons/blind3-school-routes.html", "/lessons/blind3-money-touch.html", "/lessons/blind3-time-by-touch.html", "/lessons/special4-self-care.html", "/lessons/special4-public-transport.html", "/lessons/special4-work-habits.html", "/lessons/special4-digital-safety.html", "/lessons/special4-understanding-others.html", "/lessons/blind4-braille-writing.html", "/lessons/blind4-audio-notes.html", "/lessons/blind4-street-orientation.html", "/lessons/blind4-science-description.html", "/lessons/blind4-web-screen-reader.html", "/lessons/special5-independent-shopping.html", "/lessons/special5-health-appointments.html", "/lessons/special5-phone-basics.html", "/lessons/special5-problem-solving.html", "/lessons/special5-work-skills.html", "/lessons/blind5-braille-math.html", "/lessons/blind5-office-documents.html", "/lessons/blind5-public-transport.html", "/lessons/blind5-independent-study.html", "/lessons/blind5-digital-safety.html", "/lessons/special6-money-planning.html", "/lessons/special6-work-readiness.html", "/lessons/special6-self-advocacy.html", "/lessons/special6-digital-citizenship.html", "/lessons/special6-first-aid.html", "/lessons/blind6-screen-reader-productivity.html", "/lessons/blind6-new-places.html", "/lessons/blind6-braille-study-notes.html", "/lessons/blind6-web-research.html", "/lessons/blind6-self-advocacy.html", "/lessons/math2-charts-tables.html", "/lessons/math2-vertical-addition.html", "/lessons/math2-vertical-subtraction.html", "/lessons/math2-time-duration.html", "/lessons/math2-length-units.html", "/lessons/math2-numbers-over-100.html", "/lessons/math2-capacity.html", "/lessons/math2-add-subtract-vertical.html", "/lessons/math2-mental-strategies.html", "/lessons/arabic1-class-manners.html", "/lessons/arabic1-my-family.html", "/lessons/arabic1-letters-alef-ba.html", "/lessons/arabic1-my-animals.html", "/lessons/arabic1-letters-lam-seen.html", "/lessons/arabic1-my-body.html", "/lessons/arabic1-letter-meem.html", "/lessons/arabic1-letter-haa.html", "/lessons/arabic1-letter-jeem.html", "/lessons/arabic1-letter-dal.html", "/lessons/arabic1-letter-khaa.html", "/lessons/arabic1-letter-taa.html", "/lessons/hearing-similar-sounds.html", "/lessons/hearing-lip-reading-basics.html", "/lessons/hearing-classroom-talk.html", "/lessons/hearing-asking-help.html", "/lessons/hearing-visual-signals.html", "/lessons/hearing-sign-language-intro.html", "/lessons/hearing-written-instructions.html", "/lessons/hearing-safety-alerts.html", "/lessons/hearing-live-captions.html", "/lessons/hearing-lip-reading-practice.html", "/lessons/hearing3-lesson-notes.html", "/lessons/hearing3-textbook-reading.html", "/lessons/hearing3-group-work.html", "/lessons/hearing3-video-lessons.html", "/lessons/hearing3-exam-instructions.html"];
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
