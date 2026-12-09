import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  CalendarDays,
  ClipboardList,
  HeartHandshake,
  Languages,
  Printer,
  Users,
} from 'lucide-react';
import {
  AudienceTabId,
  buildResolvedGirlsSchedule,
  buildResolvedSchedule,
  ParentLang,
  PROGRAM_INFO,
  PublicProgramState,
  ScheduleTeam,
  SHELL_COPY,
} from './data/programData';
import {
  getPhoenixNow,
  safeGetStorage,
  safeSetStorage,
  triggerPrintDocument,
} from './utils/helpers';
import {
  fetchPublicState,
  loadCachedPublicState,
  saveCachedPublicState,
} from './utils/appsScript';
import { TodayScheduleTab } from './components/TodayScheduleTab';
import { ParentsFamiliesTab } from './components/ParentsFamiliesTab';
import { PlayersBrigadeTab } from './components/PlayersBrigadeTab';
import { CoachToolkitTab } from './components/CoachToolkitTab';
import { PlayerCardsTab } from './components/PlayerCardsTab';
import { PrintSheets } from './components/PrintSheets';
import { TeamSplashScreen } from './components/TeamSplashScreen';

interface NavTabDef {
  id: AudienceTabId;
  icon: React.FC<{ className?: string; 'aria-hidden'?: boolean }>;
}

const BasketballCardIcon: React.FC<{ className?: string; 'aria-hidden'?: boolean }> = ({
  className = 'w-4 h-4',
  'aria-hidden': ariaHidden = true,
}) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={2}
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    aria-hidden={ariaHidden}
  >
    <rect x="4" y="2.5" width="16" height="19" rx="2.5" />
    <circle cx="12" cy="10.5" r="3.75" />
    <path d="M8.5 10.5h7" />
    <path d="M12 6.75v7.5" />
    <path d="M8 17.5h8" />
  </svg>
);

const AUDIENCE_TABS: NavTabDef[] = [
  { id: 'today', icon: CalendarDays },
  { id: 'cards', icon: BasketballCardIcon },
  { id: 'parents', icon: HeartHandshake },
  { id: 'players', icon: Users },
  { id: 'coach', icon: ClipboardList },
];

interface InitialRouteParams {
  initialTeam: ScheduleTeam;
  showSplash: boolean;
  initialTab: AudienceTabId;
  autoScrollToPin: boolean;
}

function readInitialRouteParams(): InitialRouteParams {
  try {
    const params = new URLSearchParams(window.location.search);
    const rawTeam = (params.get('team') || '').trim().toLowerCase();
    const rawTab = (params.get('tab') || '').trim().toLowerCase();

    const hasValidTeam = rawTeam === 'boys' || rawTeam === 'girls';
    const initialTeam: ScheduleTeam = rawTeam === 'girls' ? 'girls' : 'boys';

    let initialTab: AudienceTabId = 'today';
    if (
      rawTab === 'coach' ||
      rawTab === 'cards' ||
      rawTab === 'parents' ||
      rawTab === 'players' ||
      rawTab === 'today'
    ) {
      initialTab = rawTab;
    }

    // If ?tab=coach or ?tab=cards is passed directly (with or without ?team=), jump straight into the hub
    const showSplash = !hasValidTeam && rawTab !== 'coach' && rawTab !== 'cards';
    const autoScrollToPin = rawTab === 'coach';

    return {
      initialTeam,
      showSplash,
      initialTab,
      autoScrollToPin,
    };
  } catch {
    return {
      initialTeam: 'boys',
      showSplash: true,
      initialTab: 'today',
      autoScrollToPin: false,
    };
  }
}

function syncUrlTeamParam(team: ScheduleTeam, tab?: AudienceTabId) {
  try {
    const url = new URL(window.location.href);
    url.searchParams.set('team', team);
    if (tab === 'coach' || tab === 'cards') {
      url.searchParams.set('tab', tab);
    } else if (url.searchParams.has('tab') && tab) {
      url.searchParams.delete('tab');
    }
    window.history.replaceState({}, '', `${url.pathname}${url.search}${url.hash}`);
  } catch {
    // Ignore history API restrictions inside sandboxed Google Sites iframes
  }
}

