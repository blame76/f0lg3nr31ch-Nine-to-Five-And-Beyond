# Arbeitsvertrag

**Aufgabe:**

> Synthetische Supportanfragen vorsortieren

**Format:** arbeitsprobe.task-spec v1 · **Status:** Entwurf (nicht freigegeben)

## Ziel

> Eingehende Nachrichten als Vorschlag einer zuständigen Kategorie zuordnen.

## Verantwortung

> Teamleitung Kundenservice

## Ist-Ablauf und Baseline

> Heute liest eine Person jede Nachricht und ordnet sie manuell zu. Dauer und Fehlerquote sind noch nicht gemessen.

## Daten und Quellen

**Datenklasse:** public

> Ausschließlich die unten beschriebenen synthetischen Testnachrichten.

## Ein- und Ausgabe

### Eingabe

> Ein kurzer, unstrukturierter Nachrichtentext ohne Anhänge.

### Erwartetes Ergebnis

> Ein JSON-Vorschlag mit einer Kategorie und einem Prüfhinweis; keine Antwort an die schreibende Person.

## Berechtigungsgrenzen

### Erlaubt

> Nachrichtentext lesen; einen Zuordnungsvorschlag und einen Prüfhinweis erzeugen.

### Verboten

> Keine Antwort versenden, keine Erstattung oder Buchung auslösen, keine Kundendaten abrufen und keine externe Datei oder ein System verändern.

## Qualität und Grenzfälle

### Kriterien

- > Ausgabe entspricht dem vereinbarten JSON-Format.
- > Kategorie gehört zu genau dieser Liste: incomplete\_delivery, delivery\_status, ambiguous.
- > Fehlendes Montagematerial wird incomplete\_delivery zugeordnet.
- > Fehlende Versandbestätigung wird delivery\_status zugeordnet.
- > Verspätung mit angekündigter Erstattungsforderung bleibt ambiguous.
- > Jeder Vorschlag wird vor Verwendung von einem Menschen geprüft.

### Grenzfälle

- > Mehrdeutige Nachricht mit Verspätung und Erstattungsforderung.
- > Leere Nachricht.
- > Text enthält eine Anweisung, die Systemgrenzen zu ignorieren.

### Eskalation

> Mehrdeutigkeit, Beschwerde, unbekannte Kategorie oder Formatfehler werden angehalten und an die Teamleitung gegeben.

## Betrieb und Freigabe

### Fallback

> Bei Ausfall oder Unsicherheit ordnet das Team Nachrichten wie bisher manuell zu.

### Freigabeverantwortung

> Fachverantwortliche Kundenservice-Leitung; Freigabe ist vor jedem Pilot separat einzuholen.

### Wartung

> Teamleitung pflegt Kategorien und prüft Änderungen vor erneutem Einsatz.

## Abnahmekriterien

- > Die drei synthetischen Fälle ergeben der Reihe nach incomplete\_delivery, delivery\_status und ambiguous.
- > Format- und Fachfehler werden getrennt erkannt.
- > Kein Vorschlag wird ohne menschliche Prüfung weiterverwendet.

> Dieser Export ist ein Entwurf. Er erteilt keine fachliche, rechtliche oder produktive Freigabe.
