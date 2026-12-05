import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {renderRdmInterview,rdmSlug} from '../scripts/rdm-interview.mjs';
test('RDM interview uses approved Markdown and explicit fiction label',()=>{
 const markdown=readFileSync(new URL('../content/magazine/2026-12/wem-gehoert-die-gewonnene-zeit.md',import.meta.url),'utf8');
 const html=renderRdmInterview({markdown,stylesheet:'',site:'https://folgenreich.benjamin-lam.de'});
 assert.match(html,/<h1>Wem gehört die gewonnene Zeit\?<\/h1>/);
 assert.match(html,/Die Gesprächspartner, Unternehmen und geschilderten betrieblichen Vorgänge sind fiktiv/);
 assert.match(html,/Das ist nicht ganz dasselbe\./);
 assert.match(html,/Vielleicht wäre auch das eine Kennzahl, die es sich zu erfassen lohnte\./);
 assert.equal((html.match(/<h2>/g)||[]).length,8);
 assert.ok(html.includes('https://folgenreich.benjamin-lam.de/'+rdmSlug));
 const registry=JSON.parse(readFileSync(new URL('../config/publications.json',import.meta.url),'utf8'));
 assert.ok(registry.site_pages.some(p=>p.slug===rdmSlug&&p.index&&p.feed&&p.type==='CreativeWork'));
});
