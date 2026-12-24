import {readFileSync,writeFileSync,mkdirSync,rmSync,cpSync} from 'node:fs';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {gunzipSync} from 'node:zlib';
import {root,readJson,escapeHtml,escapeMeta,normUrl,absoluteUrl,validateManifest,markdownToHtml,renderDocumentChapter} from './lib.mjs';
import {renderContextArticle,articleSlug as contextArticleSlug} from './context-article.mjs';
import {renderRdmInterview,rdmSlug} from './rdm-interview.mjs';
import {renderDossier,dossierSlug} from './seo-dossier.mjs';
import {renderEssay,essaySlug} from './ki-beratung-essay.mjs';
import {renderColumn,columnSlug,columnDescription} from './termination-shock-column.mjs';
import {renderIntranet,renderIntranetTextIndex} from './intranet.mjs';
import {about,imprint,privacy,license} from './pages.mjs';
import {renderCampaignImage} from './social-image.mjs';
import {renderResearchChapter} from './references.mjs';
import {renderAdminBookAd} from './book-ad.mjs';
import {renderInfinityFeed,infinitySlug} from './infinity-scroll.mjs';
import {isSpinOffSlug,renderSpinOffImageMeta,spinOffShare} from './spin-off-share.mjs';
import {renderLlmsTxt,renderRss,renderNotFound,renderArdManifest,renderLegacyAiCatalog} from './discovery.mjs';
import {installPartnerweltRedesign} from './partnerwelt-redesign.mjs';
import {installPartnerweltSocial} from './partnerwelt-social.mjs';
import {publicationEntries,renderSitemap,renderPublicationFeed,synchronizePublications,auditPublications} from './publications.mjs';

const config=readJson('config/site.json');
const manifest=readJson('content/chapters/index.json');
const errors=validateManifest(config,manifest);
if(errors.length) throw new Error(errors.join('\n'));
const site=normUrl(config.site_url);
const ready=!!site && config.release_approved===true && config.legal_reviewed_for_launch===true && manifest.chapters.length>0 && manifest.chapters.every(c=>c.status==='approved');
// Indexing decisions are independent of the legal/full-release gate.
const publicIndexReady=!!site && config.public_pages_indexing_approved===true;
const chapterIndexReady=!!site && config.published_chapters_indexing_approved===true;
const publications=publicationEntries({config,chapters:manifest.chapters,ready,publicIndexReady,chapterIndexReady});
const hasFeed=publications.some(p=>p.index&&p.feed);
const dist=path.join(root,'dist');
rmSync(dist,{recursive:true,force:true});mkdirSync(dist,{recursive:true});
cpSync(path.join(root,'public'),dist,{recursive:true});

/** Expand the versioned, self-contained fictional Partnerwelt without dependencies. */
function installPartnerwelt() {
 const release='2026-11-05', expected='80cea8d2fcd53374cc0d3fa472604432bccecdaffca6c120e3f90b35fe591b29';
 const encoded=readFileSync(path.join(root,'bundles','partnerwelt-'+release+'.tar.gz.base64'),'utf8');
 const compressed=Buffer.from(encoded.replace(/\s/g,''),'base64');
 if(createHash('sha256').update(compressed).digest('hex')!==expected) throw new Error('Partnerwelt release archive failed integrity check');
 const archive=gunzipSync(compressed);
 let offset=0, count=0;
 while(offset+512<=archive.length){
  const header=archive.subarray(offset,offset+512);
  const name=header.toString('utf8',0,100).split('\0')[0];
  if(!name)break;
  const size=parseInt(header.toString('ascii',124,136).replace(/\0/g,'').trim(),8);
  const type=header[156];
  if(!name.startsWith('partnerwelt/') || path.posix.normalize(name)!==name || name.includes('..') ||
     type!==48 || !Number.isSafeInteger(size) || size<0 || offset+512+size>archive.length)
   throw new Error('Invalid Partnerwelt release entry: '+name);
  const dest=path.join(dist,...name.split('/'));
  mkdirSync(path.dirname(dest),{recursive:true});
  writeFileSync(dest,archive.subarray(offset+512,offset+512+size));
  offset+=512+Math.ceil(size/512)*512;
  count++;
 }
 if(count!==27)throw new Error('Incomplete Partnerwelt release: '+count+' files');
 console.log('Partnerwelt '+release+': '+count+' static files installed');
}
installPartnerwelt();
// The reviewed visual layer is applied after the integrity-checked static bundle.
// It only edits the fictional support company, not the reader or other partner pages.
installPartnerweltRedesign(dist);
// Public, individually shareable fiction-marked Social-Labor and WCAG contrast correction.
installPartnerweltSocial(dist);
const scamSlug='partnerwelt/ferienhaus-hinterm-deich/';
const scamSocialSlug='partnerwelt/share/achtung-scam-ferienhaus/';
const labIndex=path.join(dist,'partnerwelt','share','index.html');
const labHtml=readFileSync(labIndex,'utf8');
if(!labHtml.includes('</main>'))throw Error('Missing Social-Labor main');
writeFileSync(labIndex,labHtml.replace('</main>','<section aria-labelledby="scam-lab"><h2 id="scam-lab">Achtung Scam?</h2><p>Fiktiver Threads-Beitrag zu Folge 33: Wie lassen sich Ferienhausbetrug und manipulierte KI-Quellen erkennen?</p><p><a href="/'+scamSocialSlug+'">Fiktiven Warnpost ansehen</a></p></section></main>'),'utf8');
writeFileSync(path.join(dist,scamSlug,'share-preview.png'),renderCampaignImage({position:33,campaign:{category:'Fiktives Romanexperiment',accent:'#D6C9A6',image_lines:['ACHTUNG SCAM?','FIKTIVES FERIENHAUS.'],image_detail:['KEINE REALE UNTERKUNFT.','BETRUGSAUFKLAERUNG.']}}));


 // Separate fictional landing page; copied from public/ before bundle installation.
