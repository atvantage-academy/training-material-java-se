(function () {
  // Jede Auswahl (.ez-wahl) hat einen Schlüssel für die Adresse (data-ez-key), Auslöser
  // mit data-ez-wert und Teile mit data-ez-id. Ohne Skript bleiben alle Teile sichtbar;
  // das Skript zeigt je Auswahl nur den gewählten und schreibt ihn in die Adresse.
  // Auslöser, die noch kein Knopf sind (Zellen der Tabelle), macht es zu Knöpfen.

  function zuKnopf(auslöser) {
    if (auslöser.tagName === "BUTTON") return auslöser;
    const knopf = document.createElement("button");
    knopf.type = "button";
    knopf.className = "ez-zeile";
    knopf.dataset.ezWert = auslöser.dataset.ezWert;
    while (auslöser.firstChild) knopf.appendChild(auslöser.firstChild);
    auslöser.replaceWith(knopf);
    return knopf;
  }

  function wahlEinrichten(wahl) {
    const knöpfe = Array.from(wahl.querySelectorAll("[data-ez-wert]")).map(zuKnopf);
    const teile = Array.from(wahl.querySelectorAll(".ez-panel[data-ez-id]"));
    if (!knöpfe.length || !teile.length) return;
    const vorgabe = teile[0].dataset.ezId;
    const eintrag = { aktuell: vorgabe };

    function zeigen(wert) {
      if (!teile.some(function (t) { return t.dataset.ezId === wert; })) wert = vorgabe;
      eintrag.aktuell = wert;
      teile.forEach(function (t) { t.hidden = t.dataset.ezId !== wert; });
      knöpfe.forEach(function (k) { k.setAttribute("aria-pressed", String(k.dataset.ezWert === wert)); });
    }

    wahl.addEventListener("click", function (e) {
      const k = e.target.closest("button[data-ez-wert]");
      if (!k || !wahl.contains(k) || k.dataset.ezWert === eintrag.aktuell) return;
      zeigen(k.dataset.ezWert);
      if (window.skr && window.skr.state) window.skr.state.update();
    });

    zeigen(vorgabe);

    if (window.skr && window.skr.state) {
      window.skr.state.register({
        key: wahl.dataset.ezKey,
        read: function () { return eintrag.aktuell; },
        apply: function (wert) { zeigen(wert || vorgabe); }
      });
    }
  }

  function start() {
    document.body.classList.add("ez-aktiv");
    document.querySelectorAll(".ez-wahl[data-ez-key]").forEach(wahlEinrichten);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})();
