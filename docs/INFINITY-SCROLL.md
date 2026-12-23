# Infinity Scroll — redaktioneller Workflow

Eine eigenständige, fiktive Feed-Leseansicht im Folgenreich-Universum. Keine Kopie einer realen Plattform. Keine echten Nutzerkonten, keine öffentlichen Eingaben, keine Tracking- oder externen Skripte und kein Backend. Die **Inhalte sind literarische Fiktion und kein Social-Media-Monitoring**.

## Wo werden Posts gepflegt?

Einzige redaktionelle Datenquelle: [content/infinity-scroll/feed.json](../content/infinity-scroll/feed.json). Post- und Kommentartexte sind Klartext, nicht HTML. Beiträge und Kommentare werden aus den Daten beim statischen Build gerendert; der Leser kann auch ohne JavaScript alles lesen. Mit JavaScript werden jeweils fünf weitere Beiträge enthüllt, beim Scrollen oder über die Schaltfläche. Die Liste ist endlich; es wird kein Feed nachgebaut oder generiert, der tatsächlich neue Inhalte erfindet.

### Einen Post hinzufügen

Im Array `posts` ein neues Objekt anhängen (Zeitstempel inklusive Zeitzone, IDs eindeutig und stabil). Bestehende Beiträge und alte Kommentare nicht umschreiben, außer bei bewusster redaktioneller Korrektur. Ein neues fiktives Profil bei Bedarf unter `authors` definieren: `name`, `handle`, `color` aus clay/moss/violet/gold/blue.

```json
{
  "id": "kaffee-am-mittwoch",
  "author": "frank",
  "publishedAt": "2026-12-23T10:00:00+01:00",
  "text": "Mein Kaffee ist kalt.",
  "comments": []
}
```

Kommentare im `comments`-Array ergänzen:

```json
{
  "id": "kaffee-am-mittwoch-a",
  "author": "jana",
  "publishedAt": "2026-12-23T10:02:00+01:00",
  "text": "Meiner auch."
}
```

Antwort auf einen früheren Kommentar desselben Threads: zusätzlich `"replyTo": "kaffee-am-mittwoch-a"`. Kommentare werden chronologisch, Posts nach neuestem Zeitpunkt zuerst angeordnet. Permalinks: `/infinity-scroll/#post-kaffee-am-mittwoch` bzw. `#comment-kaffee-am-mittwoch-a`. Neue Beiträge dürfen sehr kurz sein; mehrere Perspektiven und offene Fragen sind erwünscht. Keine erfundenen Quellen, echten Nutzernamen oder zusammengesetzten realen Biografien.

### Profilbilder

Optionales Feld `avatar` in einem Profil: lokaler WebP-Dateiname (z. B. `kathrin.webp`) aus `public/infinity-scroll/avatars/`. Ohne Bild werden Initialen gerendert. Optional `avatarPosition: "top"` für den oberen Bildausschnitt (Standard: Mitte). Nur freigegebene Motive verwenden, bewusst beiläufige Unschärfe respektieren, technisch verkleinern und Metadaten entfernen. Keine externen Bildquellen zur Laufzeit. 

### Social Share – feste Bildsprache des Spin-offs

Alle unnummerierten Seiten unter `/zwischen/` sowie Infinity Scroll verwenden dasselbe vom Autor freigegebene Motiv: `public/zwischen/share-preview.jpg` (1200 × 630, JPEG). Die zentrale Regel und OG-/Twitter-Bildmetadaten stehen in `scripts/spin-off-share.mjs`; die Reader-Buildprüfung erfasst auch künftige Spin-off-Seiten im Veröffentlichungsregister. Titel und Beschreibung bleiben seitenspezifisch. Romanfolgen behalten ihre eigenen Social Cards.

## Prüfen und veröffentlichen

```sh
npm run check
npm test
npm run build
```

`dist/infinity-scroll/index.html` lokal prüfen, insbesondere vollständige No-JS-Ansicht und mobile Lesbarkeit. Die Seite bleibt außerhalb des Folgenregisters, der Sitemap, des RSS und von llms.txt (noindex). Die bestehende Romanausgabe wird nicht verändert. „Unpassend.“ ist unter den weiterführenden Links der Folgen 34 und 35 erreichbar. Der Seitenweg und der Feed verlinken sich gegenseitig. Beide bleiben unnummeriert und außerhalb der Discovery-Register.

Ergänzungen über kleine PRs; erst nach konkreter Autorenfreigabe in die veröffentlichte Fassung übernehmen.
