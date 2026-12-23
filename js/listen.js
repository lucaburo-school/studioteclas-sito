// Dischi con almeno un portale: passando col mouse compare "Listen",
// clic o tocco aprono la tendina. Senza JavaScript l'elenco resta testo.
(function () {
  var portals = [
    ["qobuz", "Qobuz", "https://open.qobuz.com/album/"],
    ["apple", "Apple Music", "https://music.apple.com/album/"],
    ["youtube", "YouTube", "https://www.youtube.com/playlist?list="],
    ["spotify", "Spotify", "https://open.spotify.com/album/"]
  ];
  var root = document.querySelector("#recordings");
  if (!root) return;
  root.style.position = "relative";

  // Un solo "Listen" e una sola tendina, fuori dalle colonne: dentro si spezzerebbero.
  var cue = document.createElement("span");
  cue.className = "cue";
  cue.textContent = "Listen";
  cue.setAttribute("aria-hidden", "true");
  var menu = document.createElement("ul");
  menu.className = "listen-menu";
  menu.id = "listen-menu";
  menu.hidden = true;
  root.appendChild(cue);
  root.appendChild(menu);

  var open = null;

  function links() { return [].slice.call(menu.querySelectorAll("a")); }

  // "Listen" dopo l'ultima parola; se la riga è piena sporge nello spazio
  // fra le colonne e sfuma sopra l'ultimo nome, finché il mouse resta lì.
  function placeCue(li) {
    var range = document.createRange();
    range.selectNodeContents(li);
    var rects = range.getClientRects(), last = rects[rects.length - 1];
    var box = root.getBoundingClientRect(), col = li.getBoundingClientRect();
    cue.style.font = getComputedStyle(li).font;
    cue.style.lineHeight = last.height + "px";
    cue.classList.remove("over");
    var left = last.right, limit = col.right + 14;
    if (left + cue.offsetWidth > limit) {
      cue.classList.add("over");
      left = limit - cue.offsetWidth;
    }
    cue.style.left = left - box.left - root.clientLeft + "px";
    cue.style.top = last.top - box.top - root.clientTop + "px";
    cue.classList.add("on");
  }

  function close(focus) {
    if (!open) return;
    var was = open;
    open = null;
    was.li.classList.remove("open");
    was.button.setAttribute("aria-expanded", "false");
    menu.hidden = true;
    if (focus) was.button.focus();
  }

  function show(li, button, keyboard) {
    var same = open && open.li === li;
    close(false);
    cue.classList.remove("on");
    if (same) return;
    menu.innerHTML = portals.filter(function (p) { return li.dataset[p[0]]; }).map(function (p) {
      return '<li><a href="' + p[2] + li.dataset[p[0]] + '" target="_blank" rel="noopener">' + p[1] + "</a></li>";
    }).join("");
    menu.setAttribute("aria-label", "Listen: " + button.textContent);
    menu.hidden = false;
    var box = root.getBoundingClientRect(), r = li.getBoundingClientRect();
    menu.style.left = Math.min(r.left - box.left, box.width - menu.offsetWidth) + "px";
    var below = r.bottom + 4, h = menu.offsetHeight;
    var up = below + h > innerHeight && r.top - h - 4 > 60;
    menu.style.top = (up ? r.top - h - 4 : below) - box.top - root.clientTop + "px";
    li.classList.add("open");
    button.setAttribute("aria-expanded", "true");
    open = { li: li, button: button };
    if (keyboard) links()[0].focus();
  }

  root.querySelectorAll(".label li").forEach(function (li) {
    if (!portals.some(function (p) { return li.dataset[p[0]]; })) return;
    var title = li.firstChild, button = document.createElement("span");
    button.setAttribute("role", "button");
    button.tabIndex = 0;
    button.setAttribute("aria-expanded", "false");
    button.setAttribute("aria-controls", menu.id);
    li.insertBefore(button, title);
    button.appendChild(title);
    li.classList.add("listen");

    li.addEventListener("click", function () { show(li, button, false); });
    button.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " " || e.key === "ArrowDown") {
        e.preventDefault();
        show(li, button, true);
      }
    });
    button.addEventListener("focus", function () {
      if (!open && button.matches(":focus-visible")) placeCue(li);
    });
    button.addEventListener("blur", function () { if (!open) cue.classList.remove("on"); });
    li.addEventListener("mouseenter", function () {
      if (!open && matchMedia("(hover:hover)").matches) placeCue(li);
    });
    li.addEventListener("mouseleave", function () { if (!open) cue.classList.remove("on"); });
  });

  menu.addEventListener("keydown", function (e) {
    var list = links(), i = list.indexOf(document.activeElement);
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      list[(i + (e.key === "ArrowDown" ? 1 : list.length - 1)) % list.length].focus();
    } else if (e.key === "Tab") {
      e.preventDefault();
      close(true);
    }
  });
  menu.addEventListener("click", function (e) { if (e.target.closest("a")) close(false); });
  document.addEventListener("click", function (e) {
    if (open && !open.li.contains(e.target) && !menu.contains(e.target)) close(false);
  });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && open) close(true); });
  window.addEventListener("resize", function () { close(false); });
})();
