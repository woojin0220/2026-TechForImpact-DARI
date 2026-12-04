import type {PrivateDraftStore} from './durableDraftRepository';

const DATABASE='dari.private-drafts.v1';
type Sealed={version:1;iv:Uint8Array;ciphertext:ArrayBuffer};
type Entry={key:CryptoKey;sealed?:Sealed};
function request<T>(pending:IDBRequest<T>):Promise<T>{return new Promise((resolve,reject)=>{pending.onsuccess=()=>resolve(pending.result);pending.onerror=()=>reject(Error('DRAFT_STORAGE_FAILED'));});}
function complete(transaction:IDBTransaction):Promise<void>{return new Promise((resolve,reject)=>{transaction.oncomplete=()=>resolve();transaction.onerror=transaction.onabort=()=>reject(Error('DRAFT_STORAGE_FAILED'));});}
function database():Promise<IDBDatabase>{
 if(!globalThis.indexedDB||!globalThis.crypto?.subtle)return Promise.reject(Error('DRAFT_SECURE_STORAGE_UNAVAILABLE'));
 return new Promise((resolve,reject)=>{
  const open=indexedDB.open(DATABASE,1);
  open.onupgradeneeded=()=>open.result.createObjectStore('accounts');
  open.onerror=open.onblocked=()=>reject(Error('DRAFT_STORAGE_FAILED'));
  open.onsuccess=()=>{const db=open.result;db.onversionchange=()=>db.close();resolve(db);};
 });
}
async function readEntry(db:IDBDatabase,scope:string):Promise<Entry|undefined>{
 const transaction=db.transaction('accounts','readonly'),done=complete(transaction);
 const [entry]=await Promise.all([request(transaction.objectStore('accounts').get(scope)),done]);return entry;
}
function aad(scope:string){return new TextEncoder().encode('DARI private draft v1\0'+scope);}
function validKey(key:CryptoKey){return key instanceof CryptoKey&&!key.extractable&&key.type==='secret'&&key.algorithm.name==='AES-GCM';}

/** The key is non-exportable, origin-local, and never placed in localStorage or sent to a server. */
export const webDraftVault:PrivateDraftStore={
 async read(scope){
  const db=await database();
  try{
   const entry=await readEntry(db,scope);if(!entry)return null;
   if(!validKey(entry.key)||!entry.sealed||entry.sealed.version!==1||!(entry.sealed.iv instanceof Uint8Array)||entry.sealed.iv.byteLength!==12)throw Error('DRAFT_LOAD_FAILED');
   const plain=await crypto.subtle.decrypt({name:'AES-GCM',iv:entry.sealed.iv as Uint8Array<ArrayBuffer>,additionalData:aad(scope)},entry.key,entry.sealed.ciphertext);
   return new TextDecoder('utf-8',{fatal:true}).decode(plain);
  }finally{db.close();}
 },
 async write(scope,value){
  const db=await database();
  try{
   const old=await readEntry(db,scope);
   if(old&&!validKey(old.key))throw Error('DRAFT_KEY_UNAVAILABLE');
   const candidate=old?.key??await crypto.subtle.generateKey({name:'AES-GCM',length:256},false,['encrypt','decrypt']);
   const iv=crypto.getRandomValues(new Uint8Array(12));
   const ciphertext=await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:aad(scope)},candidate,new TextEncoder().encode(value));
   const transaction=db.transaction('accounts','readwrite'),done=complete(transaction),store=transaction.objectStore('accounts');
   // Atomic key + ciphertext write. Refuse a cross-tab key race instead of overwriting unreadable data.
   const current=store.get(scope);
   current.onsuccess=()=>{
    if(!old&&current.result){transaction.abort();return;}
    store.put({key:candidate,sealed:{version:1,iv,ciphertext}} satisfies Entry,scope);
   };
   await done;
  }finally{db.close();}
 },
 async remove(scope){
  const db=await database();
  try{const transaction=db.transaction('accounts','readwrite'),done=complete(transaction);transaction.objectStore('accounts').delete(scope);await done;}
  finally{db.close();}
 }
};
