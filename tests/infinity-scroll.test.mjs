import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {readJson} from '../scripts/lib.mjs';
import {renderInfinityFeed,validateInfinityFeed,infinitySlug} from '../scripts/infinity-scroll.mjs';
import {spinOffShare,isSpinOffSlug,renderSpinOffImageMeta} from '../scripts/spin-off-share.mjs';
const seed=readJson('content/infinity-scroll/feed.json');
const config=readJson('config/publications.json');
test('Seed contains valid, distinct posts and replies from known fictional profiles',()=>{
 assert.deepEqual(validateInfinityFeed(seed),[]);
 assert.ok(seed.posts.length>=5);
 assert.ok(seed.posts.some(p=>p.comments.length>1));
});
test('Validator rejects unsafe IDs, invalid/unknown authors, timestamps, duplicate IDs and invalid thread references',()=>{
 const f=structuredClone(seed);
 f.posts[0].id='"><script>';
 f.posts[1].author='unknown';
 f.posts[2].publishedAt='not a date';
 f.posts[3].comments[0].id=f.posts[4].id;
 f.posts[5].comments[0].replyTo='unrelated';
 const e=validateInfinityFeed(f);
 assert.ok(e.some(s=>s.includes('Invalid or duplicate ID')));
 assert.ok(e.some(s=>s.includes('Unknown author')));
 assert.ok(e.some(s=>s.includes('Invalid time')));
 assert.ok(e.some(s=>s.includes('Reply must refer')));
 assert.throws(()=>renderInfinityFeed(f,'https://example.com'));
});
test('Rendered feed is chronological, complete without JS, escaped and explicitly fictitious',()=>{
 const f=structuredClone(seed);
 f.posts[0].text='Hello <script>alert(1)</script> & "world"';
 const h=renderInfinityFeed(f,'https://example.com');
 const newest=[...f.posts].sort((a,b)=>Date.parse(b.publishedAt)-Date.parse(a.publishedAt))[0];
 const oldest=[...f.posts].sort((a,b)=>Date.parse(a.publishedAt)-Date.parse(b.publishedAt))[0];
 assert.ok(h.indexOf('id="post-'+newest.id+'"')<h.indexOf('id="post-'+oldest.id+'"'));
 for(const p of f.posts){assert.ok(h.includes('data-post id="post-'+p.id+'"'));for(const c of p.comments)assert.ok(h.includes('id="comment-'+c.id+'"'));}
 assert.doesNotMatch(h,/<article[^>]*hidden/);
 assert.match(h,/&lt;script&gt;alert\(1\)&lt;\/script&gt;/);
 assert.doesNotMatch(h,/<script>alert/);
 assert.match(h,/Alle Profile, Beiträge und Kommentare sind Teil einer literarischen Erzählung/);
 assert.match(h,/<meta name="robots" content="noindex,follow">/);
 assert.match(h,/<link rel="canonical" href="https:\/\/example\.com\/infinity-scroll\/"/);
 assert.doesNotMatch(h,/<form\b|<iframe\b/);
});
test('Infinity Scroll does not join novel numbering, sitemap, RSS or llms discovery',()=>{
 const entry=config.site_pages.find(p=>p.slug===infinitySlug);
 assert.ok(entry);
 assert.equal(entry.index,false);
 assert.equal(entry.feed,false);
 const manifest=readJson('content/chapters/index.json');
 assert.ok(manifest.chapters.every(c=>c.id!==infinitySlug.slice(0,-1)));
});

test('Progressive enhancement reveals finite batches, supports click and direct comment links',()=>{
 const posts=Array.from({length:12},()=>({hidden:false}));
 const listeners={}, attrs={};
 const button={hidden:true,addEventListener:(event,fn)=>{listeners[event]=fn;},setAttribute:(k,v)=>{attrs[k]=v;}};
 const status={},sentinel={};let ioCallback,unobserved=false,opened=false,scrolled=false;
 const target={closest:selector=>selector==='[data-post]'?posts[11]:{setAttribute:()=>{opened=true;}},scrollIntoView:()=>{scrolled=true;}};
 const loc={hash:''};
 const document={querySelectorAll:()=>posts,querySelector:s=>({'.load-more':button,'.status':status,'.sentinel':sentinel})[s],getElementById:()=>target};
 const window={addEventListener:(event,fn)=>{listeners[event]=fn;}};
 function Observer(fn){ioCallback=fn;this.observe=()=>{};this.disconnect=()=>{unobserved=true;};}
 window.IntersectionObserver=Observer;
 const source=readFileSync(new URL('../public/infinity-scroll/feed.js',import.meta.url),'utf8');
 runInNewContext(source,{document,window,location:loc,IntersectionObserver:Observer,requestAnimationFrame:fn=>fn()});
 assert.equal(posts.filter(p=>!p.hidden).length,5);
 assert.equal(button.hidden,false);
 ioCallback([{isIntersecting:true}]);
 assert.equal(posts.filter(p=>!p.hidden).length,10);
 loc.hash='#comment-last';
 listeners.hashchange();
 assert.equal(posts.filter(p=>!p.hidden).length,12);
 assert.ok(opened&&scrolled&&unobserved);
 assert.equal(attrs['aria-disabled'],'true');
 listeners.click();
 assert.equal(posts.filter(p=>!p.hidden).length,12);
 assert.equal(status.textContent,'12 von 12 Beiträgen');
});
test('Load button works without IntersectionObserver',()=>{
 const posts=Array.from({length:6},()=>({hidden:false}));
 let click;const btn={hidden:true,setAttribute:()=>{},addEventListener:(_,fn)=>{click=fn;}};
 const document={querySelectorAll:()=>posts,querySelector:s=>({'.load-more':btn,'.status':{},'.sentinel':{}})[s]};
 runInNewContext(readFileSync(new URL('../public/infinity-scroll/feed.js',import.meta.url),'utf8'),{document,window:{addEventListener:()=>{}},location:{hash:''}});
 assert.equal(posts.filter(p=>!p.hidden).length,5);
 click();
 assert.equal(posts.filter(p=>!p.hidden).length,6);
});

