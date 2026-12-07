/* =============================================================================
   Übung als erledigt speichern – Layout `exercise` der Erweiterung Didaktikon (#579)
   -----------------------------------------------------------------------------
   Gehört zu `exercise.css`; den Stand hält done.js (`skr.ext.didaktikon.done`), das vorher
   lädt. Dieselbe Übung zeigt die Materialübersicht der Startseite als erledigt.

   - AM ENDE DES INHALTS, nach den Reflexionsfragen, steht „Diese Übung als erledigt
     speichern“. Ist sie erledigt, steht dort, dass sie es ist, und „Wieder als offen
     markieren“.
   - IM KOPF neben dem Titel steht dann die Marke „Erledigt“ mit grünem Haken (`skr-badge`, in
     der Überschrift von `skr-guide-hero` – beides stabile Namen des Skriptoriums). Beim
     Überfahren oder mit dem Fokus darin erscheint in ihr ein Knopf „Rückgängig“ (Pfeil zurück).
   Was sich ändert, geht an Screenreader (Live-Region).

   OHNE JAVASCRIPT gibt es beides nicht: Gemerkt wird nur im Browser.
   ============================================================================= */
(function () {
  "use strict";

  var ctx = null;
  window.skr.ext.register("didaktikon", function (c) { ctx = c; return {}; });
  function T(schluessel, werte) { return ctx.text(schluessel, werte); }

  var KLASSE = "skr-didaktikon-done";
  var done = window.skr.ext.didaktikon && window.skr.ext.didaktikon.done;
  var inhalt = document.querySelector(".skr-guide-main");
  if (!done || !inhalt) { return; }

  var pfad = done.path();

  function element(tag, klasse, text) {
    var el = document.createElement(tag);
    if (klasse) { el.setAttribute("class", klasse); }
    if (text !== undefined) { el.textContent = String(text); }
    return el;
  }

  /* --- Am Ende des Inhalts ---------------------------------------------------------- */

  var bereich = element("section", KLASSE);
  bereich.setAttribute("aria-label", T("exerciseDoneSection"));
  var hinweis = element("p", KLASSE + "__note");
  hinweis.appendChild(done.icon("check", KLASSE + "__icon"));
  hinweis.appendChild(element("span", null, T("exerciseDoneNote")));
  var speichern = element("button", "skr-btn skr-btn--primary " + KLASSE + "__save");
  speichern.setAttribute("type", "button");
  speichern.appendChild(done.icon("check", KLASSE + "__icon"));
  speichern.appendChild(element("span", null, T("exerciseDoneSave")));
  var oeffnen = element("button", "skr-btn skr-btn--ghost " + KLASSE + "__reopen");
  oeffnen.setAttribute("type", "button");
  oeffnen.appendChild(done.icon("undo", KLASSE + "__icon"));
  oeffnen.appendChild(element("span", null, T("exerciseDoneReopen")));
  var status = element("p", "skr-visually-hidden");
  status.setAttribute("role", "status");
  bereich.appendChild(hinweis);
  bereich.appendChild(speichern);
  bereich.appendChild(oeffnen);
  bereich.appendChild(status);
  inhalt.appendChild(bereich);

  /* --- Die Marke im Kopf ------------------------------------------------------------ */

  var marke = element("span", "skr-badge " + KLASSE + "-tag");
  marke.appendChild(done.icon("check", KLASSE + "-tag__icon"));
  marke.appendChild(element("span", KLASSE + "-tag__label", T("exerciseDoneTag")));
  var zurueck = element("button", KLASSE + "-tag__undo");
  zurueck.setAttribute("type", "button");
  zurueck.setAttribute("aria-label", T("exerciseDoneUndo"));
  zurueck.setAttribute("title", T("exerciseDoneUndo"));
  zurueck.appendChild(done.icon("undo", KLASSE + "-tag__icon"));
  marke.appendChild(zurueck);
  var kopf = document.querySelector(".skr-guide-hero");
  var titel = kopf && kopf.querySelector("h1");
  if (titel) { titel.appendChild(marke); }

  /* --- Stand ------------------------------------------------------------------------ */

  function zeigen(erledigt) {
    bereich.classList.toggle(KLASSE + "--done", erledigt);
    hinweis.hidden = !erledigt;
    speichern.hidden = erledigt;
    oeffnen.hidden = !erledigt;
    marke.hidden = !erledigt;
  }

  function setzen(erledigt, fokus) {
    done.set(pfad, erledigt);
    zeigen(erledigt);
    status.textContent = T(erledigt ? "exerciseDoneSaved" : "exerciseDoneReopened");
    if (fokus) { fokus.focus({ preventScroll: true }); }
  }

  speichern.addEventListener("click", function () { setzen(true, oeffnen); });
  oeffnen.addEventListener("click", function () { setzen(false, speichern); });
  zurueck.addEventListener("click", function () { setzen(false, speichern); });

  zeigen(done.get(pfad));
})();
