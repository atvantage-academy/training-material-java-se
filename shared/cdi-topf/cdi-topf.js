(function () {
  "use strict";

  /* ===========================================================================
     Der CDI-Topf – Schritt-Simulation (Layout `simulation` der Erweiterung
     Didaktikon). Die Bühne (Klassen, Topf, Server) teilen sich alle drei
     Szenarien; je Szenario gibt es nur einen eigenen Codeblock.

     Jeder Schritt beschreibt NUR den Zustand – das Framework baut ihn bei jedem
     Wechsel von vorn auf (Ausgangslage, dann alle `apply` bis zum Schritt).
     Gezeichnet wird ausschließlich in `zeichne`.

     Zustand:
       klassen  – Karten links:   { id, name, annos: [{ text, problem, id, code, verborgen }],
                  zusatz, schluss, zeilenOben,
                  platzhalter – unsichtbar, hält aber schon ihren Platz frei }
       bohnen   – Beans im Topf:  { id, name, info, etikett, marke, markePlatz,
                  herkunft: "du" | "server", platzhalter, verzug }
       chips    – je Technik rechts eine Liste { id, name }
       drähte   – bleibende Linien { von, nach, art: "hinein" | "inject" | "heraus",
                  seite: "rechts" – rechts außen um beide Töpfe herum,
                         "senkrecht" – senkrecht von Mitte zu Mitte, nach oben oder unten;
                  art "aufruf": eine Anfrage oder ein Methodenaufruf,
                  text: Beschriftung an der Linie,
                  hoeheVon/hoeheNach: Ansatz als Anteil der Höhe (Vorgabe 0.5),
                  bogen: Abstand eines Bogens nach links in px (Vorgabe 28) }
       momente  – Linien nur dieses Schritts (art "hinein")
       aktiv    – hervorgehobene Elemente („bohne-service“, „tech-servlet“ …)
       techniken – sichtbare Technologien rechts (außer dem Servlet-Container,
                  der als zweiter Topf unter dem CDI-Topf steht); null heißt alle,
                  eine leere Liste lässt die Spalte des Servers weg
       servletTopf – false blendet den Topf des Servlet-Containers aus
       luftig   – die Bühne beginnt weiter unten, Karten und Server auf Höhe des Topfs
       verzug   – an Linien, Chips (ms) und als merksatzVerzug am Schritt: erscheint
                  so viel später – für Abläufe ohne Tippen
       tippe    – [{ klasse, text, platz }]: Diese Annotationen tippt der Entwickler in
                  diesem Schritt ein. Was dazu gehört – die Bean oder das Servlet
                  im Topf, die Linie –, erscheint erst danach (--topf-verzug).
                  platz: die Annotation nimmt ihre Breite gleich ein, damit die
                  Spalte beim Tippen nicht wächst.

     Annotationen der Klasse („@WebServlet“, ein Wort mit @) stehen in der Karte
     ÜBER dem Klassennamen, alles andere (Felder, Aufrufe) darunter.
     =========================================================================== */

  var sim = window.skr.ext.didaktikon.simulation;
  var SVG_NS = "http://www.w3.org/2000/svg";
  var REDUZIERT = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var TECHNIKEN = ["servlet", "aussen", "health", "config", "validation"];

  function el(id) { return document.getElementById(id); }

  function esc(t) {
    return String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }

  /* ---------------------------------------------------------------------------
     HILFEN FÜR DIE SCHRITTE – sie verändern nur den Zustand.
  --------------------------------------------------------------------------- */
  var CREATE_FEST = "public Ticket create(Ticket ticket) {\n" +
                    "  if (ticket.getPriority() == null) {\n" +
                    "    ticket.setPriority(Priority.MEDIUM);\n" +
                    "  }\n" +
                    "  // …\n" +
                    "}";
  var CREATE_KONFIGURIERT = CREATE_FEST.replace("Priority.MEDIUM", "defaultPriority");

  function finde(liste, id) {
    for (var i = 0; i < liste.length; i++) if (liste[i].id === id) return liste[i];
    return null;
  }
  function anno(s, klasse, text, problem) {
    finde(s.klassen, klasse).annos.push({ text: text, problem: !!problem });
  }
  function ohneAnno(s, klasse, text) {
    var k = finde(s.klassen, klasse);
    k.annos = k.annos.filter(function (a) { return a.text !== text; });
  }
  function chip(s, technik, id, name) {
    (s.chips[technik] = s.chips[technik] || []).push({ id: id, name: name });
  }

  /* Ein Schritt setzt immer Code, Markierung, Hervorhebung und die Linien des
     Augenblicks neu – sonst blieben sie aus dem Vorschritt stehen. */
  function schritt(d) {
    return {
      title: d.title,
      text: d.text,
      apply: function (s) {
        s.aktiv = d.aktiv || [];
        s.momente = d.momente || [];
        s.merksatz = d.merksatz || null;
        s.merksatzVerzug = d.merksatzVerzug || 0;
        s.tippe = d.tippe || null;
        if (d.apply) d.apply(s);
      }
    };
  }

  function leer() {
    return { klassen: [], bohnen: [], chips: {}, drähte: [], momente: [], aktiv: [],
             merksatz: null, merksatzVerzug: 0, techniken: null, tippe: null,
             servletTopf: true, luftig: false };
  }

  function istKlassenAnno(text) { return /^@[A-Za-z]+$/.test(text); }

  /* Was tippt der Entwickler in diesem Schritt an der Klasse `id`? */
  function getipptEintrag(s, id) {
    var liste = s.tippe || [];
    for (var i = 0; i < liste.length; i++) if (liste[i].klasse === id) return liste[i];
    return null;
  }
  function getippt(s, id) {
    var e = getipptEintrag(s, id);
    return e ? e.text : null;
  }
  /* 70 ms je Zeichen – wie topf-tippen in der CSS –, dann ein Augenblick Pause. */
  function nachTippen(node, klasse, text) {
    verzögern(node, klasse, text ? text.length * 70 + 100 : 0);
  }
  /* Ein fester Verzug in ms – für Abläufe ohne Tippen. Die Variable wirkt nur
     zusammen mit der Klasse und darf deshalb stehen bleiben. */
  function verzögern(node, klasse, ms) {
    node.classList.toggle(klasse, !!ms);
    if (ms) node.style.setProperty("--topf-verzug", ms + "ms");
  }

  /* Ein Platzhalter steht schon da, nur unsichtbar. Wird er sichtbar, läuft dieselbe
     Einblend-Animation wie für ein neues Element (`is-new`), mit seinem Verzug. */
  function sichtbarWerden(node, klasse, item, animiert) {
    var warPlatzhalter = node.classList.contains(klasse);
    node.classList.toggle(klasse, !!item.platzhalter);
    verzögern(node, "topf--spaeter", animiert && warPlatzhalter && !item.platzhalter ? item.verzug || 0 : 0);
    if (animiert && warPlatzhalter && !item.platzhalter) node.classList.add("is-new");
  }

  /* Eine Liste von Annotationen in der Karte – nur neu aufgebaut, wenn sich ihr
     Inhalt ändert, damit ein erneutes Zeichnen das Tippen nicht abbricht. Gibt
     zurück, ob sich etwas geändert hat. */
  function annosSetzen(liste, annos, eintrag) {
    var tippen = eintrag ? eintrag.text : null;
    var schlüssel = annos.map(function (a) { return (a.verborgen ? "?" : "") + (a.problem ? "!" : "") + a.text; }).join("\n");
    var vorher = liste.getAttribute("data-topf-annos");
    if (vorher === schlüssel) {
      // Die Simulation hängt die Karten bei jedem Schritt neu ein, und das startet
      // CSS-Animationen von vorn: Getippt ist nur, was dieser Schritt tippt.
      Array.prototype.forEach.call(liste.querySelectorAll(".topf__anno--tippen"), function (li) {
        if (li.textContent !== tippen) li.classList.remove("topf__anno--tippen");
      });
      return false;
    }
    var alt = vorher ? vorher.split("\n") : [];
    liste.setAttribute("data-topf-annos", schlüssel);
    liste.textContent = "";
    annos.forEach(function (a) {
      var li = document.createElement("li");
      if (a.code) {
        // Ein Stück Java – gefärbt wie die Codeblöcke, keine Plakette.
        li.className = "topf__anno topf__anno--code";
        var code = document.createElement("code");
        code.className = "language-" + a.code;
        code.innerHTML = färben(a.text, a.code);
        li.appendChild(code);
        if (a.id) li.id = "topf-" + a.id;
        liste.appendChild(li);
        return;
      }
      li.className = "topf__anno" + (a.problem ? " topf__anno--problem" : "") + (a.verborgen ? " topf__anno--verborgen" : "");
      var text = document.createElement("span");
      text.className = "topf__anno-text";
      text.textContent = a.text;
      li.appendChild(text);
      if (a.id) li.id = "topf-" + a.id;
      if (tippen && a.text === tippen && !a.verborgen && alt.indexOf(a.text) < 0) {
        li.classList.add("topf__anno--tippen");
        li.style.setProperty("--topf-zeichen", String(a.text.length));
        if (eintrag.platz) li.classList.add("topf__anno--platz");
      }
      liste.appendChild(li);
    });
    return vorher !== null;
  }

  /* ---------------------------------------------------------------------------
     ZEICHNEN
  --------------------------------------------------------------------------- */
  var letzter = null;          // { s, ctx } – für Größenänderung und nachgeladene Farben
  var gezeichnet = {};         // Schlüssel der Linien beim letzten Zeichnen

  sim.setup({
    state: leer,
    render: zeichne
  });

  function zeichne(s, ctx) {
    letzter = { s: s, ctx: ctx };
    var animiert = ctx.animated;

    sim.list(el("topf-klassen"), s.klassen, {
      animated: animiert,
      key: function (k) { return k.id; },
      create: function () {
        var c = document.createElement("div");
        c.className = "topf__klasse";
        c.innerHTML = '<ul class="topf__annos topf__annos--klasse"></ul>' +
                      '<p class="topf__klasse-kopf"><span class="topf__klasse-name"></span>' +
                      '<span class="topf__klasse-zusatz"></span></p>' +
                      '<ul class="topf__annos topf__annos--glieder"></ul>' +
                      '<p class="topf__klasse-schluss"></p>';
        return c;
      },
      update: function (c, k) {
        c.id = "topf-klasse-" + k.id;
        c.querySelector(".topf__klasse-name").textContent = k.name;
        c.querySelector(".topf__klasse-zusatz").textContent = k.zusatz ? " " + k.zusatz : "";
        var schluss = c.querySelector(".topf__klasse-schluss");
        schluss.textContent = k.schluss || "";
        schluss.hidden = !k.schluss;
        c.classList.toggle("topf__klasse--platzhalter", !!k.platzhalter);
        c.querySelector(".topf__annos--klasse").style.setProperty("--topf-zeilen", String(k.zeilenOben || 1));
        var tippen = animiert ? getipptEintrag(s, k.id) : null;
        var oben = annosSetzen(c.querySelector(".topf__annos--klasse"),
                               k.annos.filter(function (a) { return istKlassenAnno(a.text); }), tippen);
        var unten = annosSetzen(c.querySelector(".topf__annos--glieder"),
                                k.annos.filter(function (a) { return !istKlassenAnno(a.text); }), tippen);
        if (animiert && !tippen && (oben || unten)) sim.pulse(c);
      }
    });

    sim.list(el("topf-bohnen"), s.bohnen, {
      animated: animiert,
      key: function (b) { return b.id; },
      create: function (b) {
        var c = document.createElement("div");
        c.className = "topf__bohne" + (b.herkunft === "server" ? " topf__bohne--server" : "");
        c.innerHTML = '<span class="topf__bohne-etikett"></span>' +
                      '<span class="topf__bohne-name"></span>' +
                      '<span class="topf__bohne-info"></span>' +
                      '<span class="topf__bohne-marke"></span>';
        return c;
      },
      update: function (c, b) {
        c.id = "topf-bohne-" + b.id;
        nachTippen(c, "topf__bohne--nach-tippen", animiert ? getippt(s, b.id) : null);
        sichtbarWerden(c, "topf__bohne--platzhalter", b, animiert);
        c.querySelector(".topf__bohne-name").textContent = b.name;
        c.querySelector(".topf__bohne-info").textContent = b.info || "";
        var etikett = c.querySelector(".topf__bohne-etikett");
        var vorher = etikett.textContent;
        etikett.textContent = b.etikett ? "„" + b.etikett + "“" : "";
        etikett.hidden = !b.etikett;
        if (animiert && vorher !== etikett.textContent && b.etikett) sim.pulse(c);
        // Die Marke (ein Qualifier wie @Readiness) erscheint erst, wenn sie an der Klasse getippt ist.
        // markePlatz hält die Zeile schon frei, unsichtbar – die Bean wächst nicht, wenn sie kommt.
        var marke = c.querySelector(".topf__bohne-marke");
        var warLeer = marke.hidden || marke.classList.contains("topf__bohne-marke--leer");
        marke.textContent = b.marke || b.markePlatz || "";
        marke.hidden = !b.marke && !b.markePlatz;
        marke.classList.toggle("topf__bohne-marke--leer", !b.marke);
        nachTippen(marke, "topf__bohne-marke--nach-tippen",
                   animiert && b.marke && warLeer ? getippt(s, b.id) : null);
      }
    });
    el("topf-leer").hidden = s.bohnen.length > 0;
    el("topf-servlet-leer").hidden = (s.chips.servlet || []).length > 0;
    el("topf-tech-servlet").hidden = !s.servletTopf;
    // In der ganzen Szene gleich, nicht erst mit dem ersten Aufruf – sonst wächst die Legende.
    el("topf-legende-aufruf").hidden = !(s.techniken && s.techniken.indexOf("aussen") >= 0);
    el("topf").classList.toggle("topf--luftig", !!s.luftig);

    // Zeigt ein Szenario keine Technologie außer dem Servlet-Container, entfällt die Spalte.
    var ohneServer = !!s.techniken && s.techniken.length === 0;
    el("topf-server").hidden = ohneServer;
    el("topf").classList.toggle("topf--ohne-server", ohneServer);
    TECHNIKEN.forEach(function (t) {
      if (t !== "servlet") el("topf-tech-" + t).hidden = !!s.techniken && s.techniken.indexOf(t) < 0;
      sim.list(el("topf-tech-" + t + "-chips"), s.chips[t] || [], {
        animated: animiert,
        key: function (c) { return c.id; },
        create: function () {
          var c = document.createElement("span");
          c.className = "topf__chip";
          return c;
        },
        update: function (c, d) {
          c.id = "topf-chip-" + d.id;
          c.textContent = d.name;
          nachTippen(c, "topf__chip--nach-tippen", animiert ? getippt(s, d.id) : null);
          verzögern(c, "topf__chip--spaeter", animiert ? d.verzug || 0 : 0);
          sichtbarWerden(c, "topf__chip--platzhalter", d, animiert);
        }
      });
    });

    hervorheben(s.aktiv);

    var merksatz = el("topf-merksatz");
    var warVerborgen = merksatz.hidden;
    merksatz.hidden = !s.merksatz;
    // Kommt der Merksatz in einem Schritt, der tippt, erscheint er erst, wenn getippt und
    // die Linie gezogen ist.
    var erscheint = animiert && s.merksatz && warVerborgen;
    nachTippen(merksatz, "topf__merksatz--nach-tippen",
               erscheint && s.tippe && s.tippe.length ? s.tippe[0].text : null);
    verzögern(merksatz, "topf__merksatz--spaeter", erscheint && !s.tippe ? s.merksatzVerzug : 0);
    merksatz.textContent = s.merksatz || "";

    zeichneDrähte(s, ctx);
  }

  function hervorheben(aktiv) {
    var topf = el("topf");
    Array.prototype.forEach.call(
      topf.querySelectorAll(".topf__klasse.is-active, .topf__anno.is-active, .topf__bohne.is-active, .topf__chip.is-active, .topf__tech.is-active, .topf__servlet.is-active"),
      function (n) { n.classList.remove("is-active"); });
    aktiv.forEach(function (a) {
      var n = el("topf-" + a);
      if (n) n.classList.add("is-active");
    });
  }

  /* ---------------------------------------------------------------------------
     CODE IN DEN KARTEN – gefärbt von der Hervorhebung des Skriptoriums. Java
     steht sonst nirgends auf der Seite; es wird nachgeladen, danach wird der
     Code in den Karten neu gefärbt.
  --------------------------------------------------------------------------- */
  var farbenGeladen = false;

  function färben(text, sprache) {
    var h = window.skr && window.skr.highlight;
    if (farbenGeladen && h && h.code) {
      try { return h.code(text, sprache); } catch (e) { /* ungefärbt */ }
    }
    return esc(text);
  }

  function farbenLaden() {
    var h = window.skr && window.skr.highlight;
    if (!(h && h.load)) return;
    Promise.resolve(h.load("java")).then(function () {
      farbenGeladen = true;
      if (letzter) {
        Array.prototype.forEach.call(document.querySelectorAll(".topf__anno--code code"), function (c) {
          c.innerHTML = färben(c.textContent, c.className.replace("language-", ""));
        });
        zeichneDrähte(letzter.s, letzter.ctx, true);
      }
    }, function () { /* bleibt ungefärbt */ });
  }
  if (window.skr && window.skr.highlight) farbenLaden();
  else document.addEventListener("skr-highlight-ready", farbenLaden, { once: true });

  /* ---------------------------------------------------------------------------
     LINIEN – eine SVG-Fläche über der ganzen Bühne. Jede Linie verlässt ihren
     Start zur Seite, auf der das Ziel liegt, und kommt waagerecht (bzw. auf
     schmalen Bühnen senkrecht) an, damit die Spitze in Laufrichtung zeigt.
  --------------------------------------------------------------------------- */
  function zeichneDrähte(s, ctx, still) {
    var svg = el("topf-draehte");
    var bühne = el("topf");
    if (!svg || !bühne) return;
    // Beim Neuzeichnen (Größe geändert, Bean gelandet) bleiben die Linien stehen und
    // bekommen nur ihre neue Lage – sonst bräche eine laufende Animation ab, etwa
    // wenn der Merksatz erscheint und die Bühne höher wird.
    var vorhanden = {};
    Array.prototype.forEach.call(svg.querySelectorAll(".topf__draht, .topf__draht-text"), function (p) {
      if (still) vorhanden[p.getAttribute("data-topf-draht")] = p;
      else p.remove();
    });
    var rahmen = bühne.getBoundingClientRect();
    svg.setAttribute("width", String(rahmen.width));
    svg.setAttribute("height", String(rahmen.height));

    var jetzt = {};
    var alle = s.drähte.map(function (d) { return { d: d, moment: false }; })
      .concat(s.momente.map(function (d) { return { d: d, moment: true }; }));

    alle.forEach(function (eintrag) {
      var d = eintrag.d;
      var schlüssel = ctx.scenario + ":" + d.von + ">" + d.nach + ":" + d.art;
      jetzt[schlüssel] = true;
      var von = el("topf-" + d.von), nach = el("topf-" + d.nach);
      if (!von || !nach || !von.offsetParent || !nach.offsetParent) return;
      var umriss = d.seite === "rechts"
        ? [el("topf-gefaess"), el("topf-servlet-gefaess")].map(function (n) { return n.getBoundingClientRect(); })
        : [];
      var lv = ansatz(lage(von), d.hoeheVon), ln = ansatz(lage(nach), d.hoeheNach);
      var weg = route(lv, ln, rahmen, d.seite, umriss, d.bogen);
      var neu = !still && ctx.animated && (eintrag.moment || !gezeichnet[schlüssel]);
      if (d.text) beschriften(svg, vorhanden, schlüssel + "#text", d, lv, ln, rahmen, neu);
      if (vorhanden[schlüssel]) {
        vorhanden[schlüssel].setAttribute("d", weg);
        delete vorhanden[schlüssel];
        return;
      }
      var pfad = document.createElementNS(SVG_NS, "path");
      pfad.setAttribute("data-topf-draht", schlüssel);
      pfad.setAttribute("d", weg);
      pfad.setAttribute("class", "topf__draht topf__draht--" + d.art + (neu ? " topf__draht--neu" : ""));
      // Eine Linie, die zu einer getippten Klasse gehört, wartet, bis die Annotation steht.
      var ohnePräfix = function (n) { return n.replace(/^(klasse|chip|bohne)-/, ""); };
      nachTippen(pfad, "topf__draht--nach-tippen",
                 neu ? getippt(s, ohnePräfix(d.von)) || getippt(s, ohnePräfix(d.nach)) : null);
      verzögern(pfad, "topf__draht--spaeter", neu ? d.verzug || 0 : 0);
      pfad.classList.toggle("topf__draht--rueckwaerts", ln.right <= lv.left);
      // Ein Pfeil, der entlang seiner Linie wächst (stroke-dashoffset), bekommt seine Spitze
      // erst, wenn er angekommen ist – sonst stünde sie vorab allein am Ziel.
      var spitze = "url(#topf-spitze-" + d.art + ")";
      var wächst = neu && !REDUZIERT && (d.art === "inject" || (d.art === "aufruf" && d.verzug));
      if (wächst) {
        pfad.addEventListener("animationend", function () { pfad.setAttribute("marker-end", spitze); }, { once: true });
      } else {
        pfad.setAttribute("marker-end", spitze);
      }
      svg.appendChild(pfad);
    });
    Object.keys(vorhanden).forEach(function (k) { vorhanden[k].remove(); });
    if (!still) gezeichnet = jetzt;
  }

  /* Wo eine Linie an der Seite eines Elements ansetzt: als Anteil seiner Höhe (Vorgabe
     Mitte). So laufen zwei Linien am selben Element nicht übereinander. */
  function ansatz(r, anteil) {
    if (!anteil) return r;
    var y = r.top + r.height * anteil;
    return { left: r.left, right: r.right, width: r.width, top: y - 1, bottom: y + 1, height: 2 };
  }

  /* Die Beschriftung einer Linie (etwa die HTTP-Anfrage): neben der Mitte einer
     senkrechten Linie, links davon; sonst über der Mitte. Erscheint mit der Linie. */
  function beschriften(svg, vorhanden, schlüssel, d, a, b, r, neu) {
    var text = vorhanden[schlüssel];
    delete vorhanden[schlüssel];
    if (!text) {
      text = document.createElementNS(SVG_NS, "text");
      text.setAttribute("data-topf-draht", schlüssel);
      text.setAttribute("class", "topf__draht-text");
      text.textContent = d.text;
      verzögern(text, "topf__draht-text--spaeter", neu ? d.verzug || 0 : 0);
      text.classList.toggle("topf__draht-text--neu", neu);
      svg.appendChild(text);
    }
    var x, y, anker;
    if (d.seite === "senkrecht") {
      x = a.left + a.width / 2 - 10;
      y = b.top >= a.bottom ? (a.bottom + b.top) / 2 : (b.bottom + a.top) / 2;
      anker = "end";
    } else {
      x = (a.left + a.width / 2 + b.left + b.width / 2) / 2;
      y = (a.top + a.height / 2 + b.top + b.height / 2) / 2 - 8; anker = "middle";
    }
    text.setAttribute("x", String(Math.round(x - r.left)));
    text.setAttribute("y", String(Math.round(y - r.top)));
    text.setAttribute("text-anchor", anker);
  }

  /* Wo ein Element nach seiner Animation steht: Bean und Servlet fallen gerade erst
     in den Topf (transform), die Linie soll aber sofort an ihre Endlage zeigen.
     offsetLeft/offsetTop sehen keine Transformation – gemessen wird deshalb vom
     Elternelement aus, das selbst nicht animiert wird. */
  function lage(node) {
    var p = node.offsetParent;
    if (!p || node instanceof SVGElement) return node.getBoundingClientRect();
    var r = p.getBoundingClientRect();
    var left = r.left + p.clientLeft + node.offsetLeft;
    var top = r.top + p.clientTop + node.offsetTop;
    return { left: left, top: top, width: node.offsetWidth, height: node.offsetHeight,
             right: left + node.offsetWidth, bottom: top + node.offsetHeight };
  }

  function route(a, b, r, seite, umriss, bogen) {
    var abstand = 4;
    var sx, sy, ex, ey, waagerecht;
    var p = function (n) { return Math.round(n * 10) / 10; };
    if (seite === "rechts") {
      // Rechts außen um die Töpfe herum: vom Start waagerecht nach rechts aus dem
      // Topf, senkrecht nach oben, dann waagerecht nach links an die rechte Seite des
      // Ziels. Die Senkrechte liegt rechts von beiden Töpfen samt Griffen, also auch
      // rechts von ihren Titeln. Die Ecken sind gerundet.
      var rechts = Math.max(a.right, b.right);
      (umriss || []).forEach(function (u) { rechts = Math.max(rechts, u.right); });
      var rx = rechts + 14 - r.left;
      var qx = a.right - r.left, qy = a.top + a.height / 2 - r.top;
      var zx = b.right + abstand - r.left, zy = b.top + b.height / 2 - r.top;
      var rund = Math.min(12, Math.abs(qy - zy) / 2);
      var hoch = zy < qy ? -1 : 1;
      return "M " + p(qx) + " " + p(qy) + " H " + p(rx - rund) +
             " Q " + p(rx) + " " + p(qy) + ", " + p(rx) + " " + p(qy + hoch * rund) +
             " V " + p(zy - hoch * rund) +
             " Q " + p(rx) + " " + p(zy) + ", " + p(rx - rund) + " " + p(zy) +
             " H " + p(zx);
    }
    if (seite === "senkrecht") {
      sx = a.left + a.width / 2; ex = b.left + b.width / 2; waagerecht = false;
      if (b.top >= a.bottom) { sy = a.bottom; ey = b.top - abstand; }
      else { sy = a.top; ey = b.bottom + abstand; }
    } else if (b.left >= a.right + 8) {
      sx = a.right; sy = a.top + a.height / 2; ex = b.left - abstand; ey = b.top + b.height / 2; waagerecht = true;
    } else if (b.right <= a.left - 8) {
      sx = a.left; sy = a.top + a.height / 2; ex = b.right + abstand; ey = b.top + b.height / 2; waagerecht = true;
    } else {
      // Übereinander (Beans im Topf): als Bogen links außen herum, damit der Draht samt
      // Pfeilspitze keine Beschriftung verdeckt.
      var links = Math.min(a.left, b.left) - (bogen || 28) - r.left;
      var ax = a.left - r.left, ay = a.top + a.height / 2 - r.top;
      var bx = b.left - abstand - r.left, by = b.top + b.height / 2 - r.top;
      // Die letzten 14 px laufen gerade auf das Ziel zu: So zeigt die Spitze in Laufrichtung,
      // statt schräg auf dem Ende eines engen Bogens zu sitzen.
      var gerade = Math.min(14, Math.max(0, bx - links - 4));
      return "M " + p(ax) + " " + p(ay) + " C " + p(links) + " " + p(ay) + ", " +
             p(links) + " " + p(by) + ", " + p(bx - gerade) + " " + p(by) + " L " + p(bx) + " " + p(by);
    }
    sx -= r.left; ex -= r.left; sy -= r.top; ey -= r.top;
    var c1x, c1y, c2x, c2y;
    if (waagerecht) {
      var dx = (ex - sx) * 0.5;
      c1x = sx + dx; c1y = sy; c2x = ex - dx; c2y = ey;
    } else {
      var dy = (ey - sy) * 0.5;
      c1x = sx; c1y = sy + dy; c2x = ex; c2y = ey - dy;
    }
    function z(n) { return Math.round(n * 10) / 10; }
    return "M " + z(sx) + " " + z(sy) + " C " + z(c1x) + " " + z(c1y) + ", " +
           z(c2x) + " " + z(c2y) + ", " + z(ex) + " " + z(ey);
  }

  function neuZeichnen() {
    if (letzter) zeichneDrähte(letzter.s, letzter.ctx, true);
  }
  window.addEventListener("resize", neuZeichnen);
  // Beans fallen animiert in den Topf; erst danach stimmen ihre Maße für die Drähte.
  document.addEventListener("animationend", function (e) {
    if (e.target.closest && e.target.closest(".topf__inhalt, .topf__chips")) neuZeichnen();
  });
  if (window.ResizeObserver && el("topf")) new ResizeObserver(neuZeichnen).observe(el("topf"));

  /* ===========================================================================
     SZENARIO 1 – Hineinlegen und verdrahten
     =========================================================================== */
  sim.registerScenario({
    id: "verdrahten",
    title: "Hineinlegen und verdrahten",
    description: "Du machst eine Klasse mit <code>@ApplicationScoped</code> zur Bean, ein Servlet " +
                 "bestellt sie mit <code>@Inject</code> – und der Topf verbindet beides.",
    state: function () {
      var s = leer();
      s.klassen = [
        { id: "service", name: "TicketService", annos: [] },
        { id: "read", name: "ReadTicketsServlet", annos: [] }
      ];
      s.techniken = [];
      return s;
    },
    steps: [
      schritt({
        title: "Die Ausgangslage",
        text: "<p>Links stehen <b>Deine Klassen</b> – noch ohne eine einzige Annotation. In der Mitte stehen " +
              "zwei Töpfe: oben der <b>CDI-Container</b>, darunter der <b>Servlet-Container</b> des Servers.</p>" +
              "<p>Beide Töpfe sind noch leer. Was hineinkommt, entscheidest Du mit Annotationen.</p>"
      }),
      schritt({
        title: "Annotieren heißt hineinlegen",
        text: "<p>Mit <code>@ApplicationScoped</code> legst Du die Klasse <b>in den Topf</b>. Beim Deployment " +
              "sucht der Container nach Klassen mit so einer Annotation – eine <code>beans.xml</code> brauchst " +
              "Du dafür nicht.</p>" +
              "<p>Ab jetzt ist <code>TicketService</code> eine <b>Bean</b>: Der Container erzeugt sie, ruft die " +
              "Methode mit <code>@PostConstruct</code> auf und hält <b>eine Instanz für die ganze Anwendung</b>.</p>",
        tippe: [{ klasse: "service", text: "@ApplicationScoped" }],
        aktiv: ["bohne-service"],
        apply: function (s) {
          anno(s, "service", "@ApplicationScoped");
          s.drähte.push({ von: "klasse-service", nach: "bohne-service", art: "hinein" });
          s.bohnen.push({ id: "service", name: "TicketService", info: "@ApplicationScoped", herkunft: "du" });
        }
      }),
      schritt({
        title: "Servlets kommen in ihren eigenen Topf",
        text: "<p>Mit <code>@WebServlet</code> legst Du das Servlet in den Topf des <b>Servlet-Containers</b>. " +
              "Er erzeugt es und ruft es bei jeder Anfrage an seine Adresse auf.</p>" +
              "<p>Servlets sind <b>keine Beans</b>: Sie liegen nicht im CDI-Topf.</p>",
        tippe: [{ klasse: "read", text: "@WebServlet" }],
        aktiv: ["tech-servlet"],
        apply: function (s) {
          s.drähte.push({ von: "klasse-read", nach: "chip-read", art: "hinein" });
          anno(s, "read", "@WebServlet");
          chip(s, "servlet", "read", "ReadTicketsServlet");
        }
      }),
      schritt({
        title: "Bestellen statt erzeugen",
        text: "<p>Das Servlet braucht den <code>TicketService</code>. Erzeugte es ihn selbst mit <code>new</code>, " +
              "hätte es eine <b>eigene Instanz</b> – und jedes weitere Servlet wieder eine, mit eigenen Tickets. " +
              "Stattdessen schreibst Du <code>@Inject</code> an die Instanzvariable: Du <b>bestellst</b> einen " +
              "<code>TicketService</code>.</p>" +
              "<p>Der Servlet-Container unterstützt Injection: Bevor das Servlet die erste Anfrage bekommt, füllt " +
              "der CDI-Topf das Feld. Welche Bean passt, entscheidet der <b>Typ</b> des Feldes.</p>" +
              "<p><b>Annotieren legt hinein, <code>@Inject</code> bestellt.</b> Verdrahtet wird im Topf, nicht " +
              "in Deinem Code – kein <code>new</code>, kein <code>static</code>.</p>",
        tippe: [{ klasse: "read", text: "@Inject TicketService" }],
        aktiv: ["chip-read"],
        merksatz: "Annotieren legt hinein, @Inject bestellt – verdrahtet wird im Topf, nicht in Deinem Code.",
        apply: function (s) {
          anno(s, "read", "@Inject TicketService");
          // Das Servlet bestellt: Die Linie läuft rechts außen um die Töpfe zur Bean.
          s.drähte.push({ von: "chip-read", nach: "bohne-service", art: "inject", seite: "rechts" });
        }
      })
    ]
  });

  /* ===========================================================================
     SZENARIO 2 – Eine andere Technologie nimmt heraus
     =========================================================================== */
  sim.registerScenario({
    id: "herausnehmen",
    title: "Eine andere Technologie nimmt heraus",
    description: "Eine eigene Prüfung mit <code>@Readiness</code> holt sich MicroProfile Health bei jeder " +
                 "Anfrage an <code>/health/ready</code> selbst aus dem Topf – ohne dass Dein Code sie aufruft.",
    state: function () {
      var s = leer();
      // Die Karte steht von Anfang an da, nur unsichtbar: So hat „Du“ schon den Platz, den
      // sie mit allen Annotationen braucht, und nichts verschiebt sich, wenn sie erscheint.
      s.klassen = [{ id: "check", name: "DatabaseReadinessCheck", zusatz: "implements HealthCheck {",
                     schluss: "}", zeilenOben: 2, platzhalter: true,
                     annos: [{ id: "methode-call", code: "java",
                               text: "public HealthCheckResponse call() {\n  // count the tickets: up or down\n}" }] }];
      s.techniken = ["aussen", "health"];
      s.servletTopf = false;
      s.luftig = true;
      return s;
    },
    steps: [
      schritt({
        title: "Die Ausgangslage",
        text: "<p>Der Topf ist leer. Rechts steht <b>MicroProfile Health</b> – das Feature " +
              "<code>mpHealth-4.0</code> (WildFly: der Layer <code>microprofile-health</code>). Es beantwortet " +
              "HTTP-Anfragen an <code>/health/ready</code>, schon ohne eigenen Code mit <code>UP</code>.</p>" +
              "<p>Gefragt wird <b>von außen</b> – vom Browser, von einem Load Balancer oder von Kubernetes, das " +
              "wissen will, ob es Anfragen schicken darf. Nur weiß Health nichts über Deine Anwendung: Lassen sich " +
              "die Tickets überhaupt lesen?</p>"
      }),
      schritt({
        title: "Eine Prüfung als Bean",
        text: "<p><code>DatabaseReadinessCheck</code> implementiert <code>HealthCheck</code> und damit dessen " +
              "einzige Methode <code>call()</code>: Sie zählt die Tickets und meldet <code>up</code> oder " +
              "<code>down</code>.</p>" +
              "<p>Mit <code>@ApplicationScoped</code> legst Du sie in den Topf. Für MicroProfile Health ist sie " +
              "damit aber noch eine Bean wie jede andere.</p>",
        tippe: [{ klasse: "check", text: "@ApplicationScoped" }],
        aktiv: ["bohne-check"],
        apply: function (s) {
          var k = finde(s.klassen, "check");
          k.platzhalter = false;
          k.annos.unshift({ text: "@ApplicationScoped" });
          // Oben an der Bean ansetzen: Unten setzt in Schritt 4 der Aufruf von call() an.
          s.drähte.push({ von: "klasse-check", nach: "bohne-check", art: "hinein", hoeheNach: 0.25 });
          s.bohnen.push({ id: "check", name: "DatabaseReadinessCheck", info: "@ApplicationScoped", herkunft: "du",
                          markePlatz: "@Readiness" });
        }
      }),
      schritt({
        title: "Ein Etikett für Health",
        text: "<p><code>@Readiness</code> ist ein <b>Qualifier</b> – ein Etikett an der Bean, auch im Topf. Nach " +
              "genau diesem Etikett sucht MicroProfile Health.</p>" +
              "<p>Eine Prüfung, ob die Anwendung überhaupt noch lebt, bekäme <code>@Liveness</code> und " +
              "erschiene unter <code>/health/live</code>.</p>",
        tippe: [{ klasse: "check", text: "@Readiness", platz: true }],
        aktiv: ["bohne-check"],
        apply: function (s) {
          finde(s.klassen, "check").annos.splice(1, 0, { text: "@Readiness" });
          finde(s.bohnen, "check").marke = "@Readiness";
        }
      }),
      schritt({
        title: "Eine Anfrage an /health/ready",
        text: "<p>Von außen kommt eine <b>HTTP-Anfrage</b>: <code>GET /health/ready</code>. Sie geht an " +
              "MicroProfile Health. Health nimmt sich <b>alle Beans mit <code>@Readiness</code></b> aus dem Topf " +
              "und ruft ihre Methode <code>call()</code> auf.</p>" +
              "<p>Die Antworten fasst es zusammen: <code>200</code> mit <code>\"status\": \"UP\"</code> und " +
              "Deiner Prüfung samt Anzahl der Tickets.</p>" +
              "<p><b>Dein Code ruft die Prüfung nirgends auf.</b> Was im Topf liegt, nehmen sich auch andere " +
              "Technologien heraus – und erweitern so das Verhalten Deiner Anwendung.</p>",
        aktiv: ["tech-aussen", "tech-health", "bohne-check"],
        merksatz: "Was im Topf liegt, nehmen sich auch andere Technologien heraus – MicroProfile Health etwa alle Beans mit @Readiness.",
        merksatzVerzug: 3600,
        apply: function (s) {
          // Von außen → Health → Bean im Topf → call() an der Klasse, danach die Antwort.
          s.chips.aussen = [{ id: "antwort", name: "200 · \"status\": \"UP\"", verzug: 2900 }];
          s.drähte.push({ von: "tech-aussen", nach: "tech-health", art: "aufruf", seite: "senkrecht", verzug: 300,
                          text: "GET /health/ready" });
          s.drähte.push({ von: "tech-health", nach: "bohne-check", art: "heraus", verzug: 1200 });
          s.drähte.push({ von: "bohne-check", nach: "methode-call", art: "aufruf", verzug: 2000, hoeheVon: 0.8 });
        }
      })
    ]
  });

  /* ===========================================================================
     SZENARIO 3 – Der Server legt etwas hinein
     =========================================================================== */
  sim.registerScenario({
    id: "server",
    title: "Der Server legt etwas hinein",
    description: "Konfigurationswerte aus MicroProfile Config und der <code>Validator</code> aus Bean " +
                 "Validation liegen schon im Topf – Du bestellst sie wie Deine eigenen Beans.",
    state: function () {
      var s = leer();
      // Alles, was später dazukommt, steht schon da, nur unsichtbar: die beiden Felder in der
      // Karte, die Beans des Servers im Topf, der Wert bei Config. So verschiebt sich nichts.
      s.klassen = [{ id: "service", name: "TicketService", zusatz: "{", schluss: "}",
                     annos: [{ text: "@ApplicationScoped" },
                             { text: "@Inject @ConfigProperty defaultPriority", verborgen: true },
                             { text: "@Inject Validator", verborgen: true },
                             { id: "methode-create", code: "java", text: CREATE_FEST }] }];
      s.bohnen = [
        { id: "service", name: "TicketService", info: "@ApplicationScoped", herkunft: "du" },
        { id: "config", name: "Konfigurationswerte", info: "aus MicroProfile Config", herkunft: "server",
          platzhalter: true },
        { id: "validator", name: "Validator", info: "aus Bean Validation", herkunft: "server", platzhalter: true }
      ];
      s.chips = { config: [{ id: "wert", name: "tickets.default-priority=MEDIUM", platzhalter: true }] };
      s.drähte = [{ von: "klasse-service", nach: "bohne-service", art: "hinein", hoeheNach: 0.25 }];
      s.techniken = ["config", "validation"];
      s.servletTopf = false;
      s.luftig = true;
      return s;
    },
    steps: [
      schritt({
        title: "Fest eingebaut",
        text: "<p>Der <code>TicketService</code> liegt im Topf. Hat ein neues Ticket keine Priorität, setzt " +
              "<code>create()</code> <code>MEDIUM</code> – <b>fest im Code</b>.</p>" +
              "<p>Für einen anderen Wert musst Du neu bauen und deployen, und in Test, Abnahme und Produktion gilt " +
              "zwangsläufig derselbe. Rechts stehen zwei Technologien des Servers, die selbst etwas zu bieten " +
              "haben: <b>MicroProfile Config</b> und <b>Bean Validation</b>.</p>",
        aktiv: ["methode-create"]
      }),
      schritt({
        title: "Der Server legt Werte hinein",
        text: "<p><b>MicroProfile Config</b> liest Werte aus mehreren Quellen – Systemproperties, " +
              "Umgebungsvariablen und die Datei <code>microprofile-config.properties</code> – und stellt sie in " +
              "den Topf.</p>" +
              "<p>Das hast nicht Du hineingelegt: Das Feature <code>mpConfig-3.1</code> (WildFly: der Layer " +
              "<code>microprofile-config</code>) bringt es mit.</p>",
        aktiv: ["tech-config", "bohne-config"],
        apply: function (s) {
          finde(s.chips.config, "wert").platzhalter = false;
          s.drähte.push({ von: "tech-config", nach: "bohne-config", art: "hinein", verzug: 700 });
          var b = finde(s.bohnen, "config");
          b.platzhalter = false;
          b.verzug = 1300;
        }
      }),
      schritt({
        title: "Bestellt wie eine eigene Bean",
        text: "<p>Mit <code>@Inject</code> und <code>@ConfigProperty(name = \"tickets.default-priority\")</code> " +
              "bestellst Du den Wert, <code>create()</code> nimmt ihn statt <code>MEDIUM</code>. " +
              "<code>@ConfigProperty</code> ist ein <b>Qualifier</b>: Er sagt, welcher Wert gemeint ist. Die " +
              "Umwandlung in <code>Ticket.Priority</code> übernimmt Config.</p>" +
              "<p>Fehlt der Schlüssel und gibt es kein <code>defaultValue</code>, scheitert schon das " +
              "<b>Deployment</b>. Eine Umgebungsvariable <code>TICKETS_DEFAULT_PRIORITY</code> überschreibt die " +
              "Datei – ohne neuen Build.</p>",
        tippe: [{ klasse: "service", text: "@Inject @ConfigProperty defaultPriority", platz: true }],
        aktiv: ["klasse-service"],
        apply: function (s) {
          var k = finde(s.klassen, "service");
          k.annos[1].verborgen = false;
          k.annos[3].text = CREATE_KONFIGURIERT;
          // Die Bean bestellt: Bogen links von der Bean, die bestellt, zu der, die geliefert wird.
          s.drähte.push({ von: "bohne-service", nach: "bohne-config", art: "inject", hoeheVon: 0.6, bogen: 36 });
        }
      }),
      schritt({
        title: "Auch Bean Validation liefert",
        text: "<p>Bean Validation legt einen <code>Validator</code> in den Topf – Du musst ihn nicht selbst über " +
              "die <code>ValidatorFactory</code> bauen.</p>" +
              "<p>Ebenso liegen weitere <b>eingebaute Beans</b> bereit, etwa <code>Event&lt;T&gt;</code> zum " +
              "Verschicken von Ereignissen.</p>",
        aktiv: ["tech-validation", "bohne-validator"],
        apply: function (s) {
          s.drähte.push({ von: "tech-validation", nach: "bohne-validator", art: "hinein", verzug: 200 });
          var b = finde(s.bohnen, "validator");
          b.platzhalter = false;
          b.verzug = 800;
        }
      }),
      schritt({
        title: "Bestellt wie jede andere Bean",
        text: "<p>Auch den <code>Validator</code> bestellst Du mit <code>@Inject</code>; <code>create()</code> " +
              "prüft das neue Ticket dann mit <code>validator.validate(ticket)</code>.</p>" +
              "<p><b>Nicht alles im Topf stammt von Dir.</b> Die Technologien des Servers legen ihre Dienste " +
              "dazu – und Du bestellst sie mit <code>@Inject</code> genauso wie Deine eigenen Beans.</p>",
        tippe: [{ klasse: "service", text: "@Inject Validator", platz: true }],
        aktiv: ["klasse-service"],
        merksatz: "Nicht alles im Topf stammt von Dir: Der Server legt seine Dienste dazu, und Du bestellst sie mit @Inject.",
        apply: function (s) {
          finde(s.klassen, "service").annos[2].verborgen = false;
          s.drähte.push({ von: "bohne-service", nach: "bohne-validator", art: "inject", hoeheVon: 0.85, bogen: 60 });
        }
      })
    ]
  });
})();