const echtJetztSlug='partnerwelt/echt-jetzt/';
const partnerIndex=path.join(dist,'partnerwelt','index.html');
const partnerHtml=readFileSync(partnerIndex,'utf8');
const partnerNavEnd='</nav></header>';
if(!partnerHtml.includes(partnerNavEnd))throw new Error('Missing Partnerwelt navigation for ECHT JETZT');
writeFileSync(partnerIndex,partnerHtml.replace(partnerNavEnd,'<a href="/partnerwelt/echt-jetzt/">ECHT JETZT?!</a><a href="/partnerwelt/arbeitsprobe-ki/">Arbeitsprobe / KI</a><a href="/partnerwelt/ferienhaus-hinterm-deich/">Ferienhaus · Scam-Aufklärung</a>'+partnerNavEnd),'utf8');
writeFileSync(path.join(dist,echtJetztSlug,'share-preview.png'),renderCampaignImage({position:1,campaign:{accent:'#f5ce65',echt_jetzt_card:true}}));
const abs=p=>absoluteUrl(site,p);
const e=escapeHtml, em=escapeMeta;
function output(f,body){const target=path.join(dist,f);mkdirSync(path.dirname(target),{recursive:true});writeFileSync(target,body,'utf8');}
function structured(obj){
 // Keep social-crawler head ASCII-safe, including JSON-LD chapter titles.
 // Unicode escapes preserve the exact structured-data string values.
 const json=JSON.stringify(obj).replace(/</g,'\\u003c').replace(/[^\x00-\x7F]/g,ch=>'\\u'+ch.charCodeAt(0).toString(16).padStart(4,'0'));
 return '<script type="application/ld+json">'+json+'</script>';
}
function page({title,description=config.description,slug='',type='website',body,schema=null,ogTitle=null,ogDescription=null,ogImage='share-preview.png',ogAlt='f0lg3nr31ch – Nine to Five. And Beyond. Fiktiver Agenturroman und Experiment.',indexApprovedChapter=false}){
 const url=abs(slug),fullTitle=title+' | f0lg3nr31ch';
 const head=[
 '<meta charset="utf-8">',
 '<meta name="viewport" content="width=device-width, initial-scale=1">',
 '<meta name="robots" content="'+(ready || (publicIndexReady && type!=='chapter') || (chapterIndexReady && type==='chapter' && indexApprovedChapter)?'index,follow':'noindex,follow')+'">',
 '<meta name="description" content="'+em(description)+'">',
 '<meta property="og:site_name" content="'+em('f0lg3nr31ch – Nine to Five. And Beyond.')+'">',
 '<meta property="og:type" content="'+(type==='chapter'?'article':'website')+'">',
 '<meta property="og:title" content="'+em(ogTitle||fullTitle)+'">',
 '<meta property="og:description" content="'+em(ogDescription||description)+'">',
 '<meta property="og:locale" content="de_DE">',
 '<meta name="twitter:title" content="'+em(ogTitle||fullTitle)+'">',
 '<meta name="twitter:description" content="'+em(ogDescription||description)+'">',
 '<meta name="twitter:card" content="summary_large_image">',
 ...(type==='chapter'?['<meta name="author" content="'+em(config.author_name)+'">']:[]),
 ...(hasFeed?['<link rel="alternate" type="application/rss+xml" title="Folgenreich &#8211; Ver&#246;ffentlichungen" href="'+em(abs('feed.xml'))+'">']:[]),
 '<link rel="stylesheet" href="/style.css">'
 ];
 if(site){
   head.push('<link rel="canonical" href="'+em(url)+'">');
   head.push('<meta property="og:url" content="'+em(url)+'">');
   if(isSpinOffSlug(slug))head.push(renderSpinOffImageMeta(site));
   else {
    head.push('<meta property="og:image" content="'+em(abs(ogImage))+'">');
    head.push('<meta property="og:image:secure_url" content="'+em(abs(ogImage))+'">');
    head.push('<meta property="og:image:type" content="'+(/\.jpe?g$/i.test(ogImage)?'image/jpeg':'image/png')+'">');
    head.push('<meta property="og:image:width" content="1200">');
    head.push('<meta property="og:image:height" content="630">');
    head.push('<meta property="og:image:alt" content="'+em(ogAlt)+'">');
    head.push('<meta name="twitter:image" content="'+em(abs(ogImage))+'">');
   }
 }
 if(site) head.push('<link rel="describedby" type="text/plain" href="'+em(abs('llms.txt'))+'">');
 if(schema && (ready || (publicIndexReady && type!=='chapter') || (chapterIndexReady && type==='chapter' && indexApprovedChapter))) head.push(structured(schema));
 return '<!doctype html><html lang="de"><head><title>'+em(fullTitle)+'</title>'+head.join('')+'</head><body>'+
 '<a class="skip" href="#main">Zum Inhalt springen</a>'+
 '<header class="site-header"><div class="wrap header-inner"><a class="brand" href="/">f0lg3nr31ch<span class="tagline">Nine to Five. And Beyond.</span></a><nav aria-label="Hauptnavigation"><a href="/roman/">Roman</a><a href="/magazin/">Magazin</a><a href="/partnerwelt/">Partnerwelt</a><a href="/experiment/">Über das Projekt</a></nav></div></header>'+
 '<main id="main" class="wrap">'+body+'</main>'+
 '<footer class="site-footer"><div class="wrap"><p class="footer-disclosure">Ein Roman über eine fiktive Agentur · <a href="/experiment/">Über das Projekt</a></p><div class="footer-inner"><p>f0lg3nr31ch – Nine to Five. And Beyond.</p><nav aria-label="Rechtliches"><a href="/experiment/">Über</a><a href="/lizenz/">Lizenz</a><a href="/impressum/">Impressum</a><a href="/datenschutz/">Datenschutz</a></nav></div></div></footer></body></html>';
}
const list=manifest.chapters;
// The December magazine uses original AI-generated photographic assets, not the stock card renderer.
const magazineSlug='magazin/white-trash-whitepapers/2026-12/';
function installEditorialAsset(source, target, expectedSha) {
 const encoded=readFileSync(path.join(root,source),'utf8').trim();
 const bytes=Buffer.from(encoded,'base64');
 if(createHash('sha256').update(bytes).digest('hex')!==expectedSha)throw new Error('Editorial asset integrity check failed: '+source);
 output(target,bytes);
}
for(const chapter of list){
 if(chapter.id==='vorabexemplar'){
  installEditorialAsset('bundles/magazin-2026-12-share.png.base64',chapter.campaign.image,'66ef213bfaa28ae45796d17614f91c5cc0b14d74382fc9524e73ba959814c031');
  installEditorialAsset('bundles/magazin-2026-12-feature-share.png.base64',magazineSlug+'share-preview.png','2bf2077e5d4333803d1f79be2605757f9a1c326c675106c1e9189eb2705774fa');
  installEditorialAsset('bundles/magazin-2026-12-interview.webp.base64',magazineSlug+'assets/martin-interview.webp','3a7d4a5b6da62cc0a54ad883a45ab1a666428072987aa5a6a4b6b08bba9f198a');
 }else if(chapter.id==='nachvollziehbar'){
  installEditorialAsset('bundles/folge-18-nachvollziehbar-share.jpg.base64',chapter.campaign.image,'b62d628ea1239ac19557767be491c83801e6a29daca41caba9a7583f4709688d');
 }else if(chapter.id==='bin-schon-unterwegs'){
  installEditorialAsset('bundles/folge-34-bin-schon-unterwegs-share.jpg.base64',chapter.campaign.image,'65063908f1dc2a352eab9a7f80ba07e7311a24680a3e633e135884241efc556c');
 }else if(chapter.id==='das-klingt-ueberzeugend'){
  const photo=readFileSync(path.join(root,'public',chapter.campaign.image));
  if(createHash('sha256').update(photo).digest('hex')!=='194540e96d9104caec60d6a5951a138240c540cc6b99879cf3d8c9d40d9a20f9')throw Error('Shakshuka preview integrity check failed');
  output(chapter.campaign.image,photo);
 }else output(chapter.campaign.image,renderCampaignImage(chapter));
}
const indexItems=list.map((c,i)=>'<li><a href="/roman/'+e(c.id)+'/">'+e(c.title)+'</a><small>Folge '+(i+1)+' · '+e(c.description)+'</small>'+(c.campaign.editorial_preview?'':'<small>'+((c.campaign.recipe_card||c.campaign.chocolate_card)?'Fiktives Rezept: ':'Fiktive Agenturkampagne: ')+e(c.campaign.headline)+' '+e(c.campaign.subheadline)+'</small>')+'</li>').join('');
const items='<ol class="list">'+indexItems+'</ol>';
const book={'@context':'https://schema.org','@type':'Book','@id':abs('roman/#book'),url:abs('roman/'),name:'f0lg3nr31ch – Nine to Five. And Beyond.',inLanguage:'de',genre:'Roman',author:{'@type':'Person',name:config.author_name},isAccessibleForFree:true};
output('index.html',page({title:'Folgenreich – Fortsetzungsroman über Arbeit und KI',description:"Folgenreich (f0lg3nr31ch) ist ein Fortsetzungsroman über eine fiktive Digitalagentur, Arbeit, Softwareentwicklung und künstliche Intelligenz.",body:'<section class="hero"><p class="eyebrow">Fortsetzungsroman</p><h1>f0lg3nr31ch</h1><p class="lead">Nine to Five. And Beyond.</p><p>Folgenreich ist ein fortlaufender Roman über den Alltag einer fiktiven Digitalagentur. Er erzählt von Menschen, Softwareentwicklung, künstlicher Intelligenz, wirtschaftlichen Entscheidungen und deren Folgen.</p><p>Ein <a href="/magazin/">fiktives Magazin</a> mit recherchierten Fachtexten und eine <a href="/partnerwelt/">fiktive Partnerwelt</a> ergänzen die Geschichten.</p><p>Neu hier? <a href="/roman/'+e(list[0].id)+'/">Mit der ersten Folge beginnen</a>.</p></section><section><h2>Die Geschichten</h2>'+items+'<p><a href="/experiment/">Wie entsteht dieser Roman?</a></p></section>',schema:{'@context':'https://schema.org','@type':'WebSite','@id':abs('#website'),name:'Folgenreich',alternateName:['f0lg3nr31ch','f0lg3nr31ch – Nine to Five. And Beyond.'],url:site+'/',inLanguage:'de',description:"Folgenreich (f0lg3nr31ch) ist ein Fortsetzungsroman über eine fiktive Digitalagentur, Arbeit, Softwareentwicklung und künstliche Intelligenz."}}));
output('roman/index.html',page({title:'Alle Folgen',slug:'roman/',body:'<section class="hero"><p class="eyebrow">Roman</p><h1>Alle Folgen</h1><p>Geschichten aus dem Alltag einer fiktiven Agentur.</p></section>'+items,schema:book}));
for(let i=0;i<list.length;i++){
 const c=list[i],source=readFileSync(path.join(root,c.path),'utf8');
 // The Christmas manuscript uses H3 headings throughout; preserve its bytes and render a proper heading hierarchy.
 const raw=c.id==='wir-sind-erreichbar' ? source.replace(/^### [^\n]+\n+/,'').replace(/^### /gm,'## ') : source.replace(/^# [^\n]+\n+/,'');
 let research=c.research.status==='linked' ? renderResearchChapter(raw,readJson(c.research.path),c.id) : {chapterHtml:c.id==='eigentlich-ganz-okay'?renderDocumentChapter(raw):markdownToHtml(raw),notesHtml:''};
 // Episode 30: render the fictional fee calculation without changing the manuscript.
 if(c.id==='auch-ohne-mich'){
  const matches=raw.match(/^\|[^\n]+(?:\n\|[^\n]+)+$/gm)||[];
  if(matches.length!==1)throw new Error('Folge 30: expected one fee table');
  const source=matches[0],rows=source.split('\n').map(line=>line.trim().slice(1,-1).split('|').map(cell=>cell.trim()));
  if(rows.length!==7||rows.some(row=>row.length!==3)||!rows[1].every(cell=>/^:?-+:?$/.test(cell)))throw new Error('Folge 30: invalid fee table');
  const old=markdownToHtml(source);
  if(research.chapterHtml.split(old).length!==2)throw new Error('Folge 30: fee table not unique');
  const cellHtml=cell=>e(cell).replace(/\*\*([^*]+)\*\*/g,'<strong>$1</strong>');
  const table='<div class="akte-table-wrap"><table aria-label="Noras fiktive Honorarkalkulation"><thead><tr>'+rows[0].map(cell=>'<th scope="col">'+cellHtml(cell)+'</th>').join('')+'</tr></thead><tbody>'+rows.slice(2).map(row=>'<tr>'+row.map(cell=>'<td>'+cellHtml(cell)+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
  research={...research,chapterHtml:research.chapterHtml.replace(old,table)};
 }
 // Episode 24: retain the approved Markdown verbatim and render its one status table
 // as accessible HTML rather than a paragraph of pipe-delimited text.
 if(c.id==='nicht-mehr-verfuegbar'){
  const matches=raw.match(/^\|[^\n]+(?:\n\|[^\n]+)+$/gm)||[];
  if(matches.length!==1)throw new Error('Folge 24: expected one status table');
  const source=matches[0], rows=source.split('\n').map(line=>line.trim().slice(1,-1).split('|').map(cell=>cell.trim()));
  if(rows.length!==7||rows.some(row=>row.length!==2)||!rows[1].every(cell=>/^:?-+:?$/.test(cell)))throw new Error('Folge 24: invalid status table');
  const old=markdownToHtml(source);
  if(research.chapterHtml.split(old).length!==2)throw new Error('Folge 24: status table not unique');
  const table='<div class="akte-table-wrap"><table aria-label="Bestellabgleich, Arbeitsstand 09:12 Uhr"><thead><tr>'+rows[0].map(cell=>'<th scope="col">'+e(cell)+'</th>').join('')+'</tr></thead><tbody>'+rows.slice(2).map(row=>'<tr>'+row.map(cell=>'<td>'+e(cell)+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
  research={...research,chapterHtml:research.chapterHtml.replace(old,table)};
 }
 // Episode 25: three fictional documents retain the approved prose and table contents.
 if(c.id==='bis-weihnachten'){
  const docs=raw.split(/^---\s*$/m).map(s=>s.trim()).filter(s=>s.startsWith('**FOLGENREICH ·'));
  if(docs.length!==3)throw new Error('Folge 25: expected three fictional documents');
  for(const doc of docs){
   const tables=doc.match(/^\|[^\n]+(?:\n\|[^\n]+)+$/gm)||[];
   if(tables.length!==1)throw new Error('Folge 25: expected one table per document');
   const source=tables[0],rows=source.split('\n').map(line=>line.trim().slice(1,-1).split('|').map(cell=>cell.trim()));
   if(rows.length<3||rows.some(row=>row.length!==rows[0].length)||!rows[1].every(cell=>/^:?-+:?$/.test(cell)))throw new Error('Folge 25: invalid table');
   const original=markdownToHtml(doc),oldTable=markdownToHtml(source);
   if(research.chapterHtml.split(original).length!==2||original.split(oldTable).length!==2)throw new Error('Folge 25: document or table not unique');
   const table='<div class="akte-table-wrap"><table><thead><tr>'+rows[0].map(cell=>'<th scope="col">'+e(cell)+'</th>').join('')+'</tr></thead><tbody>'+rows.slice(2).map(row=>'<tr>'+row.map(cell=>'<td>'+e(cell)+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
   const rendered='<section class="roman-dokument roman-akte" aria-label="Fiktive interne Unterlage"><p class="dokument-label">Fiktive interne Unterlage</p>'+original.replace(oldTable,table)+'</section>';
   research={...research,chapterHtml:research.chapterHtml.replace(original,rendered)};
  }
 }
 // Reader exception requested by the author: no academic sources or outbound links
 // for this private-life miniaturе, only a short weekend sign-off.
 if(c.id==='eine-echte-entlastung'){
  if(c.research.status!=='none') throw new Error('Interne Dokumentation braucht Quellenentscheidung none');
  research={...research,notesHtml:'<section class="research-notes" aria-labelledby="internal-doc-title"><p class="eyebrow">Hinter der Geschichte · Fiktive Agenturdokumentation</p><h2 id="internal-doc-title">Weiterführende Informationen</h2><p>Interne Dokumentation – nur für den internen Gebrauch.</p></section>'};
 }
 if(c.id==='platz-eins-und-keiner-kommt'){
  research={...research,notesHtml:research.notesHtml+'<section class="research-notes" aria-labelledby="organic-intranet-link"><p class="eyebrow">Aus der Romanwelt</p><h2 id="organic-intranet-link">Intranet · Organic Visibility &amp; AI Search</h2><p><a href="/intranet/organic-visibility/">Abteilungsbereich und Arbeitsunterlagen</a> · <a href="/intranet/organic-visibility/strategie/">90-Tage-Strategie für Andreas</a></p><p>Öffentliche fiktive Leseansicht; die Unterlagen sind Entwürfe innerhalb der Handlung.</p></section>'};
 }
 if(c.id==='ein-ganz-normaler-donnerstag'){
  research={...research,notesHtml:research.notesHtml+'<section class="research-notes" aria-labelledby="intranet-link"><p class="eyebrow">Aus der Romanwelt</p><h2 id="intranet-link">Intranet der Agentur</h2><p><a href="/intranet/">Intranet öffnen – Leon, nur Lesezugriff</a></p><p><a href="/intranet/365-tage-e-commerce/">365 Tage E-Commerce – Jahresplaner</a></p><p>Öffentliche fiktive Leseansicht eines Romanexperiments, keine tatsächliche Anmeldung.</p></section>'};
 }
 if(c.id==='vorabexemplar'){
  if(c.research.status!=='none')throw new Error('Vorabexemplar uses only internal editorial links');
  research={...research,notesHtml:'<section class="research-notes" aria-labelledby="magazine-links"><p class="eyebrow">Aus der Romanwelt</p><h2 id="magazine-links">Weiterführende Informationen</h2><ul><li><a href="/'+magazineSlug+'">WHITE TRASH &amp; WHITEPAPERS – Dezember-Feature</a></li><li><a href="/'+magazineSlug+'interview/">Das Gespräch mit Martin</a></li></ul><p>Fiktives Magazin und fiktives Interview; die Fachrecherche der Titelgeschichte stützt sich auf reale Quellen.</p></section>'};
 }
 if(c.id==='der-t-rex-effekt'){
  if(c.research.status!=='none') throw new Error('Freitagsmorgen braucht Quellenentscheidung none');
  research={...research,notesHtml:'<section class="weekend-note" aria-label="Wochenendgruß"><p>Wochenende! Offline! Make THE WORLD a BETTER place For CHILDREN!</p></section>'};
 }
 // A static, clearly separated fictional ad replaces the removed kitchen
 // dialogue only in episode 04. The novel prose remains an independent text.
 const adAnchor='<p>Leon nahm drei Pistazien. Der Admin schraubte das Gefäß zu und schlug sein Buch wieder auf.</p>';
 let chapterHtml=c.id==='der-zweite-tab'
  ? (()=>{if(!research.chapterHtml.includes(adAnchor))throw new Error('Admin book-ad placement anchor missing');
     return research.chapterHtml.replace(adAnchor,adAnchor+renderAdminBookAd());})()
  : research.chapterHtml;
 // Explicitly labelled fictional advertising is a separate reader-layer insertion;
 // neither the approved prose nor research markers are rewritten.
 if(c.id==='verfuegbar'){
   const timeAnchor='<p>Noch gut drei Stunden.</p>';
   if(!chapterHtml.includes(timeAnchor))throw new Error('Verfügbar: ad anchor missing');
   const fictionalAd='<aside class="fictional-sla-ad" aria-labelledby="fictional-sla-heading">'+
    '<p class="eyebrow">Anzeige · fiktive Werbung aus der Partnerwelt</p>'+
    '<h2 id="fictional-sla-heading">Vier Stunden. Zwei Uhren.</h2>'+
    '<p>Vier Stunden Reaktionszeit? Das hängt davon ab, welche Uhr läuft. Ein kurzer, erklärender Social-Post einer erfundenen Servicefirma.</p>'+
    '<p><a href="/partnerwelt/share/vier-stunden-zwei-uhren/">Anzeige ansehen und die zwei Uhren vergleichen →</a></p>'+
    '<p class="fictional-ad-note">Fiktive Kampagne aus f0lg3nr31ch. Keine echte Serviceleistung.</p></aside>';
   chapterHtml=chapterHtml.replace(timeAnchor,timeAnchor+fictionalAd);
 }
 const prev=i?'<a href="/roman/'+e(list[i-1].id)+'/">← Vorherige Folge</a>':'';
 const next=i+1<list.length?'<a href="/roman/'+e(list[i+1].id)+'/">Nächste Folge →</a>':'';
 const chapter={'@context':'https://schema.org','@type':'Chapter','@id':abs('roman/'+c.id+'/#chapter'),name:c.title,description:c.description,inLanguage:'de',url:abs('roman/'+c.id+'/'),position:i+1,isPartOf:{'@type':'Book','@id':book['@id'],name:book.name,url:book.url},author:{'@type':'Person',name:config.author_name}};
 const campaign=c.campaign;
 const bridge=(campaign.cocoa_card||campaign.editorial_preview) ? '' : campaign.easter_offer_card
 ? '<aside class="campaign-bridge" aria-label="Fiktives Osterangebot"><p class="eyebrow">Anzeige · Fiktives Osterangebot</p><h2>'+e(campaign.headline)+'</h2><p class="campaign-subline">'+e(campaign.subheadline)+'</p><p>'+e(campaign.promise)+'</p><p class="campaign-disclaimer">Fiktive Agenturkampagne aus dem Roman. Keine bestellbaren Waren.</p></aside>'
 : campaign.magazine_editorial_card
 ? '<aside class="campaign-bridge" aria-label="Fiktive Magazinwerbung"><p class="eyebrow">Anzeige · Fiktives Branchenmagazin</p><h2>'+e(campaign.headline)+'</h2><p class="campaign-subline">'+e(campaign.subheadline)+'</p><p><a href="/'+magazineSlug+'">Dezember-Ausgabe lesen →</a></p><p class="campaign-disclaimer">Fiktive Agenturkampagne aus dem Roman; KI-generiertes Editorial-Vorschaubild.</p></aside>'
 : campaign.christmas_invitation_card
 ? '<aside class="campaign-bridge" aria-label="Fiktive Einladung zur Weihnachtsfeier"><p class="eyebrow">Einladung · Fiktive Agentur · Romanfolge '+(i+1)+'</p>'+
   '<h2>'+e(campaign.headline)+'</h2><p class="campaign-subline">'+e(campaign.subheadline)+'</p>'+
   '<p>'+e(campaign.promise)+'</p><p class="campaign-context">'+e(campaign.context)+'</p>'+
   '<p class="campaign-disclaimer">Fiktive Agenturkampagne aus dem Roman. Diese Einladung ist keine reale Veranstaltung.</p></aside>'
 : campaign.bingo_card
 ? '<aside class="campaign-bridge" aria-label="Fiktive Buzzword-Bingo-Karte"><p class="eyebrow">Anzeige · Fiktive Workshop-Karte · Romanfolge '+(i+1)+'</p>'+
   '<h2>'+e(campaign.headline)+'</h2><p class="campaign-subline">'+e(campaign.subheadline)+'</p>'+
   '<p>'+e(campaign.promise)+'</p><p class="campaign-context">'+e(campaign.context)+'</p>'+
   '<p class="campaign-disclaimer">Fiktive Agenturkampagne aus dem Roman. Die Bingo-Karte ist eine Satire, kein reales Workshop-Angebot.</p></aside>'
 : campaign.event_card
 ? '<aside class="campaign-bridge" aria-label="Fiktive Veranstaltung: Ideen auf Probe"><p class="eyebrow">Anzeige · Fiktive Veranstaltung · Romanfolge '+(i+1)+'</p>'+
   '<h2>'+e(campaign.headline)+'</h2><p class="campaign-subline">'+e(campaign.subheadline)+'</p>'+
   '<p>'+e(campaign.promise)+'</p><p class="campaign-context">'+e(campaign.context)+'</p>'+
   '<p class="campaign-disclaimer">Fiktive Agenturkampagne aus dem Roman: Diese Veranstaltung ist erfunden. Keine Anmeldung und keine Tickets.</p></aside>'
 : campaign.bakery_card
 ? '<aside class="campaign-bridge" aria-label="Fiktive Bäckereianzeige"><p class="eyebrow">Anzeige · Fiktive Bäckerei · Romanfolge '+(i+1)+'</p>'+
   '<h2>'+e(campaign.headline)+'</h2><p class="campaign-subline">'+e(campaign.subheadline)+'</p><p>'+e(campaign.promise)+'</p><p>'+e(campaign.context)+'</p>'+
   '<p class="campaign-disclaimer">Fiktive Agenturkampagne aus dem Roman. Kein echtes Bäckereiangebot, keine bestellbaren Waren.</p></aside>'
 : campaign.chocolate_card
 ? '<aside class="campaign-bridge" aria-label="Fiktive Schokokuchen-Rezeptkarte"><p class="eyebrow">Rezept · Fiktive Karte · Romanfolge '+(i+1)+'</p>'+
   '<h2>'+e(campaign.headline)+'</h2><p class="campaign-subline">'+e(campaign.subheadline)+'</p>'+
   '<p>Für eine Form von etwa 20 cm: 200 g Zartbitterschokolade, 150 g Butter, 140 g Zucker, 3 Eier, 120 g Mehl, 1 TL Backpulver, 1 Prise Salz.</p>'+
   '<p>Backofen auf 175 °C Ober-/Unterhitze vorheizen. Schokolade und Butter vorsichtig schmelzen, kurz abkühlen lassen. Eier und Zucker verrühren, Schokoladenmasse dazugeben, dann Mehl, Backpulver und Salz kurz unterheben. In eine gefettete Form füllen und etwa 25–30 Minuten backen. Stäbchenprobe: Für einen saftigen Kuchen dürfen feuchte Krümel haften, aber kein roher Teig. Vor dem Anschneiden abkühlen lassen.</p>'+
   '<p class="campaign-context">'+e(campaign.context)+'</p>'+
   '<p class="campaign-disclaimer">Fiktive Agenturkampagne aus dem Roman. Das Rezept ist eine begleitende, nicht kommerzielle Leseidee.</p></aside>'
 : campaign.calendar_card
 ? '<aside class="campaign-bridge" aria-label="Fiktive Familienkalenderwerbung"><p class="eyebrow">Anzeige · Fiktiver Familienkalender · Romanfolge '+(i+1)+'</p>'+
   '<h2>'+e(campaign.headline)+'</h2><p class="campaign-subline">'+e(campaign.subheadline)+'</p>'+
   '<p>'+e(campaign.promise)+'</p><p class="campaign-context">'+e(campaign.context)+'</p>'+
   '<p class="campaign-disclaimer">Fiktive Agenturkampagne aus dem Roman. 100 % Rabatt ist ein Scherz – kein echtes Produkt, keine Bestellung, kein Rabattcode.</p></aside>'
 : campaign.streaming_card
 ? '<aside class="campaign-bridge" aria-label="Fiktive Streamingwerbung: prscnm"><p class="eyebrow">Anzeige · Fiktive Streamingkampagne · Romanfolge '+(i+1)+'</p>'+
   '<h2>'+e('prscnm – Es wird wieder spät.')+'</h2><p class="campaign-subline">'+e(campaign.subheadline)+'</p>'+
   '<p>'+e(campaign.promise)+'</p><p class="campaign-context">'+e(campaign.context)+'</p>'+
   '<p><a href="/partnerwelt/prscnm/">Fiktiven Streamingkanal prscnm entdecken →</a></p>'+
   '<p class="campaign-disclaimer">Fiktive Agenturkampagne aus dem Roman – der Kanal, die Serien und die Angebote sind erfunden; es gibt keine Abos.</p></aside>'
 : campaign.recipe_card
 ? '<aside class="campaign-bridge" aria-label="Rezept aus der fiktiven Admin-Küche"><p class="eyebrow">Aus der fiktiven Admin-Küche · Romanfolge '+(i+1)+'</p>'+
 '<h2>'+e(campaign.headline)+'</h2><p class="campaign-subline">'+e(campaign.subheadline)+'</p>'+
 '<p>'+e(campaign.promise)+'</p><p class="campaign-context">'+e(campaign.context)+'</p>'+
 '<p class="campaign-disclaimer">Fiktives Rezeptmotiv aus dem Agenturroman. Die Agentur und der Admin sind erfunden.</p></aside>'
 : '<aside class="campaign-bridge" aria-label="Fiktive Agenturkommunikation"><p class="eyebrow">Aus der fiktiven Agentur · '+e(campaign.category)+'</p>'+
 '<h2>'+e(campaign.headline)+'</h2><p class="campaign-subline">'+e(campaign.subheadline)+'</p>'+
 '<p>'+e(campaign.promise)+'</p><p class="campaign-context">'+e(campaign.context)+'</p>'+
 '<p class="campaign-disclaimer">Fiktive Agenturkampagne aus dem Roman – keine echte Stellenanzeige und kein buchbares Dienstleistungsangebot.</p></aside>';
 const travelAd=c.id==='die-kleine-delle'
  ? '<aside class="fictional-travel-ad" aria-label="Fiktive Last-Minute-Reiseanzeige nach China">'+
    '<p class="eyebrow">Anzeige · Fiktives Reisebüro</p>'+
    '<p class="travel-brand">FERNWEHFORMULAR</p>'+
    '<h2>Last Minute. China.</h2>'+
    '<p class="travel-kicker">Morgen woanders.</p>'+
    '<p>Großstädte, Landschaften und ein ganz anderer Alltag. Manchmal beginnt die Reise mit einem freien Termin im Kalender.</p>'+
    '<p class="campaign-disclaimer">Fiktive Reisebüroanzeige aus f0lg3nr31ch. Kein reales Reiseangebot, keine verfügbaren Flüge oder Buchungsmöglichkeit.</p></aside>'
  : '';
 const body='<article class="reader" id="romantext" lang="de" aria-labelledby="chapter-title">'+
 '<header class="chapter-heading"><p class="meta">Folge '+(i+1)+' · Roman</p><h1 id="chapter-title">'+e(c.title)+'</h1></header>'+
 '<div class="chapter-text">'+chapterHtml+'</div></article>'+
 '<nav class="pager" aria-label="Folgen-Navigation">'+prev+next+'</nav>'+research.notesHtml+
 (c.id==='bin-schon-unterwegs'?'<section class="research-notes" aria-labelledby="author-stance-link"><p class="eyebrow">Außerhalb der Romanwelt</p><h2 id="author-stance-link">Persönliche Haltung des Projektinitiators</h2><p><a href="/experiment/#persoenliche-haltung">Warum ich Folgenreich mit KI weiterführe – Benjamin Lam</a></p></section>':'')+
 (['bin-schon-unterwegs','wuerden-wir-uns-noch-einstellen'].includes(c.id)?'<section class="research-notes" aria-labelledby="unpassend-link"><p class="eyebrow">Aus der Romanwelt</p><h2 id="unpassend-link">Weiterführende Links</h2><p><a href="/zwischen/unpassend/">Unpassend. – Eine sich verändernde Arbeitswelt</a></p></section>':'')+
 (c.id==='auch-ohne-mich'?'<section class="research-notes" aria-labelledby="nora-links"><p class="eyebrow">Aus der Romanwelt</p><h2 id="nora-links">Weiterführende Links</h2><p>Noras Beratungsangebot ist fiktiv. Der Arbeitsvertrag ist als reales Lernwerkzeug in einer Testversion verfügbar.</p><ul><li><a href="/partnerwelt/arbeitsprobe-ki/">ARBEITSPROBE / KI – Noras Website</a></li><li><a href="/partnerwelt/arbeitsprobe-ki/angebot/">Das fiktive Beratungsangebot</a></li><li><a href="/partnerwelt/arbeitsprobe-ki/werkzeuge/arbeitsvertrag/">Den Arbeitsvertrag ausprobieren</a></li><li><a href="/partnerwelt/arbeitsprobe-ki/beispiele/kundenservice/">Das Kundenservice-Beispiel</a></li></ul></section>':'')+
 (c.id==='das-haus-hinterm-deich'?'<section class="research-notes" aria-labelledby="ferienhaus-link"><p class="eyebrow">Aus der Romanwelt · Medienkompetenz</p><h2 id="ferienhaus-link">Das fiktive Ferienhaus</h2><p>Eine erfundene Unterkunft mit realen Hinweisen zur Betrugsprävention. Keine Buchung und kein reales Angebot.</p><p><a href="/partnerwelt/ferienhaus-hinterm-deich/">Onepager und Scam-Checkliste öffnen</a> · <a href="/partnerwelt/share/achtung-scam-ferienhaus/">Fiktiver Threads-Warnpost</a></p></section>':'')+
 (c.id==='wir-sind-live'?'<section class="research-notes" aria-labelledby="klingelkeller-link"><p class="eyebrow">Aus der Romanwelt · November 2000</p><h2 id="klingelkeller-link">Wir brauchen noch eine Seite.</h2><p>Die fiktive Website aus der Geschichte ist erhalten geblieben. Probiere eigene Pixelbilder, monophone Klingeltöne und eine kostenlose Bestellsimulation aus.</p><p><a href="/partnerwelt/klingelkeller/">Klingelkeller – Website besuchen</a></p></section>':'')+
 ((bridge||travelAd)?'<div class="afterword" aria-label="Hintergründe zur Folge">'+bridge+travelAd+'</div>':'');
 output('roman/'+c.id+'/index.html',page({title:campaign.seo_title,description:campaign.seo_description,ogTitle:campaign.social_title,ogDescription:campaign.social_description,ogImage:campaign.image,ogAlt:campaign.image_alt,slug:'roman/'+c.id+'/',type:'chapter',indexApprovedChapter:c.status==='approved',body,schema:chapter}));
}
// An unnumbered literary side path, separate from the chapter manifest and feed.
const unpassendText=readFileSync(path.join(root,'content/zwischen/unpassend.md'),'utf8');
output('zwischen/unpassend/index.html',page({title:'Unpassend.',description:'Eine Frau liest im Dezember Stellenanzeigen. Eine literarische Miniatur.',slug:'zwischen/unpassend/',body:'<article class="reader" id="romantext" lang="de" aria-labelledby="unpassend-title"><header class="chapter-heading"><h1 id="unpassend-title">Unpassend.</h1></header><div class="chapter-text">'+markdownToHtml(unpassendText)+'</div></article><nav class="pager" aria-label="Verbundene Folgen"><a href="/roman/bin-schon-unterwegs/#unpassend-link">Bin schon unterwegs.</a><a href="/roman/wuerden-wir-uns-noch-einstellen/#unpassend-link">Würden wir uns noch einstellen?</a></nav><section class="research-notes" aria-labelledby="kathrin-feed-link"><p class="eyebrow">Nicht mehr im System</p><h2 id="kathrin-feed-link">Kathrins Feed</h2><p><a href="/infinity-scroll/">Infinity Scroll – Die Welt dreht sich weiter.</a></p></section>'}));
// Public editorial hub: reliable entry point from the reader, not a new fictional offer.
const magazineEntries=publications.filter(p=>p.slug.startsWith('magazin/')&&p.slug!=='magazin/');
const magazineItems='<ul class="list">'+magazineEntries.map(p=>'<li><a href="/'+e(p.slug)+'">'+e(p.title)+'</a><small>'+e(p.description)+'</small></li>').join('')+'</ul>';
output('magazin/index.html',page({title:'Magazin',slug:'magazin/',description:'WHITE TRASH & WHITEPAPERS – recherchierte Analysen, Essays und klar gekennzeichnete fiktive Interviews aus Folgenreich.',body:'<section class="hero"><p class="eyebrow">Redaktion · WHITE TRASH &amp; WHITEPAPERS</p><h1>Magazin</h1><p>Ein fiktives Branchenmagazin mit recherchierten Fachtexten, redaktionellen Essays und erfundenen Gesprächen. Reale Quellen und Fiktion bleiben redaktionell getrennt.</p></section><section><h2>Alle Beiträge</h2>'+magazineItems+'</section>',schema:{'@context':'https://schema.org','@type':'CollectionPage','@id':abs('magazin/#collection'),url:abs('magazin/'),name:'WHITE TRASH & WHITEPAPERS – Magazin',inLanguage:'de'}}));
const personalStance=readFileSync(path.join(root,'content/about/persoenliche-haltung.md'),'utf8').replace(/^# [^\n]+\n+/, '');
const stanceHtml='<section class="prose" id="persoenliche-haltung" aria-labelledby="haltung-title"><h2 id="haltung-title">Warum ich Folgenreich mit KI weiterführe</h2>'+markdownToHtml(personalStance)+'<p>Benjamin Lam</p></section>';
for(const [slug,title,body] of [['experiment','Über das Experiment',about+stanceHtml],['impressum','Impressum',imprint],['datenschutz','Datenschutz',privacy],['lizenz','Lizenz und Urheberschaft',license]]){
 output(slug+'/index.html',page({title,slug:slug+'/',body}));
}
// Fictional read-only cloud intranet; generated from the versioned planner.
const intranetPlanner=readJson('public/intranet/365-tage-e-commerce/jahresplaner.json');
const intranetMarkdown=readFileSync(path.join(root,'public/intranet/365-tage-e-commerce/jahresplaner.md'),'utf8');
for(const [file,html] of Object.entries(renderIntranet({site,planner:intranetPlanner,markdown:intranetMarkdown}))) output(file,html);
output('intranet/365-tage-e-commerce/jahresplaner.txt',intranetMarkdown);
output('intranet/llms.txt',renderIntranetTextIndex({site,planner:intranetPlanner,markdown:intranetMarkdown}));
// Add the third article to the existing December issue, reusing its editorial styling.
const featurePath=path.join(dist,magazineSlug,'index.html');
const interviewPath=path.join(dist,magazineSlug,'interview','index.html');
const feature=readFileSync(featurePath,'utf8');
const interview=readFileSync(interviewPath,'utf8');
const editorialCss=feature.match(/<style>([\s\S]*?)<\/style>/)?.[1];
if(!editorialCss||!feature.includes('<a href="interview/">Gründerinterview</a>')||!interview.includes('<a href="./" aria-current="page">Das Gespräch</a>'))throw Error('December issue navigation or styling missing');
const articleLink='<a href="/'+contextArticleSlug+'">KI-lesbar. Aber liest die KI auch?</a>';
const rdmLink='<a href="/'+rdmSlug+'">Wem gehört die gewonnene Zeit?</a>';
const dossierLink='<a href="/'+dossierSlug+'">Das Web nach dem Klick.</a>';
const essayLink='<a href="/'+essaySlug+'">Die Zukunft ist bereits verkauft.</a>';
const columnLink='<a href="/'+columnSlug+'">Erfolgreich abhängig.</a>';
const columnCard='<aside class="shell" aria-label="Gastkolumne in dieser Ausgabe"><div class="data"><p class="label">Schlusskolumne · blame76</p><h2>'+columnLink+'</h2><p>'+escapeHtml(columnDescription)+'</p></div></aside>';
const essayCard='<aside class="shell" aria-label="Essay in dieser Ausgabe"><div class="data"><p class="label">In dieser Ausgabe · Essay</p><h2>'+essayLink+'</h2><p>Über das Geschäftsmodell der KI-Verunsicherung und den Montag nach dem Workshop.</p></div></aside>';
const dossierCard='<aside class="shell" aria-label="Dossier in dieser Ausgabe"><div class="data"><p class="label">In dieser Ausgabe · Dossier / SEO 2027</p><h2>'+dossierLink+'</h2><p>SpamBrain, KI-Suche, GEO, agentenfähige Shops und die Zukunft des Lesens.</p></div></aside>';
const rdmCard='<aside class="shell" aria-label="RDM-Interview in dieser Ausgabe"><div class="data"><p class="label">In dieser Ausgabe · Fiktives Interview</p><h2>'+rdmLink+'</h2><p>Holger, Geschäftsführer von Rapid Digital Marketing (RDM), über KI, Wirtschaftlichkeit und Arbeitszeit.</p></div></aside>';
const editionCard='<aside class="shell" aria-label="Weiterer Fachartikel in dieser Ausgabe"><div class="data"><p class="label">In dieser Ausgabe · Fachartikel</p><h2>'+articleLink+'</h2><p>Über die Grenzen von SEO, GEO und maschineller Kontextverifizierung. Eigenständige Fachrecherche und ein methodischer Prüfansatz.</p></div></aside>';
writeFileSync(featurePath,feature.replace('<a href="interview/">Gründerinterview</a>','<a href="interview/">Gründerinterview</a>'+articleLink+rdmLink+dossierLink+essayLink+columnLink).replace('</nav></div></header>','</nav></div></header>'+editionCard+rdmCard+dossierCard+essayCard+columnCard),'utf8');
writeFileSync(interviewPath,interview.replace('<a href="./" aria-current="page">Das Gespräch</a>','<a href="./" aria-current="page">Das Gespräch</a>'+articleLink+rdmLink+dossierLink+essayLink+columnLink),'utf8');
output(contextArticleSlug+'index.html',renderContextArticle({markdown:readFileSync(path.join(root,'content/magazine/2026-12/ki-lesbar.md'),'utf8'),stylesheet:editorialCss,site}));
output(contextArticleSlug+'share-preview.png',renderCampaignImage({position:1,campaign:{accent:'#E8FF00',context_editorial_card:true}}));
output(rdmSlug+'index.html',renderRdmInterview({markdown:readFileSync(path.join(root,'content/magazine/2026-12/wem-gehoert-die-gewonnene-zeit.md'),'utf8'),stylesheet:editorialCss,site}));
output(dossierSlug+'index.html',renderDossier({markdown:readFileSync(path.join(root,'content/magazine/2026-12/das-web-nach-dem-klick.md'),'utf8'),stylesheet:editorialCss,site}));
output(dossierSlug+'share-preview.png',renderCampaignImage({position:1,campaign:{accent:'#E8FF00',seo_dossier_card:true}}));
output(essaySlug+'index.html',renderEssay({markdown:readFileSync(path.join(root,'content/magazine/2026-12/die-zukunft-ist-bereits-verkauft.md'),'utf8'),stylesheet:editorialCss,site}));
output(essaySlug+'share-preview.png',renderCampaignImage({position:1,campaign:{accent:'#E8FF00',ki_beratung_essay_card:true}}));
output(columnSlug+'index.html',renderColumn({markdown:readFileSync(path.join(root,'content/magazine/2026-12/erfolgreich-abhaengig.md'),'utf8'),stylesheet:editorialCss,site}));
installEditorialAsset('bundles/magazin-2026-12-blame76-share.jpg.base64',columnSlug+'share-preview.jpg','47c6aa721aa39c9ecb9a91b88794f3b2426dde4403f1944ce0dc292077b1da3b');
// Stand-alone, unnumbered fiction feed; deliberately excluded from discovery.
output(infinitySlug+'index.html',renderInfinityFeed(readJson('content/infinity-scroll/feed.json'),site));
// Synchronize canonical and robots policy for all output, including static sub-sites.
synchronizePublications(dist,site,publications);
const indexable=publications.filter(p=>p.index);
if(indexable.length){
 output('sitemap.xml',renderSitemap(site,publications));
}
output('partnerwelt/sitemap.xml',renderSitemap(site,publications.filter(p=>p.slug.startsWith('partnerwelt/'))));
if(hasFeed)output('feed.xml',renderPublicationFeed(site,config,publications));
output('robots.txt','User-agent: *\nAllow: /\n'+(indexable.length?'Sitemap: '+abs('sitemap.xml')+'\n':''));
output('llms.txt',renderLlmsTxt({site,config,chapters:list,ready,publicIndexReady,chapterIndexReady,entries:publications}));
output('.well-known/ard.json',renderArdManifest());
output('.well-known/ai-catalog.json',renderLegacyAiCatalog());
output('404.html',renderNotFound());
// Enforce the single share motif across every registered spin-off page, including future chapters.
if(site){
 const tags=renderSpinOffImageMeta(site);
 if(!readFileSync(path.join(dist,spinOffShare.path)).length)throw Error('Missing spin-off share image');
 for(const p of publications.filter(p=>isSpinOffSlug(p.slug))){
  const html=readFileSync(path.join(dist,p.slug,'index.html'),'utf8');
  if(!html.includes(tags))throw Error('Spin-off share preview mismatch: '+p.slug);
 }
}
const audit=auditPublications(dist,site,publications);
console.log('SEO/GEO build audit: '+JSON.stringify(audit));
console.log('Pages build finished: '+list.length+' chapters; approved chapter indexing '+(ready || chapterIndexReady?'ENABLED':'DISABLED')+'; full release '+(ready?'ENABLED':'PENDING')+'; URL '+(site||'not set'));
