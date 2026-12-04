/* =============================================================================
   Übergangslösung (ABWEICHUNGEN.md, A-040): Begriffe zum Zuordnen und eine Skala für die
   Tabelle zum Ausfüllen der Erweiterung Didaktikon (`skr-didaktikon-fill-table`), bis
   didaktikon#580 das im Baustein selbst anbietet.

   Die Hülle nennt die Spalten über ihren Kopf und die Werte mit `;` getrennt:

     data-terms-column="Spezifikation"      data-terms="Batch;CDI;Data;…"
     data-choices-column="Kleinstes Profil" data-choices="Core Profile;Web Profile;Platform"
     data-choices-short="C;W;P"

   Das Skript arbeitet nur auf dem, was der Baustein in die Seite setzt – Tabelle,
   Eingabefelder, „Eingaben löschen“ –, nicht auf seinem Speicher: Jeder Wert geht als
   Eingabe (`input`) in das Feld des Bausteins, gespeichert wird er von ihm. Deshalb bleibt
   auch Kopieren und Einfügen (fill-table-share, A-039) wirksam.

   - BEGRIFFE: Über der Tabelle stehen sie als Schlagwörter. Ziehen in ein Feld der
     Begriffsspalte setzt den Begriff dort ein. Ohne Maus: Begriff anklicken (bzw. mit Enter
     oder Leertaste wählen), dann das Feld anklicken oder darin Enter drücken; Escape bricht
     ab. Ein Begriff steht höchstens in einer Zeile – setzt man ihn woanders ein, wandert er.
     Vergebene Begriffe erscheinen abgeblendet. Die Felder sind schreibgeschützt: Ein Klick
     auf ein gefülltes Feld nimmt seinen Begriff auf, Entf bzw. Rücktaste entfernt ihn.
   - SKALA: Die Felder der Auswahlspalte werden Skalen mit einem Strich je Wert
     (`data-choices-short` gibt die Kurznamen, sonst der erste Buchstabe). Die Werte sind
     ineinander enthalten wie die Profile: markiert ist der gewählte und alle rechts davon.
     Das Feld des Bausteins bleibt verborgen daneben und trägt den Wert.
   - AUFLÖSEN: Steht in der Hülle ein Block nur für Trainer:innen mit der Lösung als
     Markdown-Tabelle (`…__loesung`), setzt das Skript einen Knopf „Auflösen“ über die Tabelle.
   - ABLEGEN nur in der Begriffsspalte: Der Begriff reist unter einem eigenen Datentyp, nicht
     als Text; überall sonst lehnt die Seite ihn ab.
   ============================================================================= */
