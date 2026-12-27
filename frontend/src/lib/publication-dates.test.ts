import {test} from "node:test";
import assert from "node:assert/strict";
import {CORRECTIVE_PUBLICATION, originalPublicationDate, publicDateFields, mergeCorrectedChronology} from "./publication-dates.ts";
import {getPublishedArticles,getArticlesByAuthor,getArticleBySlug} from "./strapi.ts";
const base={slug:"uncorrected",documentId:"other",status:"published",publishedAt:"2026-10-10T00:00:00.000Z",updatedAt:"2026-12-27T11:00:00.000Z",createdAt:"2026-10-01T00:00:00.000Z"};
const correction={...base,...CORRECTIVE_PUBLICATION,publishedAt:"2026-12-27T11:00:00.000Z",author:{documentId:"author-a"}};
test("audited original date survives a republish without mutating raw CMS stamp",()=>{
 assert.equal(originalPublicationDate(correction),"2026-10-04T10:00:21.000Z");
 assert.equal(correction.publishedAt,"2026-12-27T11:00:00.000Z");
 assert.deepEqual(publicDateFields(correction),{published:"2026-10-04T10:00:21.000Z",modified:base.updatedAt,showSeparateDates:true});
 assert.equal(originalPublicationDate({...correction,documentId:"wrong"}),correction.publishedAt);
 assert.equal(originalPublicationDate({...correction,slug:"wrong"}),correction.publishedAt);
 assert.equal(originalPublicationDate({...correction,status:"draft",publishedAt:null}),null);
});
test("single original-date correction preserves cap and prevents displacement",()=>{
 const all=Array.from({length:100},(_,i)=>({...base,documentId:"other-"+i,slug:"other-"+i}));
 const actual=mergeCorrectedChronology(all,correction);
 assert.equal(actual.length,100);assert.equal(actual[99].documentId,"other-99");
 assert.equal(actual.some(r=>r.documentId===correction.documentId),false);
 const sorted=mergeCorrectedChronology([base,{...base,documentId:"old",publishedAt:"2026-10-01T00:00:00.000Z"}],correction);
 assert.deepEqual(sorted.map(r=>r.documentId),["other",correction.documentId,"old"]);
 assert.throws(()=>mergeCorrectedChronology([correction],null),/exclusion/);
 assert.throws(()=>mergeCorrectedChronology([base],{...correction,slug:"wrong"}),/mismatch/);
 assert.deepEqual(mergeCorrectedChronology([base],null),[base]);
});
test("actual data layer uses explicit published scope, excludes correction then merges exact row, author isolated",async()=>{
 const orig=globalThis.fetch;const paths:string[]=[];
 globalThis.fetch=async (input)=>{
   const u=new URL(String(input));paths.push(u.search);
   assert.equal(u.searchParams.get("status"),"published");
   assert.equal(u.searchParams.get("filters[status][$eq]"),"published");
   if(u.searchParams.get("filters[documentId][$eq]"))return new Response(JSON.stringify({data:[correction]}));
   if(u.searchParams.get("filters[slug][$eq]"))return new Response(JSON.stringify({data:[correction]}));
   assert.equal(u.searchParams.get("filters[documentId][$ne]"),CORRECTIVE_PUBLICATION.documentId);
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
   return new Response(JSON.stringify({data:u.searchParams.has("filters[documentId][$eq]")?(duplicate?[correction,correction]:[]):[base]}));
 };
 try{
  assert.deepEqual((await getPublishedArticles()).map(r=>r.documentId),["other"]);
  duplicate=true;await assert.rejects(getPublishedArticles(),/identity\/status mismatch/);
 }finally{globalThis.fetch=orig}
});
