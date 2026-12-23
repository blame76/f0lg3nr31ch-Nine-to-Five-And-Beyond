// Infinity Scroll is a literary feed; no accounts, network calls or user-submitted content.
import {escapeHtml,escapeMeta,absoluteUrl,normUrl} from './lib.mjs';
import {renderSpinOffImageMeta} from './spin-off-share.mjs';
export const infinitySlug='infinity-scroll/';
const ID=/^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const AVATAR=/^[a-z0-9]+(?:-[a-z0-9]+)*\.webp$/;
const HANDLE=/^[a-z0-9._]{1,40}$/;
const TIME=/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:Z|[+-]\d{2}:\d{2})$/;
const colors=new Set(['clay','moss','violet','gold','blue']);
const validText=(x,max)=>typeof x==='string' && x.trim().length>0 && x.length<=max;
const validTime=x=>typeof x==='string' && TIME.test(x) && Number.isFinite(Date.parse(x));
const own=(o,k)=>Object.hasOwn(o,k);
export function validateInfinityFeed(feed){
 const issues=[];
 if(!feed || feed.schemaVersion!==1 || !feed.authors || Array.isArray(feed.authors) || typeof feed.authors!=='object' || !Array.isArray(feed.posts))return ['Invalid Infinity Scroll schema'];
 const ids=new Set(),handles=new Set();
 for(const [id,a] of Object.entries(feed.authors)){
  if(!ID.test(id)||!a||!validText(a.name,60)||typeof a.handle!=='string'||!HANDLE.test(a.handle)||!colors.has(a.color))issues.push('Invalid author: '+id);
  else if(handles.has(a.handle))issues.push('Duplicate handle: '+a.handle);
  else handles.add(a.handle);
  if(a?.avatar!==undefined && (typeof a.avatar!=='string'||!AVATAR.test(a.avatar)))issues.push('Invalid avatar: '+id);
  if(a?.avatarPosition!==undefined && (!a.avatar||!['top','center'].includes(a.avatarPosition)))issues.push('Invalid avatar position: '+id);
 }
 if(!own(feed.authors,feed.viewpoint))issues.push('Unknown viewpoint');
 const validateEntry=(entry,label)=>{
  if(!entry||typeof entry!=='object'){issues.push('Invalid '+label);return false;}
  if(typeof entry.id!=='string'||!ID.test(entry.id)||ids.has(entry.id))issues.push('Invalid or duplicate ID: '+entry.id);
  else ids.add(entry.id);
  if(!own(feed.authors,entry.author))issues.push('Unknown author: '+entry.id);
  if(!validTime(entry.publishedAt))issues.push('Invalid time: '+entry.id);
  if(!validText(entry.text,1500))issues.push('Invalid text: '+entry.id);
  return true;
 };
 for(const post of feed.posts){
  if(!validateEntry(post,'post'))continue;
  if(!Array.isArray(post.comments)){issues.push('Missing comments array: '+post.id);continue;}
  const local=new Map();
  for(const item of post.comments){
   if(!validateEntry(item,'comment'))continue;
   if(Date.parse(item.publishedAt)<Date.parse(post.publishedAt))issues.push('Comment before post: '+item.id);
   local.set(item.id,item);
  }
  for(const item of local.values()){
   if(item.replyTo!==undefined){
    const target=local.get(item.replyTo);
    if(!target||target.id===item.id||Date.parse(target.publishedAt)>=Date.parse(item.publishedAt))issues.push('Reply must refer to an earlier comment on the same post: '+item.id);
   }
  }
 }
 return issues;
}
const fmt=new Intl.DateTimeFormat('de-DE',{timeZone:'Europe/Berlin',day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'});
const initials=name=>name.trim().split(/\s+/).slice(0,2).map(s=>Array.from(s)[0]??'').join('').toLocaleUpperCase('de');
const timeOrder=(a,b)=>Date.parse(a.publishedAt)-Date.parse(b.publishedAt)||a.id.localeCompare(b.id,'de');
const E=escapeHtml;
function timestamp(entry){return '<time datetime="'+E(entry.publishedAt)+'">'+E(fmt.format(new Date(entry.publishedAt)))+'</time>';}
function avatarMarkup(author){
 if(!author.avatar)return '<span class="avatar tone-'+author.color+'" aria-hidden="true">'+E(initials(author.name))+'</span>';
 return '<img class="avatar avatar-photo tone-'+author.color+(author.avatarPosition==='top'?' avatar-top':'')+'" src="/infinity-scroll/avatars/'+E(author.avatar)+'" alt="" width="42" height="42" decoding="async">';
}
function authorHeader(entry,author,anchor){
 return '<div class="post-by">'+avatarMarkup(author)+'<div class="byline"><span class="name">'+E(author.name)+'</span><span class="handle">@'+E(author.handle)+'</span></div><div class="post-meta">'+timestamp(entry)+'<a href="#'+anchor+'" class="permalink" aria-label="Direktlink zu diesem Beitrag">#</a></div></div>';
}
export function renderInfinityFeed(feed,site){
 const issues=validateInfinityFeed(feed);
 if(issues.length)throw Error(issues.join('\n'));
 const author=feed.authors[feed.viewpoint];
 const posts=[...feed.posts].sort((a,b)=>timeOrder(b,a));
 const html=posts.map(post=>{
  const id='post-'+post.id;
  const comments=[...post.comments].sort(timeOrder);
  const local=new Map(comments.map(c=>[c.id,c]));
  const thread=comments.map(c=>{
   const cid='comment-'+c.id;
   const reply=c.replyTo?'<a class="reply-to" href="#comment-'+E(c.replyTo)+'">Antwort an @'+E(feed.authors[local.get(c.replyTo).author].handle)+'</a>':'';
   return '<li id="'+cid+'" tabindex="-1">'+authorHeader(c,feed.authors[c.author],cid)+reply+'<p class="post-text">'+E(c.text)+'</p></li>';
  }).join('');
  return '<article data-post id="'+id+'" tabindex="-1" aria-label="Beitrag von '+E(feed.authors[post.author].name)+'">'+authorHeader(post,feed.authors[post.author],id)+'<p class="post-text">'+E(post.text)+'</p>'+(comments.length?'<details open class="thread"><summary>'+comments.length+(comments.length===1?' Antwort':' Antworten')+'</summary><ol class="replies">'+thread+'</ol></details>':'')+'</article>';
 }).join('\n');
 const socialTitle='Infinity Scroll · Kathrins Feed';
 const socialDescription='Die Welt dreht sich weiter. Ein fiktiver Social-Media-Feed aus dem Folgenreich-Universum.';
 const socialMeta=site?'<meta property="og:site_name" content="f0lg3nr31ch"><meta property="og:type" content="website"><meta property="og:locale" content="de_DE"><meta property="og:url" content="'+escapeMeta(absoluteUrl(normUrl(site),infinitySlug))+'"><meta property="og:title" content="'+escapeMeta(socialTitle)+'"><meta property="og:description" content="'+escapeMeta(socialDescription)+'"><meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="'+escapeMeta(socialTitle)+'"><meta name="twitter:description" content="'+escapeMeta(socialDescription)+'">'+renderSpinOffImageMeta(site):'';
 const canonical=site?'<link rel="canonical" href="'+E(site.replace(/\/$/,'')+'/'+infinitySlug)+'">':'';
 return '<!doctype html><html lang="de"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex,follow"><meta name="description" content="Infinity Scroll – ein fiktiver Social-Media-Feed aus dem Folgenreich-Universum."><title>Infinity Scroll · Kathrins Feed</title>'+canonical+socialMeta+'<link rel="stylesheet" href="/infinity-scroll/feed.css"><script defer src="/infinity-scroll/feed.js"></script></head><body>'+
 '<a class="skip" href="#feed">Zum Feed springen</a><header class="masthead"><div class="head-inner"><a href="/infinity-scroll/" class="brand"><span class="brand-mark" aria-hidden="true">∞</span><span>infinity<span class="brand-second">scroll.</span></span></a><a href="/roman/" class="home-link">Folgenreich ↗</a></div></header>'+
 '<main class="layout"><aside class="intro"><p class="context">Aus dem Folgenreich-Universum</p><h1>Kathrins <br>Feed.</h1><p class="claim">Die Welt dreht sich weiter.</p><div class="persona">'+avatarMarkup(author)+'<div><span class="name">'+E(author.name)+'</span><span class="handle">@'+E(author.handle)+'</span></div></div><p class="fiction">Eine fiktive Plattform. Alle Profile, Beiträge und Kommentare sind Teil einer literarischen Erzählung. Keine echten Nutzerkonten oder öffentlichen Eingaben.</p><p class="origin"><a href="/zwischen/unpassend/">Unpassend. – Kathrins Geschichte</a></p><p class="origin"><a href="/roman/bin-schon-unterwegs/">Zur Begegnung in der Straßenbahn</a></p></aside>'+
 '<section id="feed" class="feed" aria-label="Beiträge in Kathrins Feed" tabindex="-1"><div class="feed-top"><h2>Für dich.</h2><span>Neueste zuerst</span></div><div class="posts">'+(html||'<p class="empty">Noch keine Beiträge.</p>')+'</div><div class="feed-end"><button type="button" class="load-more" hidden>Weitere Beiträge</button><p class="status" role="status" aria-live="polite"></p><span class="sentinel" aria-hidden="true"></span></div></section></main>'+
 '<footer><a href="/">Folgenreich</a> · <a href="/experiment/">Über das Projekt</a> · <a href="/impressum/">Impressum</a> · <a href="/datenschutz/">Datenschutz</a></footer></body></html>';
}
