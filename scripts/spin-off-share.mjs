// One author-approved share motif for the unnumbered spin-off and its fictional feed.
import {absoluteUrl,escapeMeta,normUrl} from './lib.mjs';
export const spinOffShare=Object.freeze({
 path:'zwischen/share-preview.jpg',
 type:'image/jpeg',
 width:1200,
 height:630,
 alt:'Folgenreich-Schriftzug mit gelber handschriftlicher Übermalung auf dunklem Grund.'
});
export const isSpinOffSlug=slug=>String(slug).startsWith('zwischen/')||String(slug).startsWith('infinity-scroll/');
export function renderSpinOffImageMeta(site){
 if(!site)return '';
 const {path,type,width,height,alt}=spinOffShare;
 const url=escapeMeta(absoluteUrl(normUrl(site),path));
 const fields=[['og:image',url],['og:image:secure_url',url],['og:image:type',type],['og:image:width',width],['og:image:height',height],['og:image:alt',escapeMeta(alt)]];
 return fields.map(([key,value])=>'<meta property="'+key+'" content="'+value+'">').join('')+
 '<meta name="twitter:image" content="'+url+'"><meta name="twitter:image:alt" content="'+escapeMeta(alt)+'">';
}
