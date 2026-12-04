import {draftStorageKey, type ApplicationDraft, type ApplicationDraftRepository, type DraftOwner} from './repository.ts';
import {loadAnswers, parseSavedAnswers} from './model.ts';

export interface PrivateDraftStore {
 read(scope:string):Promise<string|null>;
 write(scope:string,value:string):Promise<void>;
 remove?(scope:string):Promise<void>;
}

// One queue per store and account: a new screen cannot read before an old screen finishes saving.
const queues=new WeakMap<PrivateDraftStore,Map<string,Promise<unknown>>>();
const generations=new WeakMap<PrivateDraftStore,Map<string,number>>();
function generation(store:PrivateDraftStore,scope:string){return generations.get(store)?.get(scope)??0;}
function queued<T>(store:PrivateDraftStore,scope:string,work:()=>Promise<T>):Promise<T>{
 let queue=queues.get(store);if(!queue){queue=new Map();queues.set(store,queue);}
 const next=(queue.get(scope)??Promise.resolve()).catch(()=>{}).then(work);
 // Retain completion only, never a resolved plaintext draft, after logout.
 queue.set(scope,next.then(()=>undefined,()=>undefined));return next;
}
export async function erasePersistentDraft(owner:DraftOwner,store:PrivateDraftStore){
 if(!owner.userId||!store.remove)throw Error('DRAFT_DELETE_FAILED');
 const scope=draftStorageKey(owner);let versions=generations.get(store);if(!versions){versions=new Map();generations.set(store,versions);}
 versions.set(scope,generation(store,scope)+1);
 await queued(store,scope,()=>store.remove!(scope));
 try{sessionStorage.removeItem(scope);}catch{/* Durable data has been deleted. */}
}
export function persistentDraftRepository(owner:DraftOwner,store:PrivateDraftStore):ApplicationDraftRepository {
 if(!owner.userId)throw Error('DRAFT_ACCOUNT_REQUIRED');
 const scope=draftStorageKey(owner);
 let blocked=false;
 const revision=generation(store,scope);
 function run<T>(work:()=>Promise<T>):Promise<T>{
  return queued(store,scope,()=>{if(revision!==generation(store,scope))throw Error('DRAFT_REVOKED');return work();});
 }
 function parse(raw:string):ApplicationDraft {
  const value=parseSavedAnswers(raw);
  if(value.problem||!value.language)throw Error('DRAFT_LOAD_FAILED');
  return {version:1,language:value.language,answers:value.answers};
 }
 return {scope,persistence:'device',
  load:()=>run(async()=>{
   const existing=await store.read(scope);
   if(existing!==null)return parse(existing);
   // Migrate only this account's session draft. Never import a guest or another account.
   const legacy=loadAnswers(scope);
   if(legacy.problem)throw Error('DRAFT_LOAD_FAILED');
   if(!legacy.language)return null;
   const draft={version:1 as const,language:legacy.language,answers:legacy.answers};
   await store.write(scope,JSON.stringify(draft));
   const verified=await store.read(scope);
   if(verified===null||JSON.stringify(parse(verified))!==JSON.stringify(draft))throw Error('DRAFT_MIGRATION_FAILED');
   try{sessionStorage.removeItem(scope);}catch{/* An encrypted copy has already been verified. */}
   return draft;
  }).catch(error=>{blocked=true;throw error;}),
  save:draft=>{
   const snapshot=JSON.stringify(draft);
   return run(async()=>{if(blocked)throw Error('DRAFT_LOAD_FAILED');parse(snapshot);await store.write(scope,snapshot);});
  }
 };
}
