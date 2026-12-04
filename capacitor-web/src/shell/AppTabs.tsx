import { localTestEntryEnabled } from '../platform/feedbackBuild';
import { useCallback, useEffect, useMemo, useState } from 'react';
import App from '../application/Application';
import { localDraftRepository } from '../application/localDraftRepository';
import { TabBar } from './TabBar';
import { ProcedureGuide } from '../procedure/ProcedureGuide';
import { CommunityTab } from './CommunityTab';
import { AuthProvider, useAuth } from '../platform/AuthContext';
import { accountCopyFor } from '../platform/accountCopy';
import { needsSignIn, ProfilePanel, SignInFront, UserButton } from './AccountShell';
import { readActiveTab, tabsCopyFor, writeActiveTab, type AppTab } from './tabsCopy';
import { useDocumentLanguage, useKeyboardOpen } from './useShellEnvironment';
import { devSupervisorCopyFor } from '../platform/devSupervisorCopy';
import './tabs.css';
import '../platform/account.css';
import type {ApplicationTarget} from '../scheduler/SchedulerWorkspace';

/** App frame: the existing application flow plus the scheduler and community tabs. */
export function AppTabs() {
  return <AuthProvider><Shell /></AuthProvider>;
}

function Shell() {
  const [tab, setTab] = useState<AppTab>(() => readActiveTab());
  const [profileOpen, setProfileOpen] = useState(false);
  const [applicationRequest,setApplicationRequest]=useState<(ApplicationTarget & {revision:number})|null>(null);
  const language = useDocumentLanguage();
  const keyboardOpen = useKeyboardOpen();
  const copy = tabsCopyFor(language);
  const accountCopy = accountCopyFor(language);
  const { state, exitSupervisor,entryRevision=0 } = useAuth();
  const supervisor = state.status === 'development';
  const supervisorCopy = devSupervisorCopyFor(language);
  const userId=state.status==='signedIn'?state.session.user.id:state.status==='development'?state.account.profile.user_id:null;
  const draftRepository=useMemo(()=>localDraftRepository({userId}),[userId]);
  const signingIn = needsSignIn(state) || (localTestEntryEnabled && state.status === 'unconfigured');
  const returnToApplication = useCallback(() => {
    setProfileOpen(false);
    setTab('application');
    requestAnimationFrame(() => {
      const target = document.getElementById('main') ?? document.querySelector<HTMLElement>('.tab-bar-item[aria-current="page"]');
      target?.focus({ preventScroll: true });
    });
  }, []);
  useEffect(() => { writeActiveTab(tab); }, [tab]);
  useEffect(() => { if (tab !== 'application') window.scrollTo(0, 0); }, [tab]);
  // Signing out from the profile returns to the sign-in screen.
  useEffect(() => { if (state.status === 'signedOut') setProfileOpen(false); }, [state.status]);
  useEffect(() => {
    if (entryRevision>0) { setTab('application'); setProfileOpen(false); }
  }, [entryRevision]);
  const openProfile = () => { setProfileOpen(true); window.scrollTo(0, 0); };
  const userButton = <UserButton copy={accountCopy} onOpen={openProfile} />;
  const gate = signingIn ? <SignInFront copy={accountCopy} language={language} /> : undefined;
  const showApp = tab === 'application' || signingIn;
  return <div className={`tab-root${keyboardOpen ? ' keyboard-open' : ''}${signingIn ? ' signing-in' : ''}`}>
    {supervisor && <div className="dev-guest-banner" dir={['ar', 'fa'].includes(language) ? 'rtl' : 'ltr'} role="status">
      <span>{supervisorCopy.active}</span><button type="button" onClick={exitSupervisor}>{supervisorCopy.exit}</button>
    </div>}
    <div className="tab-panel" hidden={!showApp || profileOpen}><App key={draftRepository.scope} active={showApp&&!profileOpen} repository={draftRepository} initialLanguage={userId?language:undefined} gate={gate} headerAccessory={userButton} openRequest={applicationRequest}/></div>
    {!signingIn && profileOpen && <div className="tab-panel"><ProfilePanel copy={accountCopy} language={language} onClose={() => setProfileOpen(false)} /></div>}
    {!signingIn && !profileOpen && tab === 'scheduler' && <div className="tab-panel"><ProcedureGuide key={userId??'guest'} examples={localTestEntryEnabled&&state.status==='development'?state.account.profile.preferred_language:undefined} language={language} ownerScope={userId?`account:${userId}`:'guest'} onBack={returnToApplication} repository={draftRepository} onOpenApplication={target=>{setApplicationRequest({...target,revision:Date.now()});returnToApplication();}} headerAccessory={userButton} /></div>}
    {!signingIn && !profileOpen && tab === 'community' && <div className="tab-panel"><CommunityTab copy={copy} language={language} onOpenProfile={openProfile} /></div>}
    {!signingIn && <TabBar active={tab} copy={copy} onSelect={next => { setProfileOpen(false); setTab(next); }} />}
  </div>;
}
