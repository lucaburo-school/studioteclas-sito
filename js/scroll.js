// Scorrimento fluido verso le sezioni di index.html.
// Va caricato nell'head: all'arrivo da pictures.html toglie l'ancora
// prima che il browser salti, poi la rimette e scorre.
(function () {
  var DURATION = 600;
  var reduce = matchMedia("(prefers-reduced-motion: reduce)");
  var frame = 0;

  function stop() { cancelAnimationFrame(frame); }

  // Posizione di arrivo: il filetto della sezione appena sotto l'intestazione.
  function goal(el) {
    var y = el.getBoundingClientRect().top + scrollY - parseFloat(getComputedStyle(el).scrollMarginTop);
    var max = document.documentElement.scrollHeight - innerHeight;
    return Math.max(0, Math.min(Math.floor(y), max));
  }

  function glide(el) {
    var from = scrollY, start = null;
    stop();
    // Da tastiera si riparte dalla sezione raggiunta, come con un'ancora normale.
    el.tabIndex = -1;
    el.focus({ preventScroll: true });
    frame = requestAnimationFrame(function step(now) {
      if (start === null) start = now;
      var t = Math.min(1, (now - start) / DURATION);
      var ease = t < .5 ? 4 * t * t * t : 1 - Math.pow(2 - 2 * t, 3) / 2;
      scrollTo(0, from + (goal(el) - from) * ease);
      if (t < 1) frame = requestAnimationFrame(step);
    });
  }

  // Chi tocca la pagina durante lo scorrimento riprende il controllo.
  ["wheel", "touchstart", "keydown", "mousedown"].forEach(function (type) {
    addEventListener(type, stop, { passive: true });
  });
  addEventListener("popstate", stop);

  document.addEventListener("click", function (e) {
    var link = e.target.closest('a[href^="#"]');
    if (!link || reduce.matches || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    var el = document.getElementById(link.hash.slice(1));
    if (!el) return;
    e.preventDefault();
    if (location.hash !== link.hash) history.pushState(null, "", link.hash);
    glide(el);
  });

  // Arrivo con un'ancora da un'altra pagina (non su ricarica o "indietro").
  var hash = location.hash;
  var nav = performance.getEntriesByType("navigation")[0];
  if (hash && !reduce.matches && nav && nav.type === "navigate") {
    history.replaceState(null, "", location.pathname + location.search);
    document.addEventListener("DOMContentLoaded", function () {
      var el = document.getElementById(hash.slice(1));
      requestAnimationFrame(function () {
        history.replaceState(null, "", hash);
        if (el) glide(el);
      });
    });
  }
})();
