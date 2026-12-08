import React, { useEffect, useRef, useState } from 'react';
import {
  CalendarDays,
  ClipboardList,
  Printer,
  Shield,
  Users,
  HeartHandshake,
} from 'lucide-react';
import {
  AudienceTabId,
  ParentLang,
  PROGRAM_INFO,
} from './data/programData';
import {
  safeGetStorage,
  safeSetStorage,
  triggerPrintDocument,
} from './utils/helpers';
import { TodayScheduleTab } from './components/TodayScheduleTab';
import { ParentsFamiliesTab } from './components/ParentsFamiliesTab';
import { PlayersBrigadeTab } from './components/PlayersBrigadeTab';
import { CoachToolkitTab } from './components/CoachToolkitTab';
import { PrintSheets } from './components/PrintSheets';

interface NavTabDef {
  id: AudienceTabId;
  label: string;
  shortLabel: string;
  icon: React.FC<{ className?: string; 'aria-hidden'?: boolean }>;
}

const AUDIENCE_TABS: NavTabDef[] = [
  { id: 'today', label: 'Today & Schedule', shortLabel: 'Schedule', icon: CalendarDays },
  { id: 'parents', label: 'Parents & Families', shortLabel: 'Parents', icon: HeartHandshake },
  { id: 'players', label: 'Players & Brigade', shortLabel: 'Players', icon: Users },
  { id: 'coach', label: 'Coach Toolkit', shortLabel: 'Coach', icon: ClipboardList },
];

function getInitialDateIso(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(
    now.getDate()
  ).padStart(2, '0')}`;
}

export function App() {
  const [activeTab, setActiveTab] = useState<AudienceTabId>('today');
  const [parentLang, setParentLang] = useState<ParentLang>(() => {
    const saved = safeGetStorage('mv_parent_lang', 'en');
    return saved === 'es' ? 'es' : 'en';
  });
  const [selectedWeekDate, setSelectedWeekDate] = useState<string>(getInitialDateIso);

  const desktopTabRefs = useRef<Record<AudienceTabId, HTMLButtonElement | null>>({
    today: null,
    parents: null,
    players: null,
    coach: null,
  });

  useEffect(() => {
    safeSetStorage('mv_parent_lang', parentLang);
  }, [parentLang]);

  useEffect(() => {
    const handleAfterPrint = () => {
      document.body.removeAttribute('data-print-doc');
    };
    window.addEventListener('afterprint', handleAfterPrint);
    return () => window.removeEventListener('afterprint', handleAfterPrint);
  }, []);

  const switchTab = (next: AudienceTabId) => {
    setActiveTab(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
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

  return (
    <>
      <div className="app-screen-shell min-h-screen flex flex-col bg-[#f8fafc] text-[#0f172a] pb-20 md:pb-0">
        {/* Skip link for keyboard & screen-reader users */}
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-lg focus:bg-[#172554] focus:px-4 focus:py-2 focus:text-white focus:font-bold"
        >
          Skip to main content
        </a>

        {/* STICKY TOP BAR (Desktop/Tablet Full Nav + Mobile Brand Header) */}
        <header className="sticky top-0 z-40 bg-[#172554] text-white border-b-4 border-amber-500 shadow-sm">
          <div className="max-w-5xl mx-auto px-3 sm:px-5">
            <div className="h-16 flex items-center justify-between gap-3">
              {/* Brand */}
              <button
                type="button"
                onClick={() => switchTab('today')}
                className="flex items-center gap-2.5 text-left min-h-[44px] focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 rounded-lg pr-2"
              >
                <span className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-amber-500 text-slate-950 font-athletic font-black text-lg shrink-0">
                  <Shield className="w-6 h-6" aria-hidden="true" />
                </span>
                <div className="leading-tight">
                  <span className="block font-athletic font-black text-base sm:text-lg tracking-tight text-white">
                    MV Blue Devils
                  </span>
                  <span className="block text-xs font-semibold text-blue-200">
                    mvteam.win · Boys Basketball (6–8)
                  </span>
                </div>
              </button>

              {/* Desktop / Tablet 4-Tab Audience Bar */}
              <nav aria-label="Primary audience sections" className="hidden md:block">
                <div role="tablist" aria-label="Audience navigation" className="flex items-center gap-1.5">
                  {AUDIENCE_TABS.map((tab, idx) => {
                    const Icon = tab.icon;
                    const selected = activeTab === tab.id;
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
                        className={`inline-flex items-center gap-2 min-h-[44px] px-3.5 py-2 rounded-xl text-sm font-extrabold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 ${
                          selected
                            ? 'bg-amber-500 text-slate-950 shadow-xs'
                            : 'text-blue-100 hover:bg-white/15 hover:text-white'
                        }`}
                      >
                        <Icon className="w-4 h-4 shrink-0" aria-hidden={true} />
                        <span>{tab.label}</span>
                      </button>
                    );
                  })}
                </div>
              </nav>

              {/* Mobile quick Español shortcut in header */}
              <button
                type="button"
                onClick={() => {
                  setParentLang((prev) => (prev === 'en' ? 'es' : 'en'));
                  switchTab('parents');
                }}
                className="md:hidden min-h-[44px] px-3 py-1.5 rounded-lg bg-white/15 hover:bg-white/25 border border-white/25 text-xs font-extrabold text-amber-300 shrink-0"
              >
                {parentLang === 'en' ? 'Español' : 'English'}
              </button>
            </div>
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
            {activeTab === 'today' && <TodayScheduleTab onJumpToTab={switchTab} />}
            {activeTab === 'parents' && (
              <ParentsFamiliesTab lang={parentLang} onChangeLang={setParentLang} />
            )}
            {activeTab === 'players' && (
              <PlayersBrigadeTab
                selectedWeekDate={selectedWeekDate}
                onChangeWeekDate={setSelectedWeekDate}
              />
            )}
            {activeTab === 'coach' && <CoachToolkitTab />}
          </div>
        </main>

        {/* CLEAN FOOTER WITH DIRECT 1-PAGE PRINT SHORTCUTS */}
        <footer className="bg-white border-t border-slate-200 mt-8">
          <div className="max-w-5xl mx-auto px-4 py-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-sm text-slate-700">
            <div>
              <p className="font-extrabold text-[#172554]">
                {PROGRAM_INFO.school} · {PROGRAM_INFO.domain}
              </p>
              <p className="text-xs text-slate-600 mt-0.5">
                {PROGRAM_INFO.rulebookEdition} · Coach {PROGRAM_INFO.headCoach} (Room C105) · Text {PROGRAM_INFO.parentText}
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => triggerPrintDocument('eligibility')}
                className="inline-flex items-center gap-1.5 min-h-[44px] px-3.5 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 border border-slate-300 text-[#172554] font-bold text-xs transition-colors"
              >
                <Printer className="w-4 h-4 shrink-0" aria-hidden="true" />
                Print Eligibility Form
              </button>
              <button
                type="button"
                onClick={() => triggerPrintDocument('family-rules')}
                className="inline-flex items-center gap-1.5 min-h-[44px] px-3.5 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 border border-slate-300 text-[#172554] font-bold text-xs transition-colors"
              >
                <Printer className="w-4 h-4 shrink-0" aria-hidden="true" />
                Print Family Rules Guide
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
                  <span className="truncate max-w-full">{tab.shortLabel}</span>
                </button>
              );
            })}
          </div>
        </nav>
      </div>

      {/* DEDICATED SINGLE-PAGE 8.5x11 US LETTER PRINT SHEETS */}
      <PrintSheets selectedWeekDate={selectedWeekDate} parentLang={parentLang} />
    </>
  );
}

export default App;
