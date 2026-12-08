/* Entscheidungshilfe „Welche Variante passt?“
   Eine Frage nach der anderen; welche als Nächste kommt, hängt von der Antwort ab. Am Ende
   steht eine Empfehlung mit Begründung und einem Knopf, der den Reiter der Variante öffnet.
   Der Weg (die gegebenen Antworten) steht in der Adresse: #/?weg=app.nein – so lässt sich
   eine Empfehlung verlinken. Bezeichner englisch wie der Code des Kurses (A-033). */
(function () {
  "use strict";

  // Jede Frage: Text und Antworten. Eine Antwort führt zur nächsten Frage (next) oder zu
  // einer Empfehlung (result). In `…` steht Code.
  const QUESTIONS = {
    start: {
      text: "Was willst Du prüfen?",
      answers: [
        { id: "app", text: "Die ganze App über ihre Schnittstellen – HTTP, Datenbank, Konfiguration", next: "docker" },
        { id: "klasse", text: "Die Logik einer einzelnen Klasse", next: "annotations" },
        { id: "schicht", text: "Eine Schicht der Architektur, ihre Nachbarn ersetzt", next: "effect" }
      ]
    },
    docker: {
      text: "Darf auf dem Rechner, auf dem die Tests laufen, ein Docker-Container starten (Docker oder Podman)?",
      answers: [
        { id: "ja", text: "Ja", next: "production" },
        { id: "nein", text: "Nein", result: "blackbox" }
      ]
    },
    production: {
      text: "Soll die Umgebung der Produktion gleichen – dieselbe Datenbank, echte Nachbarsysteme?",
      answers: [
        { id: "ja", text: "Ja, so nah wie möglich", result: "e" },
        { id: "nein", text: "Nein, H2 und ersetzte Dienste genügen", result: "blackbox" }
      ]
    },
    annotations: {
      text: "Hängt das Ergebnis an Annotationen – `@Inject`, ein Interceptor, `@Transactional`, `@Valid`?",
      answers: [
        { id: "nein", text: "Nein, die Klasse rechnet und entscheidet selbst", result: "unit" },
        { id: "ja", text: "Ja, die Annotationen müssen wirken", next: "effect" }
      ]
    },
    effect: {
      text: "Was muss im Test wirken?",
      answers: [
        { id: "cdi", text: "CDI: Injektion, Interceptors, Producer", result: "c" },
        { id: "jpa", text: "JPA: Mapping und Abfragen der Persistenz", result: "cJpa" },
        { id: "server", text: "Was der Server beisteuert: JTA-Transaktionen, Jakarta REST, seine Konfiguration", next: "replace" },
        { id: "nichts", text: "Nichts davon – die Nachbarn sind ersetzt, es zählt die Logik", result: "unit", onlyAfter: "schicht" }
      ]
    },
    replace: {
      text: "Musst Du dabei einzelne Beans im Server durch Stellvertreter ersetzen?",
      answers: [
        { id: "ja", text: "Ja, gezielt im Server", result: "d" },
        { id: "nein", text: "Nein, von außen genügt", result: "blackbox" }
      ]
    }
  };

  const RESULTS = {
    blackbox: {
      variant: "b",
      title: "B · Der Server als Blackbox",
      text: "Der Test spricht von außen über HTTP mit dem laufenden Server und prüft die Datenbank mit AssertJ-DB. Er braucht keinen Docker-Container und überlebt jeden Umbau im Inneren. Die Herausforderung sind die Abhängigkeiten: Datenbank und externe Dienste müssen beim Testlauf da sein – anderweitig hochgezogen, etwa mit WireMock, oder am Server umkonfiguriert."
    },
    unit: {
      variant: "a",
      title: "A · Ohne Server",
      text: "Ein Unit-Test mit Mockito: die schnellste Schleife, jeder Sonderfall herstellbar. Bedenke: Annotationen wirken hier nicht – was `@Inject`, Interceptors oder `@Transactional` bewirken, prüft dieser Test nicht."
    },
    c: {
      variant: "c",
      title: "C · CDI-Container",
      text: "Weld startet im Test einen CDI-Container für die Schicht: Injektion, Interceptors und Producer wirken, die Nachbarschicht ersetzt ein Mock. Kein Server – JTA-Transaktionen und Jakarta REST fehlen."
    },
    cJpa: {
      variant: "c",
      title: "C · CDI-Container, mit JPA-Container",
      text: "Für die Persistenzschicht baut der Test einen JPA-Container – Hibernate oder EclipseLink als Bibliothek – gegen H2 im Speicher, Weld setzt den `EntityManager` ein. Mapping und Abfragen werden echt geprüft; die Transaktion steuert der Test selbst."
    },
    d: {
      variant: "d",
      title: "D · Arquillian",
      text: "Der Test läuft im echten Server, mit CDI, JPA und Transaktionen, und ersetzt gezielt Beans über eine `@Alternative` im Micro-Deployment. Der Aufwand ist hoch. Dafür lässt sich derselbe Test über einen anderen Adapter gegen einen anderen Server fahren."
    },
    e: {
      variant: "e",
      title: "E · Docker",
      text: "Testcontainers startet App und Datenbank als Docker-Container – am nächsten an der Produktion. Bei den Kunden dieses Kurses sind lokale Docker-Container allerdings nicht möglich; dort bleibt B."
    }
  };

  let root;
  let path = []; // ids of the answers given

  // Text with `code` → nodes
  function withCode(text) {
    const fragment = document.createDocumentFragment();
    text.split("`").forEach((part, index) => {
      if (!part) return;
      if (index % 2) {
        const code = document.createElement("code");
        code.textContent = part;
        fragment.appendChild(code);
      } else {
        fragment.appendChild(document.createTextNode(part));
      }
    });
    return fragment;
  }

  function element(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.appendChild(withCode(text));
    return node;
  }

  // The answers of a question on this path (some only fit after a certain first answer).
  function answersOf(question, ids) {
    return QUESTIONS[question].answers
      .filter(a => !a.onlyAfter || ids[0] === a.onlyAfter);
  }

  // Follows the path from the start; drops what does not fit (e.g. an edited address).
  function walk(ids) {
    const steps = [];
    let question = "start";
    let result = null;
    for (const id of ids) {
      if (!question) break;
      const answer = answersOf(question, ids).find(a => a.id === id);
      if (!answer) break;
      steps.push({ question, answer });
      if (answer.result) {
        result = answer.result;
        question = null;
      } else {
        question = answer.next;
      }
    }
    return { steps, question, result };
  }

  function setPath(ids) {
    path = ids;
    render();
    if (window.skr && window.skr.state) window.skr.state.update();
  }

  function openVariant(variant) {
    const panel = document.getElementById("variante-" + variant);
    if (!panel) return;
    panel.open = true;
    panel.scrollIntoView({ behavior: "smooth", block: "start" });
    panel.querySelector("summary")?.focus({ preventScroll: true });
  }

  function render() {
    const { steps, question, result } = walk(path);
    path = steps.map(step => step.answer.id);
    root.replaceChildren();

    if (steps.length) {
      const trail = element("ol", "lt-pfad");
      steps.forEach((step, index) => {
        const item = element("li");
        const back = element("button", "lt-pfad__schritt");
        back.type = "button";
        back.title = "Diese Frage neu beantworten";
        back.appendChild(element("span", "lt-pfad__frage", QUESTIONS[step.question].text));
        back.appendChild(element("span", "lt-pfad__antwort", step.answer.text));
        back.addEventListener("click", () => setPath(path.slice(0, index)));
        item.appendChild(back);
        trail.appendChild(item);
      });
      root.appendChild(trail);
    }

    const live = element("div", "lt-entscheidung__aktuell");
    live.setAttribute("aria-live", "polite");

    if (question) {
      const current = QUESTIONS[question];
      live.appendChild(element("p", "lt-frage", current.text));
      const answers = element("div", "lt-antworten");
      answersOf(question, path).forEach(answer => {
        const button = element("button", "lt-antwort", answer.text);
        button.type = "button";
        button.addEventListener("click", () => setPath(path.concat(answer.id)));
        answers.appendChild(button);
      });
      live.appendChild(answers);
    } else if (result) {
      const recommendation = RESULTS[result];
      const box = element("div", "lt-empfehlung");
      box.appendChild(element("p", "lt-empfehlung__kopf", "Empfehlung: " + recommendation.title));
      box.appendChild(element("p", "lt-empfehlung__text", recommendation.text));
      const open = element("button", "lt-antwort lt-antwort--weiter", "Zum Reiter " + recommendation.variant.toUpperCase());
      open.type = "button";
      open.addEventListener("click", () => openVariant(recommendation.variant));
      box.appendChild(open);
      live.appendChild(box);
    }
    root.appendChild(live);

    if (steps.length) {
      const restart = element("button", "lt-neu", "Von vorn");
      restart.type = "button";
      restart.addEventListener("click", () => setPath([]));
      root.appendChild(restart);
    }
  }

  function register() {
    if (!(window.skr && window.skr.state)) return;
    window.skr.state.register({
      key: "weg",
      read: () => path.join("."),
      apply: value => {
        path = value ? value.split(".") : [];
        render();
      }
    });
  }

  function start() {
    root = document.querySelector("[data-lt-entscheidung]");
    if (!root) return;
    render();
    register();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})();
