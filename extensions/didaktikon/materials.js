/* =============================================================================
   Materialübersicht – Baustein `skr-didaktikon-materials` der Erweiterung Didaktikon (#579)
   -----------------------------------------------------------------------------
   Gehört zu `materials.css`. Das Skriptorium lädt beides auf jeder Seite, deren Inhalt das
   Merkmal `skr-didaktikon-materials` enthält (extension.yml), dazu vorher done.js.

   DAS SKRIPT ERWEITERT NUR DIE ÜBERSICHT DER STARTSEITE: die Hülle
   `skr-didaktikon-materials__overview`, die das Layout `training` um die Gruppen setzt
   (slots/training/content.after.mjs). Ein Themenblock, den jemand von Hand schreibt, bleibt,
   wie er ist.

   - KLAPPEN: Die Überschrift jeder Gruppe wird ein Knopf mit `aria-expanded`; anfangs sind
     alle Gruppen zu. Zeigt die Adresse auf eine Gruppe oder etwas darin (`#…`, auch aus dem
     Inhaltsverzeichnis), geht sie auf.
   - SUCHEN: Ein Suchfeld über den Gruppen zeigt nur Einträge, deren Titel den Begriff
     enthält; Spalten und Gruppen ohne Treffer treten zurück, Gruppen mit Treffern gehen auf.
     Ist das Feld leer, steht jede Gruppe wieder so da wie vor der Suche. Die Zahl der
     Treffer geht an Screenreader (Live-Region).
   - IN DER ADRESSE: Offene Gruppen und Suchbegriff stehen über `skr.state` des Skriptoriums
     im Fragment (`#/?open=grundlagen&search=wurz`) – Neuladen und ein geteilter Verweis
     zeigen dieselbe Übersicht. Die Gruppen melden sich mit der ID ihrer Überschrift an.
   - ERLEDIGT: Hinter jeder Übung (Spalte `…__col--exercises`) ein grüner Haken, wenn sie
     erledigt ist. Beim Überfahren oder mit dem Fokus im Eintrag erscheint ein Knopf „Als
     erledigt markieren“ bzw. „Als offen markieren“. Den Stand hält done.js, je Übungsseite –
     derselbe, den die Übung selbst zeigt und setzt. Unter dem Suchfeld steht „x von y
     erledigt“, daneben „Alle als offen markieren“ – nur, wenn etwas erledigt ist, und es fragt
     vorher nach.

   OHNE JAVASCRIPT bleibt die Übersicht, wie der Bau sie schreibt: alle Gruppen offen, kein
   Suchfeld, keine Marken. Im Druck stehen alle Gruppen offen (materials.css).
   ============================================================================= */
