import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {renderDossier,dossierSlug} from '../scripts/seo-dossier.mjs';
import {renderCampaignImage} from '../scripts/social-image.mjs';
import {readJson} from '../scripts/lib.mjs';
const md=readFileSync(new URL('../content/magazine/2026-12/das-web-nach-dem-klick.md',import.meta.url),'utf8');
test('Dossier contains all sections, sources, explicit fiction and existing article link',()=>{
 const html=renderDossier({markdown:md,stylesheet:'',site:'https://folgenreich.benjamin-lam.de'});
 assert.equal((html.match(/<h1>/g)||[]).length,1);
 assert.equal((html.match(/<section id="abschnitt-/g)||[]).length,6);
 for(let i=1;i<=10;i++)assert.ok(html.includes('id="q'+i+'"'));
 assert.match(html,/ausdrücklich fiktiv/);
 assert.match(html,/\/magazin\/white-trash-whitepapers\/2026-12\/ki-lesbar\//);
 assert.equal((html.match(/<table /g)||[]).length,2);
 assert.ok(readJson('config/publications.json').site_pages.some(p=>p.slug===dossierSlug&&p.feed&&p.index));
});

test('Dossier has its own absolute social image and valid 1200x630 PNG',()=>{
 const site='https://folgenreich.benjamin-lam.de';
 const html=renderDossier({markdown:md,stylesheet:'',site});
 const image=site+'/'+dossierSlug+'share-preview.png';
 for(const key of ['og:image','twitter:image'])assert.ok(html.includes('content="'+image+'"')&&html.includes(key));
 assert.ok(html.includes('property="og:image:width" content="1200"'));
 assert.ok(html.includes('property="og:image:height" content="630"'));
 assert.ok(html.includes('property="og:url" content="'+site+'/'+dossierSlug+'"'));
 assert.ok(html.includes('name="twitter:card" content="summary_large_image"'));
 const png=renderCampaignImage({position:1,campaign:{accent:'#E8FF00',seo_dossier_card:true}});
 assert.deepEqual([...png.subarray(0,8)],[137,80,78,71,13,10,26,10]);
 assert.equal(png.readUInt32BE(16),1200);
 assert.equal(png.readUInt32BE(20),630);
 assert.notDeepEqual(png,renderCampaignImage({position:1,campaign:{accent:'#E8FF00',context_editorial_card:true}}));
});
