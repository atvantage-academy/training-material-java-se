(function () {
  // ---------------------------------------------------------------------------
  // AUSGABEN – die Spalten der Landkarte. Java EE 8 steht nur zur Einordnung da.
  // Quellen und Recherchestand: Kommentar am Anfang der Seite (04.12.2026).
  // ---------------------------------------------------------------------------
  const ausgaben = [
    { id: "javaee8", titel: "Java EE 8", kurz: "Java EE 8", jahr: "2017", ns: "javax", java: "Java 8", einordnung: true },
    { id: "8", titel: "Jakarta EE 8", kurz: "EE 8", jahr: "2019", ns: "javax", java: "Java 8" },
    { id: "9", titel: "Jakarta EE 9", kurz: "EE 9", jahr: "2020", ns: "jakarta", java: "Java 8" },
    { id: "9.1", titel: "Jakarta EE 9.1", kurz: "EE 9.1", jahr: "2021", ns: "jakarta", java: "Java 8, 11" },
    { id: "10", titel: "Jakarta EE 10", kurz: "EE 10", jahr: "2022", ns: "jakarta", java: "Java 11, 17" },
    { id: "11", titel: "Jakarta EE 11", kurz: "EE 11", jahr: "2024/25", ns: "jakarta", java: "Java 17, 21" },
    { id: "12", titel: "Jakarta EE 12", kurz: "EE 12", jahr: "in Arbeit", ns: "jakarta", java: "Java 21", inArbeit: true }
  ];
  const zuletztFertig = "11";   // jüngste fertige Ausgabe (Stand 04.12.2026) – durable-ok

  const gruppen = [
    { id: "web", titel: "Web und REST" },
    { id: "kern", titel: "Kern: CDI und Verwandte" },
    { id: "daten", titel: "Daten" },
    { id: "enterprise", titel: "Enterprise und Integration" },
    { id: "sicherheit", titel: "Sicherheit" },
    { id: "entfernt", titel: "SOAP, XML und Entferntes" },
    { id: "kandidaten", titel: "Kandidaten für EE 12" }
  ];

  const profile = [
    { id: "core", titel: "Core Profile", ab: "10" },
    { id: "web", titel: "Web Profile" },
    { id: "platform", titel: "Platform" }
  ];

  // ---------------------------------------------------------------------------
  // SPEZIFIKATIONEN – eine Zeile je Spezifikation.
  //   z      je Spalte (Reihenfolge wie `ausgaben`) ein Kürzel: Version, Profil, Merkmale.
  //          Profil: C = Core Profile (damit auch Web Profile und Platform),
  //                  W = Web Profile (und Platform), P = nur Platform.
  //          Merkmale: o = optional, d = abgekündigt, k = Kandidat, x = entfernt,
  //                    ? = ungesichert (siehe `unsicher`). Leer = gibt es (noch) nicht.
  //          Version „ja“: Teil der Platform ohne eigene Versionsnummer.
  //   slug   Pfad unter jakarta.ee/specifications/
  //   neu    Neuerungen je Version („6.1“) oder je Ausgabe („EE10“), Stichpunkte.
  //   unsicher  je Ausgabe, warum die Zelle ungesichert ist.
  // ---------------------------------------------------------------------------
  const specs = [
    // ===== Web und REST =====
    { id: "servlet", g: "web", name: "Servlet", voll: "Jakarta Servlet", slug: "servlet",
      z: ["4.0W", "4.0W", "5.0W", "5.0W", "6.0W", "6.1W", "6.2W"],
      was: "Die Grundlage für HTTP im Server: Anfragen annehmen, Antworten schreiben, Filter, Sitzungen.",
      neu: { "6.0": ["Alte, längst abgekündigte APIs entfernt (u. a. `SingleThreadModel`, `HttpSessionContext`, `HttpUtils`).", "Cookies nach RFC 6265 statt RFC 2109.", "Eindeutige IDs für Request und Verbindung."],
             "6.1": ["Alle Bezüge auf den `SecurityManager` entfernt.", "Weiterleitungen: Statuscode und Body steuerbar.", "Überladungen mit `Charset` und `ByteBuffer` für die Streams."] } },
    { id: "pages", g: "web", name: "Pages (JSP)", voll: "Jakarta Pages, früher Server Pages (JSP)", slug: "pages",
      z: ["2.3W", "2.3W", "3.0W", "3.0W", "3.1W", "4.0W", "4.1W"],
      was: "HTML-Seiten mit eingebettetem Java und EL, auf dem Server zu Servlets übersetzt.",
      neu: { "3.1": ["Unbekannter Bezeichner in EL kann eine `PropertyNotFoundException` auslösen.", "Abgekündigt: Direktive `isThreadSafe`, `jsp:plugin`."],
             "4.0": ["Alles seit 3.1 Abgekündigte entfernt.", "`ErrorData` kennt Query-String und HTTP-Methode.", "Neuer Name: „Jakarta Pages“ statt „Server Pages“."] } },
    { id: "el", g: "web", name: "Expression Language", voll: "Jakarta Expression Language", slug: "expression-language",
      z: ["3.0W", "3.0W", "4.0W", "4.0W", "5.0W", "6.0W", "6.1W"],
      was: "Die Ausdruckssprache `${…}` und `#{…}` – in Pages, Faces, Validation und CDI.",
      neu: { "5.0": ["Generics in der ganzen API, neue Klasse `MethodReference`.", "Lambda- und Array-Koerzierung."],
             "6.0": ["Neuer `RecordELResolver` für Records, `OptionalELResolver` (standardmäßig aus).", "`java.desktop` zur Laufzeit nicht mehr nötig.", "`getFeatureDescriptors()` und `SecurityManager`-Bezüge entfernt."] } },
    { id: "tags", g: "web", name: "Tags (JSTL)", voll: "Jakarta Standard Tag Library", slug: "tags",
      z: ["1.2W", "1.2W", "2.0W", "2.0W", "3.0W", "3.0W", "3.1W"],
      was: "Fertige Tags für Pages: Schleifen, Bedingungen, Formatierung.",
      neu: { "3.0": ["Tag-URIs heißen jetzt `jakarta.tags.*`; die alten `java.sun.com`-URIs bleiben erlaubt.", "Abhängigkeit von XML Binding entfernt."] } },
    { id: "faces", g: "web", name: "Faces (JSF)", voll: "Jakarta Faces, früher Server Faces (JSF)", slug: "faces",
      z: ["2.3W", "2.3W", "3.0W", "3.0W", "4.0W", "4.1W", "5.0W"],
      was: "Komponentenbasierte Weboberflächen auf dem Server, mit Facelets als Seitensprache.",
      neu: { "4.0": ["JSP als Seitensprache und die eigenen Managed Beans entfernt – Beans kommen aus CDI.", "Facelets auch programmatisch in Java, Abbildung ohne Endung, `@ClientWindowScoped`.", "Neuer Name: „Faces“ statt „Server Faces“."],
             "4.1": ["Generics in der API, `UUIDConverter`, Ereignisse für die eingebauten Scopes.", "Full State Saving abgekündigt.", "`SecurityManager`-Bezüge entfernt."] } },
    { id: "websocket", g: "web", name: "WebSocket", voll: "Jakarta WebSocket", slug: "websocket",
      z: ["1.1W", "1.1W", "2.0W", "2.0W", "2.1W", "2.2W", "2.3W"],
      was: "Dauerhafte, zweiseitige Verbindungen zwischen Browser und Server.",
      neu: { "2.1": ["API für TLS auf der Client-Seite.", "Endpunkte auch nach dem Deployment registrierbar."],
             "2.2": ["`SendResult` kennt die Session.", "Klarstellungen zu Ping/Pong; `SecurityManager`-Bezüge entfernt."] } },
    { id: "rest", g: "web", name: "RESTful Web Services", voll: "Jakarta RESTful Web Services (JAX-RS)", slug: "restful-ws",
      z: ["2.1W", "2.1W", "3.0W", "3.0W", "3.1C", "4.0C", "5.0C"],
      was: "REST-Schnittstellen per Annotation: Ressourcen, Pfade, Medientypen, Client-API.",
      neu: { "3.1": ["Start ohne Server per Java-SE-Bootstrap-API.", "Multipart-Medientypen.", "`@Context` abgekündigt – Injektion soll über CDI laufen."],
             "4.0": ["Abhängigkeit von XML Binding und die Unterstützung von Managed Beans entfernt.", "JSON Merge Patch; `UriInfo.getMatchedResourceTemplate()`."] } },
    { id: "jsonp", g: "web", name: "JSON Processing", voll: "Jakarta JSON Processing (JSON-P)", slug: "jsonp",
      z: ["1.1W", "1.1W", "2.0W", "2.0W", "2.1C", "2.1C", "2.2C"],
      was: "JSON lesen und schreiben, als Baum oder als Strom von Ereignissen.",
      neu: { "2.1": ["`JsonValue` direkt aus primitiven Typen und `Number`.", "Einstellung für doppelte Schlüssel.", "Keine Standardimplementierung mehr im API-Artefakt."] } },
    { id: "jsonb", g: "web", name: "JSON Binding", voll: "Jakarta JSON Binding (JSON-B)", slug: "jsonb",
      z: ["1.0W", "1.0W", "2.0W", "2.0W", "3.0C", "3.0C", "3.1C"],
      was: "Java-Objekte nach JSON und zurück abbilden, per Konvention und Annotation.",
      neu: { "3.0": ["Polymorphe Typen.", "`null` wird zu `JsonValue.NULL_VALUE`.", "`@JsonbProperty.nillable()` abgekündigt."] } },
    { id: "debugging", g: "web", name: "Debugging Support", voll: "Jakarta Debugging Support for Other Languages", slug: "debugging",
      z: ["1.0W", "1.0W", "2.0W", "2.0W", "2.0W", "2.0W", "2.0W"],
      was: "Erlaubt Debuggern, in Quelltext anderer Sprachen zu springen – etwa von einem übersetzten Servlet zurück in die JSP." },

    // ===== Kern =====
    { id: "cdi", g: "kern", name: "CDI", voll: "Jakarta Contexts and Dependency Injection", slug: "cdi",
      z: ["2.0W", "2.0W", "3.0W", "3.0W", "4.0C", "4.1C", "5.0C"],
      was: "Das Rückgrat: Beans, Scopes, Injektion, Producer, Ereignisse, Interceptors und Decorators.",
      hinweisZelle: { "10": "Im Core Profile steht CDI Lite, im Web Profile und in der Platform das volle CDI.", "11": "Im Core Profile steht CDI Lite, im Web Profile und in der Platform das volle CDI.", "12": "Im Core Profile steht CDI Lite, im Web Profile und in der Platform das volle CDI." },
      neu: { "4.0": ["Aufteilung in **CDI Lite** (für das Core Profile, auch zur Übersetzungszeit auswertbar) und **CDI Full**.", "Neue Build-Compatible-Erweiterungen ohne Reflection.", "Achtung: Eine leere `beans.xml` bedeutet jetzt `annotated` statt `all` – inkompatibel."],
             "4.1": ["Vor allem Fehlerbehebungen und kleinere Ergänzungen.", "EL-Methoden am `BeanManager` abgekündigt – CDI löst sich von EL."],
             "EE12": ["Geplant: Mit CDI 5.0 braucht das Core Profile keine Abhängigkeit zu Expression Language mehr."] } },
    { id: "interceptors", g: "kern", name: "Interceptors", voll: "Jakarta Interceptors", slug: "interceptors",
      z: ["1.2W", "1.2W", "2.0W", "2.0W", "2.1C", "2.2C", "2.2C"],
      was: "Querschnittslogik um Methodenaufrufe legen: `@AroundInvoke`, Interceptor-Bindings.",
      neu: { "2.1": ["Abhängigkeiten auf EE 10 gehoben, `module-info` ergänzt."],
             "2.2": ["Interceptor-Bindings über den `InvocationContext` abfragbar, auch geerbte."] } },
    { id: "di", g: "kern", name: "Dependency Injection", voll: "Jakarta Dependency Injection", slug: "dependency-injection",
      z: ["1.0W", "1.0W", "2.0W", "2.0W", "2.0C", "2.0C", "2.0C"],
      was: "Die Grundannotationen `@Inject`, `@Named`, `@Qualifier`, `@Singleton` – CDI baut darauf auf." },
    { id: "annotations", g: "kern", name: "Annotations", voll: "Jakarta Annotations", slug: "annotations",
      z: ["1.3W", "1.3W", "2.0W", "2.0W", "2.1C", "3.0C", "3.1C"],
      was: "Gemeinsame Annotationen wie `@PostConstruct`, `@PreDestroy`, `@Resource`, `@Priority`.",
      neu: { "2.1": ["`@Priority` überall verwendbar; neu `@Nullable` und `@Nonnull`."],
             "3.0": ["Die abgekündigte Annotation `@ManagedBean` entfernt."] } },
    { id: "validation", g: "kern", name: "Validation", voll: "Jakarta Validation (Bean Validation)", slug: "bean-validation",
      z: ["2.0W", "2.0W", "3.0W", "3.0W", "3.0W", "3.1W", "4.0W"],
      was: "Regeln per Annotation (`@NotNull`, `@Size`, eigene Constraints) – geprüft von REST, Persistence, Faces.",
      neu: { "3.1": ["Unterstützung von Records klargestellt.", "Neuer Name: „Jakarta Validation“."] } },

    // ===== Daten =====
    { id: "persistence", g: "daten", name: "Persistence (JPA)", voll: "Jakarta Persistence (JPA)", slug: "persistence",
      z: ["2.2W", "2.2W", "3.0W", "3.0W", "3.1W", "3.2W", "4.0W"],
      was: "Objekte auf relationale Tabellen abbilden: Entities, `EntityManager`, JPQL, Criteria API.",
      neu: { "3.1": ["`EntityManager` und `EntityManagerFactory` sind `AutoCloseable`.", "UUID als Schlüssel (`GenerationType.UUID`).", "Neue Zahlen- und Datumsfunktionen in JPQL und Criteria."],
             "3.2": ["**Records als Embeddables**; `Instant` und `Year` als Typen.", "Programmatische Konfiguration (`PersistenceConfiguration`), neue `SchemaManager`-API.", "`Date`, `Calendar` und `@Temporal` abgekündigt – `java.time` ist der Weg."] } },
    { id: "transactions", g: "daten", name: "Transactions (JTA)", voll: "Jakarta Transactions (JTA)", slug: "transactions",
      z: ["1.3W", "1.3W", "2.0W", "2.0W", "2.0W", "2.0W", "2.1W"],
      was: "Transaktionen über Ressourcen hinweg, deklarativ mit `@Transactional` für CDI-Beans." },
    { id: "data", g: "daten", name: "Data", voll: "Jakarta Data", slug: "data",
      z: ["", "", "", "", "", "1.0W", "1.1W"],
      was: "Repositories als Interface: Die Laufzeit erzeugt die Abfragen aus Methodennamen und Annotationen.",
      neu: { "1.0": ["Erste Fassung: Repository-Muster mit Paginierung und Sortierung.", "Statisches Metamodell für typsichere Abfragen.", "Zusammenspiel mit CDI, Persistence, NoSQL, Transactions und Validation."] } },

    // ===== Enterprise und Integration =====
    { id: "ejb", g: "enterprise", name: "Enterprise Beans (EJB)", voll: "Jakarta Enterprise Beans (EJB)", slug: "enterprise-beans",
      z: ["3.2W", "3.2W", "4.0W", "4.0W", "4.0W", "4.0W", "4.1W"],
      was: "Komponenten mit Transaktionen, Sicherheit, Timern und Pooling durch den Container. Im Web Profile steht die Teilmenge „Enterprise Beans Lite“.",
      ejbVerweis: true,
      neu: { "4.0": ["Namensraum `jakarta.ejb`.", "Methoden mit `java.security.Identity` und die JAX-RPC-Anbindung entfernt.", "Die EJB-2.x-API-Gruppe ist optional."],
             "EE10": ["Die Platform verlangt keine Entity Beans (CMP/BMP) und keinen eingebetteten EJB-Container mehr."],
             "EE12": ["Geplant laut Release-Plan: Enterprise Beans 4.1 in der Platform und Enterprise Beans Lite 4.1 im Web Profile – EJB bleibt also auch in EE 12."] } },
    { id: "concurrency", g: "enterprise", name: "Concurrency", voll: "Jakarta Concurrency", slug: "concurrency",
      z: ["1.1P", "1.1P", "2.0P", "2.0P", "3.0W", "3.1W", "3.2W"],
      was: "Vom Container verwaltete Threads: `ManagedExecutorService`, geplante Aufgaben, Kontextweitergabe.",
      neu: { "3.0": ["Asynchrone CDI-Methoden mit `@Asynchronous`.", "`CompletableFuture` mit Kontextweitergabe; Trigger mit Zeitzonen.", "Neu im Web Profile."],
             "3.1": ["**Virtuelle Threads** aus Java 21.", "`java.util.concurrent.Flow` mit Kontextweitergabe.", "Stärker auf CDI ausgerichtet: ersetzt weitere EJB-Funktionen wie `@Schedule`."] } },
    { id: "messaging", g: "enterprise", name: "Messaging (JMS)", voll: "Jakarta Messaging (JMS)", slug: "messaging",
      z: ["2.0P", "2.0P", "3.0P", "3.0P", "3.1P", "3.1P", "3.1P"],
      was: "Nachrichten über Queues und Topics senden und empfangen.",
      neu: { "3.1": ["Wiederholbare Annotationen für Connection-Factory- und Destination-Definitionen."] } },
    { id: "batch", g: "enterprise", name: "Batch", voll: "Jakarta Batch", slug: "batch",
      z: ["1.0P", "1.0P", "2.0P", "2.0P", "2.1P", "2.1P", "2.2P"],
      was: "Stapelverarbeitung mit Jobs, Schritten, Chunks und Wiederanlauf.",
      neu: { "2.1": ["Die Integration mit CDI ist jetzt Pflicht."] } },
    { id: "mail", g: "enterprise", name: "Mail", voll: "Jakarta Mail", slug: "mail",
      z: ["1.6P", "1.6P", "2.0P", "2.0P", "2.1P", "2.1P", "2.1P?"],
      was: "E-Mails senden und lesen.",
      unsicher: { "12": "Die Release-Seite nennt 2.1, die Spezifikationsseite der Platform 12 „2.1 to 2.2“." },
      neu: { "2.1": ["Die API ist eigenständig, nicht mehr an die frühere Referenzimplementierung gebunden."] } },
    { id: "activation", g: "enterprise", name: "Activation", voll: "Jakarta Activation", slug: "activation",
      z: ["1.1P?", "1.2P?", "2.0P", "2.0P", "2.1P", "2.1P", "2.1P?"],
      was: "Erkennt Datentypen (MIME) und stellt passende Handler bereit – vor allem für Mail.",
      unsicher: { "javaee8": "In Java EE 8 gehörte Activation 1.1 zu Java SE; nur aus einem Anhang der Spezifikation erschlossen.", "8": "Nur aus einem Anhang der Platform-8-Spezifikation erschlossen.", "12": "Die Release-Seite nennt 2.1, die Spezifikationsseite der Platform 12 „2.1 to 2.2“." },
      neu: { "EE9": ["Gehört seit Jakarta EE 9 zur Platform selbst."] } },
    { id: "connectors", g: "enterprise", name: "Connectors (JCA)", voll: "Jakarta Connectors (JCA)", slug: "connectors",
      z: ["1.7P", "1.7P", "2.0P", "2.0P", "2.1P", "2.1P", "2.2P"],
      was: "Ressourcenadapter, über die der Server fremde Systeme (Mainframe, ERP, Broker) einbindet." },
    { id: "appclient", g: "enterprise", name: "Application Client", voll: "Application Client (Teil der Platform-Spezifikation)", slug: "",
      z: ["jaP", "jaP", "jaP", "jaP", "jaP", "jaP", "jaPd"],
      was: "Eigenständige Desktop-Programme, die der Server mit Injektion und Ressourcen versorgt. Keine eigene Spezifikation, sondern ein Kapitel der Platform.",
      neu: { "EE12": ["Geplant: Die Pflicht, Application Clients zu unterstützen, wird abgekündigt – die Entfernung ist „wahrscheinlich in Jakarta EE 13“."] } },

    // ===== Sicherheit =====
    { id: "security", g: "sicherheit", name: "Security", voll: "Jakarta Security", slug: "security",
      z: ["1.0W", "1.0W", "2.0W", "2.0W", "3.0W", "4.0W", "5.0W"],
      was: "Anmeldung und Rollen für Anwendungen: Authentifizierungsmechanismen, Identity Stores, `SecurityContext`.",
      neu: { "3.0": ["Neuer Mechanismus für **OpenID Connect**."],
             "4.0": ["Mehrere Authentifizierungsmechanismen in einer Anwendung (Handler-API).", "In-Memory-Identity-Store.", "Eingebaute Mechanismen tragen standardmäßig einen Qualifier – inkompatibel."],
             "EE12": ["Geplant: Authorization könnte in Security aufgehen."] } },
    { id: "authentication", g: "sicherheit", name: "Authentication", voll: "Jakarta Authentication (JASPIC)", slug: "authentication",
      z: ["1.1W", "1.1W", "2.0W", "2.0W", "3.0W", "3.1W", "3.1W?"],
      was: "Die Schnittstelle für austauschbare Authentifizierungsmodule im Server – die Grundlage von Security.",
      unsicher: { "12": "Release-Plan: „may or may not be updated as a part of Security 5.0“." },
      neu: { "3.0": ["Generics in der API; einzelne Module hinzufügen und entfernen."],
             "3.1": ["`SecurityManager`-Bezüge entfernt; kleinere Ergänzungen für Security."] } },
    { id: "authorization", g: "sicherheit", name: "Authorization", voll: "Jakarta Authorization (JACC)", slug: "authorization",
      z: ["1.5P", "1.5P", "2.0P", "2.0P", "2.1P", "3.0P", "3.0P"],
      was: "Die Schnittstelle zwischen Server und austauschbaren Berechtigungsprüfungen (Policy-Provider).",
      neu: { "3.0": ["Eigener Ersatz für `java.security.Policy`; Policy-Provider je Anwendung registrierbar.", "`SecurityManager`-Bezüge entfernt."],
             "EE12": ["Möglich: Geht Authorization in Security auf, wandert es ins Web Profile."] } },

    // ===== SOAP, XML und Entferntes =====
    { id: "xmlbinding", g: "entfernt", name: "XML Binding (JAXB)", voll: "Jakarta XML Binding (JAXB)", slug: "xml-binding",
      z: ["2.2P?", "2.3P?", "3.0Po", "3.0Po", "4.0Po", "x", ""],
      was: "Java-Objekte nach XML und zurück abbilden. Seit Java 11 nicht mehr im JDK, sondern eine eigene Bibliothek.",
      unsicher: { "javaee8": "Version und Status für Java EE 8 nicht in der gelesenen Spezifikation gefunden.", "8": "Version und Status für Jakarta EE 8 nicht in der gelesenen Spezifikation gefunden." },
      neu: { "EE11": ["Aus der Platform entfernt. Die Bibliothek gibt es weiter, sie muss nur selbst mitgeliefert werden."] } },
    { id: "xmlws", g: "entfernt", name: "XML Web Services (JAX-WS)", voll: "Jakarta XML Web Services (JAX-WS)", slug: "xml-web-services",
      z: ["2.2P?", "2.3P?", "3.0Po", "3.0Po", "4.0Po", "x", ""],
      was: "SOAP-Webservices in Java. Seit 4.0 enthält sie auch Web Services Metadata.",
      unsicher: { "javaee8": "Version und Status für Java EE 8 nicht in der gelesenen Spezifikation gefunden.", "8": "Version und Status für Jakarta EE 8 nicht in der gelesenen Spezifikation gefunden." },
      neu: { "4.0": ["Web Services Metadata ist darin aufgegangen und kein eigenes Artefakt mehr."], "EE11": ["Aus der Platform entfernt."] } },
    { id: "soap", g: "entfernt", name: "SOAP with Attachments", voll: "Jakarta SOAP with Attachments (SAAJ)", slug: "soap-attachments",
      z: ["1.3P?", "1.4P?", "2.0Po", "2.0Po", "3.0Po", "x", ""],
      was: "SOAP-Nachrichten mit Anhängen direkt erzeugen und lesen.",
      unsicher: { "javaee8": "Nur erschlossen, nicht in der gelesenen Spezifikation belegt.", "8": "Nur aus einem Anhang der Platform-8-Spezifikation erschlossen." },
      neu: { "EE11": ["Aus der Platform entfernt."] } },
    { id: "enterprisews", g: "entfernt", name: "Enterprise Web Services", voll: "Jakarta Enterprise Web Services", slug: "enterprise-ws",
      z: ["1.4P", "1.4P", "2.0Po", "2.0Po", "2.0Po", "x?", ""],
      was: "Wie SOAP-Webservices im Server bereitgestellt werden (Deployment, Lebenszyklus).",
      unsicher: { "11": "EE 11 entfernt „alle optionalen Spezifikationen“; namentlich ist Enterprise Web Services dabei nicht genannt." } },
    { id: "wsmetadata", g: "entfernt", name: "Web Services Metadata", voll: "Jakarta Web Services Metadata", slug: "web-services-metadata",
      z: ["2.1P?", "2.1P?", "3.0Po", "3.0Po", "x?", "", ""],
      was: "Die Annotationen für SOAP-Webservices (`@WebService`, `@WebMethod`).",
      unsicher: { "javaee8": "Version nicht in der gelesenen Spezifikation belegt.", "8": "Version nicht in der gelesenen Spezifikation belegt.", "10": "Seit XML Web Services 4.0 kein eigenes Artefakt mehr; das Inhaltsverzeichnis der Platform 10 nennt es trotzdem noch als optional." } },
    { id: "managedbeans", g: "entfernt", name: "Managed Beans", voll: "Jakarta Managed Beans", slug: "managedbeans",
      z: ["1.0W", "1.0W", "2.0W", "2.0W", "2.0Wd?", "x", ""],
      was: "Ein früher, schlanker Komponentenbegriff (`@ManagedBean`) – längst von CDI abgelöst.",
      unsicher: { "10": "Die Abkündigung in EE 10 steht nur in einer Zusammenfassung, nicht wörtlich belegt." },
      neu: { "EE11": ["Abgekündigt und entfernt; `@jakarta.annotation.ManagedBean` ist in Annotations 3.0 entfallen. Ersatz: CDI."] } },
    { id: "management", g: "entfernt", name: "Management", voll: "Jakarta Management (J2EE Management)", slug: "",
      z: ["1.1P", "1.1P", "x", "", "", "", ""],
      was: "Ein einheitliches Verwaltungsmodell für Server (über JMX)." },
    { id: "deployment", g: "entfernt", name: "Deployment", voll: "Jakarta Deployment (J2EE Deployment API)", slug: "",
      z: ["1.2Po?", "1.2Po?", "x", "", "", "", ""],
      was: "Eine Werkzeug-Schnittstelle, um Anwendungen herstellerunabhängig zu installieren.",
      unsicher: { "javaee8": "Die Versionsangabe ist in der gelesenen Spezifikation widersprüchlich.", "8": "Die Versionsangabe ist in der gelesenen Spezifikation widersprüchlich." } },
    { id: "xmlrpc", g: "entfernt", name: "XML RPC (JAX-RPC)", voll: "Jakarta XML RPC (JAX-RPC)", slug: "",
      z: ["1.1Po", "1.1Po", "x?", "", "", "", ""],
      was: "Der Vorgänger von JAX-WS für SOAP-Aufrufe.",
      unsicher: { "9": "Die Entfernung in EE 9 steht nur in einer Zusammenfassung, nicht wörtlich belegt." } },
    { id: "xmlregistries", g: "entfernt", name: "XML Registries (JAXR)", voll: "Jakarta XML Registries (JAXR)", slug: "",
      z: ["1.0Po", "1.0Po", "x?", "", "", "", ""],
      was: "Zugriff auf Verzeichnisse für Webservices (UDDI, ebXML).",
      unsicher: { "9": "Die Entfernung in EE 9 steht nur in einer Zusammenfassung, nicht wörtlich belegt." } },

    // ===== Kandidaten für EE 12 =====
    { id: "config", g: "kandidaten", name: "Config", voll: "Jakarta Config", slug: "",
      z: ["", "", "", "", "", "", "Ck"],
      was: "Konfiguration aus Dateien, Umgebung und Systemeigenschaften – „based off of MicroProfile Config“." },
    { id: "http", g: "kandidaten", name: "HTTP", voll: "Jakarta HTTP", slug: "",
      z: ["", "", "", "", "", "", "1.0Ck"],
      was: "Als mögliche neue Abhängigkeit des Core Profile genannt; Inhalt laut Release-Plan noch offen." },
    { id: "query", g: "kandidaten", name: "Query", voll: "Jakarta Query", slug: "",
      z: ["", "", "", "", "", "", "1.0Wk"],
      was: "Eine gemeinsame Abfragesprache für Persistence, Data und NoSQL.",
      unsicher: { "12": "Die Release-Seite führt Query 1.0 im Web Profile, die Spezifikationsseiten als mögliche neue Abhängigkeit." } },
    { id: "nosql", g: "kandidaten", name: "NoSQL", voll: "Jakarta NoSQL", slug: "nosql",
      z: ["", "", "", "", "", "", "1.1Pk"],
      was: "Abbildung von Objekten auf NoSQL-Datenbanken (Dokument, Schlüssel-Wert, Spalten, Graph).",
      unsicher: { "12": "Release-Seite: Platform, „Candidate for inclusion“; Spezifikationsseiten: möglich im Web Profile." } },
    { id: "mvc", g: "kandidaten", name: "MVC", voll: "Jakarta MVC", slug: "mvc",
      z: ["", "", "", "", "", "", "3.1Wk"],
      was: "Aktionsbasiertes Webframework (Controller, Modelle, Views) auf Basis von REST – als Alternative zu Faces." }
  ];

  // ---------------------------------------------------------------------------
  // ZELLEN – Kürzel lesen, Zustand gegenüber der Spalte davor bestimmen.
  // ---------------------------------------------------------------------------
  const zustände = {
    neu: { kürzel: "N", text: "neu" },
    geaendert: { kürzel: "▲", text: "geändert" },
    gleich: { kürzel: "=", text: "unverändert" },
    optional: { kürzel: "O", text: "optional" },
    abgekuendigt: { kürzel: "A", text: "abgekündigt" },
    entfernt: { kürzel: "X", text: "entfernt" },
    kandidat: { kürzel: "K", text: "Kandidat" }
  };

  function lies(kürzel) {
    if (!kürzel) return null;
    const m = /^((?:\d+\.\d+)|ja)?([CWP])?([odkx?]*)$/.exec(kürzel);
    if (!m) return null;
    return {
      version: m[1] || "",
      profil: m[2] || "",
      optional: m[3].indexOf("o") >= 0,
      abgekündigt: m[3].indexOf("d") >= 0,
      kandidat: m[3].indexOf("k") >= 0,
      entfernt: m[3].indexOf("x") >= 0,
      unsicher: m[3].indexOf("?") >= 0
    };
  }
  function index(ausgabe) { return ausgaben.findIndex(function (a) { return a.id === ausgabe; }); }
  function zelle(s, ausgabe) { return lies(s.z[index(ausgabe)]); }
  function vorgänger(s, i) {
    // Verglichen wird nur mit der Spalte direkt davor.
    const z = i > 0 ? lies(s.z[i - 1]) : null;
    return z && !z.entfernt ? z : null;
  }
  function zahl(v) { return v.split(".").map(Number); }
  function größer(a, b) {
    const x = zahl(a), y = zahl(b);
    return x[0] > y[0] || (x[0] === y[0] && (x[1] || 0) > (y[1] || 0));
  }
  function zustand(s, i) {
    const z = lies(s.z[i]);
    if (!z) return null;
    if (z.entfernt) return "entfernt";
    if (z.kandidat) return "kandidat";
    if (ausgaben[i].einordnung) return "gleich";
    const vor = vorgänger(s, i);
    if (!vor) return "neu";
    if (z.version && vor.version && z.version !== "ja" && größer(z.version, vor.version)) return "geaendert";
    return "gleich";
  }
  function inProfil(z, profil) {
    if (!z || z.entfernt || z.kandidat) return false;
    if (profil === "core") return z.profil === "C";
    if (profil === "web") return z.profil === "C" || z.profil === "W";
    return true;
  }
  function profilText(z) {
    if (!z || z.entfernt) return "";
    const p = z.profil === "C" ? "Core, Web, Platform" : z.profil === "W" ? "Web Profile, Platform" : "nur Platform";
    return (z.kandidat ? "Kandidat für " : "") + p + (z.optional ? " (optional)" : "");
  }
  function profilKürzel(z) {
    if (!z || z.entfernt) return "";
    return (z.profil === "C" ? "C·W·P" : z.profil === "W" ? "W·P" : "P") + (z.optional ? " opt." : "");
  }

  // ---------------------------------------------------------------------------
  // ZUSTAND – über skr.state in der Adresse: #/?spec=data&version=11&profil=web
  // ---------------------------------------------------------------------------
  const stand = { spec: "", version: "", profil: "" };

  function esc(s) {
    return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }
  // `code` → <code>, **fett** → <b>, nach dem Maskieren.
  function text(s) {
    return esc(s).replace(/`([^`]+)`/g, "<code>$1</code>").replace(/\*\*([^*]+)\*\*/g, "<b>$1</b>");
  }
  function finde(id) { return specs.find(function (s) { return s.id === id; }); }
  function ausgabe(id) { return ausgaben.find(function (a) { return a.id === id; }); }

  // ---------------------------------------------------------------------------
  // AUFBAU
  // ---------------------------------------------------------------------------
  function marke(s, i) {
    const z = lies(s.z[i]);
    const zu = zustand(s, i);
    if (!z) return "";
    const a = ausgaben[i];
    const merkmale = [zustände[zu]];
    if (z.optional) merkmale.push(zustände.optional);
    if (z.abgekündigt) merkmale.push(zustände.abgekuendigt);
    const klassen = "jel-marke jel-marke--" + zu + (z.optional ? " jel-marke--optional" : "") + (z.abgekündigt ? " jel-marke--abgekuendigt" : "") + (a.inArbeit ? " is-geplant" : "");
    const anzeige = z.entfernt ? "entfernt" : z.version === "ja" ? "ja" : (z.version || "offen");
    return '<span class="' + klassen + '">' + esc(anzeige) + "<i>" + merkmale.map(function (m) { return esc(m.kürzel); }).join("") + (z.unsicher ? "?" : "") + "</i></span>";
  }
  function zellText(s, i) {
    const z = lies(s.z[i]);
    const a = ausgaben[i];
    const zu = zustand(s, i);
    let t = s.name + " in " + a.titel + ": ";
    if (z.entfernt) t += "entfernt";
    else t += (z.version === "ja" ? "enthalten" : z.version ? "Version " + z.version : "ohne Version") + ", " + zustände[zu].text
      + (z.optional ? ", optional" : "") + (z.abgekündigt ? ", abgekündigt" : "") + ", " + profilText(z);
    if (a.inArbeit) t += ", geplant";
    if (z.unsicher) t += ", ungesichert";
    return t;
  }

  function aufbauen() {
    const ziel = document.getElementById("jel-karte");
    let html = '<div class="skr-tablescroll"><table class="jel-tabelle"><caption class="skr-visually-hidden">Jakarta-EE-Spezifikationen je Ausgabe mit Version, Zustand und Profil</caption><thead><tr><th scope="col">Spezifikation</th>';
    ausgaben.forEach(function (a) {
      html += '<th scope="col" class="jel-spalte' + (a.ns === "javax" ? " jel-spalte--javax" : "") + (a.inArbeit ? " jel-spalte--arbeit" : "") + '" data-ausgabe="' + a.id + '">'
           + "<b>" + esc(a.titel) + "</b><small>" + esc(a.jahr) + " · " + esc(a.ns) + ".*" + "</small><small>" + esc(a.java) + "</small></th>";
    });
    html += "</tr></thead>";
    gruppen.forEach(function (g) {
      const drin = specs.filter(function (s) { return s.g === g.id; });
      html += '<tbody class="jel-gruppe-koerper" data-gruppe="' + g.id + '"><tr class="jel-gruppe"><th colspan="' + (ausgaben.length + 1) + '" scope="colgroup">' + esc(g.titel) + "</th></tr>";
      drin.forEach(function (s) {
        html += '<tr class="jel-zeile" data-spec="' + s.id + '"><th scope="row" class="jel-name"><button type="button" class="jel-zeilenknopf" data-spec="' + s.id + '" aria-haspopup="dialog">'
             + "<b>" + esc(s.name) + "</b><small>" + esc(s.voll) + "</small></button></th>";
        ausgaben.forEach(function (a, i) {
          const z = lies(s.z[i]);
          if (!z) { html += '<td class="jel-zelle is-leer" data-ausgabe="' + a.id + '"><span class="skr-visually-hidden">nicht enthalten</span></td>'; return; }
          html += '<td class="jel-zelle" data-ausgabe="' + a.id + '"><button type="button" class="jel-zellknopf" data-spec="' + s.id + '" data-ausgabe="' + a.id + '" aria-haspopup="dialog" aria-label="' + esc(zellText(s, i)) + '">'
               + '<span class="jel-spaltenname" aria-hidden="true">' + esc(a.kurz) + "</span>" + marke(s, i)
               + '<span class="jel-profil" aria-hidden="true">' + esc(profilKürzel(z)) + "</span></button></td>";
        });
        html += "</tr>";
      });
      html += "</tbody>";
    });
    html += "</table></div>";
    ziel.innerHTML = html;
    // Die Tabelle kommt erst jetzt dazu: dem Skriptorium melden (Scrollrahmen, Haltepunkt).
    ziel.dispatchEvent(new CustomEvent("skr-content-added", { bubbles: true }));

    ziel.addEventListener("click", function (e) {
      const knopf = e.target.closest(".jel-zellknopf, .jel-zeilenknopf");
      if (!knopf) return;
      stand.spec = knopf.dataset.spec;
      if (knopf.dataset.ausgabe) stand.version = knopf.dataset.ausgabe;
      zeichnen();
      melden();
    });

    knöpfe("jel-knoepfe-profil", "profil", [{ id: "", titel: "Alle" }].concat(profile));
    knöpfe("jel-knoepfe-version", "version", [{ id: "", titel: "Alle" }].concat(ausgaben.map(function (a) { return { id: a.id, titel: a.titel.replace("Jakarta ", "") }; })));

    const dialog = document.getElementById("jel-dialog");
    document.getElementById("jel-d-zu").addEventListener("click", function () { dialog.close(); });
    dialog.addEventListener("click", function (e) { if (e.target === dialog) dialog.close(); });
    dialog.addEventListener("close", function () {
      const id = stand.spec;
      if (stand.spec) { stand.spec = ""; melden(); }
      const zeile = id && ziel.querySelector('.jel-zeile[data-spec="' + id + '"]');
      if (!zeile) return;
      const zurück = zeile.querySelector('.jel-zellknopf[data-ausgabe="' + stand.version + '"]') || zeile.querySelector(".jel-zeilenknopf");
      zurück.focus();
    });
    // Im Verlauf des Dialogs die Ausgabe wechseln.
    document.getElementById("jel-d-inhalt").addEventListener("click", function (e) {
      const k = e.target.closest("[data-gehe]");
      if (!k) return;
      stand.version = k.dataset.gehe;
      zeichnen();
      melden();
    });

    druckfassung();
    const ohne = document.getElementById("jel-ohne-skript");
    if (ohne) ohne.hidden = true;
  }

  function knöpfe(ziel, schlüssel, liste) {
    const box = document.getElementById(ziel);
    box.innerHTML = liste.map(function (x) {
      return '<button type="button" class="jel-knopf" data-schluessel="' + schlüssel + '" data-wert="' + x.id + '">' + esc(x.titel) + "</button>";
    }).join("");
    box.addEventListener("click", function (e) {
      const k = e.target.closest(".jel-knopf");
      if (!k) return;
      stand[schlüssel] = k.dataset.wert;
      zeichnen();
      melden();
    });
  }

  // ---------------------------------------------------------------------------
  // ZEICHNEN – Filter anwenden, Spalte hervorheben, Dialog füllen.
  // Der Profilfilter BLENDET AUS; er gilt für die gewählte Ausgabe, ohne Wahl für
  // die jüngste fertige (EE 11).
  // ---------------------------------------------------------------------------
  function zeichnen() {
    document.querySelectorAll(".jel-knopf").forEach(function (k) {
      k.setAttribute("aria-pressed", String(stand[k.dataset.schluessel] === k.dataset.wert));
    });
    document.querySelectorAll(".jel-spalte, .jel-zelle, .jel-mp [data-ee]").forEach(function (el) {
      const passt = stand.version && (el.dataset.ausgabe === stand.version
        || (el.dataset.ee && el.dataset.ee.split(" ").indexOf(stand.version) >= 0));
      el.classList.toggle("is-gewaehlt", Boolean(passt));
    });
    const bezug = stand.version || zuletztFertig;
    let gesamt = 0;
    document.querySelectorAll(".jel-gruppe-koerper").forEach(function (körper) {
      let sichtbar = 0;
      körper.querySelectorAll(".jel-zeile").forEach(function (zeile) {
        const s = finde(zeile.dataset.spec);
        const zeigen = !stand.profil || inProfil(zelle(s, bezug), stand.profil);
        zeile.hidden = !zeigen;
        zeile.classList.toggle("is-markiert", s.id === stand.spec);
        if (zeigen) sichtbar++;
      });
      körper.hidden = sichtbar === 0;
      gesamt += sichtbar;
    });
    document.querySelectorAll(".jel-zellknopf").forEach(function (k) {
      k.classList.toggle("is-aktiv", k.dataset.spec === stand.spec && k.dataset.ausgabe === stand.version);
    });
    const leer = document.getElementById("jel-leer");
    const p = profile.find(function (x) { return x.id === stand.profil; });
    const a = ausgabe(bezug);
    if (gesamt === 0) {
      leer.textContent = p && p.ab && index(bezug) < index(p.ab)
        ? "Das Core Profile gibt es erst seit Jakarta EE 10 – in " + a.titel + " ist es leer."
        : "Keine Spezifikation passt zu diesen Filtern.";
    } else if (stand.profil) {
      leer.textContent = "Gezeigt: " + p.titel + " in " + a.titel + (stand.version ? "." : " (ohne gewählte Ausgabe gilt die jüngste fertige).");
    } else {
      leer.textContent = "";
    }
    leer.hidden = !leer.textContent;

    const dialog = document.getElementById("jel-dialog");
    const s = stand.spec ? finde(stand.spec) : null;
    if (s) {
      füllen(s);
      if (!dialog.open) dialog.showModal();
    } else if (dialog.open) {
      dialog.close();
    }
  }

  // Die Ausgabe, die der Dialog zeigt: die gewählte, sonst die jüngste fertige mit Eintrag.
  function gezeigteAusgabe(s) {
    if (stand.version && zelle(s, stand.version)) return stand.version;
    const fertig = ausgaben.filter(function (a) { return !a.inArbeit && zelle(s, a.id) && !zelle(s, a.id).entfernt; });
    if (fertig.length) return fertig[fertig.length - 1].id;
    const irgendeine = ausgaben.filter(function (a) { return zelle(s, a.id); });
    return irgendeine.length ? irgendeine[irgendeine.length - 1].id : zuletztFertig;
  }

  function neuerungen(s, eeId) {
    const i = index(eeId);
    const z = lies(s.z[i]);
    const a = ausgaben[i];
    const zu = zustand(s, i);
    const liste = [];
    if (!z) return { liste: ["In " + a.titel + " nicht enthalten."], art: "" };
    if (s.neu && s.neu["EE" + eeId.replace(".", "")]) Array.prototype.push.apply(liste, s.neu["EE" + eeId.replace(".", "")]);
    if (z.entfernt) {
      if (!liste.length) liste.push("Mit " + a.titel + " aus der Platform entfernt.");
      return { liste: liste, art: "entfernt" };
    }
    if (a.inArbeit) {
      if (zu === "geaendert" && !liste.length) liste.push("Neue Version geplant – Inhalte stehen noch nicht fest.");
      if (zu === "gleich" && !liste.length) liste.push("Laut Release-Plan unverändert.");
      if (z.kandidat && !liste.length) liste.push("Kandidat: Aufnahme nur, wenn das Platform-Komitee zustimmt.");
      if (zu === "neu" && !z.kandidat && !liste.length) liste.push("Neu geplant.");
      return { liste: liste, art: "geplant" };
    }
    if (a.einordnung) {
      liste.push("Java EE 8 entstand noch im Java Community Process (JSR). Jakarta EE 8 übernahm es inhaltsgleich.");
      return { liste: liste, art: "" };
    }
    if (eeId === "8") {
      liste.push("Inhaltsgleich mit Java EE 8 – erste Fassung unter der Eclipse Foundation, Namensraum weiterhin `javax.*`.");
      return { liste: liste, art: "" };
    }
    if (zu === "geaendert" && s.neu && s.neu[z.version]) Array.prototype.push.apply(liste, s.neu[z.version]);
    else if (zu === "neu" && s.neu && s.neu[z.version]) Array.prototype.push.apply(liste, s.neu[z.version]);
    if (eeId === "9" && zu === "geaendert" && (!s.neu || !s.neu[z.version])) liste.push("Namensraum von `javax.*` auf `jakarta.*` umgestellt; inhaltlich kaum Änderungen.");
    if (eeId === "9.1" && !liste.length) liste.push("Unverändert; Jakarta EE 9.1 erlaubt zusätzlich Java 11.");
    if (zu === "geaendert" && !liste.length) liste.push("Neue Version; die Spezifikationsseite nennt die Einzelheiten.");
    if (zu === "gleich" && !liste.length) liste.push("Gegenüber der Ausgabe davor unverändert.");
    return { liste: liste, art: "" };
  }

  function füllen(s) {
    const eeId = gezeigteAusgabe(s);
    const i = index(eeId);
    const a = ausgaben[i];
    const z = lies(s.z[i]);
    const zu = zustand(s, i);
    document.getElementById("jel-d-titel").textContent = s.name;
    document.getElementById("jel-d-unter").innerHTML = esc(s.voll) + " · <b>" + esc(a.titel) + "</b>"
      + (z && !z.entfernt && z.version && z.version !== "ja" ? " · Version " + esc(z.version) : "")
      + (zu ? " · " + esc(zustände[zu].text) : "") + (a.inArbeit ? " · <b>geplant, in Arbeit</b>" : "");
    let html = "<h3>Was sie tut</h3><p>" + text(s.was) + "</p>";
    const n = neuerungen(s, eeId);
    html += "<h3>" + (n.art === "geplant" ? "Geplant für " : "In ") + esc(a.titel) + "</h3><ul>"
         + n.liste.map(function (t) { return "<li>" + text(t) + "</li>"; }).join("") + "</ul>";
    if (z && !z.entfernt) html += "<h3>Profil</h3><p>" + esc(profilText(z)) + "</p>";
    if (s.hinweisZelle && s.hinweisZelle[eeId]) html += "<p>" + text(s.hinweisZelle[eeId]) + "</p>";
    if (z && z.unsicher) html += "<h3>Ungesichert</h3><p>" + text((s.unsicher && s.unsicher[eeId]) || "Die Angabe ist nicht aus einer offiziellen Quelle belegt.") + "</p>";
    if (s.ejbVerweis) {
      const link = document.getElementById("jel-ejb");
      html += "<h3>Wohin EJB-Funktionen wandern</h3><p>Viele Aufgaben von EJB übernehmen heute andere Spezifikationen: Injektion und Lebenszyklus CDI, Querschnittslogik Interceptors, Transaktionen `@Transactional` aus Transactions, asynchrone und geplante Aufgaben Concurrency."
           + (link ? ' Die ganze Gegenüberstellung: <a href="' + esc(link.getAttribute("href")) + '">' + esc(link.textContent) + "</a>." : "") + "</p>";
    }
    html += '<h3>Alle Ausgaben</h3><ul class="jel-verlauf">';
    ausgaben.forEach(function (x, k) {
      const zz = lies(s.z[k]);
      if (!zz) return;
      html += '<li><button type="button" data-gehe="' + x.id + '"' + (x.id === eeId ? ' aria-current="true"' : "") + ">" + esc(x.kurz) + ": "
           + esc(zz.entfernt ? "entfernt" : zz.version === "ja" ? "enthalten" : zz.version || "Kandidat") + "</button></li>";
    });
    html += "</ul>";
    html += '<p class="jel-quelle">' + quelle(s, a, z) + "</p>";
    const inhalt = document.getElementById("jel-d-inhalt");
    inhalt.innerHTML = html;
    inhalt.dispatchEvent(new CustomEvent("skr-content-added", { bubbles: true }));
  }

  function quelle(s, a, z) {
    if (a.einordnung) return "Java EE 8 hat keine Seite bei jakarta.ee – die inhaltsgleiche Fassung steht unter Jakarta EE 8.";
    if (s.slug && z && z.version && z.version !== "ja" && !z.entfernt) {
      const url = "https://jakarta.ee/specifications/" + s.slug + "/" + z.version + "/";
      return '<a href="' + url + '" rel="noopener">' + esc(s.voll.split(" (")[0]) + " " + esc(z.version) + " auf jakarta.ee</a>";
    }
    const plattform = "https://jakarta.ee/specifications/platform/" + a.id + "/";
    return '<a href="' + plattform + '" rel="noopener">' + esc(a.titel) + " Platform auf jakarta.ee</a>";
  }

  function druckfassung() {
    let html = "<h2>Alle Spezifikationen im Einzelnen</h2>";
    gruppen.forEach(function (g) {
      html += "<h2>" + esc(g.titel) + "</h2>";
      specs.filter(function (s) { return s.g === g.id; }).forEach(function (s) {
        const weg = ausgaben.map(function (a, i) {
          const z = lies(s.z[i]);
          return z ? a.kurz + " " + (z.entfernt ? "entfernt" : z.version || "Kandidat") + (z.unsicher ? " (?)" : "") : null;
        }).filter(Boolean).join(" → ");
        const punkte = [];
        ausgaben.forEach(function (a, i) {
          if (a.einordnung || a.id === "8") return;
          const zu = zustand(s, i);
          if (!zu || zu === "gleich") return;
          const n = neuerungen(s, a.id).liste;
          punkte.push("<li><b>" + esc(a.titel) + ":</b> " + n.map(text).join(" ") + "</li>");
        });
        html += "<section><h3>" + esc(s.voll) + "</h3><p>" + text(s.was) + "</p><p><b>Versionen:</b> " + esc(weg) + "</p>"
             + (punkte.length ? "<ul>" + punkte.join("") + "</ul>" : "") + "</section>";
      });
    });
    document.getElementById("jel-druck").innerHTML = html;
  }

  // ---------------------------------------------------------------------------
  // ADRESSE – über skr.state des Themes, nie selbst ins Fragment schreiben.
  // Unbekannte Werte führen still in den Ausgangszustand.
  // ---------------------------------------------------------------------------
  function melden() {
    if (window.skr && window.skr.state) window.skr.state.update();
  }
  function gültig(schlüssel, wert) {
    if (!wert) return "";
    const w = String(wert);
    if (schlüssel === "spec") return finde(w) ? w : "";
    if (schlüssel === "version") return ausgabe(w) ? w : "";
    return profile.some(function (p) { return p.id === w; }) ? w : "";
  }
  function anmelden() {
    if (!window.skr || !window.skr.state) return;
    ["spec", "version", "profil"].forEach(function (schlüssel) {
      window.skr.state.register({
        key: schlüssel,
        read: function () { return stand[schlüssel]; },
        apply: function (wert) { stand[schlüssel] = gültig(schlüssel, wert); zeichnen(); }
      });
    });
  }

  function start() {
    aufbauen();
    zeichnen();
    anmelden();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})();
