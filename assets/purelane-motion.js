/* Purelane motion + theme-editor lifecycle.
 * - Reveal-on-scroll for .pl-rv (IntersectionObserver, reduced-motion aware).
 * - Section registry so interactive sections init/teardown correctly in the
 *   theme editor (shopify:section:load / :unload / :select).
 *
 * A section opts in by:
 *   1) marking its root element  data-pl-section="name"
 *   2) calling  window.Purelane.register('name', function (root) { ...; return teardownFn; });
 */
(function () {
  'use strict';

  var mql = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)');
  var REDUCE = !!(mql && mql.matches);

  var P = (window.Purelane = window.Purelane || {});
  P.reduce = REDUCE;
  P._inits = P._inits || {};
  P._teardowns = P._teardowns || new WeakMap();

  /* Reveal .pl-rv elements within a root. */
  function reveal(root) {
    var scope = root || document;
    var list = scope.querySelectorAll ? scope.querySelectorAll('.pl-rv:not(.is-in)') : [];
    var els = [].slice.call(list);
    if (!('IntersectionObserver' in window) || REDUCE) {
      els.forEach(function (el) { el.classList.add('is-in'); });
      return;
    }
    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (e) {
          if (e.isIntersecting) {
            e.target.classList.add('is-in');
            io.unobserve(e.target);
          }
        });
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0.08 }
    );
    var vh = window.innerHeight || document.documentElement.clientHeight;
    els.forEach(function (el) {
      var r = el.getBoundingClientRect();
      // Anything already in the first viewport reveals immediately (covers the
      // bottom-aligned hero copy); everything below the fold reveals on scroll.
      if (r.top < vh * 0.95 && r.bottom > 0) {
        el.classList.add('is-in');
      } else {
        io.observe(el);
      }
    });
  }
  P.reveal = reveal;

  /* Register a section behaviour. initFn(root) may return a teardown function. */
  P.register = function (name, initFn) {
    P._inits[name] = initFn;
    // If a matching section is already in the DOM, initialise it now.
    document.querySelectorAll('[data-pl-section="' + name + '"]').forEach(function (root) {
      if (!P._teardowns.has(root)) initSection(root);
    });
  };

  function initSection(root) {
    if (!root) return;
    reveal(root);
    var name = root.getAttribute('data-pl-section');
    var fn = name && P._inits[name];
    if (typeof fn === 'function' && !P._teardowns.has(root)) {
      try {
        var teardown = fn(root);
        P._teardowns.set(root, typeof teardown === 'function' ? teardown : function () {});
      } catch (err) {
        if (window.console) console.warn('[Purelane] init "' + name + '" failed', err);
      }
    }
  }
  P.initSection = initSection;

  function teardownSection(root) {
    if (!root) return;
    var t = P._teardowns.get(root);
    if (t) {
      try { t(); } catch (e) { /* noop */ }
      P._teardowns.delete(root);
    }
  }

  function rootWithin(el) {
    if (!el) return null;
    if (el.matches && el.matches('[data-pl-section]')) return el;
    return el.querySelector ? el.querySelector('[data-pl-section]') : null;
  }

  /* Scroll-driven scene crossfade for the fixed water background.
   * Sections opt in with data-pl-scene="1..4"; the deepest section whose top
   * has passed the viewport mid-line wins. */
  function initScenes() {
    var stage = document.getElementById('pl-scenes');
    if (!stage) return;
    var layers = [].slice.call(stage.querySelectorAll('.pl-scene'));
    var current = 0;
    var ticking = false;

    function setScene(n) {
      if (n === current) return;
      current = n;
      layers.forEach(function (s) { s.classList.toggle('is-on', s.className.indexOf('pl-scene--' + n) !== -1); });
      stage.setAttribute('data-d', String(n));
    }
    function pick() {
      ticking = false;
      var y = window.scrollY || window.pageYOffset || 0;
      var focus = y + (window.innerHeight || 0) * 0.5;
      var n = 1;
      var zones = document.querySelectorAll('[data-pl-scene]');
      for (var i = 0; i < zones.length; i++) {
        var z = zones[i];
        var top = z.getBoundingClientRect().top + y;
        if (top <= focus) n = parseInt(z.getAttribute('data-pl-scene'), 10) || n;
      }
      setScene(n);
    }
    function onScroll() { if (!ticking) { ticking = true; requestAnimationFrame(pick); } }

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    P._scenePick = pick;
    pick();
  }
  P.refreshScenes = function () { if (P._scenePick) P._scenePick(); };

  /* Highlight the progress-rail dot for the section in view. */
  function initRail() {
    var rail = document.querySelector('[data-pl-rail]');
    if (!rail) return;
    var links = [].slice.call(rail.querySelectorAll('a'));
    var ticking = false;
    function sync() {
      ticking = false;
      var y = window.scrollY || window.pageYOffset || 0;
      var mid = y + (window.innerHeight || 0) * 0.42;
      var idx = 0;
      links.forEach(function (a, i) {
        var href = a.getAttribute('href');
        var t = href && href !== '#top' ? document.querySelector(href) : document.body;
        if (t) { var top = t.getBoundingClientRect().top + y; if (top <= mid) idx = i; }
      });
      links.forEach(function (a, i) { a.classList.toggle('is-on', i === idx); });
    }
    function onScroll() { if (!ticking) { ticking = true; requestAnimationFrame(sync); } }
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    sync();
  }

  function boot() {
    document.querySelectorAll('[data-pl-section]').forEach(initSection);
    reveal(document);
    initScenes();
    initRail();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot, { once: true });
  } else {
    boot();
  }

  /* Theme editor lifecycle. */
  document.addEventListener('shopify:section:load', function (e) {
    var root = rootWithin(e.target);
    if (root) initSection(root);
    else reveal(e.target);
    if (P._scenePick) P._scenePick();
  });
  document.addEventListener('shopify:section:unload', function (e) {
    teardownSection(rootWithin(e.target));
  });
  document.addEventListener('shopify:section:select', function (e) {
    var root = rootWithin(e.target);
    var name = root && root.getAttribute('data-pl-section');
    var fn = name && P._inits[name + ':select'];
    if (typeof fn === 'function') try { fn(root); } catch (err) { /* noop */ }
  });
  document.addEventListener('shopify:block:select', function (e) {
    var root = rootWithin(e.target.closest ? e.target.closest('[data-pl-section]') : null) ||
      (e.target.closest && e.target.closest('[data-pl-section]'));
    var name = root && root.getAttribute('data-pl-section');
    var fn = name && P._inits[name + ':blockSelect'];
    if (typeof fn === 'function') try { fn(root, e.detail); } catch (err) { /* noop */ }
  });
})();