(function () {
  "use strict";

  var ctx = null;
  window.skr.ext.register("fillTableChoices", function (c) { ctx = c; return {}; });
  function T(schluessel, werte) { return ctx.text(schluessel, werte); }

  var HUELLE = "skr-fill-table-choices-tabelle";
  var TABELLE = "skr-didaktikon-fill-table";
  var DATENTYP = "application/x-fill-table-choices";

  function element(tag, klasse, text) {
    var el = document.createElement(tag);
    if (klasse) { el.setAttribute("class", klasse); }
    if (text !== undefined) { el.textContent = String(text); }
    return el;
  }

  function liste(text) {
    return String(text || "").split(";").map(function (s) { return s.trim(); }).filter(Boolean);
  }

  /* Ein Wert geht wie eine Eingabe ins Feld des Bausteins – der speichert ihn. */
  function setzen(feld, wert) {
    if (feld.value === wert) { return; }
    feld.value = wert;
    feld.dispatchEvent(new Event("input", { bubbles: true }));
  }

  /* Die Felder einer Spalte, je mit der Beschriftung ihrer Zeile – über den Spaltenkopf. */
  function spalte(tabelle, kopf) {
    var koepfe = Array.prototype.map.call(tabelle.querySelectorAll("thead th"), function (th) {
      return th.textContent.trim();
    });
    var index = koepfe.indexOf(kopf);
    if (index < 0) { return []; }
    return Array.prototype.map.call(tabelle.querySelectorAll("tbody tr"), function (tr) {
      var zelle = tr.children[index];
      var feld = zelle && zelle.querySelector("input");
      var th = tr.querySelector("th");
      return feld ? { zelle: zelle, feld: feld, zeile: th ? th.textContent.trim() : "" } : null;
    }).filter(Boolean);
  }

  /* --- Skala ------------------------------------------------------------------------- */

  /* Je Feld eine Skala mit einem Strich je Wert (Kurzname darüber). Die Werte sind
     ineinander enthalten wie die Profile: Gewählt ist ein Wert, markiert sind er und alle
     rechts davon – P nur P, W dann W und P, C alles. Für Screenreader eine Gruppe von
     Optionen (`radiogroup`), mit Pfeiltasten bedienbar; ein zweiter Klick auf den gewählten
     Wert hebt die Wahl auf. Das Feld des Bausteins bleibt verborgen daneben und trägt den Wert. */
  function skala(tabelle, kopf, werte, kurz) {
    var alle = spalte(tabelle, kopf).map(function (z) {
      var gruppe = element("div", HUELLE + "__scale");
      gruppe.setAttribute("role", "radiogroup");
      gruppe.style.setProperty("--stufen", String(werte.length));
      gruppe.setAttribute("aria-label", z.feld.getAttribute("aria-label") || z.zeile);

      /* Schaltflächen mit der Rolle „radio“, keine Optionsfelder: Die Felder einer Zeile
         (`input`) liest fill-table-share für den Export – dort steht nur das des Bausteins. */
      var stufen = werte.map(function (wert, i) {
        var stufe = element("button", HUELLE + "__step");
        stufe.type = "button";
        stufe.setAttribute("role", "radio");
        stufe.setAttribute("aria-label", wert);
        stufe.title = wert;
        stufe.appendChild(element("span", HUELLE + "__tick"));
        stufe.appendChild(element("span", HUELLE + "__mark", kurz[i] || wert.charAt(0)));
        /* Ein zweiter Klick auf den gewählten Wert hebt die Wahl auf. */
        stufe.addEventListener("click", function () {
          setzen(z.feld, z.feld.value === wert ? "" : wert);
          abgleichen();
        });
        stufe.addEventListener("keydown", function (e) {
          var ziel = { ArrowRight: i + 1, ArrowDown: i + 1, ArrowLeft: i - 1, ArrowUp: i - 1, Home: 0, End: werte.length - 1 }[e.key];
          if (ziel === undefined) { return; }
          e.preventDefault();
          ziel = (ziel + werte.length) % werte.length;
          setzen(z.feld, werte[ziel]);
          abgleichen();
          stufen[ziel].focus();
        });
        gruppe.appendChild(stufe);
        return stufe;
      });

      /* Ein Wert, den die Skala nicht kennt (eingefügt), bleibt im Feld; die Skala zeigt dann
         nichts gewählt. Fokus per Tab: die gewählte Stufe, sonst die erste. */
      function abgleichen() {
        var index = werte.indexOf(z.feld.value.trim());
        stufen.forEach(function (stufe, i) {
          stufe.setAttribute("aria-checked", String(i === index));
          stufe.tabIndex = i === (index >= 0 ? index : 0) ? 0 : -1;
          stufe.classList.toggle(HUELLE + "__step--on", index >= 0 && i >= index);
          stufe.classList.toggle(HUELLE + "__step--chosen", i === index);
        });
      }
      abgleichen();
      z.feld.addEventListener("input", abgleichen);
      z.feld.hidden = true;
      z.zelle.classList.add(HUELLE + "__scale-cell");
      z.zelle.appendChild(gruppe);
      return abgleichen;
    });
    return function () { alle.forEach(function (f) { f(); }); };
  }

  /* --- Begriffe ----------------------------------------------------------------------- */

  function begriffe(huelle, baustein, tabelle, kopf, werte) {
    var felder = spalte(tabelle, kopf);
    if (!felder.length) { return function () {}; }

    var bereich = element("div", HUELLE + "__terms");
    bereich.setAttribute("role", "group");
    bereich.setAttribute("aria-label", T("terms"));
    var hinweis = element("p", HUELLE + "__hint", T("termsHint", { column: kopf }));
    hinweis.id = (baustein.id || "fill-table") + "-terms-hint";
    var status = element("p", HUELLE + "__status");
    status.setAttribute("role", "status");
    function melden(text) { status.textContent = text; }

    var gewaehlt = null;
    var knoepfe = werte.map(function (wert) {
      var knopf = element("button", HUELLE + "__term", wert);
      knopf.type = "button";
      knopf.draggable = true;
      knopf.setAttribute("aria-pressed", "false");
      knopf.setAttribute("aria-describedby", hinweis.id);
      knopf.addEventListener("click", function () {
        waehlen(gewaehlt === wert ? null : wert);
      });
      knopf.addEventListener("dragstart", function (e) {
        e.dataTransfer.setData(DATENTYP, wert);
        e.dataTransfer.effectAllowed = "copy";
        waehlen(null, true);
      });
      bereich.appendChild(knopf);
      return { wert: wert, knopf: knopf };
    });

    function waehlen(wert, still) {
      gewaehlt = wert;
      huelle.classList.toggle(HUELLE + "--armed", wert !== null);
      knoepfe.forEach(function (k) { k.knopf.setAttribute("aria-pressed", String(k.wert === wert)); });
      if (still) { return; }
      melden(wert !== null ? T("armed", { term: wert, column: kopf }) : T("cancelled"));
    }

    /* Vergebene Begriffe abblenden – nach jeder Eingabe, auch beim Einfügen und Löschen. */
    function abgleichen() {
      var vergeben = felder.map(function (z) { return z.feld.value.trim(); });
      knoepfe.forEach(function (k) {
        var ist = vergeben.indexOf(k.wert) >= 0;
        k.knopf.classList.toggle(HUELLE + "__term--used", ist);
        k.knopf.setAttribute("aria-label", ist ? T("used", { term: k.wert }) : k.wert);
      });
    }

    /* Einsetzen: Der Begriff wandert, wenn er schon in einer anderen Zeile steht. */
    function einsetzen(ziel, wert) {
      felder.forEach(function (z) { if (z !== ziel && z.feld.value.trim() === wert) { setzen(z.feld, ""); } });
      setzen(ziel.feld, wert);
      abgleichen();
      melden(T("placed", { term: wert, row: ziel.zeile }));
    }

    felder.forEach(function (z) {
      z.zelle.classList.add(HUELLE + "__target");
      /* Kein Tippen: Das Feld nimmt nur Begriffe an. Lesbar und fokussierbar bleibt es. */
      z.feld.readOnly = true;
      z.feld.setAttribute("aria-description", T("targetHint"));
      z.feld.addEventListener("input", abgleichen);
      z.zelle.addEventListener("dragover", function (e) {
        if (!istBegriff(e)) { return; }
        e.preventDefault();
        e.dataTransfer.dropEffect = "copy";
        z.zelle.classList.add(HUELLE + "__target--over");
      });
      z.zelle.addEventListener("dragleave", function () { z.zelle.classList.remove(HUELLE + "__target--over"); });
      z.zelle.addEventListener("drop", function (e) {
        var wert = e.dataTransfer.getData(DATENTYP);
        z.zelle.classList.remove(HUELLE + "__target--over");
        if (!wert) { return; }
        e.preventDefault();
        einsetzen(z, wert);
      });
      /* Klick: einen gewählten Begriff einsetzen – sonst den Begriff im Feld aufnehmen, um
         ihn mit dem nächsten Klick in eine andere Zeile zu setzen. */
      z.feld.addEventListener("click", function () {
        if (gewaehlt !== null) { einsetzen(z, gewaehlt); waehlen(null, true); return; }
        var wert = z.feld.value.trim();
        if (wert && werte.indexOf(wert) >= 0) { waehlen(wert); }
      });
      z.feld.addEventListener("keydown", function (e) {
        if (e.key === "Delete" || e.key === "Backspace") {
          e.preventDefault();
          if (z.feld.value) { setzen(z.feld, ""); abgleichen(); melden(T("removed", { row: z.zeile })); }
          return;
        }
        if (gewaehlt === null) { return; }
        if (e.key === "Enter") { e.preventDefault(); einsetzen(z, gewaehlt); waehlen(null, true); }
        else if (e.key === "Escape") { waehlen(null); }
      });
    });
    bereich.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && gewaehlt !== null) { waehlen(null); }
    });

    /* Jeder Begriff ganz sichtbar: Die Felder der Spalte sind mindestens so breit wie der
       längste – gemessen in der Schrift des Felds, samt Innenabstand und Rahmen. */
    var stil = window.getComputedStyle(felder[0].feld);
    var leinwand = document.createElement("canvas").getContext("2d");
    leinwand.font = stil.font || (stil.fontSize + " " + stil.fontFamily);
    var breite = werte.reduce(function (max, w) { return Math.max(max, leinwand.measureText(w).width); }, 0);
    var rand = ["paddingLeft", "paddingRight", "borderLeftWidth", "borderRightWidth"].reduce(function (summe, k) {
      return summe + (parseFloat(stil[k]) || 0);
    }, 0);
    felder.forEach(function (z) { z.feld.style.minWidth = Math.ceil(breite + rand + 2) + "px"; });

    /* Die Begriffe stehen über der Tabelle – vor dem Kind des Bausteins, das sie enthält. */
    var anker = tabelle;
    while (anker.parentNode && anker.parentNode !== baustein) { anker = anker.parentNode; }
    baustein.insertBefore(hinweis, anker);
    baustein.insertBefore(bereich, hinweis);
    baustein.insertBefore(status, anker);
    abgleichen();
    return abgleichen;
  }

  /* Ein Begriff landet nur in einem Feld der Begriffsspalte – überall sonst (andere Spalten,
     Suchfeld, Adresszeile) lehnt die Seite ihn ab. Die Ziele setzen ihr eigenes Ablegen. */
  function istBegriff(e) {
    return e.dataTransfer && Array.prototype.indexOf.call(e.dataTransfer.types, DATENTYP) >= 0;
  }
  document.addEventListener("dragover", function (e) {
    if (istBegriff(e) && !e.defaultPrevented) { e.dataTransfer.dropEffect = "none"; }
  });
  document.addEventListener("drop", function (e) {
    if (istBegriff(e) && !(e.target.closest && e.target.closest("." + HUELLE + "__target"))) { e.preventDefault(); }
  }, true);

  /* --- Auflösen (nur Trainer:innen) ---------------------------------------------------- */

  /* Die Lösung steht als Markdown-Tabelle in einem Block nur für Trainer:innen in der Hülle:
     `<div class="…__loesung" data-skr-audiences="trainer" markdown="1">`. Im Bau für
     Lernende fehlt er – und damit der Knopf. Mit Skript ist der Block verborgen; der Knopf
     trägt die Werte über die Felder des Bausteins ein, Zeile für Zeile nach Beschriftung,
     Spalte für Spalte nach Kopf. Ohne Skript steht die Lösung sichtbar da. */
  function aufloesen(huelle, baustein, tabelle) {
    var block = huelle.querySelector("." + HUELLE + "__loesung");
    var quelle = block && block.querySelector("table");
    if (!quelle) { return; }
    var koepfe = Array.prototype.map.call(quelle.querySelectorAll("thead th"), function (th) { return th.textContent.trim(); });
    var loesung = {};
    quelle.querySelectorAll("tbody tr").forEach(function (tr) {
      var zellen = Array.prototype.map.call(tr.children, function (td) { return td.textContent.trim(); });
      loesung[zellen[0]] = zellen;
    });
    block.hidden = true;

    var zielKoepfe = Array.prototype.map.call(tabelle.querySelectorAll("thead th"), function (th) { return th.textContent.trim(); });
    var knopf = element("button", HUELLE + "__solve", T("solve"));
    knopf.type = "button";
    knopf.title = T("solveTitle");
    var status = element("p", HUELLE + "__status");
    status.setAttribute("role", "status");
    knopf.addEventListener("click", function () {
      tabelle.querySelectorAll("tbody tr").forEach(function (tr) {
        var th = tr.querySelector("th");
        var zeile = th && loesung[th.textContent.trim()];
        if (!zeile) { return; }
        Array.prototype.forEach.call(tr.children, function (zelle, i) {
          var feld = zelle.querySelector("input." + TABELLE + "__input");
          var spalte = koepfe.indexOf(zielKoepfe[i]);
          if (feld && spalte >= 0) { setzen(feld, zeile[spalte] || ""); }
        });
      });
      status.textContent = T("solved");
    });
    /* In die Leiste von fill-table-share (Kopieren, Papierkorb), wenn es sie gibt – sie
       entsteht im selben `ready`, deshalb erst danach. Sonst eine eigene Leiste. */
    window.setTimeout(function () {
      var leiste = baustein.querySelector(".skr-fill-table-share-tabelle__tools");
      if (leiste) {
        leiste.insertBefore(status, leiste.firstChild);
        leiste.insertBefore(knopf, leiste.firstChild);
        return;
      }
      leiste = element("div", HUELLE + "__solve-bar");
      leiste.appendChild(knopf);
      leiste.appendChild(status);
      var anker = tabelle;
      while (anker.parentNode && anker.parentNode !== baustein) { anker = anker.parentNode; }
      baustein.insertBefore(leiste, anker);
    }, 0);
  }

  function ausstatten(huelle) {
    var baustein = huelle.querySelector("." + TABELLE);
    var tabelle = baustein && baustein.querySelector("table");
    if (!tabelle) { return; }
    var nachziehen = [];
    var d = huelle.dataset;
    if (d.choicesColumn && d.choices) { nachziehen.push(skala(tabelle, d.choicesColumn, liste(d.choices), liste(d.choicesShort))); }
    if (d.termsColumn && d.terms) { nachziehen.push(begriffe(huelle, baustein, tabelle, d.termsColumn, liste(d.terms))); }

    aufloesen(huelle, baustein, tabelle);

    /* „Eingaben löschen“ des Bausteins leert die Felder ohne Ereignis – danach abgleichen. */
    var leeren = baustein.querySelector("." + TABELLE + "__clear");
    if (leeren) {
      leeren.addEventListener("click", function () { nachziehen.forEach(function (f) { f(); }); });
    }
  }

  /* Nach dem Baustein des Didaktikons: Erst dann gibt es Tabelle und Felder. */
  window.skr.ready(function () {
    document.querySelectorAll("." + HUELLE).forEach(ausstatten);
  });
})();
