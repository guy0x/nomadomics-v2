import {test} from "node:test";
import assert from "node:assert/strict";
import {CORRECTIVE_PUBLICATION, CORRECTIVE_PUBLICATIONS, DISPLAY_DATE_BASELINES, DATE_REGISTRY, verifiedOriginalPublicationDate, effectiveDisplayDate, publicDateFields, mergeCorrectedChronology,validateRegistry,registryFilter,validateCorrectionRows} from "./publication-dates.ts";
import {getPublishedArticles,getArticlesByAuthor,getArticleBySlug} from "./strapi.ts";
const base={slug:"uncorrected",documentId:"other",status:"published",publishedAt:"2026-10-10T00:00:00.000Z",updatedAt:"2026-12-27T11:00:00.000Z",createdAt:"2026-10-01T00:00:00.000Z"};
const correction={...base,...CORRECTIVE_PUBLICATION,publishedAt:"2026-12-27T11:00:00.000Z",author:{documentId:"author-a"}};
test("audited original date survives a republish without mutating raw CMS stamp",()=>{
 assert.equal(effectiveDisplayDate(correction),"2026-10-04T10:00:21.000Z");
 assert.equal(correction.publishedAt,"2026-12-27T11:00:00.000Z");
 assert.deepEqual(publicDateFields(correction),{published:"2026-10-04T10:00:21.000Z",modified:base.updatedAt,showSeparateDates:true,provenance:"verified_original",displayLabel:"Published"});
 assert.equal(effectiveDisplayDate({...correction,documentId:"wrong"}),correction.publishedAt);
 assert.equal(effectiveDisplayDate({...correction,slug:"wrong"}),correction.publishedAt);
 assert.equal(effectiveDisplayDate({...correction,status:"draft",publishedAt:null}),null);
});
test("single original-date correction preserves cap and prevents displacement",()=>{
 const all=Array.from({length:100},(_,i)=>({...base,documentId:"other-"+i,slug:"other-"+i}));
 const actual=mergeCorrectedChronology(all,[correction]);
 assert.equal(actual.length,100);assert.equal(actual[99].documentId,"other-99");
 assert.equal(actual.some(r=>r.documentId===correction.documentId),false);
 const sorted=mergeCorrectedChronology([base,{...base,documentId:"old",publishedAt:"2026-10-01T00:00:00.000Z"}],[correction]);
 assert.deepEqual(sorted.map(r=>r.documentId),["other",correction.documentId,"old"]);
 assert.throws(()=>mergeCorrectedChronology([correction],[]),/exclusion/);
 assert.throws(()=>mergeCorrectedChronology([base],[{...correction,slug:"wrong"}]),/mismatch/);
 assert.deepEqual(mergeCorrectedChronology([base],[]),[base]);
});
test("actual data layer uses explicit published scope, excludes correction then merges exact row, author isolated",async()=>{
 const orig=globalThis.fetch;const paths:string[]=[];
 globalThis.fetch=async (input)=>{
   const u=new URL(String(input));paths.push(u.search);
   assert.equal(u.searchParams.get("status"),"published");
   assert.equal(u.searchParams.get("filters[status][$eq]"),"published");
   if(u.searchParams.get("filters[documentId][$in][0]"))return new Response(JSON.stringify({data:[correction]}));
   if(u.searchParams.get("filters[slug][$eq]"))return new Response(JSON.stringify({data:[correction]}));
   assert.equal(u.searchParams.get("filters[documentId][$notIn][0]"),CORRECTIVE_PUBLICATION.documentId);
   return new Response(JSON.stringify({data:[base]}));
 };
 try{
   const list=await getPublishedArticles();assert.deepEqual(list.map(r=>r.documentId),["other",correction.documentId]);
   assert.equal((await getArticleBySlug(correction.slug))?.publishedAt,correction.publishedAt);
   assert.equal((await getArticlesByAuthor("author-a")).length,2);
   assert.equal((await getArticlesByAuthor("author-b")).length,1);
   assert.equal(paths.length,7);
 }finally{globalThis.fetch=orig}
});
test("no fabricated correction if published row is absent; duplicate identity fails closed",async()=>{
 const orig=globalThis.fetch;let duplicate=false;
 globalThis.fetch=async(input)=>{
   const u=new URL(String(input));
   return new Response(JSON.stringify({data:u.searchParams.has("filters[documentId][$in][0]")?(duplicate?[correction,correction]:[]):[base]}));
 };
 try{
  assert.deepEqual((await getPublishedArticles()).map(r=>r.documentId),["other"]);
  duplicate=true;await assert.rejects(getPublishedArticles(),/identity\/status mismatch/);
 }finally{globalThis.fetch=orig}
});

