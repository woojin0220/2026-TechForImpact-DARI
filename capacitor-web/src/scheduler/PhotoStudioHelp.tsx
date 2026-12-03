import {useState, type MouseEvent} from 'react';
import {Capacitor, registerPlugin} from '@capacitor/core';
import {studioQuery, studioWebUrl} from './photoStudio';
import {photoStudioCopy} from './photoStudioCopy';

const finder = registerPlugin<{search(options:{query:string}):Promise<{opened:string}>}>('PhotoStudioFinder');
const request = '난민신청서에 제출할 사진이 필요합니다.\n3.5cm × 4.5cm 사진 1장을 촬영하고 인화해 주세요.';
function Pin(){return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s7-6 7-12a7 7 0 1 0-14 0c0 6 7 12 7 12Z M9 9a3 3 0 1 0 6 0 3 3 0 0 0-6 0"/></svg>;}
function Arrow(){return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 17 17 7 M7 7h10v10"/></svg>;}

export function PhotoStudioHelp({language,places,source,sourceLabel}:{language:string;places:string[];source:string;sourceLabel:string}){
 const c=photoStudioCopy(language),[area,setArea]=useState(places[0]??''),[query,setQuery]=useState(studioQuery()),[error,setError]=useState('');
 const [copied,setCopied]=useState(false),[busy,setBusy]=useState(false);
 async function open(e:MouseEvent<HTMLAnchorElement>,next:string){
  setQuery(next);setError('');
  if(Capacitor.getPlatform()!=='android')return;
  e.preventDefault();if(busy)return;setBusy(true);
  try{await finder.search({query:next});}catch{setError(c.openError);}finally{setBusy(false);}
 }
 async function copyRequest(){
  try{await navigator.clipboard.writeText(request);setCopied(true);}catch{setError(c.copyError);}
 }
 return <div className="sw-photo-help" dir={['ar','fa'].includes(language)?'rtl':'ltr'}>
  <div className="sw-photo-requirements"><div className="sw-photo-size" aria-hidden="true"><svg viewBox="0 0 40 52"><circle cx="20" cy="19" r="7"/><path d="M7 44v-5c0-13 26-13 26 0v5"/></svg></div><div><strong dir="ltr">3.5 × 4.5 cm</strong><p>{c.spec}</p><a href={source} target="_blank" rel="noopener noreferrer">{sourceLabel}<Arrow/></a></div></div>
  <section className="sw-studio-search" aria-labelledby="sw-studio-title"><h3 id="sw-studio-title">{c.findTitle}</h3>
   <a className="dari-button primary sw-studio-link" href={studioWebUrl(studioQuery())} target="_blank" rel="noopener noreferrer" onClick={e=>void open(e,studioQuery())} aria-disabled={busy}><Pin/>{c.nearby}<Arrow/></a>
   <p className="sw-studio-privacy">{c.locationNote}</p>
   <details className="sw-studio-area"><summary>{c.areaTitle}</summary><label htmlFor="sw-studio-area-input">{c.areaLabel}</label>
    {places.length>0&&<div className="sw-studio-places">{places.map(place=><button type="button" key={place} aria-pressed={area===place} onClick={()=>setArea(place)}>{place}</button>)}</div>}
    <input id="sw-studio-area-input" value={area} onChange={e=>setArea(e.target.value)} maxLength={120} placeholder={c.placeholder}/>
    {area.trim()?<a className="dari-button secondary sw-studio-link" href={studioWebUrl(studioQuery(area))} target="_blank" rel="noopener noreferrer" onClick={e=>void open(e,studioQuery(area))} aria-disabled={busy}>{c.areaSearch}<Arrow/></a>:<button type="button" className="dari-button secondary sw-studio-link" disabled>{c.areaSearch}<Arrow/></button>}
   </details>
   <p className="sw-studio-next">{c.mapHint}</p><a className="sw-studio-web" href={studioWebUrl(query)} target="_blank" rel="noopener noreferrer">{c.web}<Arrow/></a>
   {error&&<p className="sw-warning" role="alert">{error}</p>}
  </section>
  <section className="sw-studio-request" aria-labelledby="sw-request-title"><h3 id="sw-request-title">{c.showTitle}</h3><p>{c.showHint}</p><blockquote lang="ko" dir="ltr">{request}</blockquote><button className="sw-inline" type="button" onClick={()=>void copyRequest()}>{copied?c.copied:c.copy}</button><span role="status" className="sw-sr">{copied?c.copied:''}</span></section>
 </div>;
}
