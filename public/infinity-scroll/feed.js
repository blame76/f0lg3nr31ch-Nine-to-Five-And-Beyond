// Progressive enhancement: full, semantic feed without JS; reveal finite batches with JS.
(()=>{
 'use strict';
 const all=Array.from(document.querySelectorAll('[data-post]'));
 const button=document.querySelector('.load-more');
 const status=document.querySelector('.status');
 const sentinel=document.querySelector('.sentinel');
 if(!button||!status||!sentinel||!all.length)return;
 const batch=5;
 let shown=0,observer;
 const sync=()=>{
  const more=shown<all.length;
  button.textContent=more?'Weitere Beiträge':'Alle Beiträge angezeigt';
  button.setAttribute('aria-disabled',String(!more));
  status.textContent=shown+' von '+all.length+' Beiträgen';
  if(!more&&observer)observer.disconnect();
 };
 const revealTo=count=>{
  shown=Math.min(all.length,Math.max(shown,count));
  all.forEach((post,i)=>{post.hidden=i>=shown;});
  sync();
 };
 const next=()=>{if(shown<all.length)revealTo(shown+batch);};
 const revealHash=()=>{
  const id=location.hash.slice(1);
  if(!id)return;
  const target=document.getElementById(id);
  const post=target?.closest('[data-post]');
  if(!post)return;
  revealTo(Math.max(shown,all.indexOf(post)+1));
  target.closest('details')?.setAttribute('open','');
  target.scrollIntoView({block:'start'});
 };
 button.hidden=false;
 revealTo(batch);
 button.addEventListener('click',next);
 window.addEventListener('hashchange',revealHash);
 if(location.hash)requestAnimationFrame(revealHash);
 if('IntersectionObserver' in window&&shown<all.length){
  observer=new IntersectionObserver(entries=>{
   if(entries.some(entry=>entry.isIntersecting))next();
  },{rootMargin:'0px 0px 120px 0px'});
  observer.observe(sentinel);
 }
})();
