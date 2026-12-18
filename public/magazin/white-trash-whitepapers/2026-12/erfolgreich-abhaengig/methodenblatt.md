# Methodenblatt: Erfolgreich abhängig. — 18.12.2026

**Stand:** 18.12.2026 · Begleitmaterial zur veröffentlichten Gastkolumne. Modellrechnung und Prüfplan trennen die reale Fachrecherche von der fiktiven Beispielagentur. Der beschriebene Exit-Drill wurde noch nicht durchgeführt.

## A. Abgrenzung

Ein Vendor-Lock-in betrifft Wechselaufwand. Der in der Kolumne vorgeschlagene KI-Termination-Shock bezeichnet eine mögliche zusätzliche Gefährdung der Erfüllungsfähigkeit nach struktureller Anpassung von Personal, Preisen und Leistungszusagen. Notwendige Bedingungen im Gedankenmodell: wirksamer Produktivitätsgewinn; Anpassung der Organisation; abrupt oder gegenüber der verfügbaren Umstellungszeit zu schnell veränderte Verfügbarkeit/Kosten/Leistung; ein relevanter Erfüllungsengpass. Ein funktionierender Ersatz kann den Schock vermeiden. Nicht jeder Modellwechsel, jede Preiserhöhung oder jeder IT-Ausfall ist ein Termination Shock.

## B. Modellrechnung — reproduzierbar, keine empirischen Daten

Dateien: [Rechenmodell](material/magazine/2026-12/termination-shock-modell.mjs) und [Tests](material/tests/termination-shock-model.test.mjs). Öffentliche Kopien der unveränderten Dateien vom 18.12.2026; Git-Blob-IDs Modell `20b43b83b2fc465fdebff9a73de71e37570a7859`, Tests `cb95fa0569abfdf52155931d98e644d86a47c21d`. Beide Dateien in dieser relativen Verzeichnisstruktur speichern; im Verzeichnis `material` mit Node.js 22 oder neuer ausführen:

```sh
node magazine/2026-12/termination-shock-modell.mjs
node --test tests/termination-shock-model.test.mjs
```

- 20 Arbeitstage pro Monat, 120 produktive Stunden je Person, 4.800 nachgefragte/zugesagte, vergleichbare und abnahmefähige Leistungseinheiten.
- Je Person 6.000 Euro monatliche Personalkosten; bei 40 Beschäftigten und Faktor 1,0 werden 4.800 Einheiten erzeugt.
- Nach Transformation 20 Beschäftigte mit Faktor 2,0; Stückpreis sinkt von 100 auf 80 Euro. Verbindlich anfallende KI-Kosten 20.000 Euro/Monat, unverändert auch im Störmonat. Ersatzmodell mit Faktor 1,5; Zusatzkosten oder Rückerstattungen nicht modelliert, um Kapazitätswirkung zu isolieren.
- Leistungseinheiten = produktive Stunden × Qualitätsbereinigter Produktivitätsfaktor, gedeckelt durch Nachfrage. Bei Teilstörung zeitgewichteter Faktor; Bruchteile werden abgerundet.
- Abrechnungsvolumen = tatsächlich erbrachte Einheiten × Stückpreis. Unter Annahme der Abnahme und mengenbezogenen Abrechnung; weder Zahlungseingang noch endgültiger Verlust.
- Direkter Saldo = Abrechnungsvolumen minus Personal und KI. Kein Gewinn, keine vollständige Deckungsbeitragsrechnung, keine Gemeinkosten, sonstigen variablen Kosten, Steuern, Vertragsstrafen oder Nacharbeit.
- Übernahme der Annahmen auf eine reale Firma wäre unzulässig; auch IBM-Zahlen sind nicht Parameter dieser Simulation.

| Szenario | Einheiten | Rückstand | Abrechnungsvolumen | Direkter Saldo |
| --- | ---: | ---: | ---: | ---: |
| Vor Transformation | 4.800 | 0 | 480.000 € | 240.000 € |
| Normalbetrieb KI | 4.800 | 0 | 384.000 € | 244.000 € |
| Ersatzmodell, ganzer Monat | 3.600 | 1.200 | 288.000 € | 148.000 € |
| Notbetrieb ohne KI, ganzer Monat | 2.400 | 2.400 | 192.000 € | 52.000 € |
| Sieben Arbeitstage ohne KI, 13 normal | 3.960 | 840 | 316.800 € | 176.800 € |

