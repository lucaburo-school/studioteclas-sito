// I disegni di Services si muovono quando entrano nello schermo, per tre giri,
// e ripartono quando si torna sulla sezione. Senza JavaScript restano fermi.
(function () {
  if (!window.IntersectionObserver) return;
  var seen = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (e.intersectionRatio >= .6) e.target.classList.add("play");
      else if (!e.isIntersecting) e.target.classList.remove("play");
    });
  }, { threshold: [0, .6] });
  document.querySelectorAll(".services .icon").forEach(function (i) { seen.observe(i); });
})();
