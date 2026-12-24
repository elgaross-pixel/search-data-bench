import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
const load=async p=>JSON.parse(await readFile(new URL('../'+p,import.meta.url),'utf8'));
const evidence=await load('editorial/keyword-evidence.json');
const baseline=await load('editorial/keyword-policy-baseline.json');
const rows=await load('src/data/editorial-release.json');
const used=new Set();
for(const r of rows){
 if(baseline.includes(r.slug)){assert.ok(r.publishedAt);continue;}
 const k=r.keywordApproval; assert.ok(k,r.slug+': missing keyword approval');
 const data=evidence.keywords.find(x=>x.keyword===k.keyword); assert.ok(data&&Number.isFinite(data.volume)&&data.volume>0,r.slug+': no confirmed positive volume');
 assert.equal(k.volume,data.volume); assert.equal(k.cpc,data.cpc); assert.equal(k.adsCompetition,data.adsCompetition); assert.equal(k.organicDifficulty,data.organicDifficulty);
 assert.equal(k.evidenceDate,evidence.date); assert.equal(k.market,evidence.market); assert.equal(k.language,evidence.language);
 assert.ok(['commercial','informational','transactional','navigational'].includes(k.intent)); assert.ok(['editorial assessment','DataForSEO'].includes(k.intentSource));
 assert.ok(k.commercial?.trim().length>=20); assert.equal(k.overlapStatus,'reviewed_distinct_intent'); assert.ok(k.overlapReason?.trim().length>=30); assert.ok(Array.isArray(k.checkedRoutes)&&k.checkedRoutes.length>0);
 assert.ok(r.title.toLowerCase().includes(k.keyword.toLowerCase())); assert.ok(r.html.toLowerCase().includes(k.keyword.toLowerCase())); assert.ok(!used.has(k.keyword.toLowerCase()),'duplicate primary keyword'); used.add(k.keyword.toLowerCase());
}
console.log('Keyword approval QA PASS');
