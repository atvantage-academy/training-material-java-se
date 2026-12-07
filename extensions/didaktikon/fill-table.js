/* =============================================================================
   Tabelle zum Ausfüllen – Baustein `skr-didaktikon-fill-table` (#544, #573)
   -----------------------------------------------------------------------------
   Gehört zu `fill-table.css`. Das Skriptorium lädt beides auf jeder Seite, deren Inhalt
   das Merkmal `skr-didaktikon-fill-table` enthält (extension.yml) – in jedem Layout, auch
   in einer Übung.

   DER AUTOR SCHREIBT YAML (schemas/fill-table.schema.json):

     ```skr-didaktikon-fill-table {#messung}
     caption: Laufzeit je Anzahl Threads
     columns: [Threads, Plattform-Threads (ms), Virtuelle Threads (ms)]
     rows: ["1.000", "10.000", "100.000"]
     ```

   `rows` ist eine Liste von Beschriftungen – dann trägt die erste Spalte sie – oder die
   Zahl leerer, nummerierter Zeilen. Jede übrige Zelle wird ein Eingabefeld, beschriftet mit
   Zeile und Spalte.

   SPALTENARTEN (#580): Eine Spalte ist Text (Textfelder) oder ein Objekt mit `title` und
   einer Art – `type: number | date | version | check` oder `terms` bzw. `scale`:

     columns:
       - Fähigkeit
       - {title: Spezifikation, terms: [CDI, Servlet, Persistence (JPA)]}
       - {title: Version, type: version}
       - title: Kleinstes Profil
         scale: [{value: Core Profile, short: C}, {value: Web Profile, short: W}, Platform]
         fill: end

   - ZAHL und VERSIONSNUMMER sind Textfelder, die einen unpassenden Wert markieren
     (`aria-invalid`), aber behalten; eine Zahl darf `min` und `max` haben.
   - DATUM ist ein Datumsfeld; gespeichert wird `JJJJ-MM-TT`.
   - HAKEN ist ein Kästchen zum Abhaken (`role="checkbox"`), gespeichert als „✓“.
   - BEGRIFFE stehen als Schlagwörter über der Tabelle und lassen sich in die Felder ihrer
     Spalte ziehen – oder anklicken (Enter, Leertaste) und dann ein Feld anklicken; Escape
     bricht ab. Die Felder sind schreibgeschützt, Entf bzw. Rücktaste entfernt den Begriff,
     ein Klick auf ein gefülltes Feld nimmt ihn auf. Ein Begriff steht höchstens in einer
     Zeile; vergebene erscheinen abgeblendet.
   - SKALA: eine Linie mit einem Strich je Stufe, die Stufen bauen aufeinander auf. Markiert
     sind die gewählte und nach `fill` alle davor (`start`, Vorgabe), alle danach (`end`) oder
     nur sie (`none`). Eine `radiogroup`, mit Pfeiltasten, Pos1 und Ende bedienbar.
   Gespeichert, kopiert und eingefügt wird immer der Text des Werts; ein Wert, den die Spalte
   nicht kennt, geht nicht verloren.

   DIE DATEN BLEIBEN AM ELEMENT (`skr.componentData`) – nichts daran ist vertraulich. Nach
   dem Bau steht daneben eine leere Tabelle für den Druck und die Ansicht ohne JavaScript
   (build/fill-table.mjs); dieses Skript ersetzt sie durch die Tabelle mit Eingabefeldern.

   DIE EINGABEN BLEIBEN IM BROWSER, je Seite und Tabelle – über `skr.storage` des
   Skriptoriums, unter dem Bereich der Unterlage. Ohne dauerhaften Speicher (privates
   Fenster, gesperrte Website-Daten) arbeitet die Tabelle weiter und sagt es.

   TEILEN (#573): Über der Tabelle rechts oben stehen zwei Symbolknöpfe.
   - KOPIEREN legt die ganze Tabelle – Spaltenköpfe, Zeilenbeschriftungen, Eingaben – als
     Markdown-Tabelle in die Zwischenablage; kurz danach zeigt der Knopf einen grünen Haken.
     Ohne Zwischenablage steht der Text markiert zum Kopieren von Hand unter der Tabelle.
   - DER PAPIERKORB löscht die Eingaben.
   - EINFÜGEN: Enthält der Text, der in ein Feld der Tabelle eingefügt wird, eine
     Markdown-Tabelle mit genau diesen Spaltenköpfen, füllt sie alle Zeilen, die sie nennt –
     über die Beschriftung bzw. Nummer der Zeile, auch mit leeren Zellen. Anderer Text, auch
     eine Tabelle mit anderen Spalten, landet wie gewohnt nur in dem einen Feld.
   Die Rückmeldungen gehen an Screenreader (Live-Region), sichtbar ist nur der Haken.
   ============================================================================= */
