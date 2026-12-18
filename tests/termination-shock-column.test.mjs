import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {renderColumn,columnSlug} from '../scripts/termination-shock-column.mjs';
import {readJson} from '../scripts/lib.mjs';
const md=readFileSync('content/magazine/2026-12/erfolgreich-abhaengig.md','utf8');
test('Column preserves title, table, sources, role and original JPEG metadata',()=>{
 const html=renderColumn({markdown:md,stylesheet:'',site:'https://folgenreich.benjamin-lam.de'});
 assert.equal((html.match(/<h1>/g)||[]).length,1);
 assert.equal((html.match(/<table /g)||[]).length,1);
 assert.equal((html.match(/<p id="q\d">/g)||[]).length,6);
 assert.match(html,/Notbetrieb ohne KI/);
 assert.match(html,/3\.960 Einheiten/);
 assert.match(html,/Wann haben wir zuletzt getestet, ob unser Unternehmen noch ohne seine KI funktioniert\?/);
 assert.match(html,/fiktionalisierte Cameo-Rolle/);
 assert.doesNotMatch(html,/Redaktionsstatus|Redaktionsnotiz/);
 assert.ok(html.includes('https://folgenreich.benjamin-lam.de/'+columnSlug+'share-preview.jpg'));
 assert.ok(html.includes('content="image/jpeg"'));
 assert.ok(html.includes('href="material/magazine/2026-12/termination-shock-modell.mjs"'));
 assert.ok(html.includes('href="methodenblatt.md"'));
 assert.ok(readJson('config/publications.json').site_pages.some(p=>p.slug===columnSlug&&p.index&&p.feed));
 const jpeg=Buffer.from(readFileSync('bundles/magazin-2026-12-blame76-share.jpg.base64','utf8'),'base64');
 assert.equal(createHash('sha256').update(jpeg).digest('hex'),'47c6aa721aa39c9ecb9a91b88794f3b2426dde4403f1944ce0dc292077b1da3b');
 assert.equal(jpeg.readUInt16BE(0),0xffd8);
});
test('Public reproducibility files match approved source blobs',()=>{
 for(const [path,expected] of [
 ['public/magazin/white-trash-whitepapers/2026-12/erfolgreich-abhaengig/material/magazine/2026-12/termination-shock-modell.mjs','20b43b83b2fc465fdebff9a73de71e37570a7859'],
 ['public/magazin/white-trash-whitepapers/2026-12/erfolgreich-abhaengig/material/tests/termination-shock-model.test.mjs','cb95fa0569abfdf52155931d98e644d86a47c21d']]){
 const bytes=readFileSync(path);const actual=createHash('sha1').update('blob '+bytes.length+'\0').update(bytes).digest('hex');assert.equal(actual,expected);
 }
});
