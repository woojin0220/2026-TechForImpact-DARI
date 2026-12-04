import {webFeedbackBuild} from '../platform/feedbackBuild';
import {WebFeedback,exampleSource} from './WebFeedback';
import { lazy, Suspense, useEffect, useRef, useState, type ReactNode } from 'react';
import { Capacitor } from '@capacitor/core';
import { intakeLanguages } from '../intakeCopy';
import { localizedLabel } from '../form/localize';
import { LanguageEntry } from '../app/LanguageEntry';
import { appTexts } from '../app/texts';
import { questions, questionGroups, sectionsForGroup, supportsConversation, isQuickQuestion, isCurrent, writtenAnswers, type Answer, type Question, type TranslationLanguage } from './model';
import { sessionDraftRepository, type ApplicationDraftRepository } from './repository';
import { useDraft } from './useDraft';
import { translateAnswer } from './translate';
import { downloadApplicationFile,type ApplicationFileFormat } from './download';
import {DownloadScreen} from './DownloadScreen';
import {applicationDownloadCopy} from './downloadCopy';
import { prepareDownload } from './prepareDownload';
import { applicationCopy, downloadCopy, translationFailure } from './copy';
import { QuickAnswer } from './QuickAnswer';
import { AnswerEditor } from './AnswerEditor';
import { SelectMenu } from '../ui/SelectMenu';
import { workspaceCopy, subsectionLabel } from './workspaceCopy';
import { designCopy } from './designCopy';
import { serializeFields, type FieldValues } from './structuredAnswer';
import { QuestionIntro } from './QuestionIntro';
import { guidanceKey,requiresGuidance } from './questionGuidance';
import { FormPreview } from './FormPreview';
import { previewCopy } from './previewCopy';
import { focusCopy } from './focusCopy';
import { isReviewed,reviewVersion } from './model';
import { pendingReviews } from './prepareDownload';
import { reviewCopy } from './reviewCopy';
import type { SentencePart } from './sentenceDraft';
import './application.css';
import { BackButton, Button, ScreenHeader } from '../ui/ScreenControls';
import {CommunityWelcome,needsCommunityWelcome} from '../community/CommunityWelcome';
import {applicationEntryCopy} from './entryCopy';
import {homeCopy,applicationCategories} from './homeCopy';
import {ApplicationTour} from './ApplicationTour';
import {applicationTourKey,needsApplicationTour,finishApplicationTour,type ApplicationTourMode} from './tour';
import {refreshCopy} from '../community/refreshCopy';
import {DraftSaveStatus} from './DraftSaveStatus';
import '../community/community.css';

