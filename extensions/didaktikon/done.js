/* =============================================================================
   Erledigte Übungen – `skr.ext.didaktikon.done` (#579)
   -----------------------------------------------------------------------------
   Für die Übung (exercise.js) und die Materialübersicht der Startseite (materials.js); beide
   laden diese Datei vor ihrem eigenen Skript. So sehen beide denselben Stand: Wer eine Übung
   auf ihrer Seite als erledigt speichert, sieht sie in der Materialübersicht abgehakt, und
   umgekehrt.

   DER STAND BLEIBT IM BROWSER, je Übungsseite – über `skr.storage` des Skriptoriums, unter
   dem Bereich der Unterlage: Zwei Unterlagen unter derselben Adresse teilen nichts.
   Schlüssel ist der Pfad der Übungsseite (`skr-didaktikon:done:«pfad»`), ohne ein
   abschließendes `index.html`; so übersteht er jeden neuen Bau, der die Übung an ihrem Ort
   lässt. Ohne dauerhaften Speicher gilt er bis zum Neuladen.

     done.path(href)        der Pfad hinter einem Verweis der Seite (ohne Argument: dieser Seite)
     done.get(pfad)         erledigt?
     done.set(pfad, wert)   speichern oder löschen
     done.icon(name)        Symbol als SVG: `check` oder `undo`

   ZWEIMAL GELADEN, EINMAL ANGEMELDET – wie payload.js.
   ============================================================================= */
(function () {
  "use strict";
  var ext = window.skr && window.skr.ext;
  if (!ext || (ext.didaktikon && "done" in ext.didaktikon)) { return; }

  var PREFIX = "skr-didaktikon:done:";
  var SVG = "http://www.w3.org/2000/svg";
  var ICONS = {
    check: ["M20 6 9 17l-5-5"],
    undo: ["M9 14 4 9l5-5", "M4 9h10.5a5.5 5.5 0 0 1 0 11H11"],
  };

  function path(href) {
    var p;
    try { p = new URL(href === undefined ? location.href : href, location.href).pathname; }
    catch (e) { p = location.pathname; }
    return p.replace(/\/index\.html$/, "/");
  }

  function get(pfad) { return window.skr.storage.get(PREFIX + pfad) === true; }

  function set(pfad, wert) {
    if (wert) { window.skr.storage.set(PREFIX + pfad, true); }
    else { window.skr.storage.remove(PREFIX + pfad); }
  }

  function icon(name, klasse) {
    var svg = document.createElementNS(SVG, "svg");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("aria-hidden", "true");
    svg.setAttribute("focusable", "false");
    svg.setAttribute("class", klasse || "skr-didaktikon-done-icon");
    ICONS[name].forEach(function (d) {
      var p = document.createElementNS(SVG, "path");
      p.setAttribute("d", d);
      svg.appendChild(p);
    });
    return svg;
  }

  ext.register("didaktikon", function () {
    return { done: { path: path, get: get, set: set, icon: icon } };
  });
})();
