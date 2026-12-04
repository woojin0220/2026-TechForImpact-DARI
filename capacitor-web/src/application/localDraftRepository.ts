import {Capacitor,registerPlugin} from '@capacitor/core';
import {persistentDraftRepository,erasePersistentDraft,type PrivateDraftStore} from './durableDraftRepository';
import {sessionDraftRepository,type ApplicationDraftRepository,type DraftOwner} from './repository';
import {webDraftVault} from './webDraftVault';

const vault=registerPlugin<{read(options:{scope:string}):Promise<{value:string|null}>;write(options:{scope:string;value:string}):Promise<void>;remove(options:{scope:string}):Promise<void>}>('PrivateDraftVault');
const nativeStore:PrivateDraftStore={async read(scope){return (await vault.read({scope})).value;},async write(scope,value){await vault.write({scope,value});},async remove(scope){await vault.remove({scope});}};
export function localDraftRepository(owner:DraftOwner):ApplicationDraftRepository {
 if(!owner.userId)return sessionDraftRepository(owner);
 return persistentDraftRepository(owner,Capacitor.getPlatform()==='android'?nativeStore:webDraftVault);
}
export async function eraseLocalDraft(owner:DraftOwner){
 await erasePersistentDraft(owner,Capacitor.getPlatform()==='android'?nativeStore:webDraftVault);
}
