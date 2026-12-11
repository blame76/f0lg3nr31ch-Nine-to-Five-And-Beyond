import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
test('Klingelkeller is explicitly fictional and only local',()=>{
 const h=readFileSync('public/partnerwelt/klingelkeller/index.html','utf8');
 const js=readFileSync('public/partnerwelt/klingelkeller/retro.js','utf8');
 const reg=JSON.parse(readFileSync('config/publications.json','utf8'));
 const row=reg.site_pages.find(p=>p.slug==='partnerwelt/klingelkeller/');
 assert.equal(row.index,false);assert.equal(row.feed,false);
 assert.match(h,/0190 \/ XXX XXX/);assert.match(h,/Keine reale Mehrwertnummer/);
 assert.doesNotMatch(h,/href=["']tel:|<form|type=["']tel/);
 assert.doesNotMatch(js,/fetch\(|XMLHttpRequest|localStorage|innerHTML/);
 assert.match(h,/\/roman\/wir-sind-live\//);
 assert.match(js,/SIMULIERTE SMS/);
});
