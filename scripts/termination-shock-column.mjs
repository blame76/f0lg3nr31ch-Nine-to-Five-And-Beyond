import {escapeHtml as e,escapeMeta as em} from './lib.mjs';
export const columnSlug='magazin/white-trash-whitepapers/2026-12/erfolgreich-abhaengig/';
export const columnDescription="Was, wenn KI nicht scheitert, sondern so erfolgreich wird, dass Unternehmen ihre Fähigkeit zum Rückzug verlieren? Gastkolumne von blame76 über Effizienz, Abhängigkeit und verlorene Reserven.";
const safeId=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const inline=s=>e(s).replace(/\[([^\]]+)\]\((https:\/\/[^\s<>"']+|\/[a-z0-9/-]+|(?:material\/[a-z0-9./-]+|methodenblatt\.md))\)/g,'<a href="$2">$1</a>').replace(/\*\*([^*]+)\*\*/g,'<strong>$1</strong>').replace(/\*([^*]+)\*/g,'<em>$1</em>').replace(/\[(\d+)\]/g,'<a class="ref" href="#q$1" aria-label="Quelle $1">[$1]</a>');
function renderBlocks(md){
 const lines=md.trim().split(/\r?\n/);let i=0,out='',sourceMode=false;
 const cells=l=>l.trim().slice(1,-1).split('|').map(s=>s.trim());
 while(i<lines.length){
  const s=lines[i].trim();
  if(!s){i++;continue;}
  if(s==='---'){out+='<hr>';i++;continue;}
  if(s.startsWith('### ')){out+='<h3 class="subhed">'+inline(s.slice(4))+'</h3>';i++;continue;}
  if(s.startsWith('|')&&/^\|\s*---/.test(lines[i+1]||'')){
   const head=cells(s);i+=2;let rows='';
   while(lines[i]?.startsWith('|')){const r=cells(lines[i++]);if(r.length!==head.length)throw Error('Article table width mismatch');rows+='<tr><th scope="row">'+inline(r[0])+'</th>'+r.slice(1).map(v=>'<td>'+inline(v)+'</td>').join('')+'</tr>';}
   out+='<div class="tablewrap" tabindex="0" role="region" aria-label="Tabelle: '+e(head[0])+'"><table class="model cv-table"><thead><tr>'+head.map(v=>'<th scope="col">'+inline(v)+'</th>').join('')+'</tr></thead><tbody>'+rows+'</tbody></table></div>';continue;
  }
  if(s.startsWith('>')){let paras=[],p=[];while(lines[i]?.startsWith('>')){const v=lines[i++].slice(1).trim();if(!v){if(p.length)paras.push(p.join(' '));p=[];}else p.push(v);}if(p.length)paras.push(p.join(' '));out+='<blockquote class="data prompt">'+paras.map(v=>'<p>'+inline(v)+'</p>').join('')+'</blockquote>';continue;}
  if(s.startsWith('- ')){out+='<ul>';while(lines[i]?.startsWith('- '))out+='<li>'+inline(lines[i++].slice(2))+'</li>';out+='</ul>';continue;}
  const source=s.match(/^\[(\d+)\]\s+(.+)$/);
  if(source){out+='<p id="q'+source[1]+'"><strong>['+source[1]+']</strong> '+inline(source[2])+'</p>';i++;continue;}
  let p=[s];i++;while(lines[i]?.trim()&&!/^(?:### |\||>|- |\[\d+\]\s)/.test(lines[i]))p.push(lines[i++].trim());
  out+='<p>'+inline(p.join(' '))+'</p>';
 }
 return out;
}

export function renderColumn({markdown,stylesheet,site}){
 const [top,...parts]=markdown.trim().split(/(?=^## )/m);
 const [heading,deck,byline,...intro]=top.trim().split(/\n\s*\n/);
 const title=heading.replace(/^# /,'');
 const sections=parts.map(p=>{const nl=p.indexOf('\n');const h=p.slice(3,nl).trim();return {h,id:safeId(h),body:p.slice(nl+1),sources:h.startsWith('Quellen')};});
 if(title!=='Erfolgreich abhängig.'||sections.length!==6||!sections.at(-1).sources||/Redaktionsstatus|Redaktionsnotiz/.test(markdown))throw Error('Incorrect column manuscript');
 const main=sections.map(s=>'<section id="'+s.id+'" class="'+(s.sources?'sources':'sec')+'" aria-labelledby="'+s.id+'-title"><h2 id="'+s.id+'-title">'+e(s.h)+'</h2>'+renderBlocks(s.body)+'</section>').join('');
 const toc='<ol>'+sections.map(s=>'<li><a href="#'+s.id+'">'+e(s.h)+'</a></li>').join('')+'</ol>';
 const url=site.replace(/\/$/,'')+'/'+columnSlug,image=url+'share-preview.jpg';
 const alt='blame76, fiktionalisierte Cameo-Rolle: KI-bearbeitetes Autorenporträt nach einem Foto von Benjamin Lam.';
 const extra='.column-author{margin:0 0 24px}.column-author img{width:100%;height:auto;display:block}.column-author figcaption{font-size:12px;line-height:1.4;margin-top:8px}.column-author img{border:1px solid var(--ink)}.cv-table th,.cv-table td{min-width:105px;overflow-wrap:normal}.cv-table th:first-child{min-width:145px}.tablewrap:focus-visible{outline:3px solid #786400;outline-offset:3px}.hero h1{font-size:clamp(39px,8vw,96px);overflow-wrap:anywhere}.sources p{overflow-wrap:anywhere}@media(max-width:880px){.column-author{max-width:420px}}@media print{.tablewrap{overflow:visible}.cv-table th,.cv-table td{min-width:0}}';
 return '<!doctype html><html lang="de"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>'+e(title)+' | WHITE TRASH &amp; WHITEPAPERS</title><meta name="description" content="'+em(columnDescription)+'"><meta property="og:type" content="article"><meta property="og:locale" content="de_DE"><meta property="og:site_name" content="WHITE TRASH &amp; WHITEPAPERS"><meta property="og:title" content="'+em(title)+'"><meta property="og:description" content="'+em(columnDescription)+'"><meta property="og:url" content="'+em(url)+'"><meta property="og:image" content="'+em(image)+'"><meta property="og:image:type" content="image/jpeg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="'+em(alt)+'"><meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="'+em(title)+'"><meta name="twitter:description" content="'+em(columnDescription)+'"><meta name="twitter:image" content="'+em(image)+'"><meta name="twitter:image:alt" content="'+em(alt)+'"><style>'+stylesheet+extra+'</style></head><body><a class="skip" href="#artikel">Zum Artikel</a><header><div class="top"><div class="shell"><span>Ein fiktives Branchenmagazin aus Folgenreich</span><span class="draft">Dezember 2026 · Gastkolumne</span></div></div><div class="shell"><div class="masthead"><div class="mastline"><div class="mast">WHITE TRASH <span>&amp;</span><br>WHITEPAPERS</div><div class="issue">12 / 2026<br>THE 2027 ISSUE</div></div><div class="strap">Business. Technology. People. Consequences.</div></div><nav class="nav" aria-label="Ausgabe"><a href="../">Titelgeschichte</a><a href="../die-zukunft-ist-bereits-verkauft/">Essay</a><a href="./" aria-current="page">Gastkolumne</a><a href="/magazin/">Magazinübersicht</a></nav></div></header><main class="shell" id="artikel"><article><header class="hero"><span class="kicker">Gastkolumne / Wirtschaft &amp; Technologie</span><h1>'+e(title)+'</h1><p class="deck">'+inline(deck.replace(/^\*|\*$/g,''))+'</p><div class="meta">'+e(byline)+'</div></header><div class="layout"><div class="bodycopy">'+renderBlocks(intro.join('\n\n'))+main+'</div><aside class="aside" aria-label="Autor und Inhaltsverzeichnis"><figure class="column-author"><img src="share-preview.jpg" width="1200" height="630" alt="'+em(alt)+'"><figcaption>blame76 · Gastautor (Cameo) · KI-bearbeitetes Porträt auf Fotobasis</figcaption></figure><nav aria-label="Inhaltsverzeichnis"><h2>In dieser Kolumne</h2>'+toc+'</nav></aside></div></article></main><footer class="shell foot">WHITE TRASH &amp; WHITEPAPERS · Fiktives Magazin aus <a href="/">Folgenreich</a> · <a href="/magazin/">Alle Beiträge</a> · <a href="/experiment/">Über das Experiment</a> · <a href="/impressum/">Impressum</a> · <a href="/datenschutz/">Datenschutz</a></footer></body></html>';
}
