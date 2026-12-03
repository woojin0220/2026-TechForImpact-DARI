import test from 'node:test';
import assert from 'node:assert/strict';
import {studioQuery,studioWebUrl,studioPlaces} from '../src/scheduler/photoStudio.ts';
import {photoStudioCopy} from '../src/scheduler/photoStudioCopy.ts';

test('map search carries only an encoded place query, including non-Latin input and URL punctuation',()=>{
 const query=studioQuery('  서울출입국·외국인청 & 목동역 #1  ');
 assert.equal(query,'서울출입국·외국인청 & 목동역 #1 근처 증명사진');
 const url=new URL(studioWebUrl(query));
 assert.equal(url.origin,'https://map.naver.com');
 assert.equal(decodeURIComponent(url.pathname.slice('/p/search/'.length)),query);
 assert.equal(url.search,'');assert.equal(url.hash,'');
 assert.equal(studioQuery(),'내 주변 증명사진');
 assert.equal(studioQuery('\n\t'),'내 주변 증명사진');
});
test('only unfinished appointment places appear; outcomes, notes and duplicate places are excluded',()=>{
 assert.deepEqual(studioPlaces([{place:' 기관 A ',note:'Private statement'},{place:'기관 A'},{place:'기관 B',outcome:'completed'},{place:' '},{place:'목동역'}]),['기관 A','목동역']);
});
test('all supported languages explain where location permission is used and offer an alternative',()=>{
 for(const lang of ['ko','en','fr','ru','ar','fa']){
  const copy=photoStudioCopy(lang);
  assert.deepEqual(Object.keys(copy).sort(),Object.keys(photoStudioCopy('en')).sort());
  assert.ok(Object.values(copy).every(value=>typeof value==='string'&&value.trim()));
  assert.ok(copy.locationNote.includes('DARI'));
 }
 assert.equal(photoStudioCopy('unknown'),photoStudioCopy('en'));
});