test("bounded multi-correction registry orders independent restamps and preserves exact identities",()=>{
 const second={documentId:"another1",slug:"another-1",originalPublishedAt:"2026-10-11T00:00:00.000Z"};
 const records=[CORRECTIVE_PUBLICATION,second];
 const c2={...base,...second,publishedAt:"2026-12-28T11:00:00.000Z"};
 assert.deepEqual(mergeCorrectedChronology([base],[correction,c2],100,records).map(r=>r.documentId),[c2.documentId,base.documentId,correction.documentId]);
 assert.equal(effectiveDisplayDate(c2,records),second.originalPublishedAt);
 assert.deepEqual(mergeCorrectedChronology([base],[c2],100,records).map(r=>r.documentId),[c2.documentId,base.documentId]);
 assert.throws(()=>validateCorrectionRows([c2,c2],records),/mismatch/);
 assert.throws(()=>validateCorrectionRows([{...c2,status:"draft"}],records),/mismatch/);
 assert.throws(()=>mergeCorrectedChronology([c2],[correction],100,records),/exclusion/);
 assert.throws(()=>validateRegistry([second,second]),/duplicate/);
 assert.throws(()=>validateRegistry([second,{...second,documentId:"another2"}]),/duplicate/);
 assert.throws(()=>validateRegistry([{...second,originalPublishedAt:"2026-10-11"}]),/invalid/);
 assert.throws(()=>validateRegistry(Array.from({length:27},(_,i)=>({...second,documentId:"x"+i,slug:"x-"+i}))),/bound/);
 const q=new URLSearchParams(registryFilter("notIn",records));
 assert.equal(q.get("filters[documentId][$notIn][0]"),CORRECTIVE_PUBLICATION.documentId);
 assert.equal(q.get("filters[documentId][$notIn][1]"),second.documentId);
});

test("exact 26-date registry preserves every original and list cap after simulated simultaneous restamps",()=>{
 assert.equal(CORRECTIVE_PUBLICATIONS.length,26);
 const corrected=CORRECTIVE_PUBLICATIONS.map(r=>({...base,...r,publishedAt:"2026-12-28T12:00:00.000Z"}));
 const ordinary=Array.from({length:100},(_,i)=>({...base,documentId:"ordinary"+i,slug:"ordinary-"+i,publishedAt: i<95?"2026-12-09T00:00:00.000Z":"2026-09-01T00:00:00.000Z"}));
 const combined=mergeCorrectedChronology(ordinary,corrected);
 assert.equal(combined.length,100);
 assert.equal(new Set(combined.map(r=>r.documentId)).size,100);
 const expected=[...ordinary,...corrected].sort((a,b)=>Date.parse(effectiveDisplayDate(b)??"")-Date.parse(effectiveDisplayDate(a)??"")).slice(0,100);
 assert.deepEqual(combined.map(r=>r.documentId),expected.map(r=>r.documentId));
 assert.ok(combined.some(r=>r.documentId===CORRECTIVE_PUBLICATION.documentId)===expected.some(r=>r.documentId===CORRECTIVE_PUBLICATION.documentId));
 assert.equal(new URLSearchParams(registryFilter("in")).size,70);
 assert.equal(new URLSearchParams(registryFilter("notIn")).size,70);
 for(const row of corrected)assert.equal(effectiveDisplayDate(row),row.originalPublishedAt);
});

