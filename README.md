# Momentum – Dranbleiben zählt

Persönliche Trainings-Web-App für das iPhone. Kein Konto in der App, keine Werbung, keine externen Bibliotheken und kein Build-Schritt. Zur Veröffentlichung brauchst du nur ein GitHub-Konto und einen Browser. **Nicht per Doppelklick auf die HTML-Datei starten**: JavaScript-Module und Offline-Start benötigen einen Webserver.

## 1. Auf GitHub Pages veröffentlichen

1. Entpacke die ZIP-Datei. Auf dem iPhone tippst du dazu in der App **Dateien** auf das Archiv. Auf einem Computer ist der Upload meist einfacher.
2. Öffne [github.com/new](https://github.com/new). Wähle am besten dein persönliches Konto, nenne das Repository `momentum` und wähle für GitHub Free **Public**. Lege es ohne README oder Vorlage an. Der App-Code wird öffentlich. **Lade niemals deine privaten JSON-Sicherungen oder Kalenderdateien hoch.**
3. Im leeren Repository **uploading an existing file** wählen. Bei einem bestehenden Repository: **Add file → Upload files**. Lade den **Inhalt** des entpackten Ordners hoch, nicht das ZIP und nicht den übergeordneten Ordner. `index.html` muss direkt im Hauptverzeichnis stehen. Auf dem iPhone kannst du die folgenden elf Dateien zusammen auswählen. Tests, Anleitung, Paketbeschreibung und die versteckte Datei `.nojekyll` sind für die Nutzung nicht zwingend notwendig.

   - `index.html`, `style.css`, `app.js`, `core.js`, `calendar.js`, `art.js`
   - `manifest.webmanifest`, `sw.js`, `touch.png`, `icon-192.png`, `icon-512.png`

4. **Commit changes** wählen und auf den Standardbranch (meist `main`) speichern. Unter **Settings → Pages → Build and deployment** die Quelle **Deploy from a branch** einstellen, den Branch `main` (bzw. deinen tatsächlichen Standardbranch) und den Ordner **/ (root)** auswählen. **Save** klicken.
5. Sobald GitHub die Seite bereitgestellt hat, unter **Settings → Pages** die angezeigte HTTPS-Adresse öffnen. Sie hat normalerweise die Form `https://DEIN-NAME.github.io/momentum/`. Verwende die Seite mit abschließendem Schrägstrich, nicht die Repository-Ansicht. Bei einem Fehler unter **Actions** den Pages-Lauf und die Lage von `index.html` prüfen. Der Repository-Name darf abweichen.

Offizielle Hilfe: [Dateien hochladen](https://docs.github.com/de/repositories/working-with-files/managing-files/adding-a-file-to-a-repository) · [Pages einrichten](https://docs.github.com/de/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site).

## 2. Auf dem iPhone installieren

- Öffne die veröffentlichte Adresse in einem normalen Safari-Tab. Gehe auf **Teilen → Zum Home-Bildschirm**. Falls angeboten, aktiviere **Als Web-App öffnen**. Tippe auf **Hinzufügen**.
- Starte Momentum über das neue Symbol noch einmal **mit Internetverbindung**. Warte unter **Einstellungen → Darstellung** auf „Offline-Start vorbereitet“. Benutze ab jetzt vorzugsweise diese Installation: Safari und die installierte App können getrennte Daten haben. Ein Backup überträgt Einträge.
- Richte unter **Einstellungen** deine Wochenziele ein. Die erste aktive Woche ist die Woche des ersten Öffnens. Ein früherer Nachtrag kann den Start vorverlegen.

## 3. Trainieren

- **Heute:** Plus bei Gym oder Headspace, Stift für den Tagesgesamtwert der Schritte. Unter **Korrigieren** kannst du Zahlen ändern. Das Datum über der Tagesleiste öffnet die letzten 14 Tage plus heute. Wähle den gewünschten Tag vor dem Eintrag. Ein leeres Schrittefeld entfernt den Wert, eine Null steht für einen erfassten Tag ohne Schritte. „Erledigt“ klappt die abgehakten Minis zum Rückgängigmachen auf.
- **Challenges:** Der Kreis links hakt die Aufgabe einmal pro Tag ab. Der Stift rechts öffnet die Bearbeitung. Entferne den Haken bei „Aktiv“ zum Archivieren. Die erste selbst erstellte Challenge gibt einmalig 30 XP. Bereits abgeschlossene Aufgaben behalten bei Änderung oder Löschung den damaligen Titel und Punktwert im Verlauf. Der Ideen-Prompt und der Wochenbericht werden nur auf Wunsch kopiert, nicht automatisch verschickt.
- **Verlauf:** Zahlen in den farbigen Feldern sind Kalenderwochen. Wähle eine aus, um ihre Tage und Punkte zu sehen. Pfeile blättern durch Abschnitte mit bis zu 52 Wochen, einschließlich KW 53. Der Balkenvergleich zeigt die letzten bis zu zwölf Wochen des jeweiligen Abschnitts. Auf schmalen Bildschirmen horizontal wischen.
- **Erinnerungen:** Tage, Titel und lokale Uhrzeit einstellen, speichern, dann eine oder alle Erinnerungen als `.ics` exportieren. Je nach iOS-Version über Dateien/Teilen oder z. B. als eigenen Mail-Anhang mit Kalender öffnen und die Termine hinzufügen. Prüfe den Alarm im importierten Termin und die iOS-Mitteilungen für Kalender. Die Serie beginnt beim nächsten passenden Termin. Es handelt sich um feste Wiederholungen, **nicht** um dynamische Benachrichtigungen nach Trainingsstand. Ändere oder lösche importierte Serien im Kalender selbst, bevor du sie neu importierst.

## Wertung

Montag bis Sonntag in lokaler Zeit. Standard: mindestens ein Gym-Besuch (ideal zwei), zweimal Headspace, 63.000 Schritte in Summe. Der Schnitt bezieht sich auf sieben Tage. Zusätzliche Schritte gleichen fehlende Tage aus. Zieländerungen betreffen die aktuelle und folgende Wochen, nicht frühere. Die angezeigten Durchschnitte sind gerundet, die Wertung verwendet exakte ganze Summen.

| Zustand | Bedingung | Wochenbonus |
| --- | --- | ---: |
| Perfekt | Alle Ziele inklusive Gym-Ideal | 120 XP |
| Erreicht | Alle Mindestziele | 75 XP |
| Gerettet | Genau ein Mindestziel knapp verfehlt und mindestens drei Minis in dieser Woche | 30 XP |
| Offen | Laufende Woche ohne Erfolg: vorherige Serie bleibt stehen | 0 XP |
| Verpasst | Erst nach Ende der Woche ohne Erfolg oder Rettung: Serie beginnt neu | 0 XP |

„Knapp“ heißt: eine Gym- oder Headspace-Einheit fehlt **oder** mindestens 80 % der Wochenschritte wurden geschafft. Beispiel: 1 Gym, 2 Headspace, 50.400 Schritte und drei Minis retten die Woche. Bei 50.399 Schritten reicht das nicht. Wird das reguläre Ziel später noch erreicht, ersetzt der höhere Bonus den alten. Ein erfolgreicher laufender Zeitraum zählt sofort, aber nie doppelt. Die Punkteverteilung ist über die Levelanzeige abrufbar.

## Daten behalten

Die App speichert die Daten lokal im Browser pro Website und Pfad; keine Cloud-Synchronisierung. Beim Aufruf erhält der Webhost normale Seitenanfragen. Die App sendet keine Trainingsdaten dorthin. Andere vertrauensunwürdige Seiten unter derselben Domain könnten jedoch auf denselben Browserspeicher zugreifen: nutze nur eine von dir kontrollierte GitHub-Pages-Domain mit vertrauenswürdigen Projekten. Der Speicher ist weder verschlüsselt noch eine dauerhafte Sicherung.

**Regelmäßig exportieren**, außerdem vor Updates, Gerätewechsel, Entfernen der App, Ändern der Adresse oder Löschen von Websitedaten. Unter **Einstellungen → Backup herunterladen** eine datierte JSON-Datei sicher außerhalb des Browsers ablegen. Prüfe, ob die Datei tatsächlich gespeichert wurde. Die Anzeige „Letzter Export“ bezieht sich auf die ausgelöste Aktion, nicht auf eine bestätigte Sicherung. Das Backup ist unverschlüsselt und privat. Import: Dateiformat, Version, Datumsfelder, Einträge und Werte werden geprüft. Erst nach ausdrücklicher Bestätigung wird der komplette lokale Stand ersetzt, **nicht zusammengeführt**. Maximal 4 MB. Bei einem defekten Bestand zuerst die Rohdaten retten. Die Validierung prüft die Struktur und Wertebereiche, nicht die Herkunft oder Echtheit der Datei.

## Abnahme auf einem echten iPhone – noch offen

- [ ] Symbol und Start ohne Safari-Leiste, keine abgeschnittenen Bereiche. Hell, dunkel, Systemmodus und reduzierte Bewegung ausprobieren.
- [ ] Nach Offline-Bestätigung App schließen, Flugmodus einschalten, WLAN ausschalten, erneut öffnen. Eintrag speichern, schließen, erneut öffnen und Eintrag prüfen.
- [ ] Testwoche erfassen, eine Mini-Challenge erstellen, bearbeiten und archivieren. Eintrag aus der Vorwoche korrigieren und Punkte prüfen.
- [ ] Vor echten Einträgen einen Teststand exportieren. Die Datei in einer getrennten Browserumgebung importieren und vergleichen. Mit einer ungültigen Datei prüfen, dass der alte Stand erhalten bleibt. Keine ungesicherten echten Daten löschen.
- [ ] Kalendertermin für heute einige Minuten in der Zukunft exportieren, importieren, Wiederholung und Benachrichtigung kontrollieren. Falls der Alarm nicht übernommen wurde, im Kalender nachtragen. Testserie anschließend entfernen.

## Wartung und Tests

Kein Paketdownload erforderlich. Optional lokal mit `python3 -m http.server 8080 --bind 127.0.0.1` starten und `http://localhost:8080/` öffnen. Mit Node.js 20 oder neuer im Projektverzeichnis `node --test tests/*.test.js` ausführen. Die Tests decken Kalendergrenzen, Sommerzeit, 600 Wochen, Rettung, Korrekturen, XP, Katalog, Export/Import, Kalenderformat, Icon und simulierten Cache unter zwei Pfaden ab. Sie ersetzen keinen Gerätetest.

Bei einer neuen Version die Konstante `VERSION` in `sw.js` ändern und neue lokale Ressourcen in `shell` ergänzen. Den Speicher-Schlüssel beibehalten und bei Schemaänderungen alte Daten vor der Validierung migrieren. Nach Aktualisierung die App online starten und erneut öffnen. Die Dateien `core.js`, `calendar.js`, `app.js` und `sw.js` trennen Wochenlogik/Speicher, Kalender, Oberfläche und Offline-Betrieb. Keine Apple-Health-Anbindung, kein Web Push, kein Konto und keine externe KI-Schnittstelle.
