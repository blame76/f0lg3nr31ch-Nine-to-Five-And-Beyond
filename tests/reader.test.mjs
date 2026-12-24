import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {validateManifest,markdownToHtml} from '../scripts/lib.mjs';
const c=JSON.parse(readFileSync('config/site.json','utf8')),m=JSON.parse(readFileSync('content/chapters/index.json','utf8'));
test('Exact brand and canonical site',()=>{assert.equal(c.name,'f0lg3nr31ch');assert.equal(c.subtitle,'Nine to Five. And Beyond.');assert.equal(c.site_url,'https://folgenreich.benjamin-lam.de');});
test('At least nine author-approved chapter snapshots, including Friday and the service onboarding',()=>{assert.ok(m.chapters.length>=9);assert.equal(new Set(m.chapters.map(x=>x.id)).size,m.chapters.length);for(const x of m.chapters){assert.ok(existsSync(x.path));assert.match(x.source_blob_sha,/^[a-f0-9]{40}$/);assert.ok(readFileSync(x.path,'utf8').length>(x.id==='wuerden-wir-uns-noch-einstellen'?5000:x.id==='bin-schon-unterwegs'?2000:x.id==='darum-ging-es-nicht'?2800:(['die-gleiche-arbeit-nur-schneller','die-kleine-delle','eine-echte-entlastung','ein-ganz-normaler-donnerstag'].includes(x.id)?3000:(x.id==='der-t-rex-effekt'?6000:8000))));}});
test('Public chapter markdown omits internal editorial labels',()=>{
 for(const chapter of m.chapters){
  const opening=readFileSync(chapter.path,'utf8').split(String.fromCharCode(10)).slice(0,8).join(' ');
  assert.doesNotMatch(opening,/Arbeitsfassung|Release-Kandidat|Redaktionsnotiz|TODO|FIXME/i,chapter.id);
 }
});
test('Approved published chapters may be indexed independently of legal release gate',()=>{
 assert.equal(m.chapters.filter(x=>x.status==='approved' && x.approved_by==='Benjamin Lam' && x.approved_at==='2026-11-04').length,3);
 assert.equal(m.chapters.filter(x=>x.status==='approved' && x.approved_by==='Benjamin Lam' && x.approved_at==='2026-11-05').length,2);
 assert.equal(m.chapters.filter(x=>x.status==='approved' && x.approved_by==='Benjamin Lam' && x.approved_at==='2026-11-06').length,1);
 assert.equal(m.chapters.filter(x=>x.status==='approved' && x.approved_by==='Benjamin Lam' && x.approved_at==='2026-11-09').length,2);
 assert.equal(m.chapters.filter(x=>x.status==='approved' && x.approved_by==='Benjamin Lam' && x.approved_at==='2026-11-10').length,1);
 assert.ok(m.chapters.every(x=>x.status==='approved'));
 assert.equal(c.release_approved,false);
 assert.equal(c.legal_reviewed_for_launch,false);
 assert.equal(c.public_pages_indexing_approved,true);
 assert.equal(c.published_chapters_indexing_approved,true);
});
test('Manifest validation',()=>{assert.deepEqual(validateManifest(c,m),[]);const bad=structuredClone(m);bad.chapters[0].status='draft';assert.ok(validateManifest(c,bad).length>0);const badConfig={...c,published_chapters_indexing_approved:'yes'};assert.match(validateManifest(badConfig,m).join(' '),/published_chapters_indexing_approved must be boolean/);});
test('Escaping in markdown reader',()=>{assert.match(markdownToHtml('Hello <script>'),/&lt;script&gt;/);});
test('Validation executable',()=>{const r=spawnSync(process.execPath,['scripts/check.mjs'],{encoding:'utf8'});assert.equal(r.status,0,r.stderr);});

// Folge 22 ist eine bewusst kurze Miniatur; der vollständige freigegebene Schluss ist verbindlich.
test('Folge 22 behält den lakonischen Schluss',()=>{const text=readFileSync('content/chapters/darum-ging-es-nicht.md','utf8');assert.ok(text.trimEnd().endsWith('Alex wusste genau, was jetzt zu tun war.\n\nIn der Fehlermeldung stand es nicht.'));});

// Folge 35 ist bewusst eine kurze Folge; prüfe statt künstlicher Textlänge zusätzlich die exakte freigegebene Fassung.
test('Folge 35 entspricht exakt dem freigegebenen Manuskript',()=>{const chapter=m.chapters.find(x=>x.id==='wuerden-wir-uns-noch-einstellen');assert.ok(chapter);const raw=readFileSync(chapter.path);const hash=createHash('sha1').update('blob '+raw.length+'\0').update(raw).digest('hex');assert.equal(hash,'1ab7e75afcf847ae84b4f03bd265a75b515c573f');assert.equal(hash,chapter.source_blob_sha);assert.ok(raw.toString('utf8').trimEnd().endsWith('*Kennt jemand jemanden?*'));});

// Heiligabend: preserve the approved manuscript, including the non-chronological perspective transitions.
test('Heiligabend-Sonderfolge entspricht exakt dem freigegebenen Manuskript',()=>{const chapter=m.chapters.find(x=>x.id==='wir-sind-erreichbar');assert.ok(chapter);assert.equal(chapter.position,36);assert.equal(chapter.approved_at,'2026-12-24');const raw=readFileSync(chapter.path);const hash=createHash('sha1').update('blob '+raw.length+'\0').update(raw).digest('hex');assert.equal(hash,'40ed145636107a6c7a29f063c54fc35edff1bc68');assert.equal(hash,chapter.source_blob_sha);const content=raw.toString('utf8');assert.equal(content.match(/^### /gm).length,15);assert.equal(content.match(/^11:03 Uhr$/gm).length,2);assert.ok(content.trimEnd().endsWith('In der Agentur war er noch als verfügbar gekennzeichnet.'));});