test("20 prospective origins keep existing label until actual restamp, previous six retain separate date display",()=>{
 const records=CORRECTIVE_PUBLICATIONS;
 for(const [i,r] of records.entries()){
  const article={...base,...r,publishedAt:r.originalPublishedAt};
  assert.equal(publicDateFields(article).published,r.originalPublishedAt);
  assert.equal(publicDateFields(article).showSeparateDates,i<6);
  assert.equal(publicDateFields({...article,publishedAt:"2026-12-29T12:00:00.000Z"}).showSeparateDates,true);
 }
 assert.equal(publicDateFields(base).showSeparateDates,false);
});

test("44 displayed baselines never become verified origins and current labels do not change",()=>{
 assert.equal(DISPLAY_DATE_BASELINES.length,44);assert.equal(DATE_REGISTRY.length,70);
 for(const r of DISPLAY_DATE_BASELINES){
  const unchanged={...base,...r,publishedAt:r.displayedPublishedAt};
  const restamped={...unchanged,publishedAt:"2026-12-28T12:00:00.000Z",updatedAt:"2026-12-28T12:00:00.000Z"};
  assert.equal(verifiedOriginalPublicationDate(unchanged),null);assert.equal(verifiedOriginalPublicationDate(restamped),null);
  assert.equal(effectiveDisplayDate(unchanged),r.displayedPublishedAt);assert.equal(effectiveDisplayDate(restamped),r.displayedPublishedAt);
  assert.deepEqual(publicDateFields(unchanged),{published:r.displayedPublishedAt,modified:base.updatedAt,showSeparateDates:false,provenance:"current_display_not_original",displayLabel:"Updated"});
  assert.deepEqual(publicDateFields(restamped),{published:r.displayedPublishedAt,modified:restamped.updatedAt,showSeparateDates:true,provenance:"current_display_not_original",displayLabel:"Published"});
  assert.equal(effectiveDisplayDate({...restamped,slug:"wrong"}),restamped.publishedAt);
  assert.equal(verifiedOriginalPublicationDate({...correction,slug:"wrong"}),null);
 }
 for(const r of CORRECTIVE_PUBLICATIONS)assert.equal(verifiedOriginalPublicationDate({...base,...r}),r.originalPublishedAt);
 const blocked=["cost-of-living-mexico-city","falling-sick-abroad-hospital","satellite-internet-for-digital-nomads"];
 assert.ok(blocked.every(slug=>!DATE_REGISTRY.some(r=>r.slug===slug)));
});
test("mixed-date provenance, identities and bounds fail closed",()=>{
 const r=DISPLAY_DATE_BASELINES[0];const o=CORRECTIVE_PUBLICATION;
 assert.throws(()=>validateRegistry([r,{...o,documentId:r.documentId}]),/duplicate/);
 assert.throws(()=>validateRegistry([{...r,originalPublishedAt:r.displayedPublishedAt}]),/provenance/);
 assert.throws(()=>validateRegistry([{...r,provenance:"verified_original"} as unknown as typeof r]),/provenance/);
 assert.throws(()=>validateRegistry([...DATE_REGISTRY,{...r,documentId:"extra",slug:"extra"}]),/bound/);
 assert.throws(()=>validateRegistry(Array.from({length:45},(_,i)=>({...r,documentId:"extra"+i,slug:"extra-"+i}))),/bound/);
 const rows=DATE_REGISTRY.map(r=>({...base,...r,publishedAt:"2026-12-29T12:00:00.000Z"}));
 const sorted=mergeCorrectedChronology([],rows);assert.equal(sorted.length,70);assert.equal(new Set(sorted.map(r=>r.documentId)).size,70);
 assert.deepEqual(sorted.map(r=>effectiveDisplayDate(r)),rows.map(r=>effectiveDisplayDate(r)).sort().reverse());
});

test("France title correction retains the exact first publication time",()=>{
 const row={...base,documentId:"ddwpvfjs5ewbe7wta0jjvlsl",slug:"five-french-cities-beyond-paris",publishedAt:"2026-12-31T11:17:00.000Z"};
 assert.equal(effectiveDisplayDate(row),"2026-12-31T10:55:22.365Z");
 assert.equal(verifiedOriginalPublicationDate(row),"2026-12-31T10:55:22.365Z");
});
