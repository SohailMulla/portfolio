/* Sohail Mulla — portfolio interactions
   Layered parallax, scroll reveals, nav state, progress bar. */

(function () {
  'use strict';

  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  var nav = document.getElementById('nav');
  var bar = document.getElementById('progressBar');

  /* ── seamless ticker: duplicate the track once ───────────── */
  var ticker = document.getElementById('tickerTrack');
  if (ticker) {
    ticker.innerHTML += ticker.innerHTML;
  }

  /* ── reveal on scroll ────────────────────────────────────── */
  var revealables = Array.prototype.slice.call(document.querySelectorAll('.reveal'));

  if ('IntersectionObserver' in window && !reduce.matches) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) {
          e.target.classList.add('is-in');
          io.unobserve(e.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });

    revealables.forEach(function (el) { io.observe(el); });
  } else {
    revealables.forEach(function (el) { el.classList.add('is-in'); });
  }

  /* ── parallax layers ─────────────────────────────────────── */
  var layers = Array.prototype.slice.call(document.querySelectorAll('[data-speed]'));

  var ticking = false;

  function frame() {
    ticking = false;

    var vh = window.innerHeight || 1;
    var narrow = window.innerWidth < 900;
    var damp = narrow ? 0.55 : 1;

    layers.forEach(function (el) {
      var speed = parseFloat(el.getAttribute('data-speed')) || 0;
      var rect = el.getBoundingClientRect();

      // distance of the element's centre from the viewport centre
      var offset = rect.top + rect.height / 2 - vh / 2;
      var y = -offset * speed * damp;

      // keep decorative layers from drifting absurdly far on long pages
      var cap = vh * 0.9;
      if (y > cap) y = cap;
      if (y < -cap) y = -cap;

      el.style.setProperty('--py', y.toFixed(2) + 'px');
    });
  }

  function requestFrame() {
    if (!ticking) {
      ticking = true;
      window.requestAnimationFrame(frame);
    }
  }

  /* ── nav, progress, parallax on scroll ───────────────────── */
  function onScroll() {
    var y = window.pageYOffset || document.documentElement.scrollTop;

    if (nav) {
      if (y > 40) nav.classList.add('is-stuck');
      else nav.classList.remove('is-stuck');
    }

    if (bar) {
      var doc = document.documentElement;
      var max = (doc.scrollHeight - window.innerHeight) || 1;
      var pct = Math.min(100, Math.max(0, (y / max) * 100));
      bar.style.width = pct.toFixed(2) + '%';
    }

    if (!reduce.matches) requestFrame();
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', function () {
    if (!reduce.matches) requestFrame();
  });

  /* ── year ────────────────────────────────────────────────── */
  var yr = document.getElementById('year');
  if (yr) yr.textContent = String(new Date().getFullYear());

  /* ── first paint ─────────────────────────────────────────── */
  onScroll();
  if (!reduce.matches) requestFrame();

  reduce.addEventListener && reduce.addEventListener('change', function () {
    if (reduce.matches) {
      layers.forEach(function (el) { el.style.removeProperty('--py'); });
    } else {
      requestFrame();
    }
  });
})();
