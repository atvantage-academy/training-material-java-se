/* „Idempotenz in der Onion Architecture“ – zeichnet die Abhängigkeiten als Pfeile, hebt beim
   Hover einen Typ samt seinen Verbindungen bzw. eine Verbindung samt ihren Typen hervor,
   markiert den Typ, dessen Popup offen ist, und hält ihn über skr.state in der Adresse
   (#/?typ=…). Die Popups selbst öffnet der Browser (popover/popovertarget) – auch ohne
   dieses Skript. */
(function () {
  "use strict";

  const SVG = "http://www.w3.org/2000/svg";

  // Die Abhängigkeiten: von → nach, mit kurzer Beschriftung (text). Die Spitzen folgen der
  // UML: implementiert = hohles Dreieck, nutzt und beobachtet = offene Spitze (Referenz).
  // - In der Zwiebel zeigen sie nach innen; der Adapter in der Persistenz implementiert den
  //   Port im Querschnitt.
  // - kanal: aus boundary.rest.idempotency hinunter in den Querschnitt – durch die Rinne
  //   zwischen Boundary und Domäne, dann über eine eigene Spur zum Ziel, sonst kreuzten sie
  //   die Typen der Boundary.
  // - Im Querschnitt die Beziehungen des Interceptors wie in einem Klassendiagramm.
  // - still: erscheinen nur, wenn ihr Typ gewählt ist oder unter der Maus.
  const pfeile = [
    { von: "tickets-resource", nach: "ticket-service", art: "nutzt" },
    { von: "jpa-ticket-sink", nach: "ticket-sink", art: "implementiert" },
    { von: "ticket-event-logger", nach: "ticket-created-event", art: "beobachtet" },
    { von: "jpa-idempotent-execution", nach: "idempotency-records", art: "nutzt", text: "speichert mit" },
    { von: "jpa-idempotent-execution", nach: "idempotent-execution", art: "implementiert", text: "implementiert" },
    { von: "tickets-resource", nach: "idempotent", art: "nutzt", text: "trägt", kanal: 0 },
    { von: "idempotency-key-filter", nach: "idempotency-key-holder", art: "nutzt", text: "füllt", kanal: 1 },
    { von: "response-result-mapper", nach: "idempotent-result-mapper", art: "implementiert", text: "implementiert", kanal: 2 },
    { von: "idempotency-key-exception-mapper", nach: "idempotency-key-exception", art: "nutzt", text: "übersetzt", kanal: 3 },
    { von: "idempotent", nach: "idempotency-interceptor", art: "nutzt", text: "bindet" },
    { von: "idempotency-interceptor", nach: "idempotency-key-holder", art: "nutzt", text: "liest Schlüssel" },
    { von: "idempotency-interceptor", nach: "idempotent-result-mapper", art: "nutzt", text: "wandelt Ergebnis" },
    { von: "idempotency-interceptor", nach: "idempotency-key-exception", art: "nutzt", text: "wirft MISSING" },
    { von: "idempotency-interceptor", nach: "idempotent-execution", art: "nutzt", text: "führt einmal aus" },
    { von: "idempotency-interceptor", nach: "fingerprint", art: "nutzt", text: "bildet Fingerabdruck" },
    { von: "response-result-mapper", nach: "recorded-response", art: "nutzt", still: true },
    { von: "idempotency-records", nach: "idempotency-record-entity", art: "nutzt", still: true }
  ];

  let gewählt = "";
  // Was gerade unter der Maus (oder im Fokus) ist: ein Typ oder eine Verbindung.
  let hover = null;

  function knopf(id) {
    return document.querySelector('.is-zwiebel [data-is-typ="' + id + '"]');
  }

  function popup(id) {
    return id ? document.getElementById("is-info-" + id) : null;
  }

  // Merkt sich den Typ, dessen Popup offen ist, und zeichnet seine Pfeile hervorgehoben.
  function markieren(id) {
    gewählt = knopf(id) ? id : "";
    document.querySelectorAll(".is-zwiebel [data-is-typ]").forEach(function (k) {
      if (k.dataset.isTyp === gewählt) {
        k.setAttribute("data-is-aktiv", "");
      } else {
        k.removeAttribute("data-is-aktiv");
      }
    });
    zeichnen();
  }

  // ---------------------------------------------------------------------------
  // HOVER – ein Typ: er und alle seine Verbindungen; eine Verbindung: sie und ihre Typen.
  // ---------------------------------------------------------------------------
  function hervorheben() {
    let typen = [];
    let nummern = [];
    if (hover && hover.typ) {
      typen = [hover.typ];
      pfeile.forEach(function (p, k) {
        if (p.von === hover.typ || p.nach === hover.typ) nummern.push(k);
      });
    } else if (hover && hover.pfeil !== undefined) {
      const p = pfeile[hover.pfeil];
      typen = [p.von, p.nach];
      nummern = [hover.pfeil];
    }
    document.querySelectorAll(".is-zwiebel [data-is-typ]").forEach(function (k) {
      k.classList.toggle("is-typ--hover", typen.indexOf(k.dataset.isTyp) !== -1);
    });
    document.querySelectorAll(".is-pfeile [data-is-pfeil]").forEach(function (e) {
      e.classList.toggle("is-hover", nummern.indexOf(Number(e.dataset.isPfeil)) !== -1);
    });
  }

  function setzeHover(neu) {
    hover = neu;
    hervorheben();
  }

  // ---------------------------------------------------------------------------
  // PFEILE – gerade Linien von Rand zu Rand, neu bei jeder Größenänderung.
  // ---------------------------------------------------------------------------
  function rahmen(element, bezug) {
    const r = element.getBoundingClientRect();
    return {
      x: r.left - bezug.left, y: r.top - bezug.top,
      b: r.width, h: r.height,
      mx: r.left - bezug.left + r.width / 2, my: r.top - bezug.top + r.height / 2
    };
  }

  // Wo verlässt die Linie vom Mittelpunkt in Richtung (dx, dy) den Rahmen?
  function randpunkt(r, dx, dy, abstand) {
    const sx = dx === 0 ? Infinity : (r.b / 2 + abstand) / Math.abs(dx);
    const sy = dy === 0 ? Infinity : (r.h / 2 + abstand) / Math.abs(dy);
    const s = Math.min(sx, sy);
    return { x: r.mx + dx * s, y: r.my + dy * s };
  }

  function element(name, attribute) {
    const e = document.createElementNS(SVG, name);
    Object.keys(attribute).forEach(function (k) { e.setAttribute(k, attribute[k]); });
    return e;
  }

  function punkteText(punkte) {
    return punkte.map(function (q) { return q.x + "," + q.y; }).join(" ");
  }

  // Eine Verbindung: unsichtbare Trefferlinie (für die Maus), sichtbare Linie und Spitze.
  // Das hohle Dreieck sitzt am Ende, die Linie endet an seiner Basis; die offene Spitze
  // sind zwei Striche am Ende der Linie.
  function verbindung(svg, k, p, punkte, aktiv) {
    const ende = punkte[punkte.length - 1];
    const vorher = punkte[punkte.length - 2];
    const länge = Math.hypot(ende.x - vorher.x, ende.y - vorher.y) || 1;
    const dx = (ende.x - vorher.x) / länge;
    const dy = (ende.y - vorher.y) / länge;
    const spitzeLänge = 11;
    const spitzeBreite = 6;
    const basis = { x: ende.x - dx * spitzeLänge, y: ende.y - dy * spitzeLänge };
    const nx = -dy * spitzeBreite;
    const ny = dx * spitzeBreite;
    const hohl = p.art === "implementiert";
    const still = p.still ? " is-still" : "";

    const linie = hohl ? punkte.slice(0, -1).concat([basis]) : punkte;
    svg.appendChild(element("polyline", {
      points: punkteText(linie),
      class: "is-pfeil is-pfeil--" + p.art + (aktiv ? " is-pfeil--aktiv" : "") + still,
      "data-is-pfeil": k
    }));
    const flügel = [
      { x: basis.x + nx, y: basis.y + ny },
      ende,
      { x: basis.x - nx, y: basis.y - ny }
    ];
    svg.appendChild(element(hohl ? "polygon" : "polyline", {
      points: punkteText(flügel),
      class: "is-spitze" + (hohl ? " is-spitze--hohl" : "")
        + (aktiv ? " is-spitze--aktiv" : "") + still,
      "data-is-pfeil": k
    }));
    const treffer = element("polyline", {
      points: punkteText(punkte),
      class: "is-treffer" + still,
      "data-is-pfeil": k
    });
    treffer.addEventListener("mouseenter", function () { setzeHover({ pfeil: k }); });
    treffer.addEventListener("mouseleave", function () { setzeHover(null); });
    svg.appendChild(treffer);
  }

  function beschriften(schrift, k, p, x, y, aktiv, anker) {
    const t = element("text", {
      x: x, y: y,
      "text-anchor": anker || "middle",
      class: "is-beschriftung" + (aktiv ? " is-beschriftung--aktiv" : "")
        + (p.still ? " is-still" : ""),
      "data-is-pfeil": k
    });
    t.textContent = p.text;
    schrift.appendChild(t);
  }

  // Die Senkrechte eines Kanals in der Rinne: der oberste Typ innen, jeder weitere weiter
  // außen – so kreuzt kein waagerechter Abgang die Senkrechte eines Typs darüber.
  function rinneX(rs, kanal) {
    return rs.x + rs.b + 8 + kanal * 8;
  }

  // Welche Spur (0 = die unterste über dem Querschnitt) bekommt welcher Kanal? Damit sich
  // nichts kreuzt, biegt von den Pfeilen nach links der innerste zuerst ab (höchste Spur),
  // von denen nach rechts der äußerste. Die Ziele stehen dazu in der Reihenfolge ihrer
  // Quellen im Querschnitt.
  function spurenVergeben(bezug, rs) {
    const links = [];
    const rechts = [];
    pfeile.forEach(function (p, k) {
      if (p.kanal === undefined) return;
      const b = knopf(p.nach);
      if (!b) return;
      const x = rinneX(rs, p.kanal);
      (rahmen(b, bezug).mx < x ? links : rechts).push({ k: k, x: x });
    });
    // Von oben nach unten: links nach x aufsteigend, rechts nach x absteigend.
    links.sort(function (a, b) { return a.x - b.x; });
    rechts.sort(function (a, b) { return b.x - a.x; });
    const reihe = links.concat(rechts);
    const spuren = {};
    reihe.forEach(function (e, i) { spuren[e.k] = reihe.length - 1 - i; });
    return spuren;
  }

  function zeichnen() {
    const zwiebel = document.getElementById("is-zwiebel");
    if (!zwiebel) return;
    let svg = zwiebel.querySelector(".is-pfeile");
    if (!svg) {
      svg = element("svg", { class: "is-pfeile", "aria-hidden": "true", focusable: "false" });
      zwiebel.appendChild(svg);
    }
    svg.replaceChildren();
    const bezug = zwiebel.getBoundingClientRect();
    // Schmal sind die Schichten untereinander gestapelt, und jeder Pfeil kreuzte die Typen
    // dazwischen – dann keine Pfeile; wen ein Typ kennt, steht in seinem Popup. Erst ab
    // dieser Breite steht auch der Querschnitt als Klassendiagramm. rem wie in den
    // Container-Queries des Stils: die Schriftgröße der Wurzel.
    const rem = parseFloat(getComputedStyle(document.documentElement).fontSize);
    if (bezug.width < 64 * rem) return;
    const sektor = zwiebel.querySelector(".is-sektor--boundary");
    const quer = zwiebel.querySelector(".is-quer");
    const rs = sektor ? rahmen(sektor, bezug) : null;
    const rq = quer ? rahmen(quer, bezug) : null;
    // Die Beschriftungen kommen zuletzt, über alle Linien.
    const schrift = element("g", {});
    const spuren = rs && rq ? spurenVergeben(bezug, rs) : {};

    pfeile.forEach(function (p, k) {
      const aktiv = gewählt !== "" && (p.von === gewählt || p.nach === gewählt);
      const a = knopf(p.von);
      const b = knopf(p.nach);
      if (!a || !b) return;
      const ra = rahmen(a, bezug);
      const rb = rahmen(b, bezug);
      let punkte;
      if (p.kanal !== undefined && rs && rq) {
        // Rechts aus dem Typ in die Rinne, darin hinunter bis zur eigenen Spur über dem
        // Querschnitt, auf ihr zum Ziel und von oben hinein. Jede Spur eine eigene Höhe,
        // jede Senkrechte eine eigene Stelle in der Rinne.
        const rinne = rinneX(rs, p.kanal);
        const spur = rq.y - 16 - spuren[k] * 14;
        punkte = [
          { x: ra.x + ra.b + 2, y: ra.my + 7 },
          { x: rinne, y: ra.my + 7 },
          { x: rinne, y: spur },
          { x: rb.mx, y: spur },
          { x: rb.mx, y: rb.y - 3 }
        ];
        if (p.text) beschriften(schrift, k, p, rb.mx + 10, rb.y - 9, aktiv, "start");
      } else {
        const länge = Math.hypot(rb.mx - ra.mx, rb.my - ra.my) || 1;
        const dx = (rb.mx - ra.mx) / länge;
        const dy = (rb.my - ra.my) / länge;
        punkte = [randpunkt(ra, dx, dy, 3), randpunkt(rb, -dx, -dy, 4)];
        if (p.text) {
          const mitte = {
            x: (punkte[0].x + punkte[1].x) / 2,
            y: (punkte[0].y + punkte[1].y) / 2
          };
          // Senkrechte Pfeile: Beschriftung daneben, sonst darüber.
          if (Math.abs(dy) > 0.9) {
            beschriften(schrift, k, p, mitte.x + 6, mitte.y + 4, aktiv, "start");
          } else {
            beschriften(schrift, k, p, mitte.x, mitte.y - 5, aktiv);
          }
        }
      }
      verbindung(svg, k, p, punkte, aktiv);
    });
    svg.appendChild(schrift);
    // Nach jedem Neuzeichnen: was gerade unter der Maus ist, bleibt hervorgehoben.
    hervorheben();
  }

  // ---------------------------------------------------------------------------
  // START
  // ---------------------------------------------------------------------------
  function starten() {
    const zwiebel = document.getElementById("is-zwiebel");
    if (!zwiebel) return;

    // Hover und Fokus auf einem Typ: er und seine Verbindungen.
    zwiebel.querySelectorAll("[data-is-typ]").forEach(function (k) {
      const an = function () { setzeHover({ typ: k.dataset.isTyp }); };
      const aus = function () { setzeHover(null); };
      k.addEventListener("mouseenter", an);
      k.addEventListener("focus", an);
      k.addEventListener("mouseleave", aus);
      k.addEventListener("blur", aus);
    });

    // Der Browser öffnet und schließt die Popups; hier nur mitschreiben, welches offen ist.
    document.querySelectorAll(".is-popup").forEach(function (p) {
      const id = p.id.replace(/^is-info-/, "");
      p.addEventListener("toggle", function (e) {
        if (e.newState === "open") {
          markieren(id);
        } else if (gewählt === id) {
          markieren("");
        }
        if (window.skr && window.skr.state) window.skr.state.update();
      });
    });

    if (window.ResizeObserver) {
      new ResizeObserver(zeichnen).observe(zwiebel);
    } else {
      window.addEventListener("resize", zeichnen);
    }
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(zeichnen);
    zeichnen();

    // ADRESSE – über skr.state, nie selbst ins Fragment schreiben.
    if (window.skr && window.skr.state) {
      window.skr.state.register({
        key: "typ",
        read: function () { return gewählt; },
        apply: function (wert) {
          const ziel = popup(String(wert || ""));
          if (ziel && ziel.showPopover && !ziel.matches(":popover-open")) {
            ziel.showPopover();
          } else if (!ziel) {
            const offen = document.querySelector(".is-popup:popover-open");
            if (offen) offen.hidePopover();
            markieren("");
          }
        }
      });
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", starten);
  } else {
    starten();
  }
})();
