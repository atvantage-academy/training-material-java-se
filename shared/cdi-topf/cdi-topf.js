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
       klassen  – Karten links:   { id, name, annos: [{ text, problem }] }
       bohnen   – Beans im Topf:  { id, name, info, etikett, herkunft: "du" | "server" }
       chips    – je Technik rechts eine Liste { id, name }
       drähte   – bleibende Linien { von, nach, art: "inject" | "heraus" }
       momente  – Linien nur dieses Schritts (art "hinein")
       aktiv    – hervorgehobene Elemente („bohne-service“, „tech-servlet“ …)
       code     – Schlüssel in CODE, markiere – Text der markierten Zeile
     =========================================================================== */

  var sim = window.skr.ext.didaktikon.simulation;
  var SVG_NS = "http://www.w3.org/2000/svg";
  var TECHNIKEN = ["servlet", "pages", "faces", "rest", "validation", "persistence", "config"];

  function el(id) { return document.getElementById(id); }

  function esc(t) {
    return String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }

  /* ---------------------------------------------------------------------------
     DER CODE JE SCHRITT – Java auf Englisch (A-033), Paket de.schulung.tickets.
     Importe aus java.util sind weggelassen („gekürzt“), die aus jakarta.* und
     MicroProfile stehen da: Sie zeigen, woher die Annotationen kommen.
  --------------------------------------------------------------------------- */
  var CODE = {
    "s1-service-plain": {
      datei: "TicketService.java · gekürzt", sprache: "java",
      text: [
        "package de.schulung.tickets;",
        "",
        "public class TicketService {",
        "",
        "  private final Map<UUID, Ticket> tickets = new ConcurrentHashMap<>();",
        "",
        "  public Stream<Ticket> findAll() {",
        "    return tickets.values().stream();",
        "  }",
        "",
        "  public Ticket create(Ticket ticket) {",
        "    // set id and createdAt, put into the map …",
        "  }",
        "}"
      ]
    },
    "s1-read-new": {
      datei: "ReadTicketsServlet.java · gekürzt", sprache: "java",
      text: [
        "package de.schulung.tickets;",
        "",
        "import jakarta.servlet.annotation.WebServlet;",
        "import jakarta.servlet.http.HttpServlet;",
        "",
        "@WebServlet(\"/tickets\")",
        "public class ReadTicketsServlet extends HttpServlet {",
        "",
        "  // every servlet creates its own service, with its own tickets",
        "  private final TicketService ticketService = new TicketService();",
        "",
        "  // doGet(…) shows ticketService.findAll()",
        "}"
      ]
    },
    "s1-service-scoped": {
      datei: "TicketService.java · gekürzt", sprache: "java",
      text: [
        "package de.schulung.tickets;",
        "",
        "import jakarta.annotation.PostConstruct;",
        "import jakarta.enterprise.context.ApplicationScoped;",
        "",
        "@ApplicationScoped",
        "public class TicketService {",
        "",
        "  private final Map<UUID, Ticket> tickets = new ConcurrentHashMap<>();",
        "",
        "  @PostConstruct",
        "  void addSampleData() {",
        "    create(new Ticket().setTitle(\"Printer on fire\"));",
        "  }",
        "",
        "  // findAll(), findByStatus(…), findById(…), create(…) as before",
        "}"
      ]
    },
    "s1-read-inject": {
      datei: "ReadTicketsServlet.java · gekürzt", sprache: "java",
      text: [
        "package de.schulung.tickets;",
        "",
        "import jakarta.inject.Inject;",
        "import jakarta.servlet.annotation.WebServlet;",
        "import jakarta.servlet.http.HttpServlet;",
        "",
        "@WebServlet(\"/tickets\")",
        "public class ReadTicketsServlet extends HttpServlet {",
        "",
        "  @Inject",
        "  private TicketService ticketService;",
        "",
        "  // doGet(…) shows ticketService.findAll()",
        "}"
      ]
    },
    "s1-create-inject": {
      datei: "CreateTicketServlet.java · gekürzt", sprache: "java",
      text: [
        "package de.schulung.tickets;",
        "",
        "import jakarta.inject.Inject;",
        "import jakarta.servlet.annotation.WebServlet;",
        "import jakarta.servlet.http.HttpServlet;",
        "",
        "@WebServlet(\"/create-ticket\")",
        "public class CreateTicketServlet extends HttpServlet {",
        "",
        "  @Inject",
        "  private TicketService ticketService;",
        "",
        "  // doPost(…) calls ticketService.create(…)",
        "}"
      ]
    },

    "s2-jsp-plain": {
      datei: "WEB-INF/views/tickets.jsp · Ausschnitt", sprache: "xml",
      text: [
        "<h1>Tickets</h1>",
        "<table>",
        "  <c:forEach var=\"ticket\" items=\"${tickets}\">",
        "    <tr>",
        "      <td>${ticket.title}</td>",
        "    </tr>",
        "  </c:forEach>",
        "</table>"
      ]
    },
    "s2-read-attribute": {
      datei: "ReadTicketsServlet.java · Ausschnitt", sprache: "java",
      text: [
        "@Override",
        "protected void doGet(HttpServletRequest req, HttpServletResponse resp)",
        "    throws ServletException, IOException {",
        "  req.setAttribute(\"tickets\", ticketService.findAll().toList());",
        "  req.setAttribute(\"openCount\",",
        "      ticketService.findByStatus(Ticket.Status.OPEN).count());",
        "  req.getRequestDispatcher(\"/WEB-INF/views/tickets.jsp\")",
        "      .forward(req, resp);",
        "}"
      ]
    },
    "s2-stats-scoped": {
      datei: "TicketStats.java", sprache: "java",
      text: [
        "package de.schulung.tickets;",
        "",
        "import jakarta.enterprise.context.RequestScoped;",
        "import jakarta.inject.Inject;",
        "",
        "@RequestScoped",
        "public class TicketStats {",
        "",
        "  @Inject",
        "  private TicketService ticketService;",
        "",
        "  public long getOpenCount() {",
        "    return ticketService.findByStatus(Ticket.Status.OPEN).count();",
        "  }",
        "}"
      ]
    },
    "s2-stats-named": {
      datei: "TicketStats.java", sprache: "java",
      text: [
        "package de.schulung.tickets;",
        "",
        "import jakarta.enterprise.context.RequestScoped;",
        "import jakarta.inject.Inject;",
        "import jakarta.inject.Named;",
        "",
        "@Named",
        "@RequestScoped",
        "public class TicketStats {",
        "",
        "  @Inject",
        "  private TicketService ticketService;",
        "",
        "  public long getOpenCount() {",
        "    return ticketService.findByStatus(Ticket.Status.OPEN).count();",
        "  }",
        "}"
      ]
    },
    "s2-jsp-stats": {
      datei: "WEB-INF/views/tickets.jsp · Ausschnitt", sprache: "xml",
      text: [
        "<h1>Tickets</h1>",
        "<p>Open tickets: ${ticketStats.openCount}</p>",
        "<table>",
        "  <c:forEach var=\"ticket\" items=\"${tickets}\">",
        "    <tr>",
        "      <td>${ticket.title}</td>",
        "    </tr>",
        "  </c:forEach>",
        "</table>"
      ]
    },
    "s2-faces": {
      datei: "tickets.xhtml · Ausschnitt (Jakarta Faces)", sprache: "xml",
      text: [
        "<h1>Tickets</h1>",
        "<p>Open tickets: #{ticketStats.openCount}</p>"
      ]
    },

    "s3-service-fixed": {
      datei: "TicketService.java · gekürzt", sprache: "java",
      text: [
        "@ApplicationScoped",
        "public class TicketService {",
        "",
        "  public Ticket create(Ticket ticket) {",
        "    if (ticket.getPriority() == null) {",
        "      ticket.setPriority(Ticket.Priority.MEDIUM);",
        "    }",
        "    // set id and createdAt, put into the map …",
        "    return ticket;",
        "  }",
        "}"
      ]
    },
    "s3-properties": {
      datei: "src/main/resources/META-INF/microprofile-config.properties", sprache: "properties",
      text: [
        "tickets.default-priority=MEDIUM"
      ]
    },
    "s3-service-config": {
      datei: "TicketService.java · gekürzt", sprache: "java",
      text: [
        "package de.schulung.tickets;",
        "",
        "import jakarta.enterprise.context.ApplicationScoped;",
        "import jakarta.inject.Inject;",
        "import org.eclipse.microprofile.config.inject.ConfigProperty;",
        "",
        "@ApplicationScoped",
        "public class TicketService {",
        "",
        "  @Inject",
        "  @ConfigProperty(name = \"tickets.default-priority\")",
        "  private Ticket.Priority defaultPriority;",
        "",
        "  public Ticket create(Ticket ticket) {",
        "    if (ticket.getPriority() == null) {",
        "      ticket.setPriority(defaultPriority);",
        "    }",
        "    // set id and createdAt, put into the map …",
        "    return ticket;",
        "  }",
        "}"
      ]
    },
    "s3-create-validator": {
      datei: "CreateTicketServlet.java · gekürzt", sprache: "java",
      text: [
        "package de.schulung.tickets;",
        "",
        "import jakarta.inject.Inject;",
        "import jakarta.servlet.annotation.WebServlet;",
        "import jakarta.servlet.http.HttpServlet;",
        "import jakarta.validation.Validator;",
        "",
        "@WebServlet(\"/create-ticket\")",
        "public class CreateTicketServlet extends HttpServlet {",
        "",
        "  @Inject",
        "  private TicketService ticketService;",
        "",
        "  @Inject",
        "  private Validator validator;",
        "",
        "  // doPost(…) checks the new ticket with validator.validate(ticket)",
        "}"
      ]
    }
  };

  /* ---------------------------------------------------------------------------
     HILFEN FÜR DIE SCHRITTE – sie verändern nur den Zustand.
  --------------------------------------------------------------------------- */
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
        if (d.code) s.code = d.code;
        s.markiere = d.markiere || null;
        s.aktiv = d.aktiv || [];
        s.momente = d.momente || [];
        s.merksatz = d.merksatz || null;
        if (d.apply) d.apply(s);
      }
    };
  }

  function leer() {
    return { klassen: [], bohnen: [], chips: {}, drähte: [], momente: [], aktiv: [],
             code: null, markiere: null, merksatz: null };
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
        c.innerHTML = '<p class="topf__klasse-name"></p><ul class="topf__annos"></ul>';
        return c;
      },
      update: function (c, k) {
        c.id = "topf-klasse-" + k.id;
        c.querySelector(".topf__klasse-name").textContent = k.name;
        var liste = c.querySelector(".topf__annos");
        var neu = k.annos.map(function (a) {
          return '<li class="topf__anno' + (a.problem ? " topf__anno--problem" : "") + '">' + esc(a.text) + "</li>";
        }).join("");
        var vorher = liste.innerHTML;
        liste.innerHTML = neu;
        if (animiert && vorher !== "" && vorher !== liste.innerHTML) sim.pulse(c);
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
                      '<span class="topf__bohne-info"></span>';
        return c;
      },
      update: function (c, b) {
        c.id = "topf-bohne-" + b.id;
        c.querySelector(".topf__bohne-name").textContent = b.name;
        c.querySelector(".topf__bohne-info").textContent = b.info || "";
        var etikett = c.querySelector(".topf__bohne-etikett");
        var vorher = etikett.textContent;
        etikett.textContent = b.etikett ? "„" + b.etikett + "“" : "";
        etikett.hidden = !b.etikett;
        if (animiert && vorher !== etikett.textContent && b.etikett) sim.pulse(c);
      }
    });
    el("topf-leer").hidden = s.bohnen.length > 0;

    TECHNIKEN.forEach(function (t) {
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
        }
      });
    });

    hervorheben(s.aktiv);

    var merksatz = el("topf-merksatz");
    merksatz.hidden = !s.merksatz;
    merksatz.textContent = s.merksatz || "";

    zeigeCode(ctx.scenario, s);
    zeichneDrähte(s, ctx);
  }

  function hervorheben(aktiv) {
    var topf = el("topf");
    Array.prototype.forEach.call(
      topf.querySelectorAll(".topf__klasse.is-active, .topf__bohne.is-active, .topf__chip.is-active, .topf__tech.is-active"),
      function (n) { n.classList.remove("is-active"); });
    aktiv.forEach(function (a) {
      var n = el("topf-" + a);
      if (n) n.classList.add("is-active");
    });
  }

  /* ---------------------------------------------------------------------------
     CODE – gefärbt von der Hervorhebung des Skriptoriums. Java, XML und
     Properties stehen sonst nirgends auf der Seite; sie werden nachgeladen,
     danach wird der Code neu gefärbt.
  --------------------------------------------------------------------------- */
  var farbenGeladen = false;

  function färben(text, sprache) {
    var h = window.skr && window.skr.highlight;
    if (farbenGeladen && h && h.code) {
      try { return h.code(text, sprache); } catch (e) { /* ungefärbt */ }
    }
    return esc(text);
  }

  function zeigeCode(kid, s) {
    var pre = el(kid + "-pre");
    var code = el(kid + "-code");
    if (!pre || !code) return;
    var c = s.code ? CODE[s.code] : null;
    var text = c ? c.text.join("\n") : "";
    var schlüssel = (s.code || "") + (farbenGeladen ? "|farbig" : "");
    if (pre.getAttribute("data-topf-code") !== schlüssel) {
      pre.setAttribute("data-topf-code", schlüssel);
      code.className = c ? "language-" + c.sprache : "";
      code.innerHTML = c ? färben(text, c.sprache) : "";
      el(kid + "-datei").textContent = c ? c.datei : "";
      pre.dispatchEvent(new CustomEvent("skr-content-added", { bubbles: true }));
    }
    var zeile = null;
    if (c && s.markiere) {
      for (var i = 0; i < c.text.length; i++) {
        if (c.text[i].indexOf(s.markiere) >= 0) { zeile = i; break; }
      }
    }
    sim.codeLine(pre, zeile);
  }

  function farbenLaden() {
    var h = window.skr && window.skr.highlight;
    if (!(h && h.load)) return;
    Promise.all([h.load("java"), h.load("xml"), h.load("properties")]).then(function () {
      farbenGeladen = true;
      if (letzter) {
        zeigeCode(letzter.ctx.scenario, letzter.s);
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
    Array.prototype.forEach.call(svg.querySelectorAll(".topf__draht"), function (p) { p.remove(); });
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
      var pfad = document.createElementNS(SVG_NS, "path");
      pfad.setAttribute("d", route(von.getBoundingClientRect(), nach.getBoundingClientRect(), rahmen));
      var neu = !still && ctx.animated && (eintrag.moment || !gezeichnet[schlüssel]);
      pfad.setAttribute("class", "topf__draht topf__draht--" + d.art + (neu ? " topf__draht--neu" : ""));
      pfad.setAttribute("marker-end", "url(#topf-spitze-" + d.art + ")");
      svg.appendChild(pfad);
    });
    if (!still) gezeichnet = jetzt;
  }

  function route(a, b, r) {
    var abstand = 4;
    var sx, sy, ex, ey, waagerecht;
    if (b.left >= a.right + 8) {
      sx = a.right; sy = a.top + a.height / 2; ex = b.left - abstand; ey = b.top + b.height / 2; waagerecht = true;
    } else if (b.right <= a.left - 8) {
      sx = a.left; sy = a.top + a.height / 2; ex = b.right + abstand; ey = b.top + b.height / 2; waagerecht = true;
    } else {
      // Übereinander (Beans im Topf): als Bogen links außen herum, damit der Draht samt
      // Pfeilspitze keine Beschriftung verdeckt.
      var links = Math.min(a.left, b.left) - 28 - r.left;
      var p = function (n) { return Math.round(n * 10) / 10; };
      var ax = a.left - r.left, ay = a.top + a.height / 2 - r.top;
      var bx = b.left - abstand - r.left, by = b.top + b.height / 2 - r.top;
      return "M " + p(ax) + " " + p(ay) + " C " + p(links) + " " + p(ay) + ", " +
             p(links) + " " + p(by) + ", " + p(bx) + " " + p(by);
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
    description: "Du machst eine Klasse mit <code>@ApplicationScoped</code> zur Bean, die Servlets " +
                 "bestellen sie mit <code>@Inject</code> – und der Topf verbindet beides.",
    state: function () {
      var s = leer();
      s.klassen = [
        { id: "service", name: "TicketService", annos: [] },
        { id: "read", name: "ReadTicketsServlet", annos: [{ text: "@WebServlet" }] },
        { id: "create", name: "CreateTicketServlet", annos: [{ text: "@WebServlet" }] }
      ];
      s.chips = { servlet: [{ id: "read", name: "ReadTicketsServlet" }, { id: "create", name: "CreateTicketServlet" }] };
      return s;
    },
    steps: [
      schritt({
        title: "Drei Bereiche",
        text: "<p>Links liegen <b>Deine Klassen</b>. Rechts stehen die <b>Technologien des Servers</b> – " +
              "Open Liberty oder WildFly bringen sie mit. In der Mitte steht der <b>Topf</b>: der CDI-Container.</p>" +
              "<p>Die beiden Servlets hast Du schon mit <code>@WebServlet</code> beim <b>Servlet-Container</b> " +
              "angemeldet. Er erzeugt sie und ruft sie bei jeder Anfrage auf. Der Topf ist noch leer.</p>",
        code: "s1-service-plain"
      }),
      schritt({
        title: "Jeder kocht sein eigenes Süppchen",
        text: "<p>Beide Servlets brauchen den <code>TicketService</code>. Erzeugt jedes ihn selbst mit " +
              "<code>new</code>, hat jedes seine <b>eigene Instanz</b> – mit eigenen Tickets.</p>" +
              "<p>Ein Ticket, das <code>CreateTicketServlet</code> anlegt, sieht <code>ReadTicketsServlet</code> " +
              "nie. Und wer die Klasse austauschen will, muss jede Stelle mit <code>new</code> finden.</p>",
        code: "s1-read-new",
        markiere: "new TicketService()",
        aktiv: ["klasse-read", "klasse-create"],
        apply: function (s) {
          anno(s, "read", "new TicketService()", true);
          anno(s, "create", "new TicketService()", true);
        }
      }),
      schritt({
        title: "Annotieren heißt hineinlegen",
        text: "<p>Mit <code>@ApplicationScoped</code> legst Du die Klasse <b>in den Topf</b>. Beim Deployment " +
              "sucht der Container nach Klassen mit so einer Annotation – eine <code>beans.xml</code> brauchst " +
              "Du dafür nicht.</p>" +
              "<p>Ab jetzt ist <code>TicketService</code> eine <b>Bean</b>: Der Container erzeugt sie, ruft die " +
              "Methode mit <code>@PostConstruct</code> auf und hält <b>eine Instanz für die ganze Anwendung</b>.</p>",
        code: "s1-service-scoped",
        markiere: "@ApplicationScoped",
        aktiv: ["bohne-service"],
        momente: [{ von: "klasse-service", nach: "bohne-service", art: "hinein" }],
        apply: function (s) {
          anno(s, "service", "@ApplicationScoped");
          s.bohnen.push({ id: "service", name: "TicketService", info: "@ApplicationScoped", herkunft: "du" });
        }
      }),
      schritt({
        title: "Bestellen statt erzeugen",
        text: "<p>Statt <code>new</code> schreibst Du <code>@Inject</code> an das Feld – Du <b>bestellst</b> " +
              "einen <code>TicketService</code>.</p>" +
              "<p>Das Servlet selbst liegt <b>nicht im Topf</b>, es gehört dem Servlet-Container. Der unterstützt " +
              "aber Injection: Bevor das Servlet die erste Anfrage bekommt, füllt der Topf das Feld. Welche Bean " +
              "passt, entscheidet der <b>Typ</b> des Feldes.</p>",
        code: "s1-read-inject",
        markiere: "@Inject",
        aktiv: ["chip-read", "tech-servlet"],
        apply: function (s) {
          ohneAnno(s, "read", "new TicketService()");
          anno(s, "read", "@Inject TicketService");
          s.drähte.push({ von: "bohne-service", nach: "chip-read", art: "inject" });
        }
      }),
      schritt({
        title: "Eine Bean für alle",
        text: "<p>Auch <code>CreateTicketServlet</code> bestellt mit <code>@Inject</code> – und bekommt " +
              "<b>dieselbe Instanz</b>. Ein angelegtes Ticket erscheint jetzt in der Liste.</p>" +
              "<p>Wie viele Instanzen es gibt, entscheidet der <b>Scope</b>: <code>@ApplicationScoped</code> eine " +
              "für die ganze Anwendung, <code>@RequestScoped</code> eine je Anfrage.</p>",
        code: "s1-create-inject",
        markiere: "@Inject",
        aktiv: ["chip-create", "bohne-service"],
        apply: function (s) {
          ohneAnno(s, "create", "new TicketService()");
          anno(s, "create", "@Inject TicketService");
          s.drähte.push({ von: "bohne-service", nach: "chip-create", art: "inject" });
        }
      }),
      schritt({
        title: "Zum Mitnehmen",
        text: "<p><b>Annotieren legt hinein, <code>@Inject</code> bestellt.</b> Verdrahtet wird im Topf, nicht " +
              "in Deinem Code – kein <code>new</code>, kein <code>static</code>.</p>",
        merksatz: "Annotieren legt hinein, @Inject bestellt – verdrahtet wird im Topf, nicht in Deinem Code."
      })
    ]
  });

  /* ===========================================================================
     SZENARIO 2 – Eine andere Technologie nimmt heraus
     =========================================================================== */
  sim.registerScenario({
    id: "herausnehmen",
    title: "Eine andere Technologie nimmt heraus",
    description: "Eine Bean mit <code>@Named</code> liest die JSP per Expression Language direkt aus dem " +
                 "Topf – ohne dass Dein Code sie weiterreicht. In der Ticket-App noch nicht genutzt.",
    state: function () {
      var s = leer();
      s.klassen = [
        { id: "service", name: "TicketService", annos: [{ text: "@ApplicationScoped" }] },
        { id: "read", name: "ReadTicketsServlet", annos: [{ text: "@WebServlet" }, { text: "@Inject TicketService" }] }
      ];
      s.bohnen = [{ id: "service", name: "TicketService", info: "@ApplicationScoped", herkunft: "du" }];
      s.chips = {
        servlet: [{ id: "read", name: "ReadTicketsServlet" }],
        pages: [{ id: "jsp", name: "tickets.jsp" }]
      };
      s.drähte = [{ von: "bohne-service", nach: "chip-read", art: "inject" }];
      return s;
    },
    steps: [
      schritt({
        title: "Die Ausgangslage",
        text: "<p>Der <code>TicketService</code> liegt im Topf, <code>ReadTicketsServlet</code> bekommt ihn per " +
              "<code>@Inject</code>. Rechts rendert <b>Jakarta Pages</b> die Liste aus <code>tickets.jsp</code>.</p>" +
              "<p>Die JSP kennt nur, was das Servlet ihr als Attribut mitgibt – hier die Liste " +
              "<code>tickets</code>.</p>",
        code: "s2-jsp-plain"
      }),
      schritt({
        title: "Die Seite will mehr wissen",
        text: "<p>Über der Liste soll stehen, <b>wie viele Tickets offen sind</b>. Bisher heißt das: Das Servlet " +
              "rechnet und legt das Ergebnis als Attribut in die Anfrage.</p>" +
              "<p>Jede weitere Zahl auf der Seite ist eine weitere Zeile im Servlet – auch wenn das Servlet selbst " +
              "damit nichts anfängt.</p>",
        code: "s2-read-attribute",
        markiere: "setAttribute(\"openCount\"",
        aktiv: ["klasse-read", "chip-jsp"],
        apply: function (s) {
          anno(s, "read", "setAttribute(\"openCount\", …)", true);
        }
      }),
      schritt({
        title: "Eine Bean für die Seite",
        text: "<p><code>TicketStats</code> rechnet die Zahl selbst aus. <code>@RequestScoped</code> legt sie in den " +
              "Topf – je Anfrage eine frische Instanz, die Zahl stimmt also immer.</p>" +
              "<p>Den <code>TicketService</code> bestellt sie per <code>@Inject</code>: Der Topf verdrahtet auch " +
              "zwei Beans miteinander.</p>",
        code: "s2-stats-scoped",
        markiere: "@RequestScoped",
        aktiv: ["bohne-stats"],
        momente: [{ von: "klasse-stats", nach: "bohne-stats", art: "hinein" }],
        apply: function (s) {
          s.klassen.push({ id: "stats", name: "TicketStats",
                           annos: [{ text: "@RequestScoped" }, { text: "@Inject TicketService" }] });
          s.bohnen.push({ id: "stats", name: "TicketStats", info: "@RequestScoped", herkunft: "du" });
          s.drähte.push({ von: "bohne-service", nach: "bohne-stats", art: "inject" });
        }
      }),
      schritt({
        title: "Ein Name für die Bean",
        text: "<p><code>@Named</code> gibt der Bean einen <b>Namen</b>. Unter ihm findet man sie, ohne ihren " +
              "Java-Typ zu kennen.</p>" +
              "<p>Ohne Angabe ist es der Klassenname mit kleinem Anfangsbuchstaben: <code>ticketStats</code>. " +
              "Einen anderen setzt <code>@Named(\"…\")</code>.</p>",
        code: "s2-stats-named",
        markiere: "@Named",
        aktiv: ["bohne-stats"],
        apply: function (s) {
          finde(s.klassen, "stats").annos.unshift({ text: "@Named" });
          finde(s.bohnen, "stats").etikett = "ticketStats";
        }
      }),
      schritt({
        title: "Die Seite nimmt sich heraus",
        text: "<p>In der JSP steht <code>${ticketStats.openCount}</code>. Die Expression Language fragt den Topf " +
              "nach der Bean <code>ticketStats</code> und ruft <code>getOpenCount()</code> auf.</p>" +
              "<p><b>Dein Code reicht nichts weiter</b>: Die Zeile mit <code>setAttribute(\"openCount\", …)</code> " +
              "im Servlet entfällt. Die Technologie nimmt sich die Bean selbst aus dem Topf.</p>",
        code: "s2-jsp-stats",
        markiere: "ticketStats",
        aktiv: ["chip-jsp", "tech-pages"],
        apply: function (s) {
          ohneAnno(s, "read", "setAttribute(\"openCount\", …)");
          s.drähte.push({ von: "bohne-stats", nach: "chip-jsp", art: "heraus" });
        }
      }),
      schritt({
        title: "Andere schöpfen genauso",
        text: "<p><b>Jakarta Faces</b> löst <code>#{ticketStats.openCount}</code> auf dieselbe Weise auf.</p>" +
              "<p>Auch <b>Jakarta REST</b> kann seine Ressourcenklassen als Beans aus dem Topf holen, und " +
              "<b>Bean Validation</b> lässt eigene Validatoren vom Container erzeugen – deshalb funktioniert " +
              "<code>@Inject</code> auch dort.</p>",
        code: "s2-faces",
        markiere: "ticketStats",
        aktiv: ["chip-xhtml", "tech-faces", "tech-rest", "tech-validation"],
        apply: function (s) {
          chip(s, "faces", "xhtml", "tickets.xhtml");
          s.drähte.push({ von: "bohne-stats", nach: "chip-xhtml", art: "heraus" });
        }
      }),
      schritt({
        title: "Zum Mitnehmen",
        text: "<p><b>Was im Topf liegt, gehört nicht nur Deinem Code.</b> Andere Technologien nehmen sich Beans " +
              "heraus – per Name wie die Expression Language oder als eigene Bausteine wie Jakarta REST.</p>",
        merksatz: "Was im Topf liegt, nehmen sich auch andere Technologien heraus – etwa per Name in der Expression Language."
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
      s.klassen = [
        { id: "service", name: "TicketService", annos: [{ text: "@ApplicationScoped" }] },
        { id: "create", name: "CreateTicketServlet", annos: [{ text: "@WebServlet" }, { text: "@Inject TicketService" }] }
      ];
      s.bohnen = [{ id: "service", name: "TicketService", info: "@ApplicationScoped", herkunft: "du" }];
      s.chips = { servlet: [{ id: "create", name: "CreateTicketServlet" }] };
      s.drähte = [{ von: "bohne-service", nach: "chip-create", art: "inject" }];
      return s;
    },
    steps: [
      schritt({
        title: "Die Ausgangslage",
        text: "<p>Der <code>TicketService</code> liegt im Topf, <code>CreateTicketServlet</code> bekommt ihn per " +
              "<code>@Inject</code>.</p>" +
              "<p>Bisher stammt alles im Topf von Dir. Rechts stehen aber Technologien, die selbst etwas zu bieten " +
              "haben – etwa <b>MicroProfile Config</b> und <b>Bean Validation</b>.</p>",
        code: "s1-service-scoped"
      }),
      schritt({
        title: "Fest eingebaut",
        text: "<p>Hat ein neues Ticket keine Priorität, setzt <code>create</code> <code>MEDIUM</code> – " +
              "<b>fest im Code</b>.</p>" +
              "<p>Für einen anderen Wert musst Du neu bauen und deployen. Und in Test, Abnahme und Produktion gilt " +
              "zwangsläufig derselbe.</p>",
        code: "s3-service-fixed",
        markiere: "Ticket.Priority.MEDIUM",
        aktiv: ["klasse-service"],
        apply: function (s) {
          anno(s, "service", "Priority.MEDIUM fest im Code", true);
        }
      }),
      schritt({
        title: "Der Server legt Werte hinein",
        text: "<p><b>MicroProfile Config</b> liest Werte aus mehreren Quellen – Systemproperties, " +
              "Umgebungsvariablen und die Datei <code>microprofile-config.properties</code> – und stellt sie in " +
              "den Topf.</p>" +
              "<p>Das hast nicht Du hineingelegt: Das Feature <code>mpConfig-3.1</code> (WildFly: der Layer " +
              "<code>microprofile-config</code>) bringt es mit.</p>",
        code: "s3-properties",
        markiere: "tickets.default-priority",
        aktiv: ["tech-config", "bohne-config"],
        momente: [{ von: "tech-config", nach: "bohne-config", art: "hinein" }],
        apply: function (s) {
          s.bohnen.push({ id: "config", name: "Konfigurationswerte", info: "aus MicroProfile Config", herkunft: "server" });
        }
      }),
      schritt({
        title: "Bestellt wie eine eigene Bean",
        text: "<p>Mit <code>@Inject</code> und <code>@ConfigProperty</code> bestellst Du den Wert. " +
              "<code>@ConfigProperty</code> ist ein <b>Qualifier</b>: Er sagt, welcher Wert gemeint ist. Die " +
              "Umwandlung in <code>Ticket.Priority</code> übernimmt Config.</p>" +
              "<p>Fehlt der Schlüssel und gibt es kein <code>defaultValue</code>, scheitert schon das " +
              "<b>Deployment</b>. Eine Umgebungsvariable <code>TICKETS_DEFAULT_PRIORITY</code> überschreibt die " +
              "Datei – ohne neuen Build.</p>",
        code: "s3-service-config",
        markiere: "@ConfigProperty(",
        aktiv: ["bohne-service", "bohne-config"],
        apply: function (s) {
          ohneAnno(s, "service", "Priority.MEDIUM fest im Code");
          anno(s, "service", "@Inject @ConfigProperty");
          s.drähte.push({ von: "bohne-config", nach: "bohne-service", art: "inject" });
        }
      }),
      schritt({
        title: "Auch Bean Validation liefert",
        text: "<p>Bean Validation legt einen <code>Validator</code> in den Topf. <code>CreateTicketServlet</code> " +
              "bestellt ihn mit <code>@Inject</code> – ohne ihn selbst über " +
              "die <code>ValidatorFactory</code> zu bauen.</p>" +
              "<p>Ebenso liegen weitere <b>eingebaute Beans</b> bereit, etwa der aktuelle " +
              "<code>HttpServletRequest</code> oder <code>Event&lt;T&gt;</code> zum Verschicken von Ereignissen.</p>",
        code: "s3-create-validator",
        markiere: "Validator validator",
        aktiv: ["tech-validation", "bohne-validator", "chip-create"],
        momente: [{ von: "tech-validation", nach: "bohne-validator", art: "hinein" }],
        apply: function (s) {
          s.bohnen.push({ id: "validator", name: "Validator", info: "aus Bean Validation", herkunft: "server" });
          anno(s, "create", "@Inject Validator");
          s.drähte.push({ von: "bohne-validator", nach: "chip-create", art: "inject" });
        }
      }),
      schritt({
        title: "Zum Mitnehmen",
        text: "<p><b>Nicht alles im Topf stammt von Dir.</b> Die Technologien des Servers legen ihre Dienste " +
              "dazu – und Du bestellst sie mit <code>@Inject</code> genauso wie Deine eigenen Beans.</p>",
        merksatz: "Nicht alles im Topf stammt von Dir: Der Server legt seine Dienste dazu, und Du bestellst sie mit @Inject."
      })
    ]
  });
})();