const NarrativeWorkspace=lazy(()=>import('./NarrativeWorkspace').then(module=>({default:module.NarrativeWorkspace})));
const guestRepository=sessionDraftRepository({userId:null});
export default function Application({gate, headerAccessory, repository=guestRepository,initialLanguage,active=true,openRequest}: {gate?: ReactNode; headerAccessory?: ReactNode; repository?: ApplicationDraftRepository;initialLanguage?:string;active?:boolean;openRequest?:{revision:number;question?:string;download?:boolean}|null}) {
 const {language,setLanguage,answers,setAnswers,loaded,storageError,saving}=useDraft(repository,initialLanguage);
 const [welcome,setWelcome]=useState(()=>needsCommunityWelcome(repository.scope,'application'));
 useEffect(()=>setWelcome(needsCommunityWelcome(repository.scope,'application')),[repository.scope]);
 const [conversation,setConversation]=useState(false);
 const [groupId,setGroupId] = useState<string|null>(null);
 const [categoryId,setCategoryId]=useState<string|null>(null);
 const [dismissedTours,setDismissedTours]=useState<string[]>([]);
 const [replayTour,setReplayTour]=useState<ApplicationTourMode|null>(null);
 const category=applicationCategories.find(item=>item.id===categoryId);
 const hc=homeCopy(language);
 const [selected,setSelected] = useState<string|null>(null);
 const [review,setReview]=useState(false);
 const [preview,setPreview]=useState(false);
 const [previewOriginalPage,setPreviewOriginalPage]=useState<number|undefined>();
 const previewScroll=useRef(0);
 const [setup,setSetup]=useState<'guide'|'language'|null>(null);
 const [preferred,setPreferred]=useState<{language:string;target:TranslationLanguage}|null>(null);
 const selectedRef=useRef(selected);
 selectedRef.current=selected;
 const activeRef=useRef(active);
 activeRef.current=active;
 const scrollPositions=useRef<Record<string,number>>({});
 const [busyId,setBusyId] = useState<string|null>(null);
 const [exporting,setExporting] = useState(false);
 const [downloadOpen,setDownloadOpen]=useState(false);
 const handledRequest=useRef<number|null>(null);
 const [pendingExportId,setPendingExportId]=useState<string|null>(null);
 const [exportFormat,setExportFormat]=useState<ApplicationFileFormat>('pdf');
 const busy = busyId !== null || exporting;
 useEffect(()=>{
  if(!active||!loaded||gate||!openRequest||handledRequest.current===openRequest.revision)return;
  handledRequest.current=openRequest.revision;setReview(false);setSetup(null);setPreview(false);setPendingExportId(null);
  if(openRequest.download){setSelected(null);setGroupId(null);setCategoryId(null);setDownloadOpen(true);return;}
  setDownloadOpen(false);const q=questions.find(q=>q.id===openRequest.question);
  if(!q){setSelected(null);setGroupId(null);setCategoryId(null);return;}
  setCategoryId(applicationCategories.find(c=>Number(q.id.split('.')[0])>=c.from&&Number(q.id.split('.')[0])<=c.to)?.id??null);setGroupId(q.id.split('.')[0]);setSelected(isQuickQuestion(q)?null:q.id);
 },[openRequest,active,loaded,gate]);
 const [error,setError] = useState('');
 const main = useRef<HTMLElement>(null);
 const c = applicationCopy(language);
 const d=designCopy(language);
 const f=focusCopy(language);
 const dc = downloadCopy(language);
 const wc = workspaceCopy(language);
 const rc=reviewCopy(language),pending=pendingReviews(answers);
 function confirmAnswer(id:string,checked:boolean){setAnswers(previous=>{const a=previous[id];if(!a||!isCurrent(a,id))return previous;return {...previous,[id]:{...a,reviewed:checked?reviewVersion(a):undefined}};});}
 const native = Capacitor.isNativePlatform();
 useEffect(() => { if (language) { document.documentElement.lang=language; document.documentElement.dir=['ar','fa'].includes(language)?'rtl':'ltr'; } },[language]);
 const group = questionGroups.find(g => g.id===groupId);
 const question = questions.find(q => q.id===selected);
 const wholeTable = question?.fields[0].type==='table' && question.id===group?.id;
 const remembered=Object.values(answers).filter(a=>a.guideKey||a.sectionGuideKey).at(-1);
 const defaults={language:preferred?.language??remembered?.language??language,target:preferred?.target??remembered?.targetLanguage??'ko'};
 const answer: Answer = (selected && answers[selected]) || {source:'',language:defaults.language,targetLanguage:defaults.target,korean:'',translatedSource:''};
 const quickQuestions=group?.questions.filter(isQuickQuestion)??[];
 const sectionQuestion:Question|null=group&&quickQuestions.length?{id:`section-${group.id}`,sectionKo:group.ko,sectionEn:group.en,notes:quickQuestions.flatMap(q=>q.notes),fields:quickQuestions.flatMap(q=>q.fields)}:null;
 const introQuestion=question??sectionQuestion;
 const introAnswer=question?answer:quickQuestions[0]?answers[quickQuestions[0].id]:undefined;
 const acknowledged=!!introQuestion&&(question?introAnswer?.guideKey:introAnswer?.sectionGuideKey)===guidanceKey(introQuestion,language);
 const showingIntro=!!introQuestion&&((!!question&&requiresGuidance(question)&&!acknowledged)||!!setup);
 const tourMode:ApplicationTourMode|null=showingIntro?null:question?(review?'review':'write'):group&&quickQuestions.length?'quick':!group&&!category?'home':null;
 const tourKey=tourMode?applicationTourKey(repository.scope,tourMode):'';
 const showTour=active&&!pendingExportId&&!!tourMode&&(replayTour===tourMode||(!dismissedTours.includes(tourKey)&&needsApplicationTour(repository.scope,tourMode)));
 function closeTour(){if(!tourMode)return;finishApplicationTour(repository.scope,tourMode);setDismissedTours(previous=>[...previous,tourKey]);setReplayTour(null);}
 useEffect(() => { if(!active)return;main.current?.focus({preventScroll:true});window.scrollTo(0,showingIntro?0:scrollPositions.current[selected?`${selected}:${review?'review':'write'}`:groupId?`group:${groupId}`:'root']??0); },[active,selected,groupId,categoryId,review,setup,showingIntro]);
 const entries = writtenAnswers(answers);
 const label = (ko:string,en:string) => localizedLabel(language,ko,en);
 function changeAnswer(id: string, source: string, korean?: string) {
  setAnswers(prev => {
   const saved = prev[id];
   const current = saved ?? {source:'',language:defaults.language,targetLanguage:defaults.target,korean:'',translatedSource:''};
   const translated = korean;
   return {...prev,[id]:{...current,source,...(translated!==undefined ? {korean:translated,translatedSource:source,translatedTarget:current.targetLanguage??'ko',translatedLanguage:current.language} : {})}};
  }); setError('');
 }
 function updateSentence(field:string,text:string,parts:SentencePart[],structured:boolean){
  if(!question)return;
  setAnswers(prev=>{const current=prev[question.id]??answer,fieldValues=structured?{...current.fieldValues,[field]:text}:current.fieldValues;return {...prev,[question.id]:{...current,...(structured?{fieldValues}:{}),source:structured?serializeFields(question,fieldValues!,current.language):text,sentenceDrafts:{...current.sentenceDrafts,[field]:parts}}};});setError('');
 }
 function updateFields(fieldValues:FieldValues,id=selected){
  const q=questions.find(q=>q.id===id);if(!q)return;
  setAnswers(prev=>{const current=prev[q.id]??{source:'',language:defaults.language,targetLanguage:defaults.target,korean:'',translatedSource:''};return {...prev,[q.id]:{...current,fieldValues,source:serializeFields(q,fieldValues,current.language)}};});setError('');
 }
 function finishIntro(source:string,target:TranslationLanguage,key:string){
  setPreferred({language:source,target});
  setAnswers(prev=>{const next={...prev};for(const q of question?[question]:quickQuestions){const current=next[q.id]??{source:'',language:source,korean:'',translatedSource:''};next[q.id]={...current,language:source,targetLanguage:target,...(question?{guideKey:key}:{sectionGuideKey:key}),...(current.language!==source?{translatedSource:'',...(current.fieldValues?{source:serializeFields(q,current.fieldValues,source)}:{})}:{})};}return next;});setSetup(null);
 }
 function remember(){scrollPositions.current[selected?`${selected}:${review?'review':'write'}`:groupId?`group:${groupId}`:'root']=window.scrollY;}
 function openQuestion(id:string){remember();setSetup(null);setReview(false);setSelected(id);setError('');}
 function leaveQuestion(){remember();setSetup(null);setReview(false);setSelected(null);if(group?.questions.length===1)setGroupId(null);}
 function goBack() {
  if(pendingExportId){returnToDownload();return;}
  if(!group&&!question&&categoryId){setCategoryId(null);window.scrollTo(0,0);return;}
  if(showingIntro&&setup&&acknowledged){setSetup(null);return;}
  if(showingIntro){if(question)leaveQuestion();else{setSetup(null);setGroupId(null);}return;}
  if(review){remember();setReview(false);return;}
  if(question)leaveQuestion();
  else{remember();setGroupId(null);}
 }
 async function translate(id: string | null = selected) {
  const snapshot=id ? answers[id] : undefined;
  if(!id || busy || !snapshot?.source.trim()) return;
  if(isCurrent(snapshot,id)&&selectedRef.current===id){scrollPositions.current[`${id}:write`]=window.scrollY;scrollPositions.current[`${id}:review`]=0;setReview(true);return;}
  if(activeRef.current)scrollPositions.current[`${id}:write`]=window.scrollY;
  setBusyId(id);setError('');
  try {
   const target=snapshot.targetLanguage??'ko';
   const korean=await translateAnswer(snapshot.source,snapshot.language,id,target);
   setAnswers(prev => ({...prev,[id]:{...prev[id],korean,translatedSource:snapshot.source,translatedTarget:target,translatedLanguage:snapshot.language}}));
   if(selectedRef.current===id){if(activeRef.current)scrollPositions.current[`${id}:write`]=window.scrollY;scrollPositions.current[`${id}:review`]=0;setReview(true);}
  } catch (error) { if(!(error instanceof Error && error.message==='TRANSLATION_CANCELLED'))setError(translationFailure(error,language,c.error)); } finally { setBusyId(null); }
 }
 async function exportApplication(format:ApplicationFileFormat) {
  if(busy || !entries.length) return;
  if(pending.length){setDownloadOpen(true);return;}
  setExporting(true);setError('');
  try {
   const ready=await prepareDownload(answers);
   await downloadApplicationFile(ready,format);
  } catch (error) { setError(translationFailure(error,language,dc.error)); } finally { setExporting(false); }
 }
 function returnToDownload(){setPendingExportId(null);setSelected(null);setGroupId(null);setCategoryId(null);setSetup(null);setReview(false);setError('');setDownloadOpen(true);window.scrollTo(0,0);}
 function openDownloadQuestion(id:string){const q=questions.find(q=>q.id===id);if(!q)return;setPendingExportId(id);setDownloadOpen(false);setSetup(null);setReview(!isQuickQuestion(q)&&isCurrent(answers[id],id));setCategoryId(applicationCategories.find(c=>Number(id.split('.')[0])>=c.from&&Number(id.split('.')[0])<=c.to)?.id??null);setGroupId(id.split('.')[0]);setSelected(isQuickQuestion(q)?null:id);setError('');if(isQuickQuestion(q))requestAnimationFrame(()=>{const target=document.getElementById(`question-${id}`);for(let node=target?.parentElement;node;node=node.parentElement)if(node instanceof HTMLDetailsElement)node.open=true;target?.scrollIntoView({block:'center'});});}

 if(!loaded)return null;
 if(!language) return <><LanguageEntry texts={appTexts('en')} status={null} locked={false} onSelect={setLanguage}/>{storageError&&<p role="alert" className="application-warning">{c.storage}</p>}</>;
 if(gate) return <div className="application-page">{gate}</div>;
 if(welcome)return <div className="application-page application-welcome" dir={['ar','fa'].includes(language)?'rtl':'ltr'}>{active&&<CommunityWelcome key={repository.scope} section="application" owner={repository.scope} language={language} title={c.title} messages={applicationEntryCopy(language)} onDone={()=>setWelcome(false)}/>}</div>;
 if(downloadOpen)return <DownloadScreen active={active} answers={answers} language={language} format={exportFormat} onFormat={setExportFormat} onFix={openDownloadQuestion} onDownload={()=>void exportApplication(exportFormat)} onBack={()=>{setDownloadOpen(false);setError('');}} busy={busy} error={error} headerAccessory={headerAccessory}/>;
 if(preview)return <FormPreview answers={answers} language={language} selected={selected} initialOriginalPage={previewOriginalPage} onBack={()=>{setPreview(false);requestAnimationFrame(()=>window.scrollTo(0,previewScroll.current));}} onEdit={id=>{const q=questions.find(q=>q.id===id);if(!q)return;setPreview(false);setSetup(null);setReview(false);setCategoryId(applicationCategories.find(c=>Number(id.split('.')[0])>=c.from&&Number(id.split('.')[0])<=c.to)?.id??null);setGroupId(id.split('.')[0]);setSelected(isQuickQuestion(q)?null:id);}}/>;
 if(conversation && question) return <Suspense fallback={<p role="status">{wc.title}…</p>}><NarrativeWorkspace scope={repository.scope} language={answer.language} identityValues={Object.entries(answers).filter(([id])=>['1.2','1.3','1.4','1.5','1.9','1.10','1.11','1.12'].includes(id)).map(([,a])=>a.source)} onBack={()=>setConversation(false)}/></Suspense>;
 return <div className={`application-page${group || question ? ' application-writing' : ''}${question&&!showingIntro&&!review?' application-focused':''}${showingIntro?' application-onboarding':''}`} dir={['ar','fa'].includes(language)?'rtl':'ltr'}>
  <ScreenHeader className="application-header" titleClassName="application-brand" title={c.title} leading={(group||question||category)&&<BackButton className="application-back" label={pendingExportId?applicationDownloadCopy(language)[15]:review?d.edit:c.back} disabled={exporting} onClick={goBack}/>} actions={<div className="application-tools">{tourMode&&<button type="button" className="community-tour-entry" aria-label={refreshCopy(language).tour} onClick={()=>setReplayTour(tourMode)}>?</button>}{!question&&<SelectMenu label={c.language} value={language} disabled={busy} onChange={setLanguage} options={intakeLanguages.map(l=>({value:l.code,label:l.name}))}/>} {headerAccessory}</div>} />
  <main id="main" tabIndex={-1} ref={main} className="application-main">
   {webFeedbackBuild&&<WebFeedback language={language} onExample={!group&&!question&&!category?()=>{
    if(answers['14.2']?.source&&answers['14.2'].source!==exampleSource&&!window.confirm(language==='ko'?'14.2의 작성 내용을 가상 예시로 바꿀까요?':'Replace answer 14.2 with the fictional example?'))return;
    setAnswers(prev=>({...prev,'14.2':{source:exampleSource,language:'en',targetLanguage:'ko',korean:'',translatedSource:''}}));
    setCategoryId(applicationCategories.at(-1)!.id);setGroupId('14');setSelected('14.2');setReview(false);setSetup(null);setError('');
   }:undefined}/>}
   {loaded&&!storageError&&<DraftSaveStatus language={language} saving={saving} persistent={repository.persistence==='device'}/>}
   {storageError && <p role="alert" className="application-warning">{c.storage}</p>}
   {error && <p role="alert" className="application-warning">{error}</p>}
   {showingIntro&&introQuestion?<QuestionIntro key={`${introQuestion.id}:${guidanceKey(introQuestion,language)}:${setup??'entry'}`} active={active} question={introQuestion} section={!question} language={language} sourceLanguage={introAnswer?.language??defaults.language} targetLanguage={introAnswer?.targetLanguage??defaults.target} acknowledged={acknowledged} settings={setup==='language'} confirmationRequired={requiresGuidance(introQuestion)} onFinish={finishIntro}/>:!question ? <>
    <div className="application-heading"><div>{group?<h2 className="application-section-title">{label(group.ko,group.en)}</h2>:<><h2 className="application-home-title">{category?hc[category.title]:hc[0]}</h2><p>{category?hc[category.description]:hc[1]}</p></>}</div></div>
    <Button className="form-preview-trigger" onClick={()=>{previewScroll.current=window.scrollY;setPreviewOriginalPage(undefined);setPreview(true);}}>{previewCopy(language).title} ↗</Button>
    {group&&sectionQuestion&&<div className="focus-tools"><button type="button" onClick={()=>setSetup('guide')}>{f.guide}</button><button type="button" disabled={busy} onClick={()=>setSetup('language')}>{f.settings}</button></div>}
    {!group&&!category&&<>
     {entries.length>0&&<Button className="application-resume" onClick={()=>{const q=entries.at(-1)!.question;setCategoryId(applicationCategories.find(item=>Number(q.id.split('.')[0])>=item.from&&Number(q.id.split('.')[0])<=item.to)!.id);setGroupId(q.id.split('.')[0]);setSelected(isQuickQuestion(q)?null:q.id);setReview(false);setSetup(null);}}>{hc[8]} &#8594;</Button>}
     <ol className="application-category-list">{applicationCategories.map(item=><li key={item.id}><button type="button" onClick={()=>setCategoryId(item.id)}><span className="category-range" dir="ltr">{item.from}-{item.to}</span><span><strong>{hc[item.title]}</strong><small>{hc[item.description]}</small></span><span aria-hidden="true">&#8250;</span></button></li>)}</ol>
    </>}
    {!group&&category?.id==='reasons'&&<details className="application-section13"><summary><span dir="ltr">13</span><strong>{hc[9]}</strong></summary><p>{hc[12]}</p><p>{hc[10]}</p><p>{hc[11]}</p><Button variant="quiet" onClick={()=>{previewScroll.current=window.scrollY;setPreviewOriginalPage(11);setPreview(true);}}>{previewCopy(language).original} &#8594;</Button></details>}
    {!group&&category&&<ol className="question-list">{!group ? questionGroups.filter(g=>Number(g.id)>=category.from&&Number(g.id)<=category.to).map(g=>{
     const count=g.questions.filter(q=>answers[q.id]?.source.trim()).length;
     return <li key={g.id}><button className="question-card" disabled={exporting} onClick={()=>{remember();setSetup(null);setGroupId(g.id);setReview(false);if(g.questions.length===1 && !isQuickQuestion(g.questions[0])) setSelected(g.questions[0].id);setError('');}}><span className="question-number" dir="ltr">{g.id}</span><span className="question-label">{label(g.ko,g.en).replace(/^\d+\.\s*/, '')}</span><span className={`question-state ${count?'has-answer':''}`}>{count} / {g.questions.length}</span><span aria-hidden="true">›</span></button></li>;
    }) : null}</ol>}
    {!group&&!category&&<section className="application-output"><Button variant="primary" aria-live="polite" disabled={!entries.length||busy} onClick={()=>{setDownloadOpen(true);setError('');window.scrollTo(0,0);}}>{hc[13]} &#8594;</Button><p>PDF · HWP</p></section>}
    {group && <div className="question-sections">{sectionsForGroup(group.id).map((section,index,sections)=>{
     const count=section.questions.filter(q=>answers[q.id]?.source.trim()).length;
     const items=<ol className="question-list">{section.questions.map(q=>{
     const a=answers[q.id];
     if (isQuickQuestion(q)) return <li key={q.id}><QuickAnswer question={q} answer={a} language={language} busy={exporting||busyId===q.id} blocked={busy} onConfirm={checked=>{confirmAnswer(q.id,checked);if(checked&&pendingExportId===q.id)returnToDownload();}} onChange={(source,korean)=>changeAnswer(q.id,source,korean)} onFields={values=>updateFields(values,q.id)} onTranslate={()=>void translate(q.id)} onKorean={korean=>setAnswers(prev=>({...prev,[q.id]:{...prev[q.id],korean}}))}/></li>;
     return <li key={q.id}><button className="question-card" disabled={exporting} onClick={()=>openQuestion(q.id)}><span className="question-number" dir="ltr">{q.id}</span><span className="question-label">{label(q.fields[0].ko,q.fields[0].en)}</span><span className={`question-state ${a?.source.trim()?'has-answer':''}`}>{a?.source.trim()?(isReviewed(a,q.id)?rc.confirmed:isCurrent(a,q.id)?rc.pending:c.written):c.empty}</span><span aria-hidden="true">›</span></button></li>;

     })}</ol>;
     return sections.length===1 || section.questions.length===1 ? <div key={section.id}>{items}</div> : <details className="question-section" key={`${group.id}-${section.id}`} open={index===0}>
      <summary><span>{subsectionLabel(section.id,language,label(section.ko,section.en))}</span><span className="question-section-count">{count} / {section.questions.length}</span></summary>{items}
     </details>;
    })}</div>}
   </> : <>
    <ol className="writing-progress" aria-label={c.title}><li aria-current={!review?'step':undefined} className={!review?'active':''}><span aria-hidden="true">01</span>{d.write}</li><li aria-current={review?'step':undefined} className={review?'active':''}><span aria-hidden="true">02</span>{d.review}</li></ol>
    {!wholeTable&&<p className="application-eyebrow">{label(question.sectionKo,question.sectionEn)}</p>}
    <header className={`writing-question${wholeTable?' section-question':''}${review?' review-question':''}`}><h2 id="writing-question-title">{wholeTable?label(question.sectionKo,question.sectionEn):<><span className="question-inline-number" dir="ltr">{question.id}.</span> {label(question.fields[0].ko,question.fields[0].en)}</>}</h2>
    </header>
    <button className="question-preview-trigger" type="button" onClick={()=>{previewScroll.current=window.scrollY;setPreviewOriginalPage(undefined);setPreview(true);}}>{previewCopy(language).title} ↗</button>
    <AnswerEditor key={question.id} question={question} answer={answer} language={language} busy={busy} review={review} onFields={updateFields} onSentence={updateSentence} onGuidance={()=>{remember();setSetup('guide');}} onSettings={()=>{remember();setSetup('language');}}
     onTranslate={()=>void translate()} onKorean={korean=>setAnswers(prev=>({...prev,[question.id]:{...prev[question.id],korean}}))}
     onConfirm={checked=>confirmAnswer(question.id,checked)} onEdit={()=>{remember();setReview(false);}} onSave={()=>pendingExportId===question.id?returnToDownload():leaveQuestion()}/>
    {!native&&!webFeedbackBuild&&!review&&supportsConversation(question)&&<details className="conversation-option"><summary>{wc.entry}</summary><button className="secondary conversation-entry" disabled={busy} onClick={()=>setConversation(true)}>{wc.entry}<span aria-hidden="true">›</span></button></details>}

   </>}
  </main>
  {showTour&&tourMode&&<ApplicationTour key={`${repository.scope}:${tourMode}`} language={language} mode={tourMode} onClose={closeTour}/>}
 </div>;
}
