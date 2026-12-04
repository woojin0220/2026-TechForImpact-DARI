import test from 'node:test';
import assert from 'node:assert/strict';
import {persistentDraftRepository,erasePersistentDraft} from '../src/application/durableDraftRepository.ts';
import {draftStorageKey} from '../src/application/repository.ts';

const draft=(source='My private answer')=>({version:1,language:'en',answers:{'15':{source,language:'en',korean:'번역',translatedSource:source}}});
const store=()=>{const records=new Map();return {records,read:async key=>records.get(key)??null,write:async(key,value)=>{records.set(key,value);}};};
async function session(run){
 const original=Object.getOwnPropertyDescriptor(globalThis,'sessionStorage'),records=new Map();
 Object.defineProperty(globalThis,'sessionStorage',{configurable:true,value:{getItem:key=>records.get(key)??null,setItem:(k,v)=>records.set(k,v),removeItem:k=>records.delete(k)}});
 try{await run(records);}finally{if(original)Object.defineProperty(globalThis,'sessionStorage',original);else delete globalThis.sessionStorage;}
}
test('same account restores every answer after a new repository/session while other accounts and guest remain separate',async()=>session(async records=>{
 const vault=store();const a=persistentDraftRepository({userId:'account-a'},vault);
 await a.save(draft());records.clear();
 assert.deepEqual(await persistentDraftRepository({userId:'account-a'},vault).load(),draft());
 assert.equal(await persistentDraftRepository({userId:'account-b'},vault).load(),null);
 assert.throws(()=>persistentDraftRepository({userId:null},vault),/ACCOUNT_REQUIRED/);
}));
test('migration removes only the same account temporary copy after durable read-back succeeds',async()=>session(async records=>{
 const vault=store(),key=draftStorageKey({userId:'a'}),other=draftStorageKey({userId:'b'});
 records.set(key,JSON.stringify(draft()));records.set(other,'unrelated');
 const repo=persistentDraftRepository({userId:'a'},vault);
 assert.deepEqual(await repo.load(),draft());assert.equal(records.has(key),false);assert.equal(records.get(other),'unrelated');
 assert.equal(vault.records.has(key),true);
}));
test('migration write failure preserves the temporary draft and does not silently fall back to plain persistent storage',async()=>session(async records=>{
 const key=draftStorageKey({userId:'a'});records.set(key,JSON.stringify(draft()));
 const vault={read:async()=>null,write:async()=>{throw Error('SECURE_STORAGE_UNAVAILABLE');}};
 await assert.rejects(persistentDraftRepository({userId:'a'},vault).load(),/SECURE_STORAGE_UNAVAILABLE/);
 assert.equal(records.get(key),JSON.stringify(draft()));
}));
test('unreadable durable data blocks autosaves and preserves the existing record',async()=>session(async()=>{
 const vault=store(),repo=persistentDraftRepository({userId:'a'},vault);vault.records.set(repo.scope,'corrupt');
 await assert.rejects(repo.load(),/DRAFT_LOAD_FAILED/);await assert.rejects(repo.save(draft()),/DRAFT_LOAD_FAILED/);
 assert.equal(vault.records.get(repo.scope),'corrupt');
}));
test('a re-login load waits for an old account save and a delayed save cannot switch owners',async()=>session(async()=>{
 const vault=store();let release;
 vault.write=async(key,value)=>{await new Promise(resolve=>{release=resolve;});vault.records.set(key,value);};
 const a=persistentDraftRepository({userId:'a'},vault),data=draft('Before logout');const saving=a.save(data);
 data.answers['15'].source='Mutation after save';
 await new Promise(resolve=>setImmediate(resolve));
 let loaded=false;const restoring=persistentDraftRepository({userId:'a'},vault).load().then(value=>{loaded=true;return value;});
 assert.equal(await persistentDraftRepository({userId:'b'},vault).load(),null);assert.equal(loaded,false);
 release();await saving;assert.equal((await restoring).answers['15'].source,'Before logout');
 assert.equal(vault.records.has(draftStorageKey({userId:'b'})),false);
}));
test('account deletion removes only its local draft and revokes delayed writers without affecting logout restoration',async()=>session(async()=>{
 const vault=store();vault.remove=async key=>{vault.records.delete(key);};
 const a=persistentDraftRepository({userId:'a'},vault),b=persistentDraftRepository({userId:'b'},vault);
 await a.save(draft('A'));await b.save(draft('B'));
 await erasePersistentDraft({userId:'a'},vault);
 await assert.rejects(a.save(draft('Old writer')),/DRAFT_REVOKED/);
 assert.equal(await persistentDraftRepository({userId:'a'},vault).load(),null);
 assert.equal((await b.load()).answers['15'].source,'B');
}));
