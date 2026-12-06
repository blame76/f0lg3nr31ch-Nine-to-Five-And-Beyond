import {escapeHtml as e,escapeMeta as em} from './lib.mjs';
export const dossierSlug='magazin/white-trash-whitepapers/2026-12/das-web-nach-dem-klick/';
const inline=s=>e(s).replace(/\[([^\]]+)\]\((https:\/\/[^\s<>"']+|\/[a-z0-9/-]+)\)/g,'<a href="$2">$1</a>').replace(/\*\*([^*]+)\*\*/g,'<strong>$1</strong>').replace(/\[(\d+)\]/g,'<a class="ref" href="#q$1" aria-label="Quelle $1">[$1]</a>');
export function renderDossier({markdown,stylesheet,site}){
 const [top,...parts]=markdown.trim().split(/(?=^## )/m);
 const [heading,deck,byline,...intro]=top.trim().split(/\n\s*\n/);
 const title=heading.replace(/^# /,'');
 const sections=parts.map((p,i)=>{const nl=p.indexOf('\n');return {heading:p.slice(3,nl),body:p.slice(nl+1),id:'abschnitt-'+(i+1)}});
 if(sections.length!==6)throw Error('Incomplete SEO dossier');
 function blocks(md){
  const lines=md.trim().split(/\r?\n/);let i=0,html='';
  const cells=s=>s.trim().slice(1,-1).split('|').map(v=>v.trim());
  while(i<lines.length){
   const s=lines[i].trim();if(!s){i++;continue;}
   if(s.startsWith('### ')){html+='<h3 class="subhed">'+inline(s.slice(4))+'</h3>';i++;continue;}
   if(s.startsWith('|')&&/^\|\s*---/.test(lines[i+1]||'')){
    const h=cells(s);i+=2;let rows='';
    while(lines[i]?.startsWith('|')){const r=cells(lines[i++]);if(r.length!==h.length)throw Error('Dossier table width mismatch');rows+='<tr><th scope="row">'+inline(r[0])+'</th>'+r.slice(1).map(v=>'<td>'+inline(v)+'</td>').join('')+'</tr>';}
    html+='<div class="tablewrap" tabindex="0" role="region" aria-label="Vergleichstabelle"><table class="model dossier-table"><thead><tr>'+h.map(v=>'<th scope="col">'+inline(v)+'</th>').join('')+'</tr></thead><tbody>'+rows+'</tbody></table></div>';continue;
   }
   if(s.startsWith('- ')){html+='<ul>';while(lines[i]?.startsWith('- '))html+='<li>'+inline(lines[i++].slice(2))+'</li>';html+='</ul>';continue;}
   const source=s.match(/^\[(\d+)\]\s+(.+)$/);
   if(source){html+='<p id="q'+source[1]+'"><strong>['+source[1]+']</strong> '+inline(source[2])+'</p>';i++;continue;}
   let para=[s];i++;while(lines[i]?.trim()&&!/^(?:### |\||- |\[\d+\]\s)/.test(lines[i]))para.push(lines[i++].trim());
   html+='<p>'+inline(para.join(' '))+'</p>';
  }
  return html;
 }
 const main=sections.map((s,i)=>'<section id="'+s.id+'" class="'+(i===5?'sources':'sec')+'" aria-labelledby="'+s.id+'-title"><h2 id="'+s.id+'-title">'+e(s.heading)+'</h2>'+blocks(s.body)+'</section>').join('');
 const toc='<ol>'+sections.map(s=>'<li><a href="#'+s.id+'">'+e(s.heading)+'</a></li>').join('')+'</ol>';
 const url=site.replace(/\/$/,'')+'/'+dossierSlug, image=url+'share-preview.png';
 const description='Wer finanziert die nächste Recherche, wenn KI-Antworten den Klick ersetzen? Fünf Kapitel über SEO, GEO und das Web der Agenten.';
 const alt='Magazinmotiv: Das Web nach dem Klick. Klassische Suchergebnisse werden zu einer einzigen KI-Antwort. Schwarz, Papierweiß und Neongelb.';
 const css=stylesheet+'\n.dossier-table th,.dossier-table td{text-align:left;min-width:100px;overflow-wrap:normal}.dossier-table tbody tr:last-child{font-weight:normal}.bodycopy a{overflow-wrap:anywhere}.bodycopy li{margin-bottom:.55em}.bodycopy :focus-visible,.nav :focus-visible{outline:3px solid #665600;outline-offset:3px}.dossier-table th:first-child{min-width:125px}';
 return '<!doctype html><html lang="de"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>'+e(title)+' | WHITE TRASH &amp; WHITEPAPERS</title><meta name="description" content="'+em(description)+'"><meta property="og:type" content="article"><meta property="og:locale" content="de_DE"><meta property="og:site_name" content="WHITE TRASH &amp; WHITEPAPERS"><meta property="og:title" content="'+em(title)+'"><meta property="og:description" content="'+em(description)+'"><meta property="og:url" content="'+em(url)+'"><meta property="og:image" content="'+em(image)+'"><meta property="og:image:type" content="image/png"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="'+em(alt)+'"><meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="'+em(title)+'"><meta name="twitter:description" content="'+em(description)+'"><meta name="twitter:image" content="'+em(image)+'"><meta name="twitter:image:alt" content="'+em(alt)+'"><style>'+css+'</style></head><body><a class="skip" href="#artikel">Zum Artikel</a><header><div class="top"><div class="shell"><span>Ein fiktives Branchenmagazin aus Folgenreich</span><span class="draft">Dezember 2026 · Ausblick</span></div></div><div class="shell"><div class="masthead"><div class="mastline"><div class="mast">WHITE TRASH <span>&amp;</span><br>WHITEPAPERS</div><div class="issue">12 / 2026<br>THE 2027 ISSUE</div></div><div class="strap">Business. Technology. People. Consequences.</div></div><nav class="nav" aria-label="Magazin"><a href="/magazin/">Magazinübersicht</a><a href="../">Titelgeschichte</a><a href="../ki-lesbar/">KI-lesbar</a><a href="./" aria-current="page">Dossier</a></nav></div></header><main class="shell" id="artikel"><article><header class="hero"><span class="kicker">Dossier / SEO 2027</span><h1>Das Web <span>nach dem Klick.</span></h1><p class="deck">'+e(deck)+'</p><div class="meta">'+e(byline)+'</div></header><div class="layout"><div class="bodycopy">'+blocks(intro.join('\n\n'))+main+'</div><aside class="aside"><nav aria-label="Inhaltsverzeichnis"><h2>In diesem Dossier</h2>'+toc+'</nav></aside></div></article></main><footer class="shell foot"><p>Fiktives Magazin aus <a href="/">Folgenreich</a> · <a href="/magazin/">Alle Beiträge</a> · <a href="/impressum/">Impressum</a> · <a href="/datenschutz/">Datenschutz</a></p></footer></body></html>';
}
