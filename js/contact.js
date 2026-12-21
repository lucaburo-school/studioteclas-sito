// Numeri di telefono: il link tel: diventa un pulsante con un piccolo
// menu "Call" / "WhatsApp". Senza JavaScript resta il link tel:.
(function () {
  var open = null;

  function close(focus) {
    if (!open) return;
    open.button.setAttribute("aria-expanded", "false");
    open.menu.hidden = true;
    if (focus) open.button.focus();
    open = null;
  }

  function items(menu) {
    return [].slice.call(menu.querySelectorAll("a"));
  }

  document.querySelectorAll(".tel").forEach(function (box, n) {
    var link = box.querySelector("a");
    var digits = link.getAttribute("href").replace(/\D/g, "");
    var button = document.createElement("button");
    var menu = document.createElement("ul");

    button.type = "button";
    button.innerHTML = link.innerHTML;
    button.setAttribute("aria-expanded", "false");
    button.setAttribute("aria-controls", "tel-menu-" + n);

    menu.id = "tel-menu-" + n;
    menu.className = "tel-menu";
    menu.hidden = true;
    menu.innerHTML =
      '<li><a href="tel:+' + digits + '">Call</a></li>' +
      '<li><a href="https://wa.me/' + digits + '" target="_blank" rel="noopener">WhatsApp</a></li>';

    box.replaceChild(button, link);
    box.appendChild(menu);

    var self = { button: button, menu: menu };

    button.addEventListener("click", function () {
      var was = open === self;
      close(false);
      if (was) return;
      button.setAttribute("aria-expanded", "true");
      menu.hidden = false;
      open = self;
    });

    button.addEventListener("keydown", function (e) {
      if (e.key === "ArrowDown" && open === self) {
        e.preventDefault();
        items(menu)[0].focus();
      }
    });

    menu.addEventListener("keydown", function (e) {
      var list = items(menu), i = list.indexOf(document.activeElement);
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        e.preventDefault();
        i = (i + (e.key === "ArrowDown" ? 1 : list.length - 1)) % list.length;
        list[i].focus();
      }
    });

    menu.addEventListener("click", function (e) {
      if (e.target.closest("a")) close(false);
    });

    // Il focus esce dal numero e dal menu: si chiude.
    box.addEventListener("focusout", function (e) {
      if (open === self && e.relatedTarget && !box.contains(e.relatedTarget)) close(false);
    });
  });

  document.addEventListener("click", function (e) {
    if (open && !open.button.parentNode.contains(e.target)) close(false);
  });

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && open) close(true);
  });
})();