(function () {
  "use strict";

  /* DIE TEXTE KOMMEN AUS DER ERWEITERUNG (texts/«sprache».yml) – über `ctx.text` in der
     Sprache der Seite; ein Theme darf sie ändern. */
  var ctx = null;
  window.skr.ext.register("didaktikon", function (c) { ctx = c; return {}; });
  function T(schluessel, werte) { return ctx.text(schluessel, werte); }

  var KLASSE = "skr-didaktikon-materials";
  var ZU = KLASSE + "__topic--closed";
  var ERLEDIGT = KLASSE + "__item--done";

  function element(tag, klasse, text) {
    var el = document.createElement(tag);
    if (klasse) { el.setAttribute("class", klasse); }
    if (text !== undefined) { el.textContent = String(text); }
    return el;
  }

  function liste(knoten) { return Array.prototype.slice.call(knoten); }

  /* Für den Vergleich: klein, Leerraum zusammengefasst. */
  function glatt(text) { return String(text).replace(/\s+/g, " ").trim().toLowerCase(); }

  function aufbauen(uebersicht, index) {
    var done = window.skr.ext.didaktikon && window.skr.ext.didaktikon.done;
    var zustand = window.skr.state;

    /* --- Gruppen und Einträge --------------------------------------------------------- */

    var gruppen = liste(uebersicht.querySelectorAll("." + KLASSE + "__topic")).map(function (thema) {
      var kopf = thema.querySelector("h3");
      if (!kopf) { return null; }
      var knopf = element("button", KLASSE + "__toggle");
      knopf.setAttribute("type", "button");
      /* Der Text der Überschrift wandert in den Knopf; ein Anker daneben bleibt außerhalb –
         ein Verweis in einem Knopf wäre nicht bedienbar. */
      liste(kopf.childNodes).forEach(function (kind) {
        if (kind.tagName !== "A") { knopf.appendChild(kind); }
      });
      kopf.insertBefore(knopf, kopf.firstChild);
      var spalten = liste(thema.querySelectorAll("." + KLASSE + "__col")).map(function (spalte) {
        return {
          el: spalte,
          uebungen: spalte.classList.contains(KLASSE + "__col--exercises"),
          eintraege: liste(spalte.querySelectorAll("li")).map(function (li) {
            return { li: li, titel: glatt(li.textContent) };
          }),
        };
      });
      /* `gewollt` ist, was jemand aufgeklappt hat – das steht in der Adresse; `offen`, was
         gerade zu sehen ist – während der Suche auch die Gruppen mit Treffern. */
      var gruppe = { id: kopf.getAttribute("id"), thema: thema, knopf: knopf, spalten: spalten, offen: false, gewollt: false };
      knopf.addEventListener("click", function () {
        zeigen(gruppe, !gruppe.offen);
        gruppe.gewollt = gruppe.offen;
        merken();
      });
      zeigen(gruppe, false);
      return gruppe;
    }).filter(Boolean);
    if (!gruppen.length) { return; }

    function zeigen(gruppe, offen) {
      gruppe.offen = offen;
      gruppe.knopf.setAttribute("aria-expanded", offen ? "true" : "false");
      gruppe.thema.classList.toggle(ZU, !offen);
    }

    function merken() { if (zustand && zustand.update) { zustand.update(); } }

    /* Zeigt die Adresse auf eine Gruppe oder etwas darin, geht sie auf. */
    function zumZiel() {
      var hash = location.hash ? location.hash.slice(1) : "";
      if (!hash || hash.charAt(0) === "/" || !document.getElementById) { return; }
      var id;
      try { id = decodeURIComponent(hash); } catch (e) { id = hash; }
      var ziel = document.getElementById(id);
      var thema = ziel && ziel.closest ? ziel.closest("." + KLASSE + "__topic") : null;
      gruppen.forEach(function (g) {
        if (g.thema === thema) { zeigen(g, true); g.gewollt = true; }
      });
    }

    /* --- Die Leiste über den Gruppen ------------------------------------------------------ */

    var leiste = element("div", KLASSE + "__tools");
    var feldId = "skr-didaktikon-materials-search" + (index ? "-" + index : "");
    var beschriftung = element("label", KLASSE + "__search-label", T("materialsSearch"));
    beschriftung.setAttribute("for", feldId);
    var feld = element("input", KLASSE + "__search");
    feld.setAttribute("type", "search");
    feld.setAttribute("id", feldId);
    feld.setAttribute("autocomplete", "off");
    var zuruecksetzen = element("button", KLASSE + "__reset", T("materialsReset"));
    zuruecksetzen.setAttribute("type", "button");
    zuruecksetzen.hidden = true;
    /* Die Live-Region steht von Anfang an da, sonst liest ein Screenreader die erste Meldung
       nicht vor. */
    var status = element("p", KLASSE + "__status");
    status.setAttribute("role", "status");
    /* Was das Abhaken ändert, hört nur ein Screenreader; zu sehen ist es am Haken und an
       „x von y erledigt“. */
    var ansage = element("p", "skr-visually-hidden " + KLASSE + "__announce");
    ansage.setAttribute("role", "status");
    /* Darunter, in eigener Zeile: wie viele Übungen erledigt sind, daneben der Knopf. Steht
       nur da, wenn die Übersicht Übungen hat (siehe zaehlen). */
    var fortschritt = element("div", KLASSE + "__progress");
    var zahl = element("span", KLASSE + "__count");
    fortschritt.hidden = true;
    fortschritt.appendChild(zahl);
    fortschritt.appendChild(zuruecksetzen);
    leiste.appendChild(beschriftung);
    leiste.appendChild(feld);
    leiste.appendChild(status);
    leiste.appendChild(fortschritt);
    leiste.appendChild(ansage);
    uebersicht.insertBefore(leiste, uebersicht.firstChild);

    /* --- Suchen ----------------------------------------------------------------------- */

    function filtern() {
      var begriff = glatt(feld.value);
      var treffer = 0;
      gruppen.forEach(function (g) {
        var inGruppe = 0;
        g.spalten.forEach(function (s) {
          var inSpalte = 0;
          s.eintraege.forEach(function (e) {
            var passt = !begriff || e.titel.indexOf(begriff) >= 0;
            e.li.hidden = !passt;
            if (passt) { inSpalte++; }
          });
          s.el.hidden = Boolean(begriff) && !inSpalte;
          inGruppe += inSpalte;
        });
        g.thema.hidden = Boolean(begriff) && !inGruppe;
        zeigen(g, begriff ? inGruppe > 0 : g.gewollt);
        treffer += inGruppe;
      });
      status.textContent = !begriff ? "" : treffer ? T("materialsHits", { count: treffer }) : T("materialsNoHits");
    }
    feld.addEventListener("input", function () { filtern(); merken(); });

    /* --- Erledigt --------------------------------------------------------------------- */

    var uebungen = [];

    function markieren(u, erledigt) {
      u.li.classList.toggle(ERLEDIGT, erledigt);
      u.marke.hidden = !erledigt;
      var text = T(erledigt ? "materialsMarkOpen" : "materialsMarkDone", { title: u.titel });
      u.knopf.setAttribute("aria-label", text);
      u.knopf.setAttribute("title", text);
      u.knopf.textContent = "";
      u.knopf.appendChild(done.icon(erledigt ? "undo" : "check", KLASSE + "__icon"));
    }

    function zaehlen() {
      var erledigt = uebungen.filter(function (u) { return done.get(u.pfad); }).length;
      fortschritt.hidden = !uebungen.length;
      zahl.textContent = T("materialsProgress", { done: erledigt, total: uebungen.length });
      zuruecksetzen.hidden = !erledigt;
    }

    if (done) {
      gruppen.forEach(function (g) {
        g.spalten.forEach(function (s) {
          if (!s.uebungen) { return; }
          s.eintraege.forEach(function (e) {
            var verweis = e.li.querySelector("a");
            var ziel = verweis && verweis.getAttribute("href");
            if (!ziel) { return; }
            var u = { li: e.li, pfad: done.path(ziel), titel: verweis.textContent.trim() };
            u.marke = element("span", KLASSE + "__badge");
            u.marke.appendChild(done.icon("check", KLASSE + "__icon"));
            u.marke.appendChild(element("span", "skr-visually-hidden", T("materialsDoneBadge")));
            u.knopf = element("button", KLASSE + "__mark");
            u.knopf.setAttribute("type", "button");
            e.li.classList.add(KLASSE + "__item");
            e.li.appendChild(u.marke);
            e.li.appendChild(u.knopf);
            u.knopf.addEventListener("click", function () {
              var erledigt = !done.get(u.pfad);
              done.set(u.pfad, erledigt);
              markieren(u, erledigt);
              zaehlen();
              ansage.textContent = T(erledigt ? "materialsMarkedDone" : "materialsMarkedOpen", { title: u.titel });
            });
            markieren(u, done.get(u.pfad));
            uebungen.push(u);
          });
        });
      });
      zaehlen();

      zuruecksetzen.addEventListener("click", function () {
        if (typeof window.confirm === "function" && !window.confirm(T("materialsResetConfirm"))) { return; }
        uebungen.forEach(function (u) { done.set(u.pfad, false); markieren(u, false); });
        zaehlen();
        ansage.textContent = T("materialsResetDone");
        feld.focus();
      });
    }

    /* --- Zustand in der Adresse -------------------------------------------------------- */

    /* Erst anmelden, dann der Sprungmarke folgen: Der Ausgangszustand ist „alles zu“. */
    if (zustand && zustand.openable && zustand.register) {
      gruppen.forEach(function (g) {
        if (!g.id) { return; }
        zustand.openable({
          id: g.id,
          isOpen: function () { return g.gewollt; },
          set: function (offen) {
            g.gewollt = offen;
            if (!glatt(feld.value)) { zeigen(g, offen); }
          },
        });
      });
      zustand.register({
        key: "search",
        read: function () { return feld.value.trim(); },
        apply: function (wert) { feld.value = wert || ""; filtern(); },
      });
    }
    zumZiel();
    if (window.addEventListener) { window.addEventListener("hashchange", zumZiel); }
  }

  liste(document.querySelectorAll("." + KLASSE + "__overview")).forEach(aufbauen);
})();
