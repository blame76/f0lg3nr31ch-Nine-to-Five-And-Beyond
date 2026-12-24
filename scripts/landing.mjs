import {escapeHtml as e} from './lib.mjs';

export const landingTitle='Folgenreich – KI, Arbeitswelt und Software Engineering';
export const landingDescription='Folgenreich untersucht KI, Arbeit und Verantwortung. Ein versioniertes Literatur- und Softwareexperiment mit zwei Git-Repositories, Quality Gates, GitHub Actions und Cloudflare Pages.';
const repository='https://github.com/blame76/f0lg3nr31ch-Nine-to-Five-And-Beyond';
const source=(path,label)=>'<a href="'+repository+'/blob/main/'+path+'">'+e(label)+'</a>';
const chapterUrl=c=>'/roman/'+e(c.id)+'/';
const chapterLink=c=>'<a href="'+chapterUrl(c)+'">'+e(c.title)+'</a>';
const groups=[
 {title:'Was ist meine Erfahrung morgen noch wert?',text:'Wenn KI die Anforderungen an Bewerber verändert, stellt sich auch für bestehende Teams die Frage nach dem Wert von Erfahrung, Urteilskraft und Vertrauen.',ids:['wuerden-wir-uns-noch-einstellen','bin-schon-unterwegs']},
 {title:'Wem gehört die gewonnene Zeit?',text:'Effizienz ist kein Geschäftsmodell. Was geschieht mit der eingesparten Arbeitszeit, den Preisen, den Margen und der Beschäftigung, wenn KI tatsächlich produktiver macht?',ids:['eine-echte-entlastung','was-kosten-die-einsparungen']},
 {title:'Wer haftet für ein überzeugendes Ergebnis?',text:'Code, Verträge und fachliche Aussagen können plausibel aussehen, ohne geprüft zu sein. Wann ist Arbeit erledigt, wer übernimmt sie und wer trägt die Verantwortung?',ids:['der-zweite-tab','nicht-betroffen','was-davon-zaehlt']},
 {title:'Wie viel Mensch bleibt in der Organisation?',text:'Nicht jede notwendige Arbeit steht auf einem Ticket. Auch Betreuung, Organisation, Rücksicht und das Recht, nicht immer verfügbar zu sein, haben Folgen.',ids:['die-kleine-delle','nachvollziehbar','wir-wollten-doch-nur-wichteln']},
 {title:'Was kommt nach dem Klick?',text:'Wenn Rankings nicht mehr zuverlässig zu Besuchern und Besuchern nicht mehr zu Bestellungen führen, geraten vertraute Annahmen über SEO, Commerce und das Web ins Wanken.',ids:['platz-eins-und-keiner-kommt'],extra:['/magazin/white-trash-whitepapers/2026-12/das-web-nach-dem-klick/','Dossier: Das Web nach dem Klick.']},
 {title:'Wie unabhängig macht uns KI?',text:'Automatisierung kann entlasten und neue Abhängigkeiten erzeugen. Das Experiment fragt nach überprüfbaren Ergebnissen, Wechselmöglichkeiten und der Kompetenz, auch ohne das Werkzeug weiterzuarbeiten.',ids:['auch-ohne-mich','das-klingt-ueberzeugend'],extra:['/magazin/white-trash-whitepapers/2026-12/erfolgreich-abhaengig/','Kolumne: Erfolgreich abhängig.']}
];

