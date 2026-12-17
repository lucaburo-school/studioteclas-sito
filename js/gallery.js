// Vista a schermo intero delle foto di pictures.html.
// Senza JavaScript ogni miniatura resta un link alla foto grande.
(function () {
  var links = [].slice.call(document.querySelectorAll(".pictures a"));
  var root = document.documentElement;
  var current = 0, touch = null;

  function icon(path) {
    return '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="' + path + '"/></svg>';
  }
  var box = document.createElement("dialog");
  if (!box.showModal) return;
  box.className = "viewer";
  box.setAttribute("aria-modal", "true");
  box.innerHTML =
    '<div class="viewer-photo" aria-live="polite"></div>' +
    '<button type="button" class="viewer-prev" aria-label="Previous picture">' + icon("M15 4l-8 8 8 8") + "</button>" +
    '<button type="button" class="viewer-next" aria-label="Next picture">' + icon("M9 4l8 8-8 8") + "</button>" +
    '<button type="button" class="viewer-close" aria-label="Close">' + icon("M5 5l14 14M19 5L5 19") + "</button>" +
    '<p class="viewer-count"></p>';
  document.body.appendChild(box);
  var stage = box.querySelector(".viewer-photo"), count = box.querySelector(".viewer-count");
  var buttons = [].slice.call(box.querySelectorAll("button"));

  function at(i) { return (i + links.length) % links.length; }

  // La versione piu' grande fra quelle della miniatura: 1600 px, 2400 solo su schermi larghi.
  function source(i) {
    var limit = innerWidth > 1600 ? 2400 : 1600;
    return links[i].querySelector("source").srcset.split(",").map(function (s) {
      var p = s.trim().split(" ");
      return { url: p[0], w: parseInt(p[1], 10) };
    }).filter(function (s) { return s.w <= limit; }).sort(function (a, b) { return b.w - a.w; })[0].url;
  }

  function show(i) {
    current = at(i);
    var thumb = links[current].querySelector("img"), img = new Image();
    img.alt = thumb.alt;
    img.width = thumb.getAttribute("width");
    img.height = thumb.getAttribute("height");
    img.style.setProperty("--ratio", img.width / img.height);
    img.onload = function () { img.className = "ready"; };
    img.src = source(current);
    stage.replaceChildren(img);
    box.setAttribute("aria-label", thumb.alt);
    count.textContent = current + 1 + " / " + links.length;
    new Image().src = source(at(current - 1));
    new Image().src = source(at(current + 1));
  }

  links.forEach(function (link, i) {
    link.setAttribute("aria-haspopup", "dialog");
    link.addEventListener("click", function (e) {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      show(i);
      // Pagina ferma sotto la vista, senza spostarsi se la barra di scorrimento sparisce.
      root.style.paddingRight = innerWidth - root.clientWidth + "px";
      root.style.overflow = "hidden";
      box.showModal();
      buttons[2].focus();
    });
  });

  box.addEventListener("close", function () {
    root.style.overflow = root.style.paddingRight = "";
    stage.replaceChildren();
    links[current].focus();
  });

  box.addEventListener("click", function (e) {
    var button = e.target.closest("button");
    if (button === buttons[0]) show(current - 1);
    else if (button === buttons[1]) show(current + 1);
    else if (button || e.target.tagName !== "IMG") box.close();
  });

  box.addEventListener("keydown", function (e) {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.key === "ArrowLeft") { e.preventDefault(); show(current - 1); }
    else if (e.key === "ArrowRight") { e.preventDefault(); show(current + 1); }
    else if (e.key === "Tab") {
      e.preventDefault();
      var n = buttons.indexOf(document.activeElement) + (e.shiftKey ? -1 : 1);
      buttons[(n + buttons.length) % buttons.length].focus();
    }
  });

  // Dito: orizzontale cambia foto; con due dita o con la pagina ingrandita resta lo zoom del telefono.
  function zoomed() { return window.visualViewport && visualViewport.scale > 1.01; }
  box.addEventListener("touchstart", function (e) {
    touch = e.touches.length === 1 && !zoomed() ? { x: e.touches[0].clientX, y: e.touches[0].clientY } : null;
  }, { passive: true });
  box.addEventListener("touchmove", function (e) {
    if (touch && e.touches.length === 1) e.preventDefault();
  }, { passive: false });
  box.addEventListener("touchend", function (e) {
    if (!touch) return;
    var dx = e.changedTouches[0].clientX - touch.x, dy = e.changedTouches[0].clientY - touch.y;
    touch = null;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) {
      e.preventDefault(); // niente clic sullo sfondo dopo lo scorrimento
      show(current + (dx < 0 ? 1 : -1));
    }
  });
})();