export function App() {
  const initialRoute = useMemo(() => readInitialRouteParams(), []);

  const [showSplash, setShowSplash] = useState<boolean>(initialRoute.showSplash);
  const [activeTeam, setActiveTeam] = useState<ScheduleTeam>(initialRoute.initialTeam);
  const [activeTab, setActiveTab] = useState<AudienceTabId>(initialRoute.initialTab);
  const [autoScrollToPin, setAutoScrollToPin] = useState<boolean>(initialRoute.autoScrollToPin);
  const [lang, setLang] = useState<ParentLang>(() => {
    const saved = safeGetStorage('mv_parent_lang', 'en');
    return saved === 'es' ? 'es' : 'en';
  });
  const [selectedWeekDate, setSelectedWeekDate] = useState<string>(() => getPhoenixNow().isoDate);
  const [publicState, setPublicState] = useState<PublicProgramState>(() => loadCachedPublicState());

  const rootRef = useRef<HTMLDivElement | null>(null);
  const hasMountedRef = useRef<boolean>(false);

  const desktopTabRefs = useRef<Record<AudienceTabId, HTMLButtonElement | null>>({
    today: null,
    cards: null,
    parents: null,
    players: null,
    coach: null,
  });

  // Persist global language choice
  useEffect(() => {
    safeSetStorage('mv_parent_lang', lang);
    document.documentElement.lang = lang;
  }, [lang]);

  // Hydrate live public_state from Apps Script on load (fails gracefully to localStorage/defaults)
  useEffect(() => {
    let active = true;
    void fetchPublicState().then(({ state }) => {
      if (active) setPublicState(state);
    });
    return () => {
      active = false;
    };
  }, []);

  // Scroll immediately to top on EVERY tab change (except initial deep-link to Coach PIN)
  useEffect(() => {
    if (!hasMountedRef.current) {
      hasMountedRef.current = true;
      return;
    }
    if (showSplash) return;
    try {
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    } catch {
      window.scrollTo(0, 0);
    }
    try {
      rootRef.current?.scrollIntoView({ behavior: 'instant' as ScrollBehavior, block: 'start' });
    } catch {
      rootRef.current?.scrollIntoView();
    }
  }, [activeTab, showSplash]);

  // Ensure print mode attribute cleans up cleanly after printing
  useEffect(() => {
    const handleAfterPrint = () => {
      document.body.removeAttribute('data-print-doc');
    };
    window.addEventListener('afterprint', handleAfterPrint);
    return () => window.removeEventListener('afterprint', handleAfterPrint);
  }, []);

  const updatePublicState = useCallback(
    (updater: (prev: PublicProgramState) => PublicProgramState) => {
      setPublicState((prev) => {
        const next = updater(prev);
        saveCachedPublicState(next);
        return next;
      });
    },
    []
  );

  const resolvedBoysSchedule = useMemo(
    () =>
      buildResolvedSchedule(
        publicState.game1Date,
        publicState.game1Confirmed,
        publicState.teams?.boys?.scores ?? publicState.scores
      ),
    [publicState.game1Date, publicState.game1Confirmed, publicState.teams, publicState.scores]
  );

  const resolvedGirlsSchedule = useMemo(
    () =>
      buildResolvedGirlsSchedule(
        publicState.game1Date,
        publicState.game1Confirmed,
        publicState.teams?.girls?.scores ?? {}
      ),
    [publicState.game1Date, publicState.game1Confirmed, publicState.teams]
  );

  const handleSelectHubTeam = useCallback(
    (team: ScheduleTeam) => {
      setActiveTeam(team);
      setShowSplash(false);
      syncUrlTeamParam(team, activeTab);
    },
    [activeTab]
  );

  const switchTab = (next: AudienceTabId) => {
    if (next !== 'coach') setAutoScrollToPin(false);
    setActiveTab(next);
    syncUrlTeamParam(activeTeam, next);
    // Also reset scroll immediately if user clicks the already-active tab
    if (next === activeTab) {
      try {
        window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
      } catch {
        window.scrollTo(0, 0);
      }
      try {
        rootRef.current?.scrollIntoView({ behavior: 'instant' as ScrollBehavior, block: 'start' });
      } catch {
        rootRef.current?.scrollIntoView();
      }
    }
  };

  const handleTabKeyDown = (
    e: React.KeyboardEvent<HTMLButtonElement>,
    idx: number,
    isDesktop: boolean
  ) => {
    let nextIdx: number | null = null;
    if (e.key === 'ArrowRight') nextIdx = (idx + 1) % AUDIENCE_TABS.length;
    else if (e.key === 'ArrowLeft')
      nextIdx = (idx - 1 + AUDIENCE_TABS.length) % AUDIENCE_TABS.length;
    else if (e.key === 'Home') nextIdx = 0;
    else if (e.key === 'End') nextIdx = AUDIENCE_TABS.length - 1;

    if (nextIdx !== null) {
      e.preventDefault();
      const targetTab = AUDIENCE_TABS[nextIdx].id;
      setActiveTab(targetTab);
      if (isDesktop) {
        desktopTabRefs.current[targetTab]?.focus();
      }
    }
  };

  const shell = SHELL_COPY[lang];
  const isGirls = activeTeam === 'girls';

  // Opening Team Selector Splash Screen (skipped automatically if ?team=boys or ?team=girls or ?tab=coach)
  if (showSplash) {
    return (
      <TeamSplashScreen
        lang={lang}
        onToggleLang={() => setLang((prev) => (prev === 'en' ? 'es' : 'en'))}
        resolvedBoysSchedule={resolvedBoysSchedule}
        resolvedGirlsSchedule={resolvedGirlsSchedule}
        onSelectTeam={handleSelectHubTeam}
      />
    );
  }

  return (
    <>
      <div
        ref={rootRef}
        className="app-screen-shell min-h-screen flex flex-col bg-[#f8fafc] text-[#0f172a] pb-20 md:pb-0"
      >
        {/* Skip link for keyboard & screen-reader users */}
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-lg focus:bg-[#172554] focus:px-4 focus:py-2 focus:text-white focus:font-bold"
        >
          {shell.skipToContent}
        </a>

        {/* STICKY TOP BAR (Mascot Brand + Non-Truncating Boys↔Girls Pill + Desktop Tabs + EN|ES) */}
        <header
          className={`sticky top-0 z-40 bg-[#172554] text-white border-b-4 shadow-sm ${
            isGirls ? 'border-sky-400' : 'border-yellow-400'
          }`}
        >
          <div className="max-w-5xl mx-auto px-3 sm:px-5">
            <div className="h-16 flex items-center justify-between gap-2">
              {/* Left: Mascot Brand + Compact Non-Truncating Boys <-> Girls Switcher Pill */}
              <div className="flex items-center gap-2 sm:gap-2.5 min-w-0 shrink-0">
                <button
                  type="button"
                  onClick={() => switchTab('today')}
                  aria-label="MV Blue Devils Home"
                  className="flex items-center gap-2 text-left min-h-[44px] focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 rounded-lg shrink-0"
                >
                  <span
                    className={`inline-flex items-center justify-center w-9 h-10 sm:w-10 sm:h-11 rounded-xl bg-white border-2 p-0.5 shadow-xs shrink-0 overflow-hidden ${
                      isGirls ? 'border-sky-400' : 'border-yellow-400'
                    }`}
                  >
                    <img
                      src={PROGRAM_INFO.mascotLogoUrl}
                      alt="Monte Vista Blue Devils mascot"
                      className="w-full h-full object-contain"
                    />
                  </span>
                  <span className="hidden sm:block font-athletic font-black text-sm tracking-tight text-white whitespace-nowrap">
                    MV Blue Devils
                  </span>
                </button>

                {/* Non-Truncating Boys <-> Girls Hub Switcher Pill */}
                <div
                  role="group"
                  aria-label={
                    lang === 'es'
                      ? 'Cambiar entre Centro Varonil y Femenil'
                      : 'Switch between Boys and Girls Basketball Hub'
                  }
                  className="inline-flex items-center rounded-xl bg-slate-900/90 border border-white/25 p-0.5 shrink-0"
                >
                  <button
                    type="button"
                    aria-pressed={!isGirls}
                    onClick={() => handleSelectHubTeam('boys')}
                    className={`min-h-[36px] px-2.5 py-1 rounded-lg text-xs font-black tracking-wide whitespace-nowrap transition-colors ${
                      !isGirls
                        ? 'bg-yellow-400 text-slate-950 shadow-xs'
                        : 'text-slate-200 hover:text-yellow-300'
                    }`}
                  >
                    {lang === 'es' ? 'Varonil' : 'Boys'}
                  </button>
                  <button
                    type="button"
                    aria-pressed={isGirls}
                    onClick={() => handleSelectHubTeam('girls')}
                    className={`min-h-[36px] px-2.5 py-1 rounded-lg text-xs font-black tracking-wide whitespace-nowrap transition-colors ${
                      isGirls
                        ? 'bg-sky-400 text-slate-950 shadow-xs'
                        : 'text-slate-200 hover:text-sky-300'
                    }`}
                  >
                    {lang === 'es' ? 'Femenil' : 'Girls'}
                  </button>
                </div>
              </div>

              {/* Desktop 5-Tab Audience Bar (xl+ single row; md..xl uses clean 5-col bar below) */}
              <nav aria-label="Primary audience sections" className="hidden xl:block">
                <div role="tablist" aria-label="Audience navigation" className="flex items-center gap-1">
                  {AUDIENCE_TABS.map((tab, idx) => {
                    const Icon = tab.icon;
                    const selected = activeTab === tab.id;
                    const tabCopy = shell.tabs[tab.id];
                    return (
                      <button
                        key={tab.id}
                        ref={(el) => {
                          desktopTabRefs.current[tab.id] = el;
                        }}
                        id={`tab-${tab.id}`}
                        role="tab"
                        type="button"
                        aria-selected={selected}
                        aria-controls={`panel-${tab.id}`}
                        tabIndex={selected ? 0 : -1}
                        onClick={() => switchTab(tab.id)}
                        onKeyDown={(e) => handleTabKeyDown(e, idx, true)}
                        className={`inline-flex items-center gap-1.5 min-h-[44px] px-2.5 py-2 rounded-xl text-xs xl:text-sm font-extrabold whitespace-nowrap transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 ${
                          selected
                            ? isGirls
                              ? 'bg-sky-400 text-slate-950 shadow-xs'
                              : 'bg-yellow-400 text-slate-950 shadow-xs'
                            : 'text-blue-100 hover:bg-white/15 hover:text-white'
                        }`}
                      >
                        <Icon className="w-4 h-4 shrink-0" aria-hidden={true} />
                        <span>{tabCopy.label}</span>
                      </button>
                    );
                  })}
                </div>
              </nav>

              {/* Global Compact EN | Español Toggle Pill (Desktop, Tablet & Mobile) */}
              <div
                role="group"
                aria-label="Global language toggle"
                className="inline-flex items-center rounded-xl bg-white/10 border border-white/25 p-0.5 shrink-0"
              >
                <button
                  type="button"
                  aria-pressed={lang === 'en'}
                  onClick={() => setLang('en')}
                  className={`min-h-[36px] px-2 sm:px-2.5 py-1 rounded-lg text-xs font-extrabold transition-colors inline-flex items-center gap-1 ${
                    lang === 'en'
                      ? 'bg-amber-500 text-slate-950 shadow-xs'
                      : 'text-blue-100 hover:text-white'
                  }`}
                >
                  <Languages className="w-3.5 h-3.5 hidden sm:inline" aria-hidden="true" />
                  EN
                </button>
                <button
                  type="button"
                  aria-pressed={lang === 'es'}
                  onClick={() => setLang('es')}
                  className={`min-h-[36px] px-2 sm:px-2.5 py-1 rounded-lg text-xs font-extrabold transition-colors ${
                    lang === 'es'
                      ? 'bg-amber-500 text-slate-950 shadow-xs'
                      : 'text-blue-100 hover:text-white'
                  }`}
                >
                  ES
                  <span className="hidden sm:inline">pañol</span>
                </button>
              </div>
            </div>

            {/* Tablet & compact laptop secondary row (md..xl) so 5 tabs never crowd the team/language pills */}
            <nav aria-label="Tablet audience sections" className="hidden md:block xl:hidden pb-2.5">
              <div role="tablist" aria-label="Audience navigation tablet" className="grid grid-cols-5 gap-1.5">
                {AUDIENCE_TABS.map((tab, idx) => {
                  const Icon = tab.icon;
                  const selected = activeTab === tab.id;
                  const tabCopy = shell.tabs[tab.id];
                  return (
                    <button
                      key={tab.id}
                      id={`tablet-tab-${tab.id}`}
                      role="tab"
                      type="button"
                      aria-selected={selected}
                      aria-controls={`panel-${tab.id}`}
                      tabIndex={selected ? 0 : -1}
                      onClick={() => switchTab(tab.id)}
                      onKeyDown={(e) => handleTabKeyDown(e, idx, false)}
                      className={`inline-flex items-center justify-center gap-1.5 min-h-[44px] px-2 py-2 rounded-xl text-xs font-extrabold transition-colors ${
                        selected
                          ? isGirls
                            ? 'bg-sky-400 text-slate-950 shadow-xs'
                            : 'bg-yellow-400 text-slate-950 shadow-xs'
                          : 'bg-white/10 text-blue-100 hover:bg-white/20'
                      }`}
                    >
                      <Icon className="w-4 h-4 shrink-0" aria-hidden={true} />
                      <span className="truncate">{tabCopy.label}</span>
                    </button>
                  );
                })}
              </div>
            </nav>
          </div>
        </header>

        {/* MAIN CONTENT PANEL */}
        <main
          id="main-content"
          className="flex-1 w-full max-w-5xl mx-auto px-3 sm:px-5 py-5 sm:py-7"
        >
          <div
            id={`panel-${activeTab}`}
            role="tabpanel"
            aria-labelledby={`tab-${activeTab}`}
          >
            {activeTab === 'today' && (
              <TodayScheduleTab
                lang={lang}
                activeTeam={activeTeam}
                onSelectHubTeam={handleSelectHubTeam}
                publicState={publicState}
                resolvedBoysSchedule={resolvedBoysSchedule}
                resolvedGirlsSchedule={resolvedGirlsSchedule}
                onJumpToTab={switchTab}
              />
            )}
            {activeTab === 'cards' && (
              <PlayerCardsTab lang={lang} activeTeam={activeTeam} />
            )}
            {activeTab === 'parents' && (
              <ParentsFamiliesTab
                lang={lang}
                activeTeam={activeTeam}
                onChangeLang={setLang}
              />
            )}
            {activeTab === 'players' && (
              <PlayersBrigadeTab
                lang={lang}
                activeTeam={activeTeam}
                selectedWeekDate={selectedWeekDate}
                onChangeWeekDate={setSelectedWeekDate}
              />
            )}
            {activeTab === 'coach' && (
              <CoachToolkitTab
                activeTeam={activeTeam}
                publicState={publicState}
                resolvedBoysSchedule={resolvedBoysSchedule}
                resolvedGirlsSchedule={resolvedGirlsSchedule}
                onUpdatePublicState={updatePublicState}
                autoScrollToPin={autoScrollToPin}
                onConsumedAutoScroll={() => setAutoScrollToPin(false)}
              />
            )}
          </div>
        </main>

        {/* CLEAN BILINGUAL FOOTER WITH DIRECT 1-PAGE PRINT SHORTCUTS (TEAM-SCOPED) */}
        <footer className="bg-white border-t border-slate-200 mt-8">
          <div className="max-w-5xl mx-auto px-4 py-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-sm text-slate-700">
            <div className="flex items-center gap-3">
              <span className="inline-flex items-center justify-center w-10 h-12 rounded-xl bg-slate-50 border border-slate-300 p-1 shrink-0">
                <img
                  src={PROGRAM_INFO.mascotLogoUrl}
                  alt="Monte Vista Blue Devils mascot"
                  className="w-full h-full object-contain"
                />
              </span>
              <div>
                <p className="font-extrabold text-[#172554]">
                  {lang === 'es' ? PROGRAM_INFO.schoolEs : PROGRAM_INFO.school} ·{' '}
                  {PROGRAM_INFO.domain}
                </p>
                <p className="text-xs text-slate-600 mt-0.5">
                  {lang === 'es' ? PROGRAM_INFO.rulebookEditionEs : PROGRAM_INFO.rulebookEdition} ·{' '}
                  {isGirls ? (
                    <>
                      {lang === 'es' ? 'Entrenadora' : 'Coach'} {PROGRAM_INFO.girlsCoach} (
                      {PROGRAM_INFO.girlsCoachEmail})
                    </>
                  ) : (
                    <>
                      Coach {PROGRAM_INFO.headCoach} ({lang === 'es' ? 'Salón C105' : 'Room C105'}) ·{' '}
                      {PROGRAM_INFO.coachEmail} · {lang === 'es' ? 'Texto' : 'Text'}{' '}
                      {PROGRAM_INFO.parentText}
                    </>
                  )}
                </p>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => triggerPrintDocument('eligibility')}
                className="inline-flex items-center gap-1.5 min-h-[44px] px-3.5 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 border border-slate-300 text-[#172554] font-bold text-xs transition-colors"
              >
                <Printer className="w-4 h-4 shrink-0" aria-hidden="true" />
                {shell.footerPrintEligibility}
              </button>
              <button
                type="button"
                onClick={() => triggerPrintDocument('family-rules')}
                className="inline-flex items-center gap-1.5 min-h-[44px] px-3.5 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 border border-slate-300 text-[#172554] font-bold text-xs transition-colors"
              >
                <Printer className="w-4 h-4 shrink-0" aria-hidden="true" />
                {shell.footerPrintFamilyRules}
              </button>
            </div>
          </div>
        </footer>

        {/* MOBILE ACCESSIBLE BOTTOM 5-TAB BAR (>= 44px TAP TARGETS, ZERO OVERFLOW AT 360px) */}
        <nav
          aria-label="Mobile audience navigation"
          className={`md:hidden fixed bottom-0 inset-x-0 z-40 bg-[#172554] border-t-2 shadow-lg ${
            isGirls ? 'border-sky-400' : 'border-yellow-400'
          }`}
        >
          <div role="tablist" aria-label="Audience navigation mobile" className="grid grid-cols-5">
            {AUDIENCE_TABS.map((tab, idx) => {
              const Icon = tab.icon;
              const selected = activeTab === tab.id;
              const tabCopy = shell.tabs[tab.id];
              return (
                <button
                  key={tab.id}
                  id={`mobile-tab-${tab.id}`}
                  role="tab"
                  type="button"
                  aria-selected={selected}
                  aria-controls={`panel-${tab.id}`}
                  tabIndex={selected ? 0 : -1}
                  onClick={() => switchTab(tab.id)}
                  onKeyDown={(e) => handleTabKeyDown(e, idx, false)}
                  className={`flex flex-col items-center justify-center gap-0.5 min-h-[58px] px-0.5 py-1.5 text-[10px] font-extrabold transition-colors ${
                    selected
                      ? isGirls
                        ? 'bg-sky-400 text-slate-950'
                        : 'bg-yellow-400 text-slate-950'
                      : 'text-blue-100 hover:bg-white/10'
                  }`}
                >
                  <Icon className="w-5 h-5 shrink-0" aria-hidden={true} />
                  <span className="truncate max-w-full">{tabCopy.short}</span>
                </button>
              );
            })}
          </div>
        </nav>
      </div>

      {/* DEDICATED SINGLE-PAGE 8.5x11 US LETTER PRINT SHEETS (SCOPED TO ACTIVE TEAM) */}
      <PrintSheets
        selectedWeekDate={selectedWeekDate}
        parentLang={lang}
        activeTeam={activeTeam}
      />
    </>
  );
}

export default App;
