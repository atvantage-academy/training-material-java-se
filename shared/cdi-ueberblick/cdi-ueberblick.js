(function () {
  // Jede Auswahl (.cu-wahl) hat einen Schlüssel für die Adresse (data-cu-key), Knöpfe mit
  // data-cu-wert und Teile mit data-cu-id. Auswahlen dürfen ineinander liegen (Thema, darin
  // Scope); jede nimmt nur die Knöpfe und Teile, deren nächste Auswahl sie selbst ist.
  // Ohne Skript bleiben alle Teile sichtbar; das Skript zeigt je Auswahl nur den gewählten
  // und schreibt ihn in die Adresse.

  function eigene(wahl, selektor) {
    return Array.from(wahl.querySelectorAll(selektor)).filter(function (el) {
      return el.closest(".cu-wahl") === wahl;
    });
  }

  function wahlEinrichten(wahl) {
    const knöpfe = eigene(wahl, "button[data-cu-wert]");
    const teile = eigene(wahl, ".cu-panel[data-cu-id]");
    if (!knöpfe.length || !teile.length) return;
    const vorgabe = teile[0].dataset.cuId;
    const eintrag = { aktuell: vorgabe };

    function zeigen(wert) {
      if (!teile.some(function (t) { return t.dataset.cuId === wert; })) wert = vorgabe;
      eintrag.aktuell = wert;
      teile.forEach(function (t) { t.hidden = t.dataset.cuId !== wert; });
      knöpfe.forEach(function (k) { k.setAttribute("aria-pressed", String(k.dataset.cuWert === wert)); });
      wahl.dispatchEvent(new CustomEvent("cu-gewählt", { detail: { wert: wert } }));
    }

    wahl.addEventListener("click", function (e) {
      const k = e.target.closest("button[data-cu-wert]");
      if (!k || k.closest(".cu-wahl") !== wahl || k.dataset.cuWert === eintrag.aktuell) return;
      zeigen(k.dataset.cuWert);
      if (window.skr && window.skr.state) window.skr.state.update();
    });

    return { wahl: wahl, zeigen: zeigen, vorgabe: vorgabe, eintrag: eintrag };
  }

  // Zeitleiste der Scopes: fünf Requests von zwei Personen. Je Scope steht, welche Instanz
  // im TicketServlet (eine Instanz je Anwendung) und in der TicketResource (eine je Request)
  // ankommt und wie viele Instanzen zu diesem Zeitpunkt leben.
  const requests = [
    { name: "Request 1", person: "A", notiz: "A beginnt eine Conversation" },
    { name: "Request 2", person: "A", notiz: "A beendet die Conversation" },
    { name: "Request 3", person: "B", notiz: "" },
    { name: "Request 4", person: "A", notiz: "" },
    { name: "Request 5", person: "B", notiz: "" }
  ];

  const scopes = {
    application: { proxy: true, servlet: [1, 1, 1, 1, 1], resource: [1, 1, 1, 1, 1], leben: [1, 1, 1, 1, 1],
      fazit: "Eine Instanz für alle – erzeugt beim ersten Aufruf, zerstört beim Herunterfahren." },
    request: { proxy: true, servlet: [1, 2, 3, 4, 5], resource: [1, 2, 3, 4, 5], leben: [1, 1, 1, 1, 1],
      fazit: "Jeder Request bekommt seine eigene Instanz; Servlet und Resource teilen sie sich innerhalb des Requests. Am Ende des Requests ist sie weg." },
    session: { proxy: true, servlet: [1, 1, 2, 1, 2], resource: [1, 1, 2, 1, 2], leben: [1, 1, 2, 2, 2],
      fazit: "Eine Instanz je Person (Sitzung) – sie lebt, bis die Sitzung abläuft." },
    conversation: { proxy: true, servlet: [1, 1, 2, 3, 4], resource: [1, 1, 2, 3, 4], leben: [1, 1, 1, 1, 1],
      fazit: "Wie ein Request – außer zwischen begin() und end(): Dort teilen sich Request 1 und 2 von A dieselbe Instanz." },
    dependent: { proxy: false, servlet: [1, 1, 1, 1, 1], resource: [2, 3, 4, 5, 6], leben: [2, 2, 2, 2, 2],
      fazit: "Jede Injektionsstelle hat ihre eigene Instanz. Die im Servlet lebt so lange wie das Servlet, die in der Resource nur einen Request." },
    singleton: { proxy: false, servlet: [1, 1, 1, 1, 1], resource: [1, 1, 1, 1, 1], leben: [1, 1, 1, 1, 1],
      fazit: "Eine Instanz für alle wie bei @ApplicationScoped – aber ohne Proxy: Injiziert wird die Instanz selbst." }
  };

  function zelle(tag, text, klasse) {
    const el = document.createElement(tag);
    if (klasse) el.className = klasse;
    el.textContent = text;
    return el;
  }

  function instanz(nummer, proxy) {
    const span = document.createElement("span");
    span.className = "cu-instanz cu-instanz--" + ((nummer - 1) % 6 + 1);
    span.textContent = (proxy ? "Proxy → " : "") + "#" + nummer;
    return span;
  }

  function zeitleisteZeichnen(ziel, schlüssel) {
    const s = scopes[schlüssel];
    if (!s) return;
    ziel.textContent = "";

    const tabelle = document.createElement("table");
    tabelle.className = "cu-tabelle cu-zeitleiste__tabelle";
    const titel = document.createElement("caption");
    titel.textContent = "Welche Instanz kommt wo an?";
    tabelle.appendChild(titel);

    const kopf = document.createElement("tr");
    ["Request", "Person", "im TicketServlet", "in der TicketResource", "Instanzen am Leben"].forEach(function (t) {
      const th = zelle("th", t);
      th.scope = "col";
      kopf.appendChild(th);
    });
    const thead = document.createElement("thead");
    thead.appendChild(kopf);
    tabelle.appendChild(thead);

    const tbody = document.createElement("tbody");
    requests.forEach(function (r, i) {
      const tr = document.createElement("tr");
      const th = document.createElement("th");
      th.scope = "row";
      th.textContent = r.name;
      if (schlüssel === "conversation" && r.notiz) {
        th.appendChild(document.createElement("br"));
        th.appendChild(zelle("small", r.notiz, "cu-notiz"));
      }
      tr.appendChild(th);
      tr.appendChild(zelle("td", r.person));
      const servlet = document.createElement("td");
      servlet.appendChild(instanz(s.servlet[i], s.proxy));
      tr.appendChild(servlet);
      const resource = document.createElement("td");
      resource.appendChild(instanz(s.resource[i], s.proxy));
      tr.appendChild(resource);
      tr.appendChild(zelle("td", String(s.leben[i]), "cu-zahl"));
      tbody.appendChild(tr);
    });
    tabelle.appendChild(tbody);

    ziel.appendChild(tabelle);
    ziel.appendChild(zelle("p", s.fazit, "cu-fazit"));
    ziel.dispatchEvent(new CustomEvent("skr-content-added", { bubbles: true }));
  }

  function start() {
    document.body.classList.add("cu-aktiv");
    const auswahlen = Array.from(document.querySelectorAll(".cu-wahl[data-cu-key]"))
      .map(wahlEinrichten)
      .filter(Boolean);

    const ziel = document.querySelector("[data-cu-zeitleiste]");
    auswahlen.forEach(function (a) {
      if (a.wahl.dataset.cuKey === "scope" && ziel) {
        a.wahl.addEventListener("cu-gewählt", function (e) {
          if (e.target === a.wahl) zeitleisteZeichnen(ziel, e.detail.wert);
        });
      }
      a.zeigen(a.vorgabe);
      if (window.skr && window.skr.state) {
        window.skr.state.register({
          key: a.wahl.dataset.cuKey,
          read: function () { return a.eintrag.aktuell; },
          apply: function (wert) { a.zeigen(wert || a.vorgabe); }
        });
      }
    });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})();
