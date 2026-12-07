import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {renderEssay,essaySlug} from '../scripts/ki-beratung-essay.mjs';
import {renderCampaignImage} from '../scripts/social-image.mjs';
import {readJson} from '../scripts/lib.mjs';
const md=readFileSync(new URL('../content/magazine/2026-12/die-zukunft-ist-bereits-verkauft.md',import.meta.url),'utf8');
test('Essay preserves headings, checklist, closing line, and fiction disclosure',()=>{
 const html=renderEssay({markdown:md,stylesheet:'',site:'https://folgenreich.benjamin-lam.de'});
 assert.equal((html.match(/<h1>/g)||[]).length,1);
 assert.equal((html.match(/<section class="sec"/g)||[]).length,(md.match(/^## /gm)||[]).length);
 assert.equal((html.match(/<ul><li>/g)||[]).length,1);
 assert.match(html,/Auf LinkedIn war der Workshop ein voller Erfolg\./);
 assert.match(html,/keine empirische Untersuchung/);
 assert.ok(html.includes('https://folgenreich.benjamin-lam.de/'+essaySlug+'share-preview.png'));
 assert.ok(readJson('config/publications.json').site_pages.some(p=>p.slug===essaySlug&&p.feed&&p.index));
 const png=renderCampaignImage({position:1,campaign:{accent:'#E8FF00',ki_beratung_essay_card:true}});
 assert.equal(png.readUInt32BE(16),1200);assert.equal(png.readUInt32BE(20),630);
});
