/* Purelane product rotator ("Why it works"). Registered with the motion
 * runtime: auto-advances (reduced-motion aware), pauses on hover, is gated by
 * an IntersectionObserver, updates the caption, and supports dot navigation.
 */
(function () {
  'use strict';
  if (!window.Purelane || !window.Purelane.register) return;
  var P = window.Purelane;

  P.register('proof', function (root) {
    var rot = root.querySelector('.pl-rot');
    if (!rot) return;
    var imgs = [].slice.call(rot.querySelectorAll('.pl-frame .pl-pimg'));
    var dots = [].slice.call(rot.querySelectorAll('.pl-dots button'));
    var capB = rot.querySelector('.pl-cap b');
    var capS = rot.querySelector('.pl-cap span');
    if (imgs.length <= 1) return;

    var interval = parseInt(rot.getAttribute('data-interval'), 10) || 2900;
    var i = 0;
    var timer = null;
    var io = null;

    function show(n) {
      imgs[i].classList.remove('is-on');
      if (dots[i]) { dots[i].classList.remove('is-on'); dots[i].removeAttribute('aria-current'); }
      i = (n + imgs.length) % imgs.length;
      imgs[i].classList.add('is-on');
      if (dots[i]) { dots[i].classList.add('is-on'); dots[i].setAttribute('aria-current', 'true'); }
      if (capB) capB.textContent = imgs[i].getAttribute('data-name') || '';
      if (capS) capS.textContent = imgs[i].getAttribute('data-note') || '';
    }
    function play() { if (!timer && !P.reduce) timer = setInterval(function () { show(i + 1); }, interval); }
    function stop() { if (timer) { clearInterval(timer); timer = null; } }

    var handlers = [];
    dots.forEach(function (d, k) {
      var h = function () { stop(); show(k); play(); };
      d.addEventListener('click', h);
      handlers.push([d, h]);
    });
    rot.addEventListener('mouseenter', stop);
    rot.addEventListener('mouseleave', play);
    rot.addEventListener('focusin', stop);
    rot.addEventListener('focusout', play);

    if ('IntersectionObserver' in window) {
      io = new IntersectionObserver(function (es) {
        es.forEach(function (e) { e.isIntersecting ? play() : stop(); });
      }, { threshold: 0.2 });
      io.observe(rot);
    } else {
      play();
    }

    return function teardown() {
      stop();
      if (io) io.disconnect();
      rot.removeEventListener('mouseenter', stop);
      rot.removeEventListener('mouseleave', play);
      rot.removeEventListener('focusin', stop);
      rot.removeEventListener('focusout', play);
      handlers.forEach(function (h) { h[0].removeEventListener('click', h[1]); });
    };
  });
})();