Im Sieben-Arbeitstage-Szenario setzt der Notbetrieb sofort ein: 13 × 240 + 7 × 120 = 3.960 Einheiten. Bei sieben Tagen ohne jede Produktion wären es nur 3.120 Einheiten. Der modellierte Störmonat unterscheidet sich um 67.200 Euro beim potenziellen Abrechnungsvolumen. Die Spalte Notbetrieb umfasst weiterhin die vertraglich gebundenen KI-Kosten. Bei einem dauerhaften KI-Ausstieg ohne diese Kosten ergäbe dieselbe vereinfachte Monatsrechnung 72.000 Euro direkten Saldo; Umstellungskosten und sonstige Kosten blieben unberücksichtigt. Das gleichwertige Ersatzmodell mit Faktor 2,0 hat im Gegensatz zum modellierten Faktor 1,5 null Rückstand; bei marktweitem Schock können Preise, Nachfrage und Zusagen reagieren. Kompetenzverlust nicht nötig, um den Kapazitätseffekt zu illustrieren; er wäre eine zusätzliche Hypothese, nicht mathematisch vorausgesetzt.

**Tatsächlich ausgeführt am 18.12.2026:** Node.js v24.24.0, `node --test tests/termination-shock-model.test.mjs`: drei Tests bestanden; CLI ausgeführt und alle fünf Ergebniszeilen mit dem Manuskript abgeglichen. Die Testdatei prüft Kennzahlen, Nachfragegrenze, gleichwertigen Ersatz und Eingabevalidierung. Keine externe Modell- oder Netzwerk-API erforderlich. Das ist eine deterministische Rechenprüfung, kein unabhängiger Produktivitätsversuch.

## C. Geplanter KI-Exit-Drill – noch nicht ausgeführt

**Fragestellung:** Welche Mindestleistung kann ein definiertes Projektteam ohne sein bisheriges KI-System tatsächlich erbringen? Kann es ein anderes Modell einsetzen und das Ergebnis weiterhin fachlich beurteilen? Allgemeine Produktivitätsprognosen sind nicht Ziel dieses kleinen Tests.

1. Vorab ein nicht produktives, überschaubares eigenes Projekt und mehrere vergleichbar schwierige Aufgaben aus Dokumentation, Fehlerbehebung und kleiner Änderung auswählen. Testfälle, Ausgangscommit, Abnahmekriterien, erlaubte Tools und Zeitlimit vor Beginn dokumentieren.
2. Bedingungen A (gewohntes KI-System), B (alternatives Modell mit gleicher erlaubter Datenbasis), C (menschliche Arbeit ohne generative KI). Identische Spezifikationen, Dokumentation und Werkzeuge außer KI-Zugang; keine reale Kundenumgebung, keine absichtliche Betriebsstörung. Mindestens drei Aufgaben je Bedingung, Aufgaben zuordnen und Reihenfolge variieren, keine identische Aufgabe direkt wiederholen (Lern-/Reihenfolgeeffekt). Wenn nur eine Person teilnimmt: Einzelfall, keine Verallgemeinerung, leichte Unterschiede der Aufgaben zurückmelden.
3. Erfassen: Modellkennung und Version, Hardware, Kontextzugriff, Start/Ende, Arbeitszeit inklusive Review/Nacharbeit, bestanden/nicht bestanden anhand identischer Kriterien, Ergebnisqualität, Fehlerzahl, fachliche Erklärung und eigenständige Korrektur eines Fehlers. Nicht fertig im Zeitlimit als nicht abgeschlossen dokumentieren, keine Schönung.
4. Ergebnis transparent publizieren: Rohwerte, Aufgaben, Tests, Konfundierung durch Modellqualität/Hardware/Familiarität, fehlende Stichprobengröße, keine statistische Signifikanz behaupten. Keine verworfene Bedingung auslassen; negativer Befund ist ebenfalls publizierbar.

**Status:** Nicht ausgeführt. Es fehlen eine tatsächlich teilnehmende Person, ein bereitgestelltes alternatives Modell und vorab vereinbarte Aufgaben/Testbedingungen. Keine vorgetäuschten Zeiten, Benchmarks oder Testergebnisse in der Kolumne.


Zurück zur [Gastkolumne](./).
