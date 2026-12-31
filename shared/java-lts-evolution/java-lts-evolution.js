const javaVersions=[{ver:"1.0",date:"23. Januar 1996",year:1996,features:[{title:"Basis-Syntax",desc:"Die Geburtsstunde von Java. Einführung der objektorientierten Struktur mit Klassen, Attributen und Methoden.",code:`public class Grundlagen {
    private String msg = "Atvantage Training";
    
    public void sagHallo() {
        // Objektorientierte Kapselung
        System.out.println(this.msg);
    }
    
    public static void main(String[] args) {
        new Grundlagen().sagHallo();
    }
}`},{title:"Applets",desc:"Client-seitige Java-Programme, die direkt im Webbrowser ausgeführt wurden (heute historisch).",code:`import java.applet.Applet;
import java.awt.Graphics;

public class MeinApplet extends Applet {
    public void paint(Graphics g) {
        // Grafische Ausgabe im Browserfenster
        g.drawString("Java Applet läuft", 20, 20);
    }
}`},{title:"AWT",desc:"Das Abstract Window Toolkit war das erste Grafik-Framework für native Benutzeroberflächen.",code:`import java.awt.*;

public void initUI() {
    Frame f = new Frame("Java 1.0");
    Button b = new Button("Absenden");
    f.add(b);
    f.setSize(300, 200);
    f.setVisible(true);
}`}]},{ver:"1.1",date:"19. Februar 1997",year:1997,features:[{title:"Calendar API",desc:"API für komplexe Datumsberechnungen und Zeitzonen-Management.",code:`import java.util.*;

public void checkDate() {
    Calendar cal = Calendar.getInstance();
    cal.set(2026, Calendar.JANUARY, 20);
    Date d = cal.getTime();
    System.out.println("Zieldatum: " + d);
}`},{title:"Inner Classes",desc:"Klassen innerhalb von Klassen für eine bessere Datenkapselung und Event-Handling.",code:`public class Outer {
    private String secret = "123";
    
    class Inner {
        void print() {
            // Zugriff auf private Member der Outer-Class
            System.out.println("Geheimnis: " + secret);
        }
    }
}`},{title:"JDBC",desc:"Standardisierte Schnittstelle für die Verbindung zu SQL-Datenbanken.",code:`public void connect() throws SQLException {
    String url = "jdbc:mysql://localhost/db";
    Connection c = DriverManager.getConnection(url, "user", "pass");
    Statement s = c.createStatement();
    s.execute("SELECT * FROM kunden");
}`}]},{ver:"1.2",date:"08. Dezember 1998",year:1998,features:[{title:"Collections",desc:"Standard-Datenstrukturen wie ArrayList, HashMap und HashSet für effizientes Daten-Handling.",code:`import java.util.*;

public void demo() {
    List<String> l = new ArrayList<>();
    l.add("Java Evolution");
    l.add("LTS Roadmap");
    for (String s : l) {
        System.out.println(s);
    }
}`},{title:"Swing UI",desc:"Modernes, plattformunabhängiges UI-Framework (JFC) mit 'Pluggable Look and Feel'.",code:`import javax.swing.*;

public void showFrame() {
    JFrame f = new JFrame("Swing App");
    JButton b = new JButton("Klick mich");
    f.add(b);
    f.pack();
    f.setVisible(true);
}`},{title:"JIT Compiler",desc:"Just-in-Time Compiler für native Performance durch Laufzeit-Optimierung des Bytecodes.",code:`// Automatische Optimierung im Hintergrund:
// 1. HotSpot-Erkennung
// 2. Inlining von Methoden
// 3. Loop Unrolling
// 4. Dead Code Elimination`}]},{ver:"1.3",date:"08. Mai 2000",year:2e3,features:[{title:"HotSpot JVM",desc:"Adaptive Optimierung zur Laufzeit durch Profiling und Just-In-Time-Kompilierung.",code:`// JVM Performance Engine
// - Profiling des laufenden Codes
// - Identifikation von 'Hot Spots'
// - Maschinencode-Generierung
// - Inlining von Methoden`},{title:"JNDI",desc:"Java Naming and Directory Interface zum Zugriff auf Verzeichnisdienste wie LDAP.",code:`public void lookup(String name) throws NamingException {
    Context ctx = new InitialContext();
    DataSource ds = (DataSource) ctx.lookup(name);
    System.out.println("Gefunden: " + ds);
}`}]},{ver:"1.4",date:"06. Februar 2002",year:2002,features:[{title:"assert",desc:"Prüfung von Programm-Annahmen zur Qualitätssicherung während der Entwicklung.",code:`public void checkValue(int v) {
    // Nur aktiv mit -ea Flag
    assert v > 0 : "Wert muss positiv sein";
    this.value = v;
    System.out.println("Wert ok: " + v);
}`},{title:"NIO",desc:"New I/O System für schnellen, blockierungsfreien Dateizugriff über Buffer und Channels.",code:`FileInputStream fis = new FileInputStream("file.txt");
FileChannel ch = fis.getChannel();
ByteBuffer buf = ByteBuffer.allocate(1024);
ch.read(buf);
buf.flip();`},{title:"Util Logging",desc:"Das Standard-Logging-Framework von Java – kein externer Logger nötig.",code:`import java.util.logging.*;

public void log() {
    Logger logger = Logger.getLogger("MyApp");
    logger.info("Anwendung gestartet");
    logger.warning("Achtung: Low Memory");
}`}]},{ver:"1.5 (5)",date:"30. September 2004",year:2004,features:[{title:"Generics",desc:"Typsicherheit für Container-Klassen zur Vermeidung von Casts und Laufzeitfehlern.",code:`public void generics() {
    List<Integer> zahlen = new ArrayList<>();
    zahlen.add(42);
    // Typsicheres Auslesen ohne Cast
    int x = zahlen.get(0);
    System.out.println("Ergebnis: " + x);
}`},{title:"Annotations",desc:"Metadaten im Code, die Frameworks wie Spring, Hibernate und JUnit erst möglich machen.",code:`@interface Info {
    String author();
}

@Info(author = "JavaDev")
public class Demo {
    @Override
    public String toString() { return "Demo"; }
}`},{title:"Varargs",desc:"Methoden-Definition mit variabler Anzahl an Argumenten desselben Typs.",code:`public void log(String level, String... msgs) {
    System.out.print(level + ": ");
    for (String s : msgs) {
        System.out.print(s + " ");
    }
    System.out.println();
}`},{title:"Enums",desc:"Typsichere Aufzählungsklassen statt statischer Konstanten.",code:`public enum Status { START, RUNNING, STOPPED }

Status s = Status.START;
if(s == Status.START) { /* ... */ }`}]},{ver:"1.6 (6)",date:"11. Dezember 2006",year:2006,features:[{title:"Scripting API",desc:"Integration von Skriptsprachen wie JavaScript (Rhino) in Java-Anwendungen.",code:`import javax.script.*;

public void runJS() throws Exception {
    ScriptEngineManager m = new ScriptEngineManager();
    ScriptEngine e = m.getEngineByName("JavaScript");
    e.eval("print('Skripting in Java!')");
}`},{title:"WebServices",desc:"Integrierte Unterstützung für SOAP-Webservices (JAX-WS) und XML-Binding (JAXB).",code:`@WebService
public class MeinService {
    @WebMethod
    public String sagHallo(String name) {
        return "Hallo " + name;
    }
}`}]},{ver:"1.7 (7)",date:"28. Juli 2011",year:2011,features:[{title:"try-with-resources",desc:"Sicheres Ressourcen-Management: Dateien werden am Ende des Blocks automatisch geschlossen.",code:`public void read(File f) throws IOException {
    try (FileReader reader = new FileReader(f)) {
        int data = reader.read();
        System.out.println("Content: " + data);
    } // reader wird hier automatisch geschlossen
}`},{title:"NIO.2 (Files)",desc:"Moderne Datei-Operationen mit Path und Files – mächtiger und einfacher als java.io.File.",code:`public void copy(Path src, Path dest) throws IOException {
    // Einzeiler für Kopier-Vorgänge
    Files.copy(src, dest, StandardCopyOption.REPLACE_EXISTING);
    // Alle Zeilen lesen
    List<String> lines = Files.readAllLines(src);
}`},{title:"Diamond Op.",desc:"Kürzere Schreibweise bei der Deklaration von Generics durch Typ-Inferenz.",code:`public void diamond() {
    // Typ auf rechter Seite wird automatisch erkannt
    Map<String, List<Integer>> map = new HashMap<>();
    map.put("Key", new ArrayList<>());
    System.out.println("Map init");
}`}]},{ver:"1.8 (8)",date:"18. März 2014",year:2014,features:[{title:"Lambdas",jeps:[126],desc:"Funktionaler Programmierstil durch Code-Blöcke, die als Parameter übergeben werden.",code:`public void sort(List<String> l) {
    // Kompakte Sortier-Logik
    l.sort((a, b) -> a.length() - b.length());
    l.forEach(s -> System.out.println(s));
}`},{title:"Streams API",jeps:[107],desc:"Deklarative Verarbeitung von Datenmenge in Pipelines (Filter, Map, Reduce).",code:`public void process(List<Integer> list) {
    long result = list.stream()
        .filter(x -> x > 10)
        .map(x -> x * 2)
        .count();
    System.out.println("Gezählt: " + result);
}`},{title:"Date/Time API",jeps:[150],desc:"Moderne, unveränderliche Datums-Klassen (java.time) lösen Date und Calendar ab.",code:`public void time() {
    LocalDate heute = LocalDate.now();
    LocalDate nextWeek = heute.plusWeeks(1);
    System.out.println("Nächste Woche: " + nextWeek);
}`},{title:"Optional",desc:"Container-Objekt zur Vermeidung von NullPointerExceptions und für saubere APIs.",code:`public void printUser(User u) {
    String name = Optional.ofNullable(u)
        .map(User::getName)
        .orElse("Unbekannt");
    System.out.println("User: " + name);
}`},{title:"Default Methods",jeps:[126],desc:"Methoden in Interfaces mit Standard-Implementierung, um Rückwärtskompatibilität zu wahren (z.B. in Collection-Interfaces für Streams).",code:`interface Vehicle {
    // Implementierung im Interface
    default void honk() {
        System.out.println("Beep!");
    }
}

class Car implements Vehicle { }
new Car().honk(); // Nutzt Default-Methode`}]},{ver:"11",date:"25. September 2018",year:2018,features:[{title:"var",jeps:[286,323],desc:"Lokale Typ-Inferenz für weniger Schreibarbeit bei eindeutigen Zuweisungen.",code:`public void varDemo() {
    var message = "Java 11";
    var liste = new ArrayList<String>();
    liste.add(message);
    System.out.println(liste.get(0));
}`},{title:"Collection Factories",jeps:[269],desc:"Kompakte Erzeugung von unveränderlichen Listen, Sets und Maps (seit Java 9).",code:`public void init() {
    // Unveränderliche Liste
    List<String> list = List.of("A", "B", "C");
    // Unveränderliche Map
    Map<String, Integer> map = Map.of("K1", 1, "K2", 2);
}`},{title:"Private Interface Methods",jeps:[213],desc:"Private Methoden in Interfaces teilen Code zwischen Default-Methoden, ohne ihn zur öffentlichen API zu machen (seit Java 9).",code:`interface Preisrechner {
    default double brutto(double netto) {
        return runde(netto * 1.19);
    }

    default double rabattiert(double netto) {
        return runde(netto * 0.9);
    }

    // Hilfsmethode – nicht Teil der öffentlichen API
    private double runde(double wert) {
        return Math.round(wert * 100) / 100.0;
    }
}`},{title:"HTTP Client",jeps:[321],desc:"Moderner, nicht-blockierender HTTP Client mit Support für HTTP/2 und WebSockets.",code:`public void fetch() throws Exception {
    HttpClient client = HttpClient.newHttpClient();
    HttpRequest req = HttpRequest.newBuilder()
        .uri(URI.create("https://api.test.com"))
        .build();
    var resp = client.send(req, BodyHandlers.ofString());
    System.out.println(resp.body());
}`},{title:"Modules",jeps:[200,261],desc:"Project Jigsaw: Modularisierung des JDKs und eigener Anwendungen (module-info.java).",code:`// module-info.java
module com.myapp {
    requires java.sql;
    exports com.myapp.api;
}`},{title:"Single-File Launch",jeps:[330],desc:"Ein Programm aus einer einzelnen Quelldatei direkt mit java starten – ohne vorheriges javac.",code:`// Hallo.java – ohne javac starten: java Hallo.java Welt
public class Hallo {
    public static void main(String[] args) {
        System.out.println("Hallo, " + args[0]);
    }
}`}]},{ver:"17",date:"14. September 2021",year:2021,features:[{title:"Records",jeps:[395],desc:"Unveränderliche Datenklassen, die automatisch Konstruktor, Getter und Co. generieren.",code:`public record User(int id, String name) {
    // Einzeiler für Daten-Container
}

User u = new User(1, "Tom");
System.out.println(u.name());`},{title:"Text Blocks",jeps:[378],desc:"Mehrzeilige Strings ohne Concatenation-Chaos – ideal für JSON, SQL oder HTML (seit Java 15).",code:`String html = """
    <html>
        <body>
            <h1>Hallo Welt</h1>
        </body>
    </html>
    """;`},{title:"Switch Expr.",jeps:[361],desc:"Switch als Ausdruck, der einen Wert zurückgibt (kein break nötig, exhaustiveness check).",code:`var result = switch(day) {
    case MONDAY, FRIDAY -> "Homeoffice";
    case TUESDAY        -> "Büro";
    default             -> "Frei";
};
System.out.println(result);`},{title:"Pattern Matching",jeps:[394],desc:"instanceof mit direkter Variablen-Zuweisung erspart unsichere Casts (seit Java 16).",code:`public void check(Object obj) {
    // Variable 's' ist direkt nutzbar
    if (obj instanceof String s && s.length() > 5) {
        System.out.println(s.toUpperCase());
    }
}`},{title:"Sealed Classes",jeps:[409],desc:"Präzise Steuerung der Vererbungshierarchie durch explizite Freigabe von Unterklassen.",code:`public sealed class Form permits Kreis, Eck {
    // Nur definierte Klassen dürfen erben
}

final class Kreis extends Form { }`}]},{ver:"21",date:"19. September 2023",year:2023,features:[{title:"Virtual Threads",jeps:[444],desc:"Leichtgewichtige Threads (Project Loom) für massive Skalierbarkeit bei minimalem Overhead.",code:`public void runAsync() {
    try (var exec = Executors.newVirtualThreadPerTaskExecutor()) {
        exec.submit(() -> {
            System.out.println("Running in Virtual Thread");
        });
    }
}`},{title:"Sequenced Collections",jeps:[431],desc:"Einheitlicher Zugriff auf erstes und letztes Element (List, Deque, SortedSet).",code:`public void firstLast(List<String> list) {
    // Einheitlicher Zugriff
    System.out.println(list.getFirst());
    System.out.println(list.getLast());
    // Rückwärts
    for (var s : list.reversed()) { /* ... */ }
}`},{title:"Switch Patterns",jeps:[441],desc:"Fallunterscheidung basierend auf dem Datentyp direkt im Switch.",code:`return switch (obj) {
    case Integer i -> "Zahl: " + i;
    case String s  -> "Text: " + s;
    default        -> "Andere";
};`},{title:"Record Patterns",jeps:[440],desc:"Records direkt in instanceof und switch in ihre Komponenten zerlegen – auch verschachtelt.",code:`record Punkt(int x, int y) { }

static String beschreibe(Object obj) {
    return switch (obj) {
        // Zerlegt den Record direkt in seine Komponenten
        case Punkt(int x, int y) when x == y -> "Diagonale bei " + x;
        case Punkt(int x, int y)             -> "Punkt " + x + "/" + y;
        default                              -> "Kein Punkt";
    };
}`}]},{ver:"25",date:"16. September 2025",year:2025,features:[{title:"Stream Gather.",jeps:[485],desc:"Benutzerdefinierte Zwischenoperationen für komplexe Transformationen in Streams.",code:`public void groups() {
    var res = Stream.of(1,2,3,4,5)
        .gather(Gatherers.windowFixed(3))
        .toList();
    // Result: [[1,2,3], [4,5]]
}`},{title:"Class File API",jeps:[484],desc:"Standardisierte API zum Parsen, Generieren und Transformieren von Java Class-Files.",code:`public void parse(byte[] bytes) {
    ClassFile cf = ClassFile.of();
    ClassModel cm = cf.parse(bytes);
    System.out.println("Class: " + cm.thisClass().asSymbol());
}`},{title:"Flexible Constr.",jeps:[513],desc:"Erlaubt Code-Ausführung im Konstruktor *vor* dem super()-Aufruf.",code:`public class Sub extends Base {
    public Sub(int value) {
        // Validierung VOR super() möglich
        if (value < 0) throw new IllegalArgumentException();
        super(value);
    }
}`},{title:"Unnamed Variables",jeps:[456],desc:"Der Unterstrich _ markiert Variablen und Muster, die nicht gebraucht werden (seit Java 22). Bis Java 8 ein gewöhnlicher Bezeichner, ab Java 9 verboten.",code:`int anzahl = 0;
for (String _ : zeilen) {   // Variable wird nicht gebraucht
    anzahl++;
}

try {
    Integer.parseInt(eingabe);
} catch (NumberFormatException _) {
    System.out.println("Keine Zahl: " + eingabe);
}

// Unbenanntes Muster: y interessiert hier nicht
if (obj instanceof Punkt(int x, _)) {
    System.out.println("x = " + x);
}`},{title:"Multi-File Launch",jeps:[458],desc:"Der Quelltext-Start von java findet weitere Quelldateien im selben Verzeichnis – ein Programm aus mehreren Dateien ohne Build-Werkzeug (seit Java 22).",code:`// Start.java – nutzt Hilfe.java im selben Ordner: java Start.java
public class Start {
    public static void main(String[] args) {
        System.out.println(Hilfe.gruß());
    }
}

// Hilfe.java
class Hilfe {
    static String gruß() {
        return "Hallo aus der zweiten Datei";
    }
}`},{title:"Markdown Javadoc",jeps:[467],desc:"Dokumentationskommentare in Markdown mit /// statt HTML in /** … */ (seit Java 23).",code:`/// Berechnet den **Bruttopreis** mit 19 % Umsatzsteuer.
///
/// - Rundet auf zwei Nachkommastellen
/// - Siehe auch [Math#round(double)]
///
/// @param netto Nettopreis in Euro
/// @return Bruttopreis in Euro
public double brutto(double netto) {
    return Math.round(netto * 119) / 100.0;
}`},{title:"Scoped Values",jeps:[506],desc:"Unveränderliche Werte für einen begrenzten Aufrufbereich teilen – leichter und sicherer als ThreadLocal, besonders mit Virtual Threads.",code:`static final ScopedValue<String> BENUTZER = ScopedValue.newInstance();

void bearbeite(String name) {
    ScopedValue.where(BENUTZER, name).run(() -> protokolliere());
}

void protokolliere() {
    // Nur innerhalb von run() gebunden, unveränderlich
    System.out.println("Angemeldet: " + BENUTZER.get());
}`},{title:"Compact Source Files",jeps:[512],desc:"Kleine Programme ohne Klassengerüst: eine Instanz-Methode main() genügt, IO liest und schreibt die Konsole (Previews seit Java 21).",code:`// Hallo.java – ohne Klasse und ohne static: java Hallo.java
void main() {
    String name = IO.readln("Wie heißt Du? ");
    IO.println("Hallo, " + name);
}`}]}],JEV_START=1996,JEV_END=2026,JEV_YH=120,JEV_LTS=[8,11,17,21,25];let jevTimeline,jevModal,jevOpenVersion=null;function jevHighlight(e){var t=function(){var t=document.querySelector(e);t&&window.skr.highlight.apply(t)};if(window.skr&&window.skr.highlight){t();return}document.addEventListener("skr-highlight-ready",t,{once:!0})}function jevEsc(e){return String(e).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;")}function jevJepMarken(e){return!e.jeps||!e.jeps.length?"":'<p class="jev-jeps"><span class="skr-visually-hidden">JEPs: </span>'+e.jeps.map(function(e){return'<a class="skr-badge skr-linkmark--none jev-jep" href="https://openjdk.org/jeps/'+e+'">JEP '+e+'<span class="skr-visually-hidden"> bei openjdk.org</span></a>'}).join(" ")+"</p>"}function jevSlug(e){return"java-"+e.toLowerCase().replace(/[^0-9a-z]+/g,"-").replace(/^-+|-+$/g,"")}function jevKey(e){var t=e.match(/\((\d+)\)/);return t?t[1]:e}function jevId(e){return e.toLowerCase().replace(/ä/g,"ae").replace(/ö/g,"oe").replace(/ü/g,"ue").replace(/ß/g,"ss").replace(/[^a-z0-9]+/g,"-").replace(/^-+|-+$/g,"")}function jevMajor(e){var t,n,s=e.match(/\((\d+)\)/);return s?+s[1]:(t=e.match(/^1\.(\d+)/),t?+t[1]:(n=e.match(/^(\d+)$/),n?+n[1]:0))}function jevIsLts(e){return JEV_LTS.indexOf(jevMajor(e))!==-1}function jevInit(){jevTimeline=document.getElementById("jev-timeline"),jevModal=document.getElementById("jev-modal");for(var e,n=document.getElementById("jev-toc-list"),t=JEV_START;t<=JEV_END;t++)e=document.createElement("div"),e.className="jev-year",e.style.top=(t-JEV_START)*JEV_YH+"px",e.textContent=t,jevTimeline.appendChild(e);jevTimeline.style.height=(JEV_END-JEV_START)*JEV_YH+"px",javaVersions.forEach(function(e,t){var o,i,a=jevIsLts(e.ver),s=document.createElement("div");s.className="jev-node "+(t%2===0?"left":"right"),s.style.top=(e.year-JEV_START)*JEV_YH+"px",s.id=jevSlug(e.ver),n&&(o=document.createElement("li"),o.innerHTML="<span>Java "+jevEsc(e.ver)+(a?" (LTS)":"")+" &ndash; "+jevEsc(e.date)+"</span><span>"+e.year+"</span>",n.appendChild(o)),i="",e.features.forEach(function(e){i+='<div class="jev-print-item"><h4>'+jevEsc(e.title)+"</h4>"+jevJepMarken(e)+"<p>"+jevEsc(e.desc)+'</p><pre><code class="language-java">'+jevEsc(e.code)+"</code></pre></div>"}),s.innerHTML='<div class="jev-card"><div class="jev-connector"></div><div class="jev-date">'+jevEsc(e.date)+"</div><h3>Java "+jevEsc(e.ver)+(a?' <span class="jev-lts-tag">LTS</span>':"")+'</h3><div class="jev-print-features">'+i+"</div></div>",s.addEventListener("click",function(){jevShow(e)}),jevTimeline.appendChild(s)}),jevBuildTabs(),jevHighlight("#jev-timeline"),jevHighlight("#jev-modal-body"),jevRegisterState()}function jevBuildTabs(){var e=document.getElementById("jev-modal-body");e.innerHTML=javaVersions.map(function(e){var t=jevSlug(e.ver);return'<div class="skr-tabs jev-version-tabs" data-jev-version="'+jevEsc(jevKey(e.ver))+'" hidden>'+e.features.map(function(e,n){return'<details class="skr-tabs__panel" name="'+t+'" id="'+t+"-"+jevId(e.title)+'"'+(n===0?" open":"")+"><summary>"+jevEsc(e.title)+"</summary>"+jevJepMarken(e)+'<p class="jev-feature-desc">'+jevEsc(e.desc)+'</p><pre><code class="language-java">'+jevEsc(e.code)+"</code></pre></details>"}).join("")+"</div>"}).join("")}function jevResetTabs(e){var t=e.querySelector("details.skr-tabs__panel");t&&!t.open&&(t.open=!0)}function jevShow(e,t){t===0[0]&&(t=!0),jevOpenVersion=e,document.getElementById("jev-modal-title").textContent="Java "+e.ver,document.getElementById("jev-badge").innerHTML=jevIsLts(e.ver)?'<span class="jev-badge-lts">LTS Release</span>':"";var n,s,i,a,o=jevMajor(e.ver);document.getElementById("jev-modal-date").textContent=e.date,i=document.getElementById("jev-jep"),s=document.getElementById("jev-jep-link"),a=s.getAttribute("href").split("#")[0],i.hidden=[11,17,21,25].indexOf(o)===-1,s.setAttribute("href",a+"#/?lts="+o),n=null,document.querySelectorAll("#jev-modal-body .jev-version-tabs").forEach(function(t){t.hidden=t.dataset.jevVersion!==jevKey(e.ver),t.hidden?jevResetTabs(t):n=t}),n&&n.dispatchEvent(new CustomEvent("skr-content-added",{bubbles:!0})),document.body.classList.add("jev-modal-open"),jevModal.classList.add("open"),jevModal.setAttribute("aria-hidden","false"),jevModal.removeAttribute("inert"),t&&jevUpdateState()}function jevCloseModal(e){e===0[0]&&(e=!0),jevOpenVersion=null,document.querySelectorAll("#jev-modal-body .jev-version-tabs").forEach(jevResetTabs);var t=window.scrollY;jevModal.classList.remove("open"),jevModal.setAttribute("aria-hidden","true"),jevModal.setAttribute("inert",""),document.body.classList.remove("jev-modal-open"),e&&jevUpdateState(),window.scrollTo(0,t)}function jevCloseOnExternal(e){e.target===jevModal&&jevCloseModal()}function jevUpdateState(){window.skr&&window.skr.state&&window.skr.state.update()}function jevRegisterState(){if(!window.skr||!window.skr.state)return;window.skr.state.register({key:"version",read:function(){return jevOpenVersion?jevKey(jevOpenVersion.ver):""},apply:function(e){for(var s,t=null,n=0;n<javaVersions.length;n++)if(jevKey(javaVersions[n].ver)===e){t=javaVersions[n];break}if(!t){jevOpenVersion&&jevCloseModal(!1);return}jevShow(t,!1),s=document.getElementById(jevSlug(t.ver)),s&&setTimeout(function(){s.scrollIntoView({behavior:"smooth",block:"center"})},150)}})}document.addEventListener("keydown",function(e){e.key==="Escape"&&jevModal&&jevModal.classList.contains("open")&&jevCloseModal()});function jevBind(){document.getElementById("jev-modal").addEventListener("click",jevCloseOnExternal),document.querySelector("#jev-modal .jev-close").addEventListener("click",jevCloseModal)}function jevStart(){jevBind(),jevInit()}document.readyState!=="loading"?jevStart():document.addEventListener("DOMContentLoaded",jevStart)