(function () {
  // ---------------------------------------------------------------------------
  // AUSGABEN – die Spalten der Landkarte. Jakarta EE 8 ist inhaltsgleich mit Java EE 8.
  // 9 und 9.1 teilen sich eine Spalte: 9.1 brachte keine neuen Versionen, nur Java 11.
  // Quellen und Recherchestand: Kommentar am Anfang der Seite (04.12.2026).
  // ---------------------------------------------------------------------------
  const ausgaben = [
    { id: "8", titel: "Jakarta EE 8", kurz: "EE 8", jahr: "2019", ns: "javax", java: "Java 8", basis: true },
    { id: "9", titel: "Jakarta EE 9 / 9.1", kurz: "EE 9", jahr: "2020/21", ns: "jakarta", java: "Java 8, Java 11 (ab 9.1)" },
    { id: "10", titel: "Jakarta EE 10", kurz: "EE 10", jahr: "2022", ns: "jakarta", java: "Java 11, 17" },
    { id: "11", titel: "Jakarta EE 11", kurz: "EE 11", jahr: "2024/25", ns: "jakarta", java: "Java 17, 21" },
    { id: "12", titel: "Jakarta EE 12", kurz: "EE 12", jahr: "in Arbeit", ns: "jakarta", java: "Java 21", inArbeit: true }
  ];
  const alteAusgaben = { "javaee8": "8", "9.1": "9" };   // frühere Spalten → heutige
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
      z: ["4.0W", "5.0W", "6.0W", "6.1W", "6.2W"],
      was: "Die Grundlage für HTTP im Server: Anfragen annehmen, Antworten schreiben, Filter, Sitzungen.",
      neu: { "6.0": ["Alte, längst abgekündigte APIs entfernt (u. a. `SingleThreadModel`, `HttpSessionContext`, `HttpUtils`).", "Cookies nach RFC 6265 statt RFC 2109.", "Eindeutige IDs für Request und Verbindung."],
             "6.1": ["Alle Bezüge auf den `SecurityManager` entfernt.", "Weiterleitungen: Statuscode und Body steuerbar.", "Überladungen mit `Charset` und `ByteBuffer` für die Streams."] } },
    { id: "pages", g: "web", name: "Pages (JSP)", voll: "Jakarta Pages, früher Server Pages (JSP)", slug: "pages",
      z: ["2.3W", "3.0W", "3.1W", "4.0W", "4.1W"],
      was: "HTML-Seiten mit eingebettetem Java und EL, auf dem Server zu Servlets übersetzt.",
      neu: { "3.1": ["Unbekannter Bezeichner in EL kann eine `PropertyNotFoundException` auslösen.", "Abgekündigt: Direktive `isThreadSafe`, `jsp:plugin`."],
             "4.0": ["Alles seit 3.1 Abgekündigte entfernt.", "`ErrorData` kennt Query-String und HTTP-Methode.", "Neuer Name: „Jakarta Pages“ statt „Server Pages“."] } },
    { id: "el", g: "web", name: "Expression Language", voll: "Jakarta Expression Language", slug: "expression-language",
      z: ["3.0W", "4.0W", "5.0W", "6.0W", "6.1W"],
      was: "Die Ausdruckssprache `${…}` und `#{…}` – in Pages, Faces, Validation und CDI.",
      neu: { "5.0": ["Generics in der ganzen API, neue Klasse `MethodReference`.", "Lambda- und Array-Koerzierung."],
             "6.0": ["Neuer `RecordELResolver` für Records, `OptionalELResolver` (standardmäßig aus).", "`java.desktop` zur Laufzeit nicht mehr nötig.", "`getFeatureDescriptors()` und `SecurityManager`-Bezüge entfernt."] } },
    { id: "tags", g: "web", name: "Tags (JSTL)", voll: "Jakarta Standard Tag Library", slug: "tags",
      z: ["1.2W", "2.0W", "3.0W", "3.0W", "3.1W"],
      was: "Fertige Tags für Pages: Schleifen, Bedingungen, Formatierung.",
      neu: { "3.0": ["Tag-URIs heißen jetzt `jakarta.tags.*`; die alten `java.sun.com`-URIs bleiben erlaubt.", "Abhängigkeit von XML Binding entfernt."] } },
    { id: "faces", g: "web", name: "Faces (JSF)", voll: "Jakarta Faces, früher Server Faces (JSF)", slug: "faces",
      z: ["2.3W", "3.0W", "4.0W", "4.1W", "5.0W"],
      was: "Komponentenbasierte Weboberflächen auf dem Server, mit Facelets als Seitensprache.",
      neu: { "4.0": ["JSP als Seitensprache und die eigenen Managed Beans entfernt – Beans kommen aus CDI.", "Facelets auch programmatisch in Java, Abbildung ohne Endung, `@ClientWindowScoped`.", "Neuer Name: „Faces“ statt „Server Faces“."],
             "4.1": ["Generics in der API, `UUIDConverter`, Ereignisse für die eingebauten Scopes.", "Full State Saving abgekündigt.", "`SecurityManager`-Bezüge entfernt."] } },
    { id: "websocket", g: "web", name: "WebSocket", voll: "Jakarta WebSocket", slug: "websocket",
      z: ["1.1W", "2.0W", "2.1W", "2.2W", "2.3W"],
      was: "Dauerhafte, zweiseitige Verbindungen zwischen Browser und Server.",
      neu: { "2.1": ["API für TLS auf der Client-Seite.", "Endpunkte auch nach dem Deployment registrierbar."],
             "2.2": ["`SendResult` kennt die Session.", "Klarstellungen zu Ping/Pong; `SecurityManager`-Bezüge entfernt."] } },
    { id: "rest", g: "web", name: "RESTful Web Services", voll: "Jakarta RESTful Web Services (JAX-RS)", slug: "restful-ws",
      z: ["2.1W", "3.0W", "3.1C", "4.0C", "5.0C"],
      was: "REST-Schnittstellen per Annotation: Ressourcen, Pfade, Medientypen, Client-API.",
      neu: { "3.1": ["Start ohne Server per Java-SE-Bootstrap-API.", "Multipart-Medientypen.", "`@Context` abgekündigt – Injektion soll über CDI laufen."],
             "4.0": ["Abhängigkeit von XML Binding und die Unterstützung von Managed Beans entfernt.", "JSON Merge Patch; `UriInfo.getMatchedResourceTemplate()`."] } },
    { id: "jsonp", g: "web", name: "JSON Processing", voll: "Jakarta JSON Processing (JSON-P)", slug: "jsonp",
      z: ["1.1W", "2.0W", "2.1C", "2.1C", "2.2C"],
      was: "JSON lesen und schreiben, als Baum oder als Strom von Ereignissen.",
      neu: { "2.1": ["`JsonValue` direkt aus primitiven Typen und `Number`.", "Einstellung für doppelte Schlüssel.", "Keine Standardimplementierung mehr im API-Artefakt."] } },
    { id: "jsonb", g: "web", name: "JSON Binding", voll: "Jakarta JSON Binding (JSON-B)", slug: "jsonb",
      z: ["1.0W", "2.0W", "3.0C", "3.0C", "3.1C"],
      was: "Java-Objekte nach JSON und zurück abbilden, per Konvention und Annotation.",
      neu: { "3.0": ["Polymorphe Typen.", "`null` wird zu `JsonValue.NULL_VALUE`.", "`@JsonbProperty.nillable()` abgekündigt."] } },
    { id: "debugging", g: "web", name: "Debugging Support", voll: "Jakarta Debugging Support for Other Languages", slug: "debugging",
      z: ["1.0W", "2.0W", "2.0W", "2.0W", "2.0W"],
      was: "Erlaubt Debuggern, in Quelltext anderer Sprachen zu springen – etwa von einem übersetzten Servlet zurück in die JSP." },

    // ===== Kern =====
    { id: "cdi", g: "kern", name: "CDI", voll: "Jakarta Contexts and Dependency Injection", slug: "cdi",
      z: ["2.0W", "3.0W", "4.0C", "4.1C", "5.0C"],
      was: "Das Rückgrat: Beans, Scopes, Injektion, Producer, Ereignisse, Interceptors und Decorators.",
      hinweisZelle: { "10": "Im Core Profile steht CDI Lite, im Web Profile und in der Platform das volle CDI.", "11": "Im Core Profile steht CDI Lite, im Web Profile und in der Platform das volle CDI.", "12": "Im Core Profile steht CDI Lite, im Web Profile und in der Platform das volle CDI." },
      neu: { "4.0": ["Aufteilung in **CDI Lite** (für das Core Profile, auch zur Übersetzungszeit auswertbar) und **CDI Full**.", "Neue Build-Compatible-Erweiterungen ohne Reflection.", "Achtung: Eine leere `beans.xml` bedeutet jetzt `annotated` statt `all` – inkompatibel."],
             "4.1": ["Vor allem Fehlerbehebungen und kleinere Ergänzungen.", "EL-Methoden am `BeanManager` abgekündigt – CDI löst sich von EL."] } },
    { id: "interceptors", g: "kern", name: "Interceptors", voll: "Jakarta Interceptors", slug: "interceptors",
      z: ["1.2W", "2.0W", "2.1C", "2.2C", "2.2C"],
      was: "Querschnittslogik um Methodenaufrufe legen: `@AroundInvoke`, Interceptor-Bindings.",
      neu: { "2.1": ["Abhängigkeiten auf EE 10 gehoben, `module-info` ergänzt."],
             "2.2": ["Interceptor-Bindings über den `InvocationContext` abfragbar, auch geerbte."] } },
    { id: "di", g: "kern", name: "Dependency Injection", voll: "Jakarta Dependency Injection", slug: "dependency-injection",
      z: ["1.0W", "2.0W", "2.0C", "2.0C", "2.0C"],
      was: "Die Grundannotationen `@Inject`, `@Named`, `@Qualifier`, `@Singleton` – CDI baut darauf auf." },
    { id: "annotations", g: "kern", name: "Annotations", voll: "Jakarta Annotations", slug: "annotations",
      z: ["1.3W", "2.0W", "2.1C", "3.0C", "3.1C"],
      was: "Gemeinsame Annotationen wie `@PostConstruct`, `@PreDestroy`, `@Resource`, `@Priority`.",
      neu: { "2.1": ["`@Priority` überall verwendbar; neu `@Nullable` und `@Nonnull`."],
             "3.0": ["Die abgekündigte Annotation `@ManagedBean` entfernt."] } },
    { id: "validation", g: "kern", name: "Validation", voll: "Jakarta Validation (Bean Validation)", slug: "bean-validation",
      z: ["2.0W", "3.0W", "3.0W", "3.1W", "4.0W"],
      was: "Regeln per Annotation (`@NotNull`, `@Size`, eigene Constraints) – geprüft von REST, Persistence, Faces.",
      neu: { "3.1": ["Unterstützung von Records klargestellt.", "Neuer Name: „Jakarta Validation“."] } },

    // ===== Daten =====
    { id: "persistence", g: "daten", name: "Persistence (JPA)", voll: "Jakarta Persistence (JPA)", slug: "persistence",
      z: ["2.2W", "3.0W", "3.1W", "3.2W", "4.0W"],
      was: "Objekte auf relationale Tabellen abbilden: Entities, `EntityManager`, JPQL, Criteria API.",
      neu: { "3.1": ["`EntityManager` und `EntityManagerFactory` sind `AutoCloseable`.", "UUID als Schlüssel (`GenerationType.UUID`).", "Neue Zahlen- und Datumsfunktionen in JPQL und Criteria."],
             "3.2": ["**Records als Embeddables**; `Instant` und `Year` als Typen.", "Programmatische Konfiguration (`PersistenceConfiguration`), neue `SchemaManager`-API.", "`Date`, `Calendar` und `@Temporal` abgekündigt – `java.time` ist der Weg."] } },
    { id: "transactions", g: "daten", name: "Transactions (JTA)", voll: "Jakarta Transactions (JTA)", slug: "transactions",
      z: ["1.3W", "2.0W", "2.0W", "2.0W", "2.1W"],
      was: "Transaktionen über Ressourcen hinweg, deklarativ mit `@Transactional` für CDI-Beans." },
    { id: "data", g: "daten", name: "Data", voll: "Jakarta Data", slug: "data",
      z: ["", "", "", "1.0W", "1.1W"],
      was: "Repositories als Interface: Die Laufzeit erzeugt die Abfragen aus Methodennamen und Annotationen.",
      neu: { "1.0": ["Erste Fassung: Repository-Muster mit Paginierung und Sortierung.", "Statisches Metamodell für typsichere Abfragen.", "Zusammenspiel mit CDI, Persistence, NoSQL, Transactions und Validation."] } },

    // ===== Enterprise und Integration =====
    { id: "ejb", g: "enterprise", name: "Enterprise Beans (EJB)", voll: "Jakarta Enterprise Beans (EJB)", slug: "enterprise-beans",
      z: ["3.2W", "4.0W", "4.0W", "4.0W", "4.1W"],
      was: "Komponenten mit Transaktionen, Sicherheit, Timern und Pooling durch den Container. Im Web Profile steht die Teilmenge „Enterprise Beans Lite“.",
      ejbVerweis: true,
      neu: { "4.0": ["Namensraum `jakarta.ejb`.", "Methoden mit `java.security.Identity` und die JAX-RPC-Anbindung entfernt.", "Die EJB-2.x-API-Gruppe ist optional."],
             "EE10": ["Die Platform verlangt keine Entity Beans (CMP/BMP) und keinen eingebetteten EJB-Container mehr."],
             "EE12": ["Geplant laut Release-Plan: Enterprise Beans 4.1 in der Platform und Enterprise Beans Lite 4.1 im Web Profile – EJB bleibt also auch in EE 12."] } },
    { id: "concurrency", g: "enterprise", name: "Concurrency", voll: "Jakarta Concurrency", slug: "concurrency",
      z: ["1.1P", "2.0P", "3.0W", "3.1W", "3.2W"],
      was: "Vom Container verwaltete Threads: `ManagedExecutorService`, geplante Aufgaben, Kontextweitergabe.",
      neu: { "3.0": ["Asynchrone CDI-Methoden mit `@Asynchronous`.", "`CompletableFuture` mit Kontextweitergabe; Trigger mit Zeitzonen.", "Neu im Web Profile."],
             "3.1": ["**Virtuelle Threads** aus Java 21.", "`java.util.concurrent.Flow` mit Kontextweitergabe.", "Stärker auf CDI ausgerichtet: ersetzt weitere EJB-Funktionen wie `@Schedule`."] } },
    { id: "messaging", g: "enterprise", name: "Messaging (JMS)", voll: "Jakarta Messaging (JMS)", slug: "messaging",
      z: ["2.0P", "3.0P", "3.1P", "3.1P", "3.1P"],
      was: "Nachrichten über Queues und Topics senden und empfangen.",
      neu: { "3.1": ["Wiederholbare Annotationen für Connection-Factory- und Destination-Definitionen."] } },
    { id: "batch", g: "enterprise", name: "Batch", voll: "Jakarta Batch", slug: "batch",
      z: ["1.0P", "2.0P", "2.1P", "2.1P", "2.2P"],
      was: "Stapelverarbeitung mit Jobs, Schritten, Chunks und Wiederanlauf.",
      neu: { "2.1": ["Die Integration mit CDI ist jetzt Pflicht."] } },
    { id: "mail", g: "enterprise", name: "Mail", voll: "Jakarta Mail", slug: "mail",
      z: ["1.6P", "2.0P", "2.1P", "2.1P", "2.1P?"],
      was: "E-Mails senden und lesen.",
      unsicher: { "12": "Die Release-Seite nennt 2.1, die Spezifikationsseite der Platform 12 „2.1 to 2.2“." },
      neu: { "2.1": ["Die API ist eigenständig, nicht mehr an die frühere Referenzimplementierung gebunden."] } },
    { id: "activation", g: "enterprise", name: "Activation", voll: "Jakarta Activation", slug: "activation",
      z: ["1.2P?", "2.0P", "2.1P", "2.1P", "2.1P?"],
      was: "Erkennt Datentypen (MIME) und stellt passende Handler bereit – vor allem für Mail.",
      unsicher: { "8": "Nur aus einem Anhang der Platform-8-Spezifikation erschlossen.", "12": "Die Release-Seite nennt 2.1, die Spezifikationsseite der Platform 12 „2.1 to 2.2“." },
      neu: { "EE9": ["Gehört seit Jakarta EE 9 zur Platform selbst."] } },
    { id: "connectors", g: "enterprise", name: "Connectors (JCA)", voll: "Jakarta Connectors (JCA)", slug: "connectors",
      z: ["1.7P", "2.0P", "2.1P", "2.1P", "2.2P"],
      was: "Ressourcenadapter, über die der Server fremde Systeme (Mainframe, ERP, Broker) einbindet." },
    { id: "appclient", g: "enterprise", name: "Application Client", voll: "Application Client (Teil der Platform-Spezifikation)", slug: "",
      z: ["jaP", "jaP", "jaP", "jaP", "jaPd"],
      was: "Eigenständige Desktop-Programme, die der Server mit Injektion und Ressourcen versorgt. Keine eigene Spezifikation, sondern ein Kapitel der Platform.",
      neu: { "EE12": ["Geplant: Die Pflicht, Application Clients zu unterstützen, wird abgekündigt – die Entfernung ist „wahrscheinlich in Jakarta EE 13“."] } },

    // ===== Sicherheit =====
    { id: "security", g: "sicherheit", name: "Security", voll: "Jakarta Security", slug: "security",
      z: ["1.0W", "2.0W", "3.0W", "4.0W", "5.0W"],
      was: "Anmeldung und Rollen für Anwendungen: Authentifizierungsmechanismen, Identity Stores, `SecurityContext`.",
      neu: { "3.0": ["Neuer Mechanismus für **OpenID Connect**."],
             "4.0": ["Mehrere Authentifizierungsmechanismen in einer Anwendung (Handler-API).", "In-Memory-Identity-Store.", "Eingebaute Mechanismen tragen standardmäßig einen Qualifier – inkompatibel."] } },
    { id: "authentication", g: "sicherheit", name: "Authentication", voll: "Jakarta Authentication (JASPIC)", slug: "authentication",
      z: ["1.1W", "2.0W", "3.0W", "3.1W", "3.1W?"],
      was: "Die Schnittstelle für austauschbare Authentifizierungsmodule im Server – die Grundlage von Security.",
      unsicher: { "12": "Release-Plan: „may or may not be updated as a part of Security 5.0“." },
      neu: { "3.0": ["Generics in der API; einzelne Module hinzufügen und entfernen."],
             "3.1": ["`SecurityManager`-Bezüge entfernt; kleinere Ergänzungen für Security."] } },
    { id: "authorization", g: "sicherheit", name: "Authorization", voll: "Jakarta Authorization (JACC)", slug: "authorization",
      z: ["1.5P", "2.0P", "2.1P", "3.0P", "3.0P"],
      was: "Die Schnittstelle zwischen Server und austauschbaren Berechtigungsprüfungen (Policy-Provider).",
      neu: { "3.0": ["Eigener Ersatz für `java.security.Policy`; Policy-Provider je Anwendung registrierbar.", "`SecurityManager`-Bezüge entfernt."],
             EE12: ["Geht als Teil-Spezifikation in Security 5.0 auf (Release-Plan) – damit gehört sie künftig zum Web Profile."] } },

    // ===== SOAP, XML und Entferntes =====
    { id: "xmlbinding", g: "entfernt", name: "XML Binding (JAXB)", voll: "Jakarta XML Binding (JAXB)", slug: "xml-binding",
      z: ["2.3P?", "3.0Po", "4.0Po", "x", ""],
      was: "Java-Objekte nach XML und zurück abbilden. Seit Java 11 nicht mehr im JDK, sondern eine eigene Bibliothek.",
      unsicher: { "8": "Version und Status für Jakarta EE 8 nicht in der gelesenen Spezifikation gefunden." },
      neu: { "EE11": ["Aus der Platform entfernt. Die Bibliothek gibt es weiter, sie muss nur selbst mitgeliefert werden."] } },
    { id: "xmlws", g: "entfernt", name: "XML Web Services (JAX-WS)", voll: "Jakarta XML Web Services (JAX-WS)", slug: "xml-web-services",
      z: ["2.3P?", "3.0Po", "4.0Po", "x", ""],
      was: "SOAP-Webservices in Java. Seit 4.0 enthält sie auch Web Services Metadata.",
      unsicher: { "8": "Version und Status für Jakarta EE 8 nicht in der gelesenen Spezifikation gefunden." },
      neu: { "4.0": ["Web Services Metadata ist darin aufgegangen und kein eigenes Artefakt mehr."], "EE11": ["Aus der Platform entfernt."] } },
    { id: "soap", g: "entfernt", name: "SOAP with Attachments", voll: "Jakarta SOAP with Attachments (SAAJ)", slug: "soap-attachments",
      z: ["1.4P?", "2.0Po", "3.0Po", "x", ""],
      was: "SOAP-Nachrichten mit Anhängen direkt erzeugen und lesen.",
      unsicher: { "8": "Nur aus einem Anhang der Platform-8-Spezifikation erschlossen." },
      neu: { "EE11": ["Aus der Platform entfernt."] } },
    { id: "enterprisews", g: "entfernt", name: "Enterprise Web Services", voll: "Jakarta Enterprise Web Services", slug: "enterprise-ws",
      z: ["1.4P", "2.0Po", "2.0Po", "x?", ""],
      was: "Wie SOAP-Webservices im Server bereitgestellt werden (Deployment, Lebenszyklus).",
      unsicher: { "11": "EE 11 entfernt „alle optionalen Spezifikationen“; namentlich ist Enterprise Web Services dabei nicht genannt." } },
    { id: "wsmetadata", g: "entfernt", name: "Web Services Metadata", voll: "Jakarta Web Services Metadata", slug: "web-services-metadata",
      z: ["2.1P?", "3.0Po", "x?", "", ""],
      was: "Die Annotationen für SOAP-Webservices (`@WebService`, `@WebMethod`).",
      unsicher: { "8": "Version nicht in der gelesenen Spezifikation belegt.", "10": "Seit XML Web Services 4.0 kein eigenes Artefakt mehr; das Inhaltsverzeichnis der Platform 10 nennt es trotzdem noch als optional." } },
    { id: "managedbeans", g: "entfernt", name: "Managed Beans", voll: "Jakarta Managed Beans", slug: "managedbeans",
      z: ["1.0W", "2.0W", "2.0Wd?", "x", ""],
      was: "Ein früher, schlanker Komponentenbegriff (`@ManagedBean`) – längst von CDI abgelöst.",
      unsicher: { "10": "Die Abkündigung in EE 10 steht nur in einer Zusammenfassung, nicht wörtlich belegt." },
      neu: { "EE11": ["Abgekündigt und entfernt; `@jakarta.annotation.ManagedBean` ist in Annotations 3.0 entfallen. Ersatz: CDI."] } },
    { id: "management", g: "entfernt", name: "Management", voll: "Jakarta Management (J2EE Management)", slug: "",
      z: ["1.1P", "x", "", "", ""],
      was: "Ein einheitliches Verwaltungsmodell für Server (über JMX)." },
    { id: "deployment", g: "entfernt", name: "Deployment", voll: "Jakarta Deployment (J2EE Deployment API)", slug: "",
      z: ["1.2Po?", "x", "", "", ""],
      was: "Eine Werkzeug-Schnittstelle, um Anwendungen herstellerunabhängig zu installieren.",
      unsicher: { "8": "Die Versionsangabe ist in der gelesenen Spezifikation widersprüchlich." } },
    { id: "xmlrpc", g: "entfernt", name: "XML RPC (JAX-RPC)", voll: "Jakarta XML RPC (JAX-RPC)", slug: "",
      z: ["1.1Po", "x?", "", "", ""],
      was: "Der Vorgänger von JAX-WS für SOAP-Aufrufe.",
      unsicher: { "9": "Die Entfernung in EE 9 steht nur in einer Zusammenfassung, nicht wörtlich belegt." } },
    { id: "xmlregistries", g: "entfernt", name: "XML Registries (JAXR)", voll: "Jakarta XML Registries (JAXR)", slug: "",
      z: ["1.0Po", "x?", "", "", ""],
      was: "Zugriff auf Verzeichnisse für Webservices (UDDI, ebXML).",
      unsicher: { "9": "Die Entfernung in EE 9 steht nur in einer Zusammenfassung, nicht wörtlich belegt." } },

    // ===== Kandidaten für EE 12 =====
    { id: "config", g: "kandidaten", name: "Config", voll: "Jakarta Config", slug: "",
      z: ["", "", "", "", "Ck"],
      was: "Konfiguration aus Dateien, Umgebung und Systemeigenschaften – „based off of MicroProfile Config“." },
    { id: "http", g: "kandidaten", name: "HTTP", voll: "Jakarta HTTP", slug: "",
      z: ["", "", "", "", "1.0Ck"],
      was: "Als mögliche neue Abhängigkeit des Core Profile genannt; Inhalt laut Release-Plan noch offen." },
    { id: "query", g: "kandidaten", name: "Query", voll: "Jakarta Query", slug: "",
      z: ["", "", "", "", "1.0Wk"],
      was: "Eine gemeinsame Abfragesprache für Persistence, Data und NoSQL.",
      unsicher: { "12": "Die Release-Seite führt Query 1.0 im Web Profile, die Spezifikationsseiten als mögliche neue Abhängigkeit." } },
    { id: "nosql", g: "kandidaten", name: "NoSQL", voll: "Jakarta NoSQL", slug: "nosql",
      z: ["", "", "", "", "1.1Pk"],
      was: "Abbildung von Objekten auf NoSQL-Datenbanken (Dokument, Schlüssel-Wert, Spalten, Graph).",
      unsicher: { "12": "Release-Seite: Platform, „Candidate for inclusion“; Spezifikationsseiten: möglich im Web Profile." } },
    { id: "mvc", g: "kandidaten", name: "MVC", voll: "Jakarta MVC", slug: "mvc",
      z: ["", "", "", "", "3.1Wk"],
      was: "Aktionsbasiertes Webframework (Controller, Modelle, Views) auf Basis von REST – als Alternative zu Faces." }
  ];

  // ---------------------------------------------------------------------------
  // ZELLEN – Kürzel lesen, Zustand gegenüber der Spalte davor bestimmen.
  // ---------------------------------------------------------------------------
  // ---------------------------------------------------------------------------
  // ERKLÄRUNGEN – Klick auf den Namen: wozu die Spezifikation da ist (`sinn`), wo es
  // hilft, mit einem kleinen Beispiel (`bsp`). Klick auf eine Version: die Neuerungen
  // aus `neu` der Spezifikation, bei den wichtigsten mit einem Beispiel aus
  // `beispiele` („id@version“). Beispiele kurz halten – sie zeigen eine Idee, keine API.
  // ---------------------------------------------------------------------------
  const erklärungen = {
    servlet: { sinn: "Jede Webanwendung in Java beginnt hier: Ein Servlet nimmt eine HTTP-Anfrage entgegen und schreibt die Antwort. Filter legen sich davor (Anmeldung, Zeichensatz), Sitzungen merken sich Zustand zwischen Anfragen. Auch REST und Faces laufen unter der Haube über Servlets.",
      bsp: '@WebServlet("/tickets")\npublic class TicketsServlet extends HttpServlet {\n  @Override\n  protected void doGet(HttpServletRequest req, HttpServletResponse resp) throws IOException {\n    resp.getWriter().println("Hallo");\n  }\n}' },
    pages: { sinn: "Pages (früher JSP) trennt die Darstellung vom Java-Code: Eine Seite ist HTML mit Platzhaltern in EL, der Server übersetzt sie in ein Servlet. Ein Servlet bereitet die Daten auf und leitet an die Seite weiter (Model 2). Heute eher in bestehenden Anwendungen als in neuen.",
      bsp: '<c:forEach var="ticket" items="${tickets}">\n  <li><c:out value="${ticket.title}"/></li>\n</c:forEach>', sprache: "xml" },
    el: { sinn: "Die kleine Ausdruckssprache hinter `${…}` und `#{…}`: Sie liest Eigenschaften (`${ticket.title}`), ruft Methoden und rechnet. Pages und Faces brauchen sie für ihre Seiten, Validation für Fehlermeldungen mit Platzhaltern." },
    tags: { sinn: "Fertige Tags für Pages, damit kein Java-Code in der Seite steht: Schleifen (`c:forEach`), Bedingungen (`c:if`), sichere Ausgabe (`c:out` maskiert HTML), Formatierung von Zahlen und Daten." },
    faces: { sinn: "Ein Webframework mit Komponenten: Seiten bestehen aus Bausteinen wie Formularen und Tabellen, die ihren Zustand auf dem Server halten und Ereignisse an Beans melden. Stark bei formularlastigen Fachanwendungen; für REST-Backends mit eigenem Frontend nicht nötig." },
    websocket: { sinn: "Für alles, was der Server von sich aus schicken soll – Chat, Live-Anzeigen, Benachrichtigungen. Statt dass der Browser immer wieder fragt, bleibt eine Verbindung offen, über die beide Seiten Nachrichten senden." },
    rest: { sinn: "Die Standard-API für REST-Schnittstellen: Eine Klasse mit `@Path` wird zur Ressource, Methoden mit `@GET` oder `@POST` beantworten Anfragen, JSON entsteht über JSON Binding. Dazu gehört eine Client-API, um andere Dienste aufzurufen. Gehört zum Core Profile – das Herz eines Microservice.",
      bsp: '@Path("tickets")\npublic class TicketsResource {\n  @GET\n  @Path("{id}")\n  @Produces(MediaType.APPLICATION_JSON)\n  public TicketDto find(@PathParam("id") UUID id) { … }\n}' },
    jsonp: { sinn: "JSON von Hand lesen und schreiben, ohne eigene Klassen: als Baum (`JsonObject`) oder als schneller Strom von Ereignissen für große Dokumente. JSON Binding baut darauf auf." },
    jsonb: { sinn: "Bildet Java-Objekte auf JSON ab und zurück – per Konvention, angepasst mit Annotationen wie `@JsonbProperty`. Damit wird aus einem Record in einer REST-Ressource ohne weiteren Code JSON.",
      bsp: 'Jsonb jsonb = JsonbBuilder.create();\nString json = jsonb.toJson(new TicketDto(42, "Login geht nicht"));' },
    debugging: { sinn: "Ein Format, mit dem Debugger von übersetztem Code zurück in die Quelle springen – etwa vom generierten Servlet in die Zeile der JSP. Im Alltag unsichtbar, aber der Grund, warum Haltepunkte in JSPs funktionieren." },
    cdi: { sinn: "Das Rückgrat jeder Jakarta-EE-Anwendung: Der Container erzeugt Objekte (Beans), gibt sie per `@Inject` weiter und bestimmt ihre Lebensdauer über Scopes wie `@ApplicationScoped` oder `@RequestScoped`. Dazu kommen Producer, Ereignisse, Interceptors und Decorators. Fast jede andere Spezifikation arbeitet mit CDI zusammen.",
      bsp: '@ApplicationScoped\npublic class TicketService {\n  @Inject\n  TicketSink sink;\n}' },
    interceptors: { sinn: "Querschnittsaufgaben – Protokoll, Laufzeitmessung, Transaktionen – stehen nicht in jeder Methode, sondern in einem Interceptor. Eine eigene Annotation (Interceptor-Binding) legt fest, wo er greift; der Container ruft ihn über einen Proxy auf.",
      bsp: '@LogPerformance @Interceptor @Priority(Interceptor.Priority.APPLICATION)\npublic class LogPerformanceInterceptor {\n  @AroundInvoke\n  public Object log(InvocationContext ctx) throws Exception {\n    return ctx.proceed();\n  }\n}' },
    di: { sinn: "Der kleinste gemeinsame Nenner für Dependency Injection in Java: `@Inject`, `@Named`, `@Qualifier`, `@Singleton`. CDI baut darauf auf, andere Container (etwa Guice) nutzen dieselben Annotationen." },
    annotations: { sinn: "Annotationen, die viele Spezifikationen gemeinsam brauchen: Lebenszyklus (`@PostConstruct`, `@PreDestroy`), Ressourcen (`@Resource`), Reihenfolge (`@Priority`) und Sicherheit (`@RolesAllowed`)." },
    validation: { sinn: "Regeln stehen einmal am Modell, nicht verstreut im Code: `@NotBlank`, `@Size`, `@Email` oder eigene Constraints. REST, Persistence, Faces und CDI prüfen sie automatisch, `Validator` prüft von Hand.",
      bsp: 'public record NewTicketDto(\n  @NotBlank @Size(max = 100) String title,\n  @FutureOrPresent LocalDate dueDate) {\n}' },
    persistence: { sinn: "Bildet Objekte auf Tabellen ab (ORM): Eine Klasse mit `@Entity` wird zur Tabelle, der `EntityManager` speichert, lädt und sucht – mit JPQL oder der Criteria API. Die Anwendung arbeitet mit Objekten statt mit SQL; Transaktionen kommen von Transactions.",
      bsp: '@Entity\npublic class TicketEntity {\n  @Id @GeneratedValue\n  private Long id;\n  private String title;\n}' },
    transactions: { sinn: "Sorgt dafür, dass zusammengehörige Änderungen ganz oder gar nicht passieren – auch über mehrere Ressourcen wie Datenbank und Messaging hinweg. In CDI-Beans reicht dafür `@Transactional` an der Methode.",
      bsp: '@Transactional\npublic void close(UUID id) {\n  em.find(TicketEntity.class, id).setStatus(DONE);\n}' },
    data: { sinn: "Repositories nur als Interface: Aus Methodennamen, `@Find` und Abfragen in JDQL erzeugt die Laufzeit die Implementierung. Das spart den immer gleichen Code eines DAO – in der Onion Architecture gehört das Repository in die Persistenz.",
      bsp: '@Repository\npublic interface TicketRepository extends CrudRepository<TicketEntity, UUID> {\n  List<TicketEntity> findByStatus(TicketStatus status);\n}' },
    ejb: { sinn: "Das klassische Komponentenmodell von Java EE: Der Container kümmert sich um Transaktionen, Sicherheit, Timer, Pooling und entfernte Aufrufe. Vieles davon übernehmen heute CDI, Interceptors, Transactions und Concurrency; EJB lebt vor allem in bestehenden Anwendungen weiter. Im Web Profile steht nur die Teilmenge Enterprise Beans Lite." },
    concurrency: { sinn: "Eigene Threads sind im Server tabu – der Container verwaltet sie. Concurrency stellt verwaltete Executor, geplante Aufgaben und asynchrone Methoden bereit, die den Kontext (Sicherheit, Transaktionen, CDI) mitnehmen. Seit 3.0 ersetzt es mit `@Asynchronous` und Scheduling Aufgaben, für die man früher EJB brauchte." },
    messaging: { sinn: "Dienste lose koppeln: Statt einander direkt aufzurufen, legen sie Nachrichten in Queues (eine Empfängerin) oder Topics (viele). Sender und Empfänger müssen nicht gleichzeitig laufen; der Broker hält die Nachricht." },
    batch: { sinn: "Große Datenmengen in Jobs verarbeiten: Ein Job besteht aus Schritten, ein Schritt liest, verarbeitet und schreibt in Blöcken (Chunks). Bricht der Lauf ab, setzt er beim letzten Prüfpunkt wieder an." },
    mail: { sinn: "E-Mails aus der Anwendung senden und Postfächer lesen (SMTP, IMAP, POP3) – etwa für Benachrichtigungen." },
    activation: { sinn: "Erkennt den Typ von Daten (MIME) und findet passende Handler. Kaum jemand nutzt es direkt; Mail braucht es für Anhänge." },
    connectors: { sinn: "Bindet fremde Systeme an den Server an – Mainframe, ERP, Message-Broker – über Ressourcenadapter. Der Server verwaltet Verbindungen, Transaktionen und Sicherheit dafür wie für eine Datenbank." },
    appclient: { sinn: "Eigenständige Java-Programme auf dem Desktop, die der Server mit Injektion und Ressourcen versorgt. Kein Thema für Webanwendungen; die Pflicht dazu soll mit EE 13 fallen." },
    security: { sinn: "Anmeldung und Rollen auf Anwendungsebene, ohne herstellerspezifische Konfiguration: Authentifizierungsmechanismen (Formular, Basic, OpenID Connect), Identity Stores (Datenbank, LDAP) und der `SecurityContext`, der sagt, wer angemeldet ist." },
    authentication: { sinn: "Die Schnittstelle, über die ein Server Module für die Authentifizierung einbindet. Anwendungen sehen sie selten direkt – Security setzt darauf auf." },
    authorization: { sinn: "Die Schnittstelle zwischen Server und austauschbaren Berechtigungsprüfungen: Ein Policy-Provider entscheidet, ob eine Rolle eine Methode oder URL nutzen darf." },
    xmlbinding: { sinn: "Bildet Java-Objekte auf XML ab und zurück (JAXB) – für SOAP, Konfigurationsdateien und Datenaustausch. Seit Java 11 nicht mehr im JDK und seit EE 11 nicht mehr in der Platform; als Bibliothek weiter nutzbar." },
    xmlws: { sinn: "SOAP-Webservices in Java (JAX-WS): Ein Interface mit Annotationen wird zum Dienst mit WSDL. In bestehenden Integrationen verbreitet, für neue Dienste von REST abgelöst." },
    soap: { sinn: "SOAP-Nachrichten samt Anhängen auf der unteren Ebene erzeugen und lesen – wenn JAX-WS zu viel abnimmt." },
    enterprisews: { sinn: "Regelt, wie SOAP-Webservices im Server bereitgestellt werden – Deployment und Lebenszyklus." },
    wsmetadata: { sinn: "Die Annotationen für SOAP-Webservices wie `@WebService` und `@WebMethod`." },
    managedbeans: { sinn: "Ein früher, schlanker Komponentenbegriff mit `@ManagedBean`. CDI hat ihn vollständig abgelöst." },
    management: { sinn: "Ein einheitliches Modell, um Server über JMX zu verwalten. Heute machen das Health-Checks, Metriken und die Werkzeuge der Server." },
    deployment: { sinn: "Eine Schnittstelle für Werkzeuge, um Anwendungen herstellerunabhängig zu installieren. In der Praxis haben die Server eigene Wege (Maven-Plugins, Verzeichnisse, Konsolen)." },
    xmlrpc: { sinn: "Der Vorgänger von JAX-WS für SOAP-Aufrufe aus Java." },
    xmlregistries: { sinn: "Zugriff auf Verzeichnisse, in denen Webservices gefunden werden sollten (UDDI, ebXML) – eine Idee, die sich nicht durchgesetzt hat." },
    config: { sinn: "Konfiguration aus Dateien, Umgebungsvariablen und Systemeigenschaften – mit Vorrang nach Quelle, sodass derselbe Build in jeder Umgebung läuft. Der Kandidat beruht auf MicroProfile Config (`@ConfigProperty`)." },
    http: { sinn: "Als mögliche neue Abhängigkeit des Core Profile genannt; was sie genau enthalten soll, ist laut Release-Plan noch offen." },
    query: { sinn: "Eine gemeinsame Abfragesprache für Persistence, Data und NoSQL – damit dieselbe Abfrage nicht in drei Dialekten geschrieben werden muss." },
    nosql: { sinn: "Bildet Objekte auf NoSQL-Datenbanken ab – Dokument, Schlüssel-Wert, Spalten, Graph –, ähnlich wie Persistence auf relationale. Zusammen mit Data auch mit Repositories." },
    mvc: { sinn: "Ein aktionsbasiertes Webframework: Ein Controller (auf Basis von REST) bereitet ein Modell auf und wählt eine View, etwa eine Seite in Pages. Die Alternative zum komponentenbasierten Faces." }
  };

  const beispiele = {
    "cdi@4.0": 'void onStart(@Observes Startup event) {\n  // läuft einmal beim Start der Anwendung\n}',
    "persistence@3.1": '@Id\n@GeneratedValue(strategy = GenerationType.UUID)\nprivate UUID id;',
    "persistence@3.2": '@Embeddable\npublic record Address(String street, String city) {\n}',
    "data@1.0": '@Repository\npublic interface TicketRepository extends CrudRepository<TicketEntity, UUID> {\n  List<TicketEntity> findByStatus(TicketStatus status);\n}',
    "concurrency@3.0": '@Asynchronous\npublic CompletableFuture<Report> build() {\n  return Asynchronous.Result.complete(createReport());\n}',
    "concurrency@3.1": '@ManagedExecutorDefinition(name = "java:app/concurrent/virtual", virtual = true)',
    "validation@3.1": 'public record NewTicketDto(@NotBlank String title) {\n}',
    "security@3.0": '@OpenIdAuthenticationMechanismDefinition(\n  providerURI = "https://idp.example.com",\n  clientId = "ticket-app",\n  clientSecret = "${oidc.secret}")',
    "jsonb@3.0": '@JsonbTypeInfo({\n  @JsonbSubtype(alias = "bug", type = Bug.class),\n  @JsonbSubtype(alias = "feature", type = Feature.class)\n})\npublic interface Issue {\n}',
    "rest@3.1": 'SeBootstrap.start(new TicketsApplication(),\n  SeBootstrap.Configuration.builder().port(8080).build());',
    "el@6.0": { code: '<c:out value="${ticket.title}"/>   <%-- auch wenn ticket ein Record ist --%>', sprache: "xml" },
    "persistence@3.0": 'import jakarta.persistence.Entity;   // vorher: javax.persistence.Entity',
    "interceptors@2.2": 'Set<Annotation> bindings = ctx.getInterceptorBindings();'
  };

  // ---------------------------------------------------------------------------
  // JAKARTA EE 12 – was die Versionen in Arbeit bringen, Stand der Milestones bzw.
  // Release-Pläne (recherchiert am 04.12.2026, Quellen im Kommentar der Seite). Nur  durable-ok
  // CDI 5.0 ist schon final. Wird in `neu` der Spezifikation übernommen.
  // ---------------------------------------------------------------------------
  const neuEE12 = {
    "servlet@6.2": ["Neue HTTP-Methode **QUERY** (RFC 10008) mit `HttpServlet.doQuery(...)` – eine sichere Abfrage mit Body.", "Listener für abgebrochene Verbindungen; präzisere URI-Kanonisierung.", "Die Platform verlangt in EE 12 Unterstützung für HTTP/3."],
    "pages@4.1": ["Keine neuen Funktionen – schnellere Scoped Attributes zusammen mit EL 6.1, Angleichung an Servlet 6.2."],
    "el@6.1": ["Neue Operatoren: Elvis `a ?: b` und Null-Coalescing `a ?? b`.", "`+=` hängt auch Collections und Maps an, nicht nur Strings.", "Austauschbares Caching."],
    "tags@3.1": ["`fmt:parseDate` und `fmt:formatDate` können `java.time`."],
    "faces@5.0": ["Geplant: Content Security Policy (CSP), HTML5-Ereignisse wie `oninput`.", "Modernere API: `PhaseId` und `FacesMessage.Severity` als Enums, neue Severity „SUCCESS“, mehr Generics, `PhaseEvent` per `@Observes`.", "Was seit 4.0 zur Entfernung markiert ist, fällt weg."],
    "websocket@2.3": ["Fehlerbehebungen und Klarstellungen; keine neuen Funktionen benannt."],
    "rest@5.0": ["Weiter Richtung CDI: `@Context` und `@Suspended` sind abgekündigt, Injektion läuft über CDI.", "Statuscode 422, `MediaType.getCharsetParameter()`.", "Geplant: Records, ein Standard-`@Param`, Anbindung an Jakarta HTTP."],
    "jsonp@2.2": ["Keine neuen Funktionen – nur die `SecurityManager`-Bezüge entfernt."],
    "jsonb@3.1": ["Geplant: Records, UUID, stärker auf CDI ausgerichtet."],
    "cdi@5.0": ["Neue Annotationen: **`@Reserve`** (Rückfall-Bean, jede andere hat Vorrang – das Gegenstück zu `@Alternative`), **`@Eager`** (eine `@ApplicationScoped`-Bean entsteht schon beim Start), **`@AutoClose`** (ruft beim Zerstören `close()` auf).", "Asynchrone Invoker, Injection Points für synthetische Beans; die EL-Methoden am `BeanManager` sind entfernt – das Core Profile braucht kein EL mehr.", "Neue Maven-Koordinaten: `jakarta.cdi:jakarta.cdi-api`."],
    "annotations@3.1": ["Geplant: Annotationen für virtuelle Threads (etwa `@RunOnVirtualThread`) – im Repository noch nicht umgesetzt."],
    "validation@4.0": ["`ConstraintValidator` bekommt beim Initialisieren einen Kontext, etwa mit dem `ClockProvider`.", "Validatoren per ServiceLoader, `ConstraintDescriptor.getAttribute(name, type)`."],
    "persistence@4.0": ["**`EntityAgent`**: Entity-Operationen ohne Persistenzkontext – `insert`, `update`, `upsert`, `delete` –, eine standardisierte zustandslose Session.", "Abfragen direkt an Methoden: `@JakartaQuery`, `@NativeQuery` – auch in Jakarta-Data-Repositories.", "Neue Callbacks (`@PreInsert`, `@PostUpsert` …), `FlushModeType.EXPLICIT`; die Abfragesprache JPQL wandert nach Jakarta Query."],
    "transactions@2.1": ["Read-only-Transaktionen: `@Transactional(isReadOnly = true)` – kein Dirty Tracking, Verbindung nur lesend. Angestoßen aus dem Umfeld von Quarkus."],
    "data@1.1": ["**Stateful Repositories**: In 1.0 sind Repositories zustandslos (wie Hibernates `StatelessSession`, auf der auch Quarkus aufbaut). 1.1 bringt Repositories mit Persistenzkontext: `@Persist`, `@Merge`, `@Refresh`, `@Remove`, `@Detach`; Änderungen an geladenen Entities werden automatisch geschrieben.", "**Restrictions**: dynamische Abfragen über das statische Metamodell (`Restrict.all(...)`, `@Is(Like.class)`).", "`@First(n)` begrenzt das Ergebnis, `@Select` projiziert auf Attribute oder Records, Lifecycle-Ereignisse (`PreInsertEvent` …)."],
    "ejb@4.1": ["Keine neuen Funktionen – nur die `SecurityManager`-Texte entfernt."],
    "concurrency@3.2": ["**`@Lock`** für CDI-Beans (bisher nur in EJB): Lese- und Schreibsperren per Annotation.", "**`@Schedule` direkt an der Methode** einer CDI-Bean – läuft ab dem Start der Anwendung, ohne `@Asynchronous`.", "Neue Maven-Koordinaten `jakarta.concurrency:jakarta.concurrency-api`."],
    "batch@2.2": ["Keine neuen Funktionen – Java 21, `SecurityManager` entfernt."],
    "connectors@2.2": ["Unterstützung für Read-only-Transaktionen, passend zu Transactions 2.1."],
    "security@5.0": ["Authentication und Authorization gehen als Teil-Spezifikationen in Security auf.", "Im Entwurf: ein Mechanismus für **JWT** (`@JwtAuthenticationMechanismDefinition`) und Rollen an REST-Ressourcen.", "Geplant: Permission Stores, eine Alternative zu `@RolesAllowed`, Mechanismen je URL-Muster."],
    "query@1.0": ["Neue Spezifikation: eine gemeinsame Abfragesprache – JPQL wandert aus Persistence hierher, JDQL aus Data wird ihre Teilmenge. „Core“ für Data und NoSQL, „Extended“ für Persistence."],
    "nosql@1.1": ["Abfragen mit Jakarta Query und Parametern, Record-Projektionen mit `@Projection`, Maps als Attribute."],
    "mvc@3.1": ["Angleichung an REST 5.0, statische Assets, Jakarta Config, falls verfügbar."]
  };
  // Schon final, obwohl die Ausgabe noch in Arbeit ist.
  const bereitsFinal = { "cdi@5.0": "September 2026" };   // durable-ok
  const beispieleEE12 = {
    "data@1.1": '@Repository\npublic interface Tickets extends DataRepository<TicketEntity, UUID> {\n  @Persist void add(TicketEntity ticket);   // stateful: verwaltete Entity\n  @Find @First @OrderBy("createdAt")\n  Optional<TicketEntity> oldest(TicketStatus status);\n}',
    "cdi@5.0": '@Reserve @ApplicationScoped\nclass DefaultPricing implements Pricing { }   // nur, wenn keine andere da ist\n\n@Eager @AutoClose @ApplicationScoped\nclass Connector implements AutoCloseable {\n  public void close() { }\n}',
    "concurrency@3.2": '@ApplicationScoped\nclass Reports {\n  @Schedule(daysOfWeek = DayOfWeek.MONDAY, hours = 8)\n  public void weekly() { }\n\n  @Lock(type = Lock.Type.READ)\n  public Report current() { … }\n}',
    "persistence@4.0": '@PersistenceAgent(unitName = "tickets")\nEntityAgent agent;\n\nagent.insert(ticket);   // ohne Persistenzkontext',
    "transactions@2.1": '@Transactional(isReadOnly = true)\npublic List<Ticket> report() { … }',
    "el@6.1": { code: '${user.nickname ?? user.name}', sprache: "xml" },
    "servlet@6.2": '@Override\nprotected void doQuery(HttpServletRequest req, HttpServletResponse resp) { … }'
  };
  Object.keys(neuEE12).forEach(function (k) {
    const teile = k.split("@");
    const s = specs.find(function (x) { return x.id === teile[0]; });
    if (!s) return;
    s.neu = s.neu || {};
    s.neu[teile[1]] = neuEE12[k];
  });
  Object.keys(beispieleEE12).forEach(function (k) { beispiele[k] = beispieleEE12[k]; });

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
    if (ausgaben[i].basis) return "gleich";   // Jakarta EE 8 = Java EE 8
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
  // ZUSTAND – über skr.state in der Adresse.
  //   spec       offener Dialog zu einer Spezifikation (Klick auf den Namen: wozu sie da ist)
  //   in         dazu die Ausgabe (Klick auf eine Version: Neuerungen) – #/?spec=data&in=11
  //   version    Filter „Ausgabe“: hebt die Spalte hervor – #/?version=12
  //   profil     Filter „Profil“ – #/?profil=web
  // ---------------------------------------------------------------------------
  const stand = { spec: "", in: "", version: "", profil: "" };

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
      stand.in = knopf.dataset.ausgabe || "";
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
      const inAusgabe = stand.in;
      if (stand.spec) { stand.spec = ""; stand.in = ""; melden(); }
      const zeile = id && ziel.querySelector('.jel-zeile[data-spec="' + id + '"]');
      if (!zeile) return;
      const zurück = zeile.querySelector('.jel-zellknopf[data-ausgabe="' + inAusgabe + '"]') || zeile.querySelector(".jel-zeilenknopf");
      zurück.focus();
    });
    // Im Dialog wechseln: zu einer Version (data-gehe) oder zur Erklärung (data-gehe="").
    document.getElementById("jel-d-inhalt").addEventListener("click", function (e) {
      const k = e.target.closest("[data-gehe]");
      if (!k) return;
      stand.in = k.dataset.gehe;
      zeichnen();
      melden();
      document.getElementById("jel-d-inhalt").focus();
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
    document.querySelectorAll(".jel-spalte, .jel-zelle").forEach(function (el) {
      const passt = stand.version && el.dataset.ausgabe === stand.version;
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
      k.classList.toggle("is-aktiv", k.dataset.spec === stand.spec && k.dataset.ausgabe === stand.in);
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

  // ---------------------------------------------------------------------------
  // DIALOGE – Klick auf den Namen: wozu die Spezifikation da ist. Klick auf eine
  // Version: was darin neu ist. Beide klein halten.
  // ---------------------------------------------------------------------------
  function sinn(s) { return (erklärungen[s.id] && erklärungen[s.id].sinn) || s.was; }

  // Ein Codebeispiel; die Hervorhebung des Skriptoriums färbt es nach dem Einfügen.
  function codeBlock(bsp, sprache) {
    if (!bsp) return "";
    return '<pre class="jel-bsp"><code class="language-' + (sprache || "java") + '">' + esc(bsp) + "</code></pre>";
  }
  function färben(el) {
    const h = window.skr && window.skr.highlight;
    if (h && h.apply) { h.apply(el); return; }
    document.addEventListener("skr-highlight-ready", function () {
      if (window.skr && window.skr.highlight) window.skr.highlight.apply(el);
    }, { once: true });
  }

  // Die Ausgabe mit der jüngsten fertigen Version – für Profil und Link im Sinn-Dialog.
  function jüngsteAusgabe(s) {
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
    const proAusgabe = s.neu && s.neu["EE" + eeId.replace(".", "")];
    if (proAusgabe) Array.prototype.push.apply(liste, proAusgabe);
    if (z.entfernt) {
      if (!liste.length) liste.push("Mit " + a.titel + " aus der Platform entfernt.");
      return { liste: liste, art: "entfernt" };
    }
    if (a.inArbeit) {
      const fertig = z.version && bereitsFinal[s.id + "@" + z.version];
      if (z.version && s.neu && s.neu[z.version] && (zu === "geaendert" || zu === "neu" || z.kandidat)) Array.prototype.push.apply(liste, s.neu[z.version]);
      if (zu === "geaendert" && !liste.length) liste.push("Neue Version geplant – die Inhalte stehen noch nicht fest.");
      if (zu === "gleich" && !liste.length) liste.push("Laut Release-Plan unverändert.");
      if (z.kandidat && !liste.length) liste.push("Kandidat: Aufnahme nur, wenn das Platform-Komitee zustimmt.");
      if (zu === "neu" && !z.kandidat && !liste.length) liste.push("Neu geplant.");
      return { liste: liste, art: fertig ? "final" : "geplant" };
    }
    if (a.basis) {
      liste.push("Inhaltsgleich mit Java EE 8 – die erste Ausgabe unter der Eclipse Foundation, Namensraum weiterhin `javax.*`.");
      return { liste: liste, art: "" };
    }
    if ((zu === "geaendert" || zu === "neu") && s.neu && s.neu[z.version]) Array.prototype.push.apply(liste, s.neu[z.version]);
    if (eeId === "9" && zu === "geaendert" && !(s.neu && s.neu[z.version])) liste.push("Namensraum von `javax.*` auf `jakarta.*` umgestellt; inhaltlich kaum Änderungen.");
    if (zu === "geaendert" && !liste.length) liste.push("Neue Version; die Spezifikationsseite nennt die Einzelheiten.");
    if (zu === "gleich" && !liste.length) liste.push("Gegenüber der Ausgabe davor unverändert.");
    return { liste: liste, art: "" };
  }

  function versionenListe(s, aktiv) {
    let html = '<ul class="jel-verlauf">';
    ausgaben.forEach(function (x, k) {
      const zz = lies(s.z[k]);
      if (!zz) return;
      html += '<li><button type="button" data-gehe="' + x.id + '"' + (x.id === aktiv ? ' aria-current="true"' : "") + ">" + esc(x.kurz) + ": "
           + esc(zz.entfernt ? "entfernt" : zz.version === "ja" ? "enthalten" : zz.version || "Kandidat") + "</button></li>";
    });
    return html + "</ul>";
  }

  function füllen(s) {
    const inhalt = document.getElementById("jel-d-inhalt");
    inhalt.innerHTML = stand.in && zelle(s, stand.in) ? versionsDialog(s, stand.in) : sinnDialog(s);
    färben(inhalt);
    inhalt.dispatchEvent(new CustomEvent("skr-content-added", { bubbles: true }));
  }

  // Klick auf den Namen: wozu die Spezifikation da ist.
  function sinnDialog(s) {
    const eeId = jüngsteAusgabe(s);
    const a = ausgabe(eeId);
    const z = zelle(s, eeId);
    const e = erklärungen[s.id] || {};
    document.getElementById("jel-d-titel").textContent = s.name;
    document.getElementById("jel-d-unter").innerHTML = esc(s.voll) + (z && !z.entfernt ? " · " + esc(profilText(z)) : "");
    let html = "<h3>Wozu?</h3><p>" + text(sinn(s)) + "</p>";
    if (e.bsp) html += "<h3>Ein Beispiel</h3>" + codeBlock(e.bsp, e.sprache);
    if (s.ejbVerweis) {
      const link = document.getElementById("jel-ejb");
      html += "<p>Wohin die Funktionen von EJB gewandert sind: "
           + (link ? '<a href="' + esc(link.getAttribute("href")) + '">' + esc(link.textContent) + "</a>." : "die Visualisierung „Von EJB zu CDI“.") + "</p>";
    }
    html += "<h3>Versionen</h3><p class=\"jel-dialog__tipp\">Eine Version anklicken: was darin neu ist.</p>" + versionenListe(s, "");
    if (s.slug) html += '<p class="jel-quelle"><a href="https://jakarta.ee/specifications/' + esc(s.slug) + '/" rel="noopener">' + esc(s.voll.split(" (")[0].split(", früher")[0]) + " auf jakarta.ee</a></p>";
    else html += '<p class="jel-quelle">' + quelle(s, a, z) + "</p>";
    return html;
  }

  // Klick auf eine Version: die wesentlichen Neuerungen, knapp.
  function versionsDialog(s, eeId) {
    const i = index(eeId);
    const a = ausgaben[i];
    const z = lies(s.z[i]);
    const zu = zustand(s, i);
    const titel = s.name + (z && !z.entfernt && z.version && z.version !== "ja" ? " " + z.version : "");
    document.getElementById("jel-d-titel").textContent = titel;
    document.getElementById("jel-d-unter").innerHTML = "in <b>" + esc(a.titel) + "</b>"
      + (zu ? " · " + esc(zustände[zu].text) : "") + (z && !z.entfernt ? " · " + esc(profilText(z)) : "")
      + (a.inArbeit && !(z && bereitsFinal[s.id + "@" + z.version]) ? " · <b>geplant, in Arbeit</b>" : "")
      + (a.inArbeit && z && bereitsFinal[s.id + "@" + z.version] ? " · <b>Spezifikation final, Ausgabe in Arbeit</b>" : "");
    const n = neuerungen(s, eeId);
    const überschrift = n.art === "final" ? "Neu – bereits final (" + bereitsFinal[s.id + "@" + z.version] + ")" : n.art === "geplant" ? "Geplant (Stand der Milestones)" : n.art === "entfernt" ? "Entfernt" : zu === "neu" ? "Neu in " + a.kurz : "Was sich geändert hat";
    let html = "<h3>" + esc(überschrift) + "</h3><ul>" + n.liste.map(function (t) { return "<li>" + text(t) + "</li>"; }).join("") + "</ul>";
    const bsp = z && z.version && beispiele[s.id + "@" + z.version];
    if (bsp && (zu === "geaendert" || zu === "neu")) html += "<h3>Ein Beispiel</h3>" + codeBlock(bsp.code || bsp, bsp.sprache);
    if (s.hinweisZelle && s.hinweisZelle[eeId]) html += "<p>" + text(s.hinweisZelle[eeId]) + "</p>";
    if (z && z.unsicher) html += '<p class="jel-dialog__tipp"><b>Ungesichert:</b> ' + text((s.unsicher && s.unsicher[eeId]) || "Die Angabe ist nicht aus einer offiziellen Quelle belegt.") + "</p>";
    html += '<p class="jel-dialog__weiter"><button type="button" data-gehe="">Wozu dient ' + esc(s.name) + "?</button></p>";
    html += '<p class="jel-quelle">' + quelle(s, a, z) + "</p>";
    return html;
  }

  function quelle(s, a, z) {
    if (s.slug && z && z.version && z.version !== "ja" && !z.entfernt) {
      const url = "https://jakarta.ee/specifications/" + s.slug + "/" + z.version + "/";
      return '<a href="' + url + '" rel="noopener">' + esc(s.voll.split(" (")[0].split(", früher")[0]) + " " + esc(z.version) + " auf jakarta.ee</a>";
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
          if (a.basis) return;
          const zu = zustand(s, i);
          if (!zu || zu === "gleich") return;
          const n = neuerungen(s, a.id).liste;
          punkte.push("<li><b>" + esc(a.titel) + ":</b> " + n.map(text).join(" ") + "</li>");
        });
        html += "<section><h3>" + esc(s.voll) + "</h3><p>" + text(sinn(s)) + "</p><p><b>Versionen:</b> " + esc(weg) + "</p>"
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
    if (schlüssel === "version" || schlüssel === "in") {
      const neu = alteAusgaben[w] || w;
      return ausgabe(neu) ? neu : "";
    }
    return profile.some(function (p) { return p.id === w; }) ? w : "";
  }
  function anmelden() {
    if (!window.skr || !window.skr.state) return;
    ["spec", "in", "version", "profil"].forEach(function (schlüssel) {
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
