/* Purelane hero carousel (1 -> 2 -> 3 products). Registered with the shared
 * Purelane motion runtime so it initialises/tears down cleanly in the theme
 * editor. Autoplays (reduced-motion aware), pauses on hover/focus, is gated by
 * an IntersectionObserver, and supports dot + arrow-key navigation.
 */
(function () {
  'use strict';
  if (!window.Purelane || !window.Purelane.register) return;
  var P = window.Purelane;

  P.register('hero', function (root) {
    var stage = root.querySelector('.pl-hstage');
    var slides = stage ? [].slice.call(stage.querySelectorAll('.pl-hslide')) : [];
    var dots = [].slice.call(root.querySelectorAll('.pl-hdots button'));

    if (slides.length <= 1) {
      slides.forEach(function (s) { s.classList.add('is-on'); s.setAttribute('aria-hidden', 'false'); });
      return;
    }

    var interval = parseInt(root.getAttribute('data-interval'), 10) || 3800;
    var i = 0;
    var timer = null;
    var io = null;

    function show(n) {
      i = (n + slides.length) % slides.length;
      slides.forEach(function (s, k) {
        var on = k === i;
        s.classList.toggle('is-on', on);
        s.setAttribute('aria-hidden', on ? 'false' : 'true');
      });
      dots.forEach(function (d, k) {
        var on = k === i;
        d.classList.toggle('is-on', on);
        if (on) d.setAttribute('aria-current', 'true');
        else d.removeAttribute('aria-current');
      });
    }
    function next() { show(i + 1); }
    function play() { if (!timer && !P.reduce) timer = setInterval(next, interval); }
    function stop() { if (timer) { clearInterval(timer); timer = null; } }

    stage.addEventListener('mouseenter', stop);
    stage.addEventListener('mouseleave', play);
    stage.addEventListener('focusin', stop);
    stage.addEventListener('focusout', play);

    var handlers = [];
    dots.forEach(function (d, k) {
      var click = function () { stop(); show(k); play(); };
      var key = function (e) {
        if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
          e.preventDefault(); stop(); show(i + 1); dots[i].focus(); play();
        } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
          e.preventDefault(); stop(); show(i - 1); dots[i].focus(); play();
        }
      };
      d.addEventListener('click', click);
      d.addEventListener('keydown', key);
      handlers.push([d, click, key]);
    });

    show(0);

    if ('IntersectionObserver' in window) {
      io = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) { e.isIntersecting ? play() : stop(); });
      }, { threshold: 0.2 });
      io.observe(stage);
    } else {
      play();
    }

    // Expose a tiny API for the block-select handler (theme editor).
    root._plHero = { show: show, stop: stop, slides: slides };

    return function teardown() {
      stop();
      if (io) io.disconnect();
      stage.removeEventListener('mouseenter', stop);
      stage.removeEventListener('mouseleave', play);
      stage.removeEventListener('focusin', stop);
      stage.removeEventListener('focusout', play);
      handlers.forEach(function (h) {
        h[0].removeEventListener('click', h[1]);
        h[0].removeEventListener('keydown', h[2]);
      });
      delete root._plHero;
    };
  });

  /* Theme editor: when a slide block is selected, jump to it and pause. */
  P._inits['hero:blockSelect'] = function (root, detail) {
    var api = root._plHero;
    if (!api) return;
    var id = detail && detail.blockId;
    if (!id) return;
    api.slides.forEach(function (s, k) {
      if (s.getAttribute('data-block-id') === id) { api.stop(); api.show(k); }
    });
  };
})();