export function renderLanding(chapters){
 const approved=chapters.filter(c=>c.status==='approved'&&c.approved_by&&/^\d{4}-\d{2}-\d{2}$/.test(c.approved_at||''));
 const byId=new Map(approved.map(c=>[c.id,c]));
 const first=approved[0],latest=approved.at(-1);
 const themes=groups.map(group=>{
  const links=group.ids.map(id=>byId.get(id)).filter(Boolean).map(chapterLink);
  if(group.extra)links.push('<a href="'+e(group.extra[0])+'">'+e(group.extra[1])+'</a>');
  return '<article class="landing-topic"><h3>'+e(group.title)+'</h3><p>'+e(group.text)+'</p>'+(links.length?'<ul class="landing-links">'+links.map(link=>'<li>'+link+'</li>').join('')+'</ul>':'')+'</article>';
 }).join('');
 const latestPanel=latest?'<div class="landing-latest"><p class="eyebrow">Zuletzt freigegeben · Folge '+e(latest.position)+'</p><h3>'+chapterLink(latest)+'</h3><p>'+e(latest.description)+'</p></div>':'';
 return `<div class="landing">
 <section class="hero landing-hero" aria-labelledby="landing-title">
   <p class="eyebrow">Folgenreich · Nine to Five. And Beyond.</p>
   <h1 id="landing-title">Die Zukunft der Arbeit.<br>Im Testbetrieb.</h1>
   <p class="lead">Ein öffentliches Literatur- und Softwareexperiment über künstliche Intelligenz, Arbeit und Verantwortung. Versioniert, getestet und mit menschlicher Freigabe. Teilweise entwickelt und gesteuert aus der Hosentasche.</p>
   <p class="landing-claim" lang="en">Some of this never happened. Yet.</p>
   <div class="landing-actions"><a class="landing-primary" href="#pipeline">Zur Pipeline</a><a href="#fragen">Zu den Fragen</a><a href="/roman/">Alle Folgen lesen</a></div>
   <dl class="landing-facts"><div><dt>Freigegebene Folgen</dt><dd>${approved.length}</dd></div><div><dt>Getrennte Repositories</dt><dd>2</dd></div><div><dt>Runtime-Abhängigkeiten des Readers</dt><dd>0</dd></div></dl>
 </section>
 <section class="landing-section" id="pipeline" aria-labelledby="pipeline-title">
   <p class="eyebrow">Engineering · Human in the loop · CI/CD</p>
   <h2 id="pipeline-title">From pocket to production.</h2>
   <p class="lead">Eine Idee beim Spaziergang, im Zug oder auf dem Sofa. Ein Pull Request, ein Build, eine menschliche Entscheidung. Für viele Arbeitsschritte reicht ein Smartphone.</p>
   <p>ChatGPT und das GitHub-Plugin ermöglichen es, unterwegs Aufgaben zu formulieren, Recherche und Ausarbeitung anzustoßen, Änderungen im Repository vorzubereiten und Tests einzusehen. Nicht weil ein Chat die Verantwortung übernimmt, sondern weil die eigentliche Arbeit in einer strukturierten, versionierten Infrastruktur nachvollziehbar wird.</p>
   <ol class="landing-pipeline" aria-label="Entwicklungs- und Veröffentlichungspipeline">
    <li><span class="landing-step">01 · Input</span><h3>Human + AI</h3><p>Ideen, Recherche, Spezifikation und Vibe Writing im Dialog. Die Autorentscheidung bleibt menschlich.</p></li>
    <li><span class="landing-step">02 · Development</span><h3>Privates Git-Repo</h3><p>Manuskripte, Figuren, Kanon, Recherche, Entscheidungen und redaktionelles Review. Nicht jeder Entwurf wird veröffentlicht.</p></li>
    <li><span class="landing-step">03 · Quality Gate</span><h3>Review &amp; Freigabe</h3><p>Fakten, Plausibilität, Kontinuität und Literatur getrennt prüfen. Freigabe einer konkreten Textfassung.</p></li>
    <li><span class="landing-step">04 · Reader</span><h3>Öffentliches Git-Repo</h3><p>Freigegebene Snapshots, HTML-Generator, Metadaten, Quellen, Tests, Pull Requests und Review-Protokolle.</p></li>
    <li><span class="landing-step">05 · CI</span><h3>GitHub Actions</h3><p>Struktur- und Regressionstests, Validierung und statischer Build. Ein grüner Test ersetzt kein menschliches Urteil.</p></li>
    <li><span class="landing-step">06 · CD</span><h3>Cloudflare Pages</h3><p>Aus dem freigegebenen Hauptbranch wird der Reader gebaut und ausgeliefert. Live-Auslieferung und Suchindex sind gesondert zu prüfen.</p></li>
   </ol>
   <p class="landing-note">Kein autonomer Veröffentlichungsautomat. Zwei Repositories, bewusst getrennte Freigaben. <a href="${repository}">Öffentlicher Reader-Quellcode auf GitHub</a> · ${source('docs/DEPLOYMENT.md','Deployment-Dokumentation')}</p>
 </section>
 <section class="landing-section" id="engineering" aria-labelledby="engineering-title">
   <p class="eyebrow">Understatement by design</p>
   <h2 id="engineering-title">Buzzwords. Mit Beleg.</h2>
   <div class="landing-grid">
    <article><h3>AI-assisted authoring</h3><p>KI unterstützt Recherche, Varianten, Ausarbeitung und Kritik. Was die Leserfassung wird, entscheide ich. Autorschaft und Verantwortung sind Teil des Experiments.</p><a href="/experiment/">Über das Experiment</a></article>
    <article><h3>Version Control &amp; Provenance</h3><p>Freigegebene Kapitel werden als Snapshots mit Herkunftsreferenz, Blob-SHA und Freigabeinformationen geführt. Korrekturen bleiben als Diff nachvollziehbar.</p>${source('content/chapters/index.json','Kapitelmanifest')}</article>
    <article><h3>Quality Gates &amp; Regression Testing</h3><p>Fachliches Review und Entwicklungslektorat sind getrennte Verfahren. Der Reader prüft unter anderem Struktur, Quellenentscheidungen, Metadaten und ausgewählte Textregressionen.</p>${source('review/PROZESS.md','Review-Verfahren')} · <a href="${repository}/actions">GitHub Actions</a></article>
    <article><h3>Static first &amp; Security</h3><p>Der Reader wird mit Node.js ohne Laufzeitbibliotheken gebaut. HTTP-Schutzheader und Integritätsprüfungen für ausgewählte Assets sind Teil der technischen Sicherung. Kein behaupteter Penetrationstest oder abgeschlossener Security-Audit.</p>${source('public/_headers','HTTP-Schutzheader')}</article>
    <article><h3>SEO, GEO &amp; Agentic Readiness</h3><p>Semantisches HTML, Canonicals, strukturierte Daten, Sitemap, RSS und llms.txt folgen einer zentralen Publikationslogik. Experimentelle Agenten-Discovery-Kataloge bleiben leer, solange keine echten Fähigkeiten angeboten werden.</p>${source('docs/SEO-GEO.md','Discovery-Konzept')} · <a href="/llms.txt">llms.txt</a></article>
    <article><h3>Continuous Delivery</h3><p>GitHub Actions prüft Pull Requests. Cloudflare Pages übernimmt den Build und die Auslieferung des Hauptbranches. Redaktionelle Freigabe, Merge, Deployment, Rechtsprüfung und Suchindexierung sind unterschiedliche Zustände.</p>${source('.github/workflows/quality.yml','CI-Workflow')}</article>
   </div>
   <p class="landing-note">Technisch grün ist nicht automatisch fachlich wahr, rechtlich geprüft oder literarisch gelungen. Die dokumentierten Verfahren sind überprüfbar; externe Reviews und tatsächliche Live-Messungen werden nur als abgeschlossen bezeichnet, wenn sie belegt sind.</p>
 </section>
 <section class="landing-section" id="fragen" aria-labelledby="fragen-title">
   <p class="eyebrow">Arbeit · KI · Verantwortung</p>
   <h2 id="fragen-title">Die Fragen hinter der Geschichte.</h2>
   <p class="lead">Was passiert, wenn KI nicht nur unsere Werkzeuge, sondern auch die Bewertung unserer Arbeit verändert?</p>
   <p>Folgenreich erzählt diese Fragen anhand einer fiktiven Digitalagentur. Die Figuren treffen Entscheidungen unter ökonomischem Druck, mit unvollständigem Wissen und ganz normalen privaten Verpflichtungen. Sie verkörpern keine Thesen. Sie müssen mit den Konsequenzen leben.</p>
   <div class="landing-grid landing-topics">${themes}</div>
 </section>
 <section class="landing-section" id="lesen" aria-labelledby="lesen-title">
   <p class="eyebrow">Fiktion · Fachrecherche · Medienexperiment</p>
   <h2 id="lesen-title">Mehr als eine Leserichtung.</h2>
   <div class="landing-grid">
     <article><h3>Die Geschichte</h3><p>Ein fortlaufender Roman aus dem Alltag einer fiktiven Agentur. Kein Handbuch und keine Prognose.</p>${first?chapterLink(first)+' · ':''}<a href="/roman/">Alle Folgen in Lesereihenfolge</a></article>
     ${latestPanel}
     <article><h3>WHITE TRASH &amp; WHITEPAPERS</h3><p>Das Magazin innerhalb der Romanwelt ergänzt die Erzählung mit recherchierten Fachtexten, Essays und ausdrücklich fiktiven Interviews.</p><a href="/magazin/">Magazin lesen</a></article>
     <article><h3>Die fiktive Partnerwelt</h3><p>Fiktive Unternehmen, Kampagnen und praxisnahe Beispiele, die zeigen, wie Geschäftsmodelle, Werbung und Arbeitsprozesse funktionieren könnten.</p><a href="/partnerwelt/">Partnerwelt entdecken</a> · <a href="/intranet/">Fiktives Intranet</a></article>
   </div>
 </section>
 <section class="landing-section landing-author" aria-labelledby="author-title">
   <h2 id="author-title">Warum ich das mache.</h2>
   <p>Ich bin Benjamin Lam, Webentwickler und seit vielen Jahren in der Digitalwirtschaft tätig. Mich interessiert, was diese Technologie mit meiner eigenen Arbeit, meiner Branche und den Menschen darin macht. Deshalb untersuche ich sie nicht nur als Thema, sondern setze sie auch beim Schreiben, Entwickeln und Veröffentlichen ein.</p>
   <p>Das Projekt löst den Widerspruch nicht auf, mit KI über die Folgen von KI zu schreiben. Es macht ihn sichtbar.</p>
   <p><a href="https://benjamin-lam.de/">Benjamin Lam</a> · <a href="/experiment/">Transparenz zum Experiment</a> · <a href="${repository}/tree/main/review">Öffentliches Review-Labor</a> · <a href="/lizenz/">Lizenz und Urheberschaft</a></p>
   <p class="landing-note">Die dargestellte Agentur, ihre Figuren, Kunden, Angebote und Anzeigen sind fiktiv. Fachquellen und fiktionale Inhalte bleiben unterscheidbar. Die öffentliche Einsehbarkeit des Codes oder der Texte ist keine allgemeine Lizenzfreigabe.</p>
 </section>
 </div>`;
}
