import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {renderDossier,dossierSlug} from '../scripts/seo-dossier.mjs';
import {readJson} from '../scripts/lib.mjs';
const md=readFileSync(new URL('../content/magazine/2026-12/das-web-nach-dem-klick.md',import.meta.url),'utf8');
test('Dossier contains all sections, sources, explicit fiction and existing article link',()=>{
 const html=renderDossier({markdown:md,stylesheet:''});
 assert.equal((html.match(/<h1>/g)||[]).length,1);
 assert.equal((html.match(/<section id="abschnitt-/g)||[]).length,6);
 for(let i=1;i<=10;i++)assert.ok(html.includes('id="q'+i+'"'));
 assert.match(html,/ausdrücklich fiktiv/);
 assert.match(html,/\/magazin\/white-trash-whitepapers\/2026-12\/ki-lesbar\//);
 assert.equal((html.match(/<table /g)||[]).length,2);
 assert.ok(readJson('config/publications.json').site_pages.some(p=>p.slug===dossierSlug&&p.feed&&p.index));
});
