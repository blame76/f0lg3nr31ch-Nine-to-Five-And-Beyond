import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {renderLanding,landingDescription,landingTitle} from '../scripts/landing.mjs';

const chapters=JSON.parse(readFileSync('content/chapters/index.json','utf8')).chapters;
const registry=JSON.parse(readFileSync('config/publications.json','utf8'));
const html=renderLanding(chapters);

test('Landing puts engineering and questions before the reading catalogue',()=>{
 assert.equal((html.match(/<h1\b/g)||[]).length,1);
 assert.ok(html.indexOf('id="pipeline"')<html.indexOf('id="fragen"'));
 assert.ok(html.indexOf('id="fragen"')<html.indexOf('id="lesen"'));
 for(const label of ['Privates Git-Repo','Öffentliches Git-Repo','GitHub Actions','Cloudflare Pages','ChatGPT','Quality Gates','Security','Agentic Readiness'])
  assert.ok(html.includes(label),label);
 assert.match(html,/Kein autonomer Veröffentlichungsautomat/);
 assert.match(html,/kein behaupteter Penetrationstest/i);
 assert.match(html,/fiktiv/);
 assert.doesNotMatch(html,/<script\b|<form\b|<iframe\b/i);
 assert.equal(landingDescription,registry.site_pages.find(p=>p.slug==='').description);
 assert.match(landingTitle,/KI, Arbeitswelt und Software Engineering/);
});

test('Topic and section links reference registered routes, approved chapters and existing anchors',()=>{
 const ids=[...html.matchAll(/\sid="([^"]+)"/g)].map(m=>m[1]);
 assert.equal(new Set(ids).size,ids.length);
 const routes=new Set(registry.site_pages.map(p=>'/'+p.slug));
 const approved=chapters.filter(c=>c.status==='approved'&&c.approved_by&&/^\d{4}-\d{2}-\d{2}$/.test(c.approved_at||''));
 for(const c of approved)routes.add('/roman/'+c.id+'/');
 routes.add('/llms.txt');
 for(const match of html.matchAll(/href="([^"]+)"/g)){
  const href=match[1];
  if(href.startsWith('/'))assert.ok(routes.has(href),'Unregistered route '+href);
  if(href.startsWith('#'))assert.ok(ids.includes(href.slice(1)),'Missing anchor '+href);
 }
 for(const id of ['wuerden-wir-uns-noch-einstellen','was-kosten-die-einsparungen','der-zweite-tab','nachvollziehbar','platz-eins-und-keiner-kommt','auch-ohne-mich'])
  assert.ok(html.includes('/roman/'+id+'/'),id);
 assert.ok(html.includes('<dd>'+approved.length+'</dd>'));
 assert.ok(html.includes('/roman/'+approved.at(-1).id+'/'));
});

test('Pending or unapproved chapters are not promoted; latest and total are derived from manifest',()=>{
 const mixed=chapters.map(c=>({...c,status:c.id==='wuerden-wir-uns-noch-einstellen'||c.id===chapters.at(-1).id?'release-candidate':c.status}));
 const result=renderLanding(mixed);
 assert.ok(!result.includes('/roman/wuerden-wir-uns-noch-einstellen/'));
 assert.ok(!result.includes('/roman/'+chapters.at(-1).id+'/'));
 assert.ok(result.includes('<dd>'+(chapters.length-2)+'</dd>'));
 assert.doesNotMatch(renderLanding([]),/\/roman\/undefined\//);
 assert.ok(renderLanding([{...chapters[0],title:'<script>test</script>'}]).includes('&lt;script&gt;'));
});
