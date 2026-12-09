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
  buildResolvedSchedule,
  ParentLang,
  PROGRAM_INFO,
  PublicProgramState,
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
import { PrintSheets } from './components/PrintSheets';

interface NavTabDef {
  id: AudienceTabId;
  icon: React.FC<{ className?: string; 'aria-hidden'?: boolean }>;
}

const AUDIENCE_TABS: NavTabDef[] = [
  { id: 'today', icon: CalendarDays },
  { id: 'parents', icon: HeartHandshake },
  { id: 'players', icon: Users },
  { id: 'coach', icon: ClipboardList },
];

export function App() {
  const [activeTab, setActiveTab] = useState<AudienceTabId>('today');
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

  // Scroll immediately to top on EVERY tab change (including keyboard nav & inside Google Sites iframes)
  useEffect(() => {
    if (!hasMountedRef.current) {
      hasMountedRef.current = true;
      return;
    }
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
  }, [activeTab]);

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

  const resolvedSchedule = useMemo(
    () =>
      buildResolvedSchedule(
        publicState.game1Date,
        publicState.game1Confirmed,
        publicState.scores
      ),
    [publicState.game1Date, publicState.game1Confirmed, publicState.scores]
  );

  const switchTab = (next: AudienceTabId) => {
    setActiveTab(next);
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

        {/* STICKY TOP BAR (Desktop/Tablet Full Nav + Global EN | Español Pill) */}
        <header className="sticky top-0 z-40 bg-[#172554] text-white border-b-4 border-amber-500 shadow-sm">
          <div className="max-w-5xl mx-auto px-3 sm:px-5">
            <div className="h-16 flex items-center justify-between gap-2 sm:gap-3">
              {/* Brand */}
              <button
                type="button"
                onClick={() => switchTab('today')}
                className="flex items-center gap-2.5 text-left min-h-[44px] focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 rounded-lg pr-1 min-w-0"
              >
                <span className="inline-flex items-center justify-center w-10 h-11 rounded-xl bg-white border-2 border-amber-400 p-0.5 shadow-xs shrink-0 overflow-hidden">
                  <img
                    src={PROGRAM_INFO.mascotLogoUrl}
                    alt="Monte Vista Blue Devils mascot"
                    className="w-full h-full object-contain"
                  />
                </span>
                <div className="leading-tight min-w-0">
                  <span className="block font-athletic font-black text-sm sm:text-base tracking-tight text-white truncate">
                    MV Blue Devils
                  </span>
                  <span className="block text-[11px] font-semibold text-blue-200 truncate">
                    {shell.brandSub}
                  </span>
                </div>
              </button>

              {/* Desktop / Tablet 4-Tab Audience Bar */}
              <nav aria-label="Primary audience sections" className="hidden lg:block">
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
                        className={`inline-flex items-center gap-1.5 min-h-[44px] px-3 py-2 rounded-xl text-sm font-extrabold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 ${
                          selected
                            ? 'bg-amber-500 text-slate-950 shadow-xs'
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
                  className={`min-h-[38px] px-2.5 py-1 rounded-lg text-xs font-extrabold transition-colors inline-flex items-center gap-1 ${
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
                  className={`min-h-[38px] px-2.5 py-1 rounded-lg text-xs font-extrabold transition-colors ${
                    lang === 'es'
                      ? 'bg-amber-500 text-slate-950 shadow-xs'
                      : 'text-blue-100 hover:text-white'
                  }`}
                >
                  Español
                </button>
              </div>
            </div>

            {/* Tablet-only secondary row (md..lg) so desktop tabs never crowd the language toggle */}
            <nav aria-label="Tablet audience sections" className="hidden md:block lg:hidden pb-2.5">
              <div role="tablist" aria-label="Audience navigation tablet" className="grid grid-cols-4 gap-1.5">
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
                          ? 'bg-amber-500 text-slate-950 shadow-xs'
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
                publicState={publicState}
                resolvedSchedule={resolvedSchedule}
                onJumpToTab={switchTab}
              />
            )}
            {activeTab === 'parents' && (
              <ParentsFamiliesTab lang={lang} onChangeLang={setLang} />
            )}
            {activeTab === 'players' && (
              <PlayersBrigadeTab
                lang={lang}
                selectedWeekDate={selectedWeekDate}
                onChangeWeekDate={setSelectedWeekDate}
              />
            )}
            {activeTab === 'coach' && (
              <CoachToolkitTab
                publicState={publicState}
                resolvedSchedule={resolvedSchedule}
                onUpdatePublicState={updatePublicState}
              />
            )}
          </div>
        </main>

        {/* CLEAN BILINGUAL FOOTER WITH DIRECT 1-PAGE PRINT SHORTCUTS */}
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
                  {lang === 'es' ? PROGRAM_INFO.rulebookEditionEs : PROGRAM_INFO.rulebookEdition} ·
                  Coach {PROGRAM_INFO.headCoach} ({lang === 'es' ? 'Salón C105' : 'Room C105'}) ·{' '}
                  {lang === 'es' ? 'Texto' : 'Text'} {PROGRAM_INFO.parentText}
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

        {/* MOBILE ACCESSIBLE BOTTOM 4-TAB BAR (>= 44px TAP TARGETS, ZERO OVERFLOW AT 360px) */}
        <nav
          aria-label="Mobile audience navigation"
          className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-[#172554] border-t-2 border-amber-500 shadow-lg"
        >
          <div role="tablist" aria-label="Audience navigation mobile" className="grid grid-cols-4">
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
                  className={`flex flex-col items-center justify-center gap-0.5 min-h-[58px] px-1 py-1.5 text-[11px] font-extrabold transition-colors ${
                    selected
                      ? 'bg-amber-500 text-slate-950'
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

      {/* DEDICATED SINGLE-PAGE 8.5x11 US LETTER PRINT SHEETS */}
      <PrintSheets selectedWeekDate={selectedWeekDate} parentLang={lang} />
    </>
  );
}

export default App;
