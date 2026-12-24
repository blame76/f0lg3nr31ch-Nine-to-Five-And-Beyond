# Landingpage — Technik und Themen (Entwurf 24.12.2026)

## Auftrag und Abgrenzung
Startseite als eigenständiger Einstieg in das technische und gesellschaftliche Experiment, statt die komplette Kapitelübersicht zu duplizieren. Technik zuerst: mobile Entwicklung, ChatGPT/GitHub-Anbindung, getrennte Entwicklungs- und Reader-Repositories, menschliche Gates, GitHub Actions, Cloudflare Pages. Der Roman bleibt der literarische Untersuchungsraum.

- Erstes Repository (privat): Literatur/Kanon/Recherche; separates öffentliches Reader-Repository. Keine Offenlegung privater Manuskripte.
- Keine neue Route; bestehende URL und Canonical bleiben erhalten. Die vollständige Lesereihenfolge bleibt unter /roman/.
- Sichtbare Belege im öffentlichen Repo: Kapitelmanifest, Review-Prozess, Actions, Workflow, Schutzheader, Deployment- und Discovery-Dokumentation.
- Sicherheitsmaßnahmen werden benannt, kein Penetrationstest, keine vollständige juristische oder Security-Freigabe behauptet.
- Kapitelzahl und jüngste freigegebene Folge aus dem vorhandenen Manifest; keine Förderung ungeprüfter Kapitel auf der Landingpage.
- Keine Änderung von Freigabestatus, Indexierungsflags, Texten, Kampagnen oder Discovery-Regeln; Startseitenbeschreibung im bestehenden Publikationsmanifest angepasst.
- Keine Newsletter-Infrastruktur, neue Tools oder Fähigkeiten versprochen. Kein automatischer Merge/Deploy.
- Mobile-first, bestehende Farben/Typografie, Darkmode, HTML ohne JS; Styles unter .landing isoliert.

## Prüfung und Freigabe
1. Neue Landingpage-Regressionstests: Reihenfolge, reale Zielrouten, Anchor-Integrität, Freigabegrenze, dynamische Kapitelzahl, sicheres Escaping, Meta-Parität.
2. Bestehende CI: npm test, npm run check, npm run build inkl. Discovery-Audit und Reader-Regressionen. Kampagnentest prüft vollständige Lesereihenfolge nun unter /roman/ statt auf der Startseite.
3. Vor Merge: menschliches Gegenlesen der Marketingformulierungen und mobile/desktop visuelle Prüfung; bei Freigabe der Landingpage Deployment und HTTP/Canonical/robots/Sitemap/llms sowie Suchmaschinenabdeckung separat prüfen. Keine Garantie für Indexierung.
4. Bei späterer Erweiterung thematische Einstiege als eigenständige Fachtexte nur nach nachweisbarer Recherche, eigener Freigabe und Registry-Eintrag — keine künstlichen Keyword-Seiten.