(function () {
  "use strict";

  /* DIE TEXTE KOMMEN AUS DER ERWEITERUNG (texts/«sprache».yml) – über `ctx.text` in der
     Sprache der Seite; ein Theme darf sie ändern. */
  var ctx = null;
  window.skr.ext.register("didaktikon", function (c) { ctx = c; return {}; });
  function T(schluessel, werte) { return ctx.text(schluessel, werte); }

  var KLASSE = "skr-didaktikon-fill-table";

  function element(tag, klasse, text) {
    var el = document.createElement(tag);
    if (klasse) { el.setAttribute("class", klasse); }
    if (text !== undefined) { el.textContent = String(text); }
    return el;
  }

  /* Die Beschriftung jeder Zeile: die des Autors oder ihre Nummer. */
  function zeilen(daten) {
    if (Array.isArray(daten.rows)) { return daten.rows.map(String); }
    var liste = [];
    for (var i = 1; i <= Number(daten.rows); i++) { liste.push(String(i)); }
    return liste;
  }

  /* --- Markdown ----------------------------------------------------------------------- */

  /* Leerraum am Rand weg, innen auf ein Leerzeichen – so vergleichen sich Köpfe und
     Beschriftungen, auch wenn ein Editor die Tabelle neu ausgerichtet hat. */
  function glatt(text) { return String(text).replace(/\s+/g, " ").trim(); }

  /* Eine Zelle: `\` und `|` maskiert, Zeilenumbrüche als Leerzeichen. */
  function maskieren(text) {
    return String(text).replace(/\\/g, "\\\\").replace(/\|/g, "\\|").replace(/\s*[\r\n]+\s*/g, " ").trim();
  }

  function markdownZeile(zellen) { return "| " + zellen.map(maskieren).join(" | ") + " |"; }

  function markdown(kopf, reihen) {
    var text = [markdownZeile(kopf), "| " + kopf.map(function () { return "---"; }).join(" | ") + " |"];
    reihen.forEach(function (r) { text.push(markdownZeile(r)); });
    return text.join("\n") + "\n";
  }

  /* Die Zellen einer Zeile `| a | b |`, geteilt an jedem nicht maskierten `|` – oder null. */
  function zellenAus(zeile) {
    var text = zeile.trim();
    if (text.charAt(0) !== "|") { return null; }
    var zellen = [], aktuell = "";
    for (var i = 1; i < text.length; i++) {
      var c = text.charAt(i);
      if (c === "\\" && i + 1 < text.length) { aktuell += text.charAt(++i); continue; }
      if (c === "|") { zellen.push(aktuell.trim()); aktuell = ""; continue; }
      aktuell += c;
    }
    if (aktuell.trim()) { zellen.push(aktuell.trim()); }
    return zellen;
  }

  /* Kopf und Zeilen der ersten Markdown-Tabelle im Text, ohne die Trennzeile – oder null.
     Text davor und danach (etwa eine Zeile aus dem Chat) stört nicht. */
  function markdownTabelle(text) {
    var linien = String(text || "").split(/\r?\n/);
    for (var i = 0; i + 1 < linien.length; i++) {
      var kopf = zellenAus(linien[i]);
      var trenner = zellenAus(linien[i + 1]);
      if (!kopf || !trenner || trenner.length !== kopf.length) { continue; }
      if (!trenner.every(function (z) { return /^:?-+:?$/.test(z); })) { continue; }
      var reihen = [];
      for (var j = i + 2; j < linien.length; j++) {
        var zellen = zellenAus(linien[j]);
        if (!zellen) { break; }
        reihen.push(zellen);
      }
      return { kopf: kopf, reihen: reihen };
    }
    return null;
  }

  function gleich(a, b) {
    return a.length === b.length && a.every(function (x, i) { return glatt(x) === glatt(b[i]); });
  }

  /* --- Symbolknöpfe ------------------------------------------------------------------- */

  var SVG = "http://www.w3.org/2000/svg";
  /* Umrisse wie bei Lucide (ISC): Kopieren, Haken, Papierkorb. */
  var ICONS = {
    copy: ["M8 4h10a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z", "M4 16a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2"],
    check: ["M20 6 9 17l-5-5"],
    trash: ["M3 6h18", "M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6", "M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2", "M10 11v6", "M14 11v6"]
  };

  function icon(name) {
    var svg = document.createElementNS(SVG, "svg");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("aria-hidden", "true");
    svg.setAttribute("focusable", "false");
    svg.setAttribute("class", KLASSE + "__icon");
    ICONS[name].forEach(function (d) {
      var path = document.createElementNS(SVG, "path");
      path.setAttribute("d", d);
      svg.appendChild(path);
    });
    return svg;
  }

  /* Ein Knopf nur mit Symbol: Name für Screenreader und Tooltip aus demselben Text. */
  function symbolKnopf(art, name, text) {
    var knopf = element("button", KLASSE + "__button " + KLASSE + "__" + art);
    knopf.type = "button";
    knopf.setAttribute("aria-label", text);
    knopf.setAttribute("title", text);
    knopf.appendChild(icon(name));
    return knopf;
  }

  function zeigen(knopf, name) {
    knopf.textContent = "";
    knopf.appendChild(icon(name));
  }

  /* --- Spaltenarten (#580) ------------------------------------------------------------- */

  /* Eine Spalte, wie das Skript sie braucht: Kopf, Art und was die Art dazu braucht. Text
     ist eine Spalte mit Textfeldern; ein Objekt nennt `title` und eine Art – `type`, oder
     `terms` bzw. `scale` mit ihren Werten. */
  var ARTEN = ["text", "number", "date", "version", "check"];

  function spalte(quelle) {
    if (quelle === null || typeof quelle !== "object") { return { title: String(quelle), type: "text" }; }
    var s = { title: String(quelle.title) };
    if (Array.isArray(quelle.terms)) {
      s.type = "terms";
      s.terms = quelle.terms.map(String);
    } else if (Array.isArray(quelle.scale)) {
      s.type = "scale";
      s.scale = quelle.scale.map(function (w) {
        var objekt = w !== null && typeof w === "object";
        var wert = String(objekt ? w.value : w);
        return { value: wert, short: objekt && w.short !== undefined ? String(w.short) : wert };
      });
      s.fill = quelle.fill === "end" || quelle.fill === "none" ? quelle.fill : "start";
    } else {
      s.type = ARTEN.indexOf(quelle.type) >= 0 ? quelle.type : "text";
      if (typeof quelle.min === "number") { s.min = quelle.min; }
      if (typeof quelle.max === "number") { s.max = quelle.max; }
    }
    return s;
  }

  var ZAHL = /^[+-]?\d+(?:[.,]\d+)?$/;
  var VERSION = /^v?\d+(?:\.\d+)*(?:-[0-9A-Za-z.-]+)?(?:\+[0-9A-Za-z.-]+)?$/;
  /* Was ein Haken-Feld als „nicht abgehakt“ liest, etwa aus einer eingefügten Tabelle. */
  var NEIN = /^(?:|nein|no|false|0|-|✗|✘)$/i;

  /* Ein Datum als `JJJJ-MM-TT` – aus dieser Form oder aus `T.M.JJJJ` –, sonst null. */
  function isoDatum(text) {
    var t = glatt(text), m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(t), j, mo, d;
    if (m) { j = +m[1]; mo = +m[2]; d = +m[3]; }
    else {
      m = /^(\d{1,2})\.(\d{1,2})\.(\d{4})$/.exec(t);
      if (!m) { return null; }
      j = +m[3]; mo = +m[2]; d = +m[1];
    }
    var datum = new Date(Date.UTC(j, mo - 1, d));
    if (datum.getUTCFullYear() !== j || datum.getUTCMonth() !== mo - 1 || datum.getUTCDate() !== d) { return null; }
    return j + "-" + (mo < 10 ? "0" : "") + mo + "-" + (d < 10 ? "0" : "") + d;
  }

  /* Der Hinweis zu einem Wert, der nicht zur Spalte passt – sonst "". Leer passt immer, und
     gespeichert wird auch ein unpassender Wert: Er geht nicht verloren, er wird nur markiert. */
  function hinweis(s, wert) {
    var t = glatt(wert);
    if (!t) { return ""; }
    if (s.type === "number") {
      var n = ZAHL.test(t) ? Number(t.replace(",", ".")) : NaN;
      var unten = s.min === undefined || n >= s.min, oben = s.max === undefined || n <= s.max;
      if (!isNaN(n) && unten && oben) { return ""; }
      if (s.min !== undefined && s.max !== undefined) { return T("fillTableNumberRange", { min: s.min, max: s.max }); }
      if (s.min !== undefined) { return T("fillTableNumberMin", { min: s.min }); }
      if (s.max !== undefined) { return T("fillTableNumberMax", { max: s.max }); }
      return T("fillTableNumber");
    }
    if (s.type === "date") { return isoDatum(t) ? "" : T("fillTableDate"); }
    if (s.type === "version") { return VERSION.test(t) ? "" : T("fillTableVersion"); }
    return "";
  }

  /* Ein Wert aus einer eingefügten Tabelle in der Form der Spalte: ein Begriff oder eine
     Stufe so geschrieben wie vom Autor (auch über den Kurznamen), ein Datum als `JJJJ-MM-TT`.
     Was die Spalte nicht kennt, bleibt, wie es ist. */
  function normalisieren(s, wert) {
    var t = glatt(wert), klein = t.toLowerCase();
    if (!t) { return ""; }
    if (s.type === "terms") {
      for (var i = 0; i < s.terms.length; i++) { if (glatt(s.terms[i]).toLowerCase() === klein) { return s.terms[i]; } }
    }
    if (s.type === "scale") {
      for (var j = 0; j < s.scale.length; j++) {
        if (glatt(s.scale[j].value).toLowerCase() === klein || glatt(s.scale[j].short).toLowerCase() === klein) { return s.scale[j].value; }
      }
    }
    if (s.type === "date") { return isoDatum(t) || t; }
    return t;
  }

  /* --- Zellen: je Art ein Feld mit `el` und `zeigen(wert)` ------------------------------
     `zeigen` stellt nur dar; gespeichert wird über `aendern(wert)` aus der Tabelle. */

  /* Text, Zahl, Datum, Versionsnummer: ein Eingabefeld. Zahl und Versionsnummer bleiben
     Textfelder – ein `type="number"` verwirft, was es nicht lesen kann, auch beim Einfügen.
     Ein Datum ist ein Datumsfeld; ein gespeicherter Wert, den es nicht lesen kann, steht im
     Textfeld, bis er ein Datum ist oder leer. */
  function eingabe(s, beschriftung, aendern) {
    var feld = element("input", KLASSE + "__input " + KLASSE + "__input--" + s.type);
    feld.type = s.type === "date" ? "date" : "text";
    if (s.type === "number") { feld.setAttribute("inputmode", "decimal"); }
    feld.setAttribute("aria-label", beschriftung);

    function markieren() {
      var text = hinweis(s, feld.value);
      if (text) {
        feld.setAttribute("aria-invalid", "true");
        feld.setAttribute("title", text);
      } else {
        feld.removeAttribute("aria-invalid");
        feld.removeAttribute("title");
      }
    }

    function zeigen(wert) {
      if (s.type === "date") {
        var iso = isoDatum(wert);
        feld.type = !wert || iso ? "date" : "text";
        feld.value = iso || wert;
      } else {
        feld.value = wert;
      }
      markieren();
    }

    feld.addEventListener("input", function () {
      aendern(feld.value);
      markieren();
    });
    if (s.type === "date") {
      feld.addEventListener("change", function () {
        if (feld.type !== "text") { return; }
        var iso = isoDatum(feld.value);
        if (!glatt(feld.value) || iso) {
          zeigen(iso || "");
          aendern(iso || "");
        }
      });
    }
    return { el: feld, zeigen: zeigen };
  }

  /* Haken: ein Kästchen zum Abhaken, als Schaltfläche mit `role="checkbox"`. Gespeichert wird
     „✓“; ein anderer Wert (älter gespeichert, eingefügt) bleibt und gilt als abgehakt. */
  function haken(beschriftung, aendern) {
    var knopf = element("button", KLASSE + "__check");
    knopf.type = "button";
    knopf.setAttribute("role", "checkbox");
    knopf.setAttribute("aria-label", beschriftung);
    knopf.appendChild(icon("check"));
    function zeigen(wert) { knopf.setAttribute("aria-checked", NEIN.test(glatt(wert)) ? "false" : "true"); }
    knopf.addEventListener("click", function () {
      var neu = knopf.getAttribute("aria-checked") === "true" ? "" : "✓";
      zeigen(neu);
      aendern(neu);
    });
    return { el: knopf, zeigen: zeigen };
  }

  /* Skala: eine Linie mit einem Strich je Stufe, der Kurzname darüber. Die Stufen bauen
     aufeinander auf; markiert sind die gewählte und – nach `fill` – alle davor (`start`), alle
     danach (`end`) oder nur sie (`none`). Ein zweiter Klick auf die gewählte hebt die Wahl
     auf. Eine `radiogroup` aus Schaltflächen mit `role="radio"`, mit Pfeiltasten, Pos1 und
     Ende bedienbar. Ein Wert, den die Skala nicht kennt, steht als Text daneben. */
  function skala(s, beschriftung, aendern) {
    var huelle = element("div", KLASSE + "__scale-cell");
    var gruppe = element("div", KLASSE + "__scale");
    gruppe.setAttribute("role", "radiogroup");
    gruppe.setAttribute("aria-label", beschriftung);
    var anders = element("span", KLASSE + "__other");
    anders.hidden = true;
    var gewaehlt = -1;

    var stufen = s.scale.map(function (stufe, i) {
      var knopf = element("button", KLASSE + "__step");
      knopf.type = "button";
      knopf.setAttribute("role", "radio");
      knopf.setAttribute("aria-label", stufe.value);
      if (stufe.short !== stufe.value) { knopf.setAttribute("title", stufe.value); }
      var kurz = element("span", KLASSE + "__short", stufe.short);
      kurz.setAttribute("aria-hidden", "true");
      knopf.appendChild(kurz);
      knopf.appendChild(element("span", KLASSE + "__tick"));
      knopf.addEventListener("click", function () {
        var neu = gewaehlt === i ? "" : stufe.value;
        zeigen(neu);
        aendern(neu);
      });
      gruppe.appendChild(knopf);
      return knopf;
    });

    function zeigen(wert) {
      gewaehlt = -1;
      s.scale.forEach(function (stufe, i) { if (wert && stufe.value === wert) { gewaehlt = i; } });
      stufen.forEach(function (knopf, i) {
        var an = gewaehlt >= 0 && (s.fill === "start" ? i <= gewaehlt : s.fill === "end" ? i >= gewaehlt : i === gewaehlt);
        knopf.setAttribute("aria-checked", i === gewaehlt ? "true" : "false");
        knopf.setAttribute("tabindex", i === Math.max(gewaehlt, 0) ? "0" : "-1");
        knopf.classList.toggle(KLASSE + "__step--on", an);
      });
      var fremd = wert && gewaehlt < 0;
      anders.textContent = fremd ? wert : "";
      anders.hidden = !fremd;
    }

    gruppe.addEventListener("keydown", function (ereignis) {
      var i = stufen.indexOf(ereignis.target.closest ? ereignis.target.closest("." + KLASSE + "__step") : ereignis.target);
      if (i < 0) { return; }
      var schritt = { ArrowRight: i + 1, ArrowDown: i + 1, ArrowLeft: i - 1, ArrowUp: i - 1, Home: 0, End: stufen.length - 1 }[ereignis.key];
      if (schritt === undefined) { return; }
      ereignis.preventDefault();
      var ziel = (schritt + stufen.length) % stufen.length;
      zeigen(s.scale[ziel].value);
      aendern(s.scale[ziel].value);
      stufen[ziel].focus();
    });

    huelle.appendChild(gruppe);
    huelle.appendChild(anders);
    return { el: huelle, zeigen: zeigen };
  }

  /* --- Die Tabelle -------------------------------------------------------------------- */

  /* Ein Begriff unterwegs per Ziehen: Tabelle, Spalte, Begriff und die Zeile, aus der er kommt
     (null für ein Schlagwort). Er reist unter einem eigenen Datentyp, nicht als `text/plain` –
     sonst nähme jedes Textfeld der Seite ihn an. */
  var DATENTYP = "application/x-skr-didaktikon-term";
  var gezogen = null;
  var tabellen = 0;

  function aufbauen(wurzel, daten, schluessel) {
    var speicher = window.skr.storage;
    var beschriftet = Array.isArray(daten.rows);
    var alle = daten.columns.map(spalte);
    var spalten = alle.map(function (s) { return s.title; });
    var eingabeSpalten = beschriftet ? alle.slice(1) : alle;
    var beschriftungen = zeilen(daten);
    /* Der Kopf, wie er in der Seite und im Markdown steht – bei nummerierten Zeilen mit der
       leeren Ecke davor. */
    var kopfzeile = beschriftet ? spalten : [""].concat(spalten);
    var stand = (speicher.get(schluessel) || {}).cells || {};
    var zellen = [];

    function wert(z, s) { return stand[z + "-" + s] || ""; }

    function sichern() {
      if (Object.keys(stand).length) { speicher.set(schluessel, { cells: stand }); }
      else { speicher.remove(schluessel); }
    }

    function eintragen(z, s, neu) {
      if (neu) { stand[z + "-" + s] = neu; } else { delete stand[z + "-" + s]; }
    }

    /* Setzt einen Wert und zeigt ihn. Ein Begriff steht höchstens in einer Zeile: Woanders
       eingesetzt, wandert er. */
    function setzen(z, s, neu) {
      if (neu && eingabeSpalten[s].type === "terms") {
        beschriftungen.forEach(function (_, andere) {
          if (andere !== z && wert(andere, s) === neu) {
            eintragen(andere, s, "");
            zellen[andere][s].zeigen("");
          }
        });
      }
      eintragen(z, s, neu);
      zellen[z][s].zeigen(neu);
      begriffeZeigen();
    }

    /* Der Rückfall nach dem Bau weicht der Tabelle mit Eingabefeldern. */
    wurzel.querySelectorAll("." + KLASSE + "__scroll, ." + KLASSE + "__table").forEach(function (alt) {
      if (alt.parentNode) { alt.parentNode.removeChild(alt); }
    });

    /* Die Leiste über der Tabelle, rechts oben. */
    var leiste = element("div", KLASSE + "__tools");
    /* Die Beschriftung steht links in der Leiste, auf Höhe der Knöpfe und über den
       Schlagwörtern; die Tabelle nennt sie als ihren Namen (`aria-labelledby`). */
    var beschriftungId = null;
    if (daten.caption) {
      beschriftungId = KLASSE + "-caption-" + (++tabellen);
      var titel = element("p", KLASSE + "__caption", daten.caption);
      titel.setAttribute("id", beschriftungId);
      leiste.appendChild(titel);
    }
    var kopieren = symbolKnopf("copy", "copy", T("fillTableCopy"));
    var leeren = symbolKnopf("clear", "trash", T("fillTableClear"));
    leiste.appendChild(kopieren);
    leiste.appendChild(leeren);
    /* Rückmeldung nur für Screenreader; die Live-Region steht von Anfang an da, sonst liest
       ein Screenreader die erste Meldung nicht vor. */
    var status = element("p", KLASSE + "__status");
    status.setAttribute("role", "status");
    leiste.appendChild(status);
    function melden(text) { status.textContent = text; }
    wurzel.appendChild(leiste);

    /* --- Begriffe zum Zuordnen: Schlagwörter über der Tabelle, je Spalte eine Gruppe ----- */

    var schlagwoerter = {};
    var gewaehlt = null;

    function passt(ereignis, s) {
      var typen = ereignis.dataTransfer && ereignis.dataTransfer.types;
      return !!gezogen && gezogen.wurzel === wurzel && gezogen.s === s && !!typen && Array.prototype.indexOf.call(typen, DATENTYP) >= 0;
    }

    function ziehen(ereignis, s, begriff, von) {
      if (!ereignis.dataTransfer) { return; }
      ereignis.dataTransfer.setData(DATENTYP, begriff);
      ereignis.dataTransfer.effectAllowed = "move";
      gezogen = { wurzel: wurzel, s: s, begriff: begriff, von: von };
      gewaehlt = null;
      begriffeZeigen();
    }

    function ziehenEnde() {
      gezogen = null;
      wurzel.querySelectorAll("." + KLASSE + "__slot--over").forEach(function (f) { f.classList.remove(KLASSE + "__slot--over"); });
    }

    /* Setzt einen Begriff in eine Zeile. Kommt er aus einer anderen Zeile und stand hier schon
       einer, tauschen beide den Platz. */
    function platzieren(z, s, begriff, von) {
      var alt = wert(z, s);
      setzen(z, s, begriff);
      if (von !== null && von !== z && alt && alt !== begriff) { setzen(von, s, alt); }
      sichern();
      melden(T("fillTableTermPlaced", { term: begriff, row: beschriftungen[z] }));
    }

    function waehlen(s, begriff, von) {
      if (gewaehlt && gewaehlt.s === s && gewaehlt.begriff === begriff && gewaehlt.von === von) {
        abbrechen();
        return;
      }
      gewaehlt = { s: s, begriff: begriff, von: von };
      begriffeZeigen();
      melden(T("fillTableTermPicked", { term: begriff, column: eingabeSpalten[s].title }));
    }

    function abbrechen() {
      if (!gewaehlt) { return; }
      gewaehlt = null;
      begriffeZeigen();
      melden(T("fillTableTermCancelled"));
    }

    /* Vergebene Begriffe abgeblendet, der gewählte gedrückt, die Felder seiner Spalte als Ziel. */
    function begriffeZeigen() {
      Object.keys(schlagwoerter).forEach(function (s) {
        var vergeben = beschriftungen.map(function (_, z) { return wert(z, s); });
        schlagwoerter[s].forEach(function (k) {
          var benutzt = vergeben.indexOf(k.begriff) >= 0;
          var gedrueckt = !!gewaehlt && String(gewaehlt.s) === s && gewaehlt.von === null && gewaehlt.begriff === k.begriff;
          k.knopf.classList.toggle(KLASSE + "__term--used", benutzt);
          k.knopf.setAttribute("aria-label", benutzt ? T("fillTableTermUsed", { term: k.begriff }) : k.begriff);
          k.knopf.setAttribute("aria-pressed", gedrueckt ? "true" : "false");
        });
      });
      zellen.forEach(function (reihe, z) {
        reihe.forEach(function (zelle, s) {
          if (!zelle.platz) { return; }
          zelle.el.classList.toggle(KLASSE + "__slot--target", !!gewaehlt && gewaehlt.s === s);
          zelle.el.classList.toggle(KLASSE + "__slot--picked", !!gewaehlt && gewaehlt.s === s && gewaehlt.von === z);
        });
      });
    }

    var begriffsLeiste = element("div", KLASSE + "__terms-bar");
    eingabeSpalten.forEach(function (sp, s) {
      if (sp.type !== "terms") { return; }
      var gruppe = element("div", KLASSE + "__terms");
      gruppe.setAttribute("role", "group");
      gruppe.setAttribute("aria-label", T("fillTableTerms", { column: sp.title }));
      var titel = element("span", KLASSE + "__terms-title", sp.title);
      titel.setAttribute("aria-hidden", "true");
      gruppe.appendChild(titel);
      schlagwoerter[s] = sp.terms.map(function (begriff) {
        var knopf = element("button", KLASSE + "__term", begriff);
        knopf.type = "button";
        knopf.setAttribute("draggable", "true");
        knopf.addEventListener("click", function () { waehlen(s, begriff, null); });
        knopf.addEventListener("dragstart", function (ereignis) { ziehen(ereignis, s, begriff, null); });
        knopf.addEventListener("dragend", ziehenEnde);
        gruppe.appendChild(knopf);
        return { begriff: begriff, knopf: knopf };
      });
      /* Zurück auf die Schlagwörter gezogen, verlässt ein Begriff seine Zeile. */
      gruppe.addEventListener("dragover", function (ereignis) {
        if (!passt(ereignis, s) || gezogen.von === null) { return; }
        ereignis.preventDefault();
        ereignis.dataTransfer.dropEffect = "move";
      });
      gruppe.addEventListener("drop", function (ereignis) {
        if (!passt(ereignis, s) || gezogen.von === null) { return; }
        ereignis.preventDefault();
        var g = gezogen;
        ziehenEnde();
        setzen(g.von, s, "");
        sichern();
        melden(T("fillTableTermRemoved", { term: g.begriff }));
      });
      begriffsLeiste.appendChild(gruppe);
    });
    if (begriffsLeiste.children.length) { wurzel.appendChild(begriffsLeiste); }

    /* Ein Feld für Begriffe: schreibgeschützt, eine Schaltfläche statt eines Textfelds. Ein
       Klick setzt den gewählten Begriff ein oder nimmt den eingesetzten auf; Entf bzw.
       Rücktaste entfernt ihn. */
    function platz(z, s, sp) {
      var knopf = element("button", KLASSE + "__slot");
      knopf.type = "button";
      var beschriftung = T("fillTableCell", { row: beschriftungen[z], column: sp.title });

      function zeigen(neu) {
        knopf.textContent = neu;
        knopf.setAttribute("aria-label", beschriftung + ": " + (neu || T("fillTableEmpty")));
        knopf.setAttribute("draggable", neu ? "true" : "false");
        knopf.classList.toggle(KLASSE + "__slot--filled", !!neu);
      }

      knopf.addEventListener("click", function () {
        if (gewaehlt && gewaehlt.s === s) {
          var g = gewaehlt;
          gewaehlt = null;
          if (g.von === z) { begriffeZeigen(); melden(T("fillTableTermCancelled")); return; }
          platzieren(z, s, g.begriff, g.von);
          return;
        }
        if (wert(z, s)) { waehlen(s, wert(z, s), z); return; }
        melden(T("fillTableTermHint", { column: sp.title }));
      });
      knopf.addEventListener("keydown", function (ereignis) {
        if (ereignis.key !== "Delete" && ereignis.key !== "Backspace") { return; }
        ereignis.preventDefault();
        var alt = wert(z, s);
        if (!alt) { return; }
        if (gewaehlt && gewaehlt.s === s && gewaehlt.von === z) { gewaehlt = null; }
        setzen(z, s, "");
        sichern();
        melden(T("fillTableTermRemoved", { term: alt }));
      });
      knopf.addEventListener("dragstart", function (ereignis) {
        if (!wert(z, s)) { ereignis.preventDefault(); return; }
        ziehen(ereignis, s, wert(z, s), z);
      });
      knopf.addEventListener("dragend", ziehenEnde);
      knopf.addEventListener("dragover", function (ereignis) {
        if (!passt(ereignis, s)) { return; }
        ereignis.preventDefault();
        ereignis.dataTransfer.dropEffect = "move";
        knopf.classList.add(KLASSE + "__slot--over");
      });
      knopf.addEventListener("dragleave", function () { knopf.classList.remove(KLASSE + "__slot--over"); });
      knopf.addEventListener("drop", function (ereignis) {
        if (!passt(ereignis, s)) { return; }
        ereignis.preventDefault();
        var g = gezogen;
        ziehenEnde();
        platzieren(z, s, g.begriff, g.von);
      });
      return { el: knopf, zeigen: zeigen, platz: true };
    }

    /* --- Die Tabelle selbst ---------------------------------------------------------- */

    var tabelle = element("table", KLASSE + "__table");
    if (beschriftungId) { tabelle.setAttribute("aria-labelledby", beschriftungId); }
    var kopf = element("tr");
    if (!beschriftet) { kopf.appendChild(element("th", KLASSE + "__corner")); }
    spalten.forEach(function (s) {
      var th = element("th", null, s);
      th.setAttribute("scope", "col");
      kopf.appendChild(th);
    });
    var thead = element("thead");
    thead.appendChild(kopf);
    tabelle.appendChild(thead);

    var tbody = element("tbody");
    beschriftungen.forEach(function (zeile, z) {
      var tr = element("tr");
      var th = element("th", null, zeile);
      th.setAttribute("scope", "row");
      tr.appendChild(th);
      zellen[z] = eingabeSpalten.map(function (sp, s) {
        var beschriftung = T("fillTableCell", { row: zeile, column: sp.title });
        function aendern(neu) { eintragen(z, s, neu); sichern(); }
        var zelle = sp.type === "terms" ? platz(z, s, sp)
          : sp.type === "scale" ? skala(sp, beschriftung, aendern)
          : sp.type === "check" ? haken(beschriftung, aendern)
          : eingabe(sp, beschriftung, aendern);
        zelle.zeigen(wert(z, s));
        var td = element("td", KLASSE + "__cell--" + sp.type);
        td.appendChild(zelle.el);
        tr.appendChild(td);
        return zelle;
      });
      tbody.appendChild(tr);
    });
    tabelle.appendChild(tbody);
    /* Viele Spalten: Die Tabelle scrollt in ihrem eigenen Bereich, Leiste und Schlagwörter
       bleiben stehen. */
    var bereich = element("div", KLASSE + "__scroll");
    bereich.appendChild(tabelle);
    wurzel.appendChild(bereich);
    begriffeZeigen();

    /* Escape hebt die Wahl eines Begriffs auf. */
    wurzel.addEventListener("keydown", function (ereignis) {
      if (ereignis.key !== "Escape" || !gewaehlt) { return; }
      ereignis.preventDefault();
      abbrechen();
    });

    /* Ohne Zwischenablage: der Markdown-Text zum Kopieren von Hand. */
    var ausgabe = element("textarea", KLASSE + "__export");
    ausgabe.setAttribute("aria-label", T("fillTableExport"));
    ausgabe.readOnly = true;
    ausgabe.hidden = true;
    wurzel.appendChild(ausgabe);

    if (speicher.available === false) {
      var fuss = element("div", KLASSE + "__foot");
      fuss.appendChild(element("p", KLASSE + "__note", T("fillTableNoStorage")));
      wurzel.appendChild(fuss);
    }

    function alsMarkdown() {
      return markdown(kopfzeile, beschriftungen.map(function (zeile, z) {
        return [zeile].concat(eingabeSpalten.map(function (_, s) { return wert(z, s); }));
      }));
    }

    /* Füllt die Tabelle aus einer Markdown-Tabelle mit denselben Spaltenköpfen; gibt die Zahl
       der übernommenen Zeilen zurück – 0, wenn die Tabelle nicht passt. */
    function uebernehmen(text) {
      var md = markdownTabelle(text);
      if (!md || !gleich(md.kopf, kopfzeile)) { return 0; }
      var treffer = 0;
      md.reihen.forEach(function (reihe) {
        var z = beschriftungen.map(glatt).indexOf(glatt(reihe[0] || ""));
        if (z < 0) { return; }
        treffer++;
        eingabeSpalten.forEach(function (sp, s) { setzen(z, s, normalisieren(sp, reihe[s + 1] || "")); });
      });
      if (treffer) { sichern(); }
      return treffer;
    }

    /* Kopiert: kurz ein grüner Haken statt des Symbols. */
    var zeitgeber = null;
    function erledigt() {
      zeigen(kopieren, "check");
      kopieren.classList.add(KLASSE + "__button--done");
      if (zeitgeber) { window.clearTimeout(zeitgeber); }
      zeitgeber = window.setTimeout(function () {
        zeitgeber = null;
        zeigen(kopieren, "copy");
        kopieren.classList.remove(KLASSE + "__button--done");
      }, 1800);
    }

    kopieren.addEventListener("click", function () {
      var text = alsMarkdown();
      var ablage = window.navigator && window.navigator.clipboard;
      var kopiert = ablage && typeof ablage.writeText === "function"
        ? ablage.writeText(text)
        : Promise.reject(new Error("no clipboard"));
      return kopiert.then(function () {
        ausgabe.hidden = true;
        erledigt();
        melden(T("fillTableCopied"));
      }, function () {
        ausgabe.value = text;
        ausgabe.hidden = false;
        ausgabe.focus();
        ausgabe.select();
        melden(T("fillTableCopyManual"));
      });
    });

    leeren.addEventListener("click", function () {
      stand = {};
      gewaehlt = null;
      zellen.forEach(function (reihe) { reihe.forEach(function (zelle) { zelle.zeigen(""); }); });
      begriffeZeigen();
      speicher.remove(schluessel);
      ausgabe.hidden = true;
      melden("");
    });

    /* Einfügen in ein Feld der Tabelle – auch in Begriffe, Skala und Haken, die selbst keinen
       Text annehmen. */
    tabelle.addEventListener("paste", function (ereignis) {
      var ziel = ereignis.target;
      if (!ziel || !ziel.closest || !ziel.closest("td")) { return; }
      var ablage = ereignis.clipboardData;
      var text = ablage && typeof ablage.getData === "function" ? ablage.getData("text/plain") : "";
      var treffer = uebernehmen(text);
      if (!treffer) { return; }
      ereignis.preventDefault();
      melden(T("fillTablePasted", { count: treffer }));
    });
  }

  document.querySelectorAll("." + KLASSE).forEach(function (wurzel, index) {
    var daten = window.skr.componentData ? window.skr.componentData(wurzel) : null;
    if (!daten || !Array.isArray(daten.columns)) { return; }
    aufbauen(wurzel, daten, "skr-didaktikon:fill-table:" + location.pathname + ":" + (wurzel.getAttribute("id") || index));
  });
})();