test('Local avatar photos are optional, valid WebP assets and consistently rendered',()=>{
 const html=renderInfinityFeed(seed,'https://example.com');
 const profiles=Object.entries(seed.authors).filter(([,a])=>a.avatar);
 assert.equal(profiles.length,6);
 for(const [id,a] of profiles){
  assert.match(a.avatar,/^[a-z0-9-]+\.webp$/);
  const bytes=readFileSync(new URL('../public/infinity-scroll/avatars/'+a.avatar,import.meta.url));
  assert.equal(bytes.toString('ascii',0,4),'RIFF');
  assert.equal(bytes.toString('ascii',8,12),'WEBP');
  assert.ok(html.includes('src="/infinity-scroll/avatars/'+a.avatar+'" alt=""'));
 }
 assert.match(html,/<span class="avatar tone-moss" aria-hidden="true">NK<\/span>/);
 assert.match(html,/avatar-top" src="\/infinity-scroll\/avatars\/frank\.webp"/);
 const bad=structuredClone(seed);
 bad.authors.frank.avatar='../outside.webp';
 bad.authors.jana.avatar='https://example.com/photo.webp';
 bad.authors.neo.avatarPosition='unchecked';
 assert.equal(validateInfinityFeed(bad).filter(s=>s.includes('Invalid avatar')).length,3);
 assert.throws(()=>renderInfinityFeed(bad,'https://example.com'));
});

test('The unnumbered story and the feed remain distinct and link to each other',()=>{
 const story=config.site_pages.find(p=>p.slug==='zwischen/unpassend/');
 assert.ok(story);
 assert.equal(story.index,false);
 assert.equal(story.feed,false);
 assert.ok(readJson('content/chapters/index.json').chapters.every(c=>c.id!=='unpassend'));
 assert.match(renderInfinityFeed(seed,'https://example.com'),/href="\/zwischen\/unpassend\/">Unpassend\./);
 const build=readFileSync(new URL('../scripts/build.mjs',import.meta.url),'utf8');
 assert.ok(build.includes("['bin-schon-unterwegs','wuerden-wir-uns-noch-einstellen'].includes(c.id)"));
 assert.match(build,/href="\/infinity-scroll\/">Infinity Scroll/);
 assert.match(build,/href="\/zwischen\/unpassend\/">Unpassend\./);
});

test('The author-approved spin-off share motif is stable and separate from chapter cards',()=>{
 assert.ok(isSpinOffSlug('zwischen/unpassend/'));
 assert.ok(isSpinOffSlug('zwischen/kuenftige-geschichte/'));
 assert.ok(isSpinOffSlug('infinity-scroll/'));
 assert.equal(isSpinOffSlug('roman/bin-schon-unterwegs/'),false);
 const image=readFileSync(new URL('../public/'+spinOffShare.path,import.meta.url));
 assert.equal(image.readUInt16BE(0),0xffd8);
 let offset=2,found=false;
 while(offset+4<image.length){
  assert.equal(image[offset++],0xff);
  const marker=image[offset++];
  if(marker===0xda||marker===0xd9)break;
  const length=image.readUInt16BE(offset);
  assert.ok(length>=2&&offset+length<=image.length);
  if([0xc0,0xc1,0xc2].includes(marker)){
   assert.equal(image.readUInt16BE(offset+3),630);
   assert.equal(image.readUInt16BE(offset+5),1200);
   found=true;break;
  }
  offset+=length;
 }
 assert.ok(found,'JPEG dimensions');
 const site='https://folgenreich.benjamin-lam.de';
 const html=renderInfinityFeed(seed,site);
 assert.ok(html.includes(renderSpinOffImageMeta(site)));
 assert.match(html,/<meta property="og:image" content="https:\/\/folgenreich\.benjamin-lam\.de\/zwischen\/share-preview\.jpg">/);
 assert.match(html,/<meta name="twitter:card" content="summary_large_image">/);
 assert.equal((html.match(/property="og:image"/g)||[]).length,1);
});
