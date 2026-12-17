import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  BookOpen,
  CalendarDays,
  ClipboardList,
  Dumbbell,
  HeartHandshake,
  Languages,
  Printer,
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
import { PlayerRoleKey, TradingCardSlot } from './data/tradingCardsData';
import {
  bustStaleRosterLocalStorage,
  ROSTER_BUILD_STAMP_EN,
  ROSTER_BUILD_STAMP_ES,
} from './data/masterRoster21';

// Immediately bust stale pre-v21 roster caches before any component hydrates state
bustStaleRosterLocalStorage();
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
import {
  CoachAlertItem,
  fetchDirectCoachAlerts,
  resolveCoachAlert,
} from './utils/directCoachAlerts';
import {
  buildCoachGreenEmailOptions,
  buildCoachHooverEmailOptions,
  buildCoachNairEmailOptions,
  buildMailtoHref,
} from './utils/emailLauncher';
import { TodayScheduleTab } from './components/TodayScheduleTab';
import { ParentPriorityAnchor, ParentsFamiliesTab } from './components/ParentsFamiliesTab';
import { PlayersBrigadeTab } from './components/PlayersBrigadeTab';
import { CoachWorkspaceSubTab, UnifiedCoachesTab } from './components/UnifiedCoachesTab';
import { PlayerCardsTab } from './components/PlayerCardsTab';
import { PlayerToolsPrintContext, PlayerToolsTab } from './components/PlayerToolsTab';
import {
  createEmptyParentIntakeData,
  ParentIntakePrintPayload,
} from './components/ParentIntakeForm';
import { PrintSheets } from './components/PrintSheets';
import {
  isMandatoryMeetingWindowActive,
  MandatoryMeetingAlert,
} from './components/MandatoryMeetingAlert';
import {
  clearStaleSplashStorageKeys,
  isRosterUpdateSplashActive,
  RosterUpdateSplash,
} from './components/RosterUpdateSplash';

// ============================================================================
// AUTO-EXPIRATION TOGGLE: Flip to `false` right after Tuesday, Dec 15 (4:15 PM)
// to cleanly remove the opening Mandatory Parent Meeting takeover alert.
// (Also auto-expires automatically after 5:30 PM MST on Dec 15, 2026.)
// ============================================================================
const SHOW_MANDATORY_MEETING_ALERT = true;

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

// EXACT 6 CLEAN AUDIENCE TABS — ZERO DUPLICATE PARENT OR COACH TABS
const AUDIENCE_TABS: NavTabDef[] = [
  { id: 'today', icon: CalendarDays },
  { id: 'cards', icon: BasketballCardIcon },
  { id: 'players', icon: BookOpen },
  { id: 'tools', icon: Dumbbell },
  { id: 'parents', icon: HeartHandshake },
  { id: 'coach', icon: ClipboardList },
];

interface InitialRouteParams {
  initialTab: AudienceTabId;
  initialParentFocus: ParentPriorityAnchor | null;
  initialCoachSubTab: CoachWorkspaceSubTab;
  autoScrollToPin: boolean;
}

function readInitialRouteParams(): InitialRouteParams {
  try {
    const params = new URLSearchParams(window.location.search);
    const rawTab = (params.get('tab') || '').trim().toLowerCase();

    let initialTab: AudienceTabId = 'today';
    let initialParentFocus: ParentPriorityAnchor | null = null;
    let initialCoachSubTab: CoachWorkspaceSubTab = 'slips';
    let autoScrollToPin = false;

    if (rawTab === 'slides' || rawTab === 'orientation') {
      initialTab = 'parents';
      initialParentFocus = 'slides';
    } else if (rawTab === 'alert' || rawTab === 'absence' || rawTab === 'concern') {
      initialTab = 'parents';
      initialParentFocus = 'alert';
    } else if (rawTab === 'inbox') {
      initialTab = 'coach';
      initialCoachSubTab = 'inbox';
    } else if (rawTab === 'coach-tools') {
      initialTab = 'coach';
      initialCoachSubTab = 'slips';
    } else if (rawTab === 'coach') {
      initialTab = 'coach';
      initialCoachSubTab = 'admin';
      autoScrollToPin = true;
    } else if (
      rawTab === 'cards' ||
      rawTab === 'tools' ||
      rawTab === 'parents' ||
      rawTab === 'players' ||
      rawTab === 'today'
    ) {
      initialTab = rawTab;
    }

    return {
      initialTab,
      initialParentFocus,
      initialCoachSubTab,
      autoScrollToPin,
    };
  } catch {
    return {
      initialTab: 'today',
      initialParentFocus: null,
      initialCoachSubTab: 'slips',
      autoScrollToPin: false,
    };
  }
}

function syncUrlTabParam(tab?: AudienceTabId) {
  try {
    const url = new URL(window.location.href);
    url.searchParams.delete('team');
    if (
      tab === 'coach' ||
      tab === 'cards' ||
      tab === 'tools' ||
      tab === 'parents' ||
      tab === 'players'
    ) {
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
  const activeTeam: ScheduleTeam = 'boys';

  // Strictly in-memory splash gate: every visit or reload during the 24-hour window
  // unconditionally opens on the Roster Update Announcement first (zero storage persistence).
  const [hasEnteredSite, setHasEnteredSite] = useState<boolean>(false);
  const [isSplashWindowActive, setIsSplashWindowActive] = useState<boolean>(() =>
    isRosterUpdateSplashActive()
  );
  const [showMeetingAlert, setShowMeetingAlert] = useState<boolean>(
    () => SHOW_MANDATORY_MEETING_ALERT && isMandatoryMeetingWindowActive()
  );
  const [dismissedLiveTakeoverKey, setDismissedLiveTakeoverKey] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<AudienceTabId>(initialRoute.initialTab);
  const [coachInitialSubTab, setCoachInitialSubTab] = useState<CoachWorkspaceSubTab>(
    initialRoute.initialCoachSubTab
  );
  const [autoScrollToPin, setAutoScrollToPin] = useState<boolean>(initialRoute.autoScrollToPin);
  const [lang, setLang] = useState<ParentLang>(() => {
    const saved = safeGetStorage('mv_parent_lang', 'en');
    return saved === 'es' ? 'es' : 'en';
  });
  const [selectedWeekDate, setSelectedWeekDate] = useState<string>(() => getPhoenixNow().isoDate);
  const [publicState, setPublicState] = useState<PublicProgramState>(() => loadCachedPublicState());

  // Personalized Player Tools deep-link context (from Player Cards or Playbook positions)
  const [selectedToolsCardCode, setSelectedToolsCardCode] = useState<string | null>(null);
  const [selectedToolsRole, setSelectedToolsRole] = useState<PlayerRoleKey | null>(null);

  // Print Sheet payloads for Player Tools & Parent Intake Form
  const [playerToolsPrint, setPlayerToolsPrint] = useState<PlayerToolsPrintContext | null>(null);
  const [parentIntakePrint, setParentIntakePrint] = useState<ParentIntakePrintPayload | null>(null);

  // Smooth-scroll priority anchor inside the unified Parents tab
  const [parentFocusSection, setParentFocusSection] = useState<ParentPriorityAnchor | null>(
    initialRoute.initialParentFocus
  );
  const [parentFocusRequestId, setParentFocusRequestId] = useState<number>(
    initialRoute.initialParentFocus ? 1 : 0
  );

  // Live Zero-Middleman Coach Action Inbox & Red-Flag Alert state
  const [coachAlerts, setCoachAlerts] = useState<CoachAlertItem[]>([]);
  const [coachRedFlagCount, setCoachRedFlagCount] = useState<number>(0);
  const [coachTotalUnreadCount, setCoachTotalUnreadCount] = useState<number>(0);
  const [coachAlertsLoading, setCoachAlertsLoading] = useState<boolean>(false);
  const [coachAlertsLastChecked, setCoachAlertsLastChecked] = useState<string>('');
  const [coachAlertsError, setCoachAlertsError] = useState<string | null>(null);
  const baseTitleRef = useRef<string>('');
  const baseFaviconHrefRef = useRef<string>('');

  const rootRef = useRef<HTMLDivElement | null>(null);
  const hasMountedRef = useRef<boolean>(false);

  const desktopTabRefs = useRef<Record<AudienceTabId, HTMLButtonElement | null>>({
    today: null,
    cards: null,
    players: null,
    tools: null,
    parents: null,
    coach: null,
  });

  // Purge any previously saved intro/splash/announcement storage flags on mount
  // and monitor the 24-hour Phoenix MST auto-expiration window every 30 seconds
  useEffect(() => {
    clearStaleSplashStorageKeys();
    const checkWindow = () => {
      if (!isRosterUpdateSplashActive()) {
        setIsSplashWindowActive(false);
      }
    };
    checkWindow();
    const timer = window.setInterval(checkWindow, 30000);
    return () => window.clearInterval(timer);
  }, []);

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

  // Lightweight GET polling for Direct Coach Alerts (on load + every 90s when Coach Hub is open)
  const refreshCoachAlerts = useCallback(async () => {
    setCoachAlertsLoading(true);
    try {
      const summary = await fetchDirectCoachAlerts();
      if (summary.fromCloud) {
        setCoachAlerts(summary.alerts);
        setCoachRedFlagCount(summary.redFlagCount);
        setCoachTotalUnreadCount(summary.totalUnreadCount);
        setCoachAlertsError(null);
      } else if (summary.error) {
        setCoachAlertsError(summary.error);
      }
      setCoachAlertsLastChecked(summary.fetchedAt);
    } finally {
      setCoachAlertsLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshCoachAlerts();
  }, [refreshCoachAlerts]);

  useEffect(() => {
    if (activeTab !== 'coach') return;
    void refreshCoachAlerts();
    const id = window.setInterval(() => {
      void refreshCoachAlerts();
    }, 90000);
    return () => window.clearInterval(id);
  }, [activeTab, refreshCoachAlerts]);

  const handleResolveCoachAlert = useCallback(
    async (alertId: string) => {
      // Optimistically mark reviewed and decrement badges immediately
      setCoachAlerts((prev) => {
        const next = prev.map((a) =>
          a.alertId === alertId
            ? { ...a, isReviewed: true, coachStatus: '✅ REVIEWED' }
            : a
        );
        let nextRed = 0;
        let nextUnread = 0;
        for (const item of next) {
          if (!item.isReviewed) {
            nextUnread += 1;
            if (item.isRedFlag) nextRed += 1;
          }
        }
        setCoachRedFlagCount(nextRed);
        setCoachTotalUnreadCount(nextUnread);
        return next;
      });

      await resolveCoachAlert(alertId);
      void refreshCoachAlerts();
    },
    [refreshCoachAlerts]
  );

  // Sync browser tab title & SVG favicon badge whenever unread coach alerts change
  useEffect(() => {
    if (typeof document === 'undefined') return;
    if (!baseTitleRef.current) {
      baseTitleRef.current =
        document.title || 'Monte Vista Blue Devils Boys Basketball · mvteam.win';
    }
    const existingIcon = document.querySelector<HTMLLinkElement>('link[rel*="icon"]');
    if (!baseFaviconHrefRef.current && existingIcon?.href) {
      baseFaviconHrefRef.current = existingIcon.href;
    }

    if (coachRedFlagCount > 0) {
      document.title = `(🚩 ${coachRedFlagCount}) ${baseTitleRef.current}`;
    } else if (coachTotalUnreadCount > 0) {
      document.title = `(😈 ${coachTotalUnreadCount}) ${baseTitleRef.current}`;
    } else {
      document.title = baseTitleRef.current;
    }

    const linkEl =
      existingIcon ||
      (() => {
        const created = document.createElement('link');
        created.rel = 'icon';
        document.head.appendChild(created);
        return created;
      })();

    if (coachTotalUnreadCount > 0) {
      const badgeColor = coachRedFlagCount > 0 ? '%23dc2626' : '%23f59e0b';
      const badgeTextColor = coachRedFlagCount > 0 ? '%23ffffff' : '%230f172a';
      const countNum = coachRedFlagCount > 0 ? coachRedFlagCount : coachTotalUnreadCount;
      const countLabel = countNum > 9 ? '9%2B' : String(countNum);
      linkEl.href =
        `data:image/svg+xml,` +
        `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'>` +
        `<rect width='64' height='64' rx='14' fill='%23172554'/>` +
        `<text x='8' y='44' font-size='34'>😈</text>` +
        `<circle cx='48' cy='18' r='14' fill='${badgeColor}' stroke='%23ffffff' stroke-width='3'/>` +
        `<text x='48' y='24' text-anchor='middle' font-family='Arial,sans-serif' font-size='16' font-weight='900' fill='${badgeTextColor}'>${countLabel}</text>` +
        `</svg>`;
    } else if (baseFaviconHrefRef.current) {
      linkEl.href = baseFaviconHrefRef.current;
    }
  }, [coachRedFlagCount, coachTotalUnreadCount]);

  // Scroll immediately to top on tab change (unless jumping to a specific Priority anchor in Parents)
  useEffect(() => {
    if (!hasMountedRef.current) {
      hasMountedRef.current = true;
      return;
    }

    if (activeTab === 'parents' && parentFocusSection) {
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
  }, [activeTab, parentFocusSection]);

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

  const switchTab = useCallback(
    (next: AudienceTabId) => {
      if (next !== 'coach') setAutoScrollToPin(false);
      if (next === 'coach' && activeTab !== 'coach') {
        setCoachInitialSubTab(coachTotalUnreadCount > 0 ? 'inbox' : 'slips');
      }
      if (next === 'parents') {
        setParentFocusSection(null);
      }
      setActiveTab(next);
      syncUrlTabParam(next);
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
    },
    [activeTab, coachTotalUnreadCount]
  );

  const handleOpenPlayerToolsFromCard = useCallback((card: TradingCardSlot) => {
    setSelectedToolsCardCode(card.cardCode);
    setSelectedToolsRole(card.role);
    setActiveTab('tools');
    syncUrlTabParam('tools');
  }, []);

  const handleJumpToPlayerToolsByRole = useCallback((role: PlayerRoleKey) => {
    setSelectedToolsCardCode(null);
    setSelectedToolsRole(role);
    setActiveTab('tools');
    syncUrlTabParam('tools');
  }, []);

  const handleJumpToParentForm = useCallback(() => {
    setParentFocusSection('intake');
    setParentFocusRequestId((n) => n + 1);
    setActiveTab('parents');
    syncUrlTabParam('parents');
  }, []);

  const handleJumpToParentSlides = useCallback(() => {
    setParentFocusSection('slides');
    setParentFocusRequestId((n) => n + 1);
    setActiveTab('parents');
    syncUrlTabParam('parents');
  }, []);

  const handleJumpToCoachAlert = useCallback(() => {
    setParentFocusSection('alert');
    setParentFocusRequestId((n) => n + 1);
    setActiveTab('parents');
    syncUrlTabParam('parents');
  }, []);

  const handleOpenParentFormFromAlert = useCallback(() => {
    setShowMeetingAlert(false);
    setParentFocusSection('intake');
    setParentFocusRequestId((n) => n + 1);
    setActiveTab('parents');
    syncUrlTabParam('parents');
  }, []);

  const handleEnterFromRosterIntro = useCallback((preferredLang?: ParentLang) => {
    if (preferredLang) setLang(preferredLang);
    setHasEnteredSite(true);
    try {
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    } catch {
      window.scrollTo(0, 0);
    }
  }, []);

  const handleSkipToRosterFromIntro = useCallback(
    (preferredLang?: ParentLang) => {
      if (preferredLang) setLang(preferredLang);
      setHasEnteredSite(true);
      switchTab('cards');
    },
    [switchTab]
  );

  const handleAutoExpireRosterIntro = useCallback(() => {
    setIsSplashWindowActive(false);
  }, []);

  // Active Coach-published full-screen urgent takeover (if enabled in Coach Toolkit & not expired)
  const activeLiveTakeover = useMemo(() => {
    const ann =
      publicState.teams?.[activeTeam]?.announcement ??
      (activeTeam === 'boys' ? publicState.announcement : null);
    if (!ann || !ann.fullScreenTakeover || !ann.textEn.trim()) return null;
    const phoenixIso = getPhoenixNow().isoDate;
    if (ann.expiresIso && phoenixIso > ann.expiresIso) return null;
    const key = `${activeTeam}:${ann.id}:${ann.updatedAt || ann.textEn}`;
    if (dismissedLiveTakeoverKey === key) return null;
    return { ann, key };
  }, [publicState.teams, publicState.announcement, activeTeam, dismissedLiveTakeoverKey]);

  const handleFooterPrintBlankIntake = useCallback(() => {
    setParentIntakePrint({
      mode: 'blank',
      data: createEmptyParentIntakeData(activeTeam, lang),
    });
    window.setTimeout(() => {
      triggerPrintDocument('parent-intake');
    }, 50);
  }, [activeTeam, lang]);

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
      switchTab(targetTab);
      if (isDesktop) {
        desktopTabRefs.current[targetTab]?.focus();
      }
    }
  };

  const shell = SHELL_COPY[lang];

  // UNCONDITIONAL ROOT SPLASH GATE: While within the 24-hour Phoenix MST window and before
  // the visitor clicks "Enter Team Hub", render ONLY the full-screen announcement page with
  // zero navigation bars or regular site content mounted behind or above it.
  if (!hasEnteredSite && isSplashWindowActive) {
    return (
      <RosterUpdateSplash
        onEnterHub={handleEnterFromRosterIntro}
        onSkipToRoster={handleSkipToRosterFromIntro}
        onAutoExpire={handleAutoExpireRosterIntro}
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

        {/* STICKY TOP BAR (Boys Basketball Hub Brand + Clean 6-Tab Bar + EN|ES) */}
        <header className="print:hidden sticky top-0 z-40 bg-[#172554] text-white border-b-4 border-yellow-400 shadow-sm">
          <div className="max-w-7xl mx-auto px-3 sm:px-5">
            <div className="h-16 flex items-center justify-between gap-2">
              {/* Left: Mascot Brand + Boys Basketball Hub Badge */}
              <div className="flex items-center gap-2 sm:gap-2.5 min-w-0 shrink-0">
                <button
                  type="button"
                  onClick={() => switchTab('today')}
                  aria-label="Monte Vista Blue Devils Boys Basketball Home"
                  className="flex items-center gap-2 text-left min-h-[44px] focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 rounded-lg shrink-0 cursor-pointer"
                >
                  <span className="inline-flex items-center justify-center w-9 h-10 sm:w-10 sm:h-11 rounded-xl bg-white border-2 border-yellow-400 p-0.5 shadow-xs shrink-0 overflow-hidden">
                    <img
                      src={PROGRAM_INFO.mascotLogoUrl}
                      alt="Monte Vista Blue Devils mascot"
                      className="w-full h-full object-contain"
                    />
                  </span>
                  <span className="flex flex-col leading-tight">
                    <span className="font-athletic font-black text-sm sm:text-base tracking-tight text-white whitespace-nowrap">
                      MV Blue Devils
                    </span>
                    <span className="text-[10px] sm:text-[11px] font-extrabold uppercase tracking-wider text-yellow-300 whitespace-nowrap">
                      {lang === 'es' ? 'Básquetbol Varonil · 2026–27' : 'Boys Basketball · 2026–27'}
                    </span>
                  </span>
                </button>
              </div>

              {/* Desktop 6-Tab Audience Bar (lg+ single clean row) */}
              <nav aria-label="Primary audience sections" className="hidden lg:block">
                <div
                  role="tablist"
                  aria-label="Audience navigation"
                  className="flex items-center gap-1"
                >
                  {AUDIENCE_TABS.map((tab, idx) => {
                    const Icon = tab.icon;
                    const selected = activeTab === tab.id;
                    const tabCopy = shell.tabs[tab.id];
                    const isCoachAlertTab = tab.id === 'coach' && coachTotalUnreadCount > 0;
                    const hasRedFlag = tab.id === 'coach' && coachRedFlagCount > 0;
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
                        className={`inline-flex items-center gap-1.5 min-h-[44px] px-3 py-2 rounded-xl text-xs font-extrabold whitespace-nowrap transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 cursor-pointer ${
                          selected
                            ? 'bg-yellow-400 text-slate-950 shadow-xs'
                            : hasRedFlag
                              ? 'bg-red-700/90 text-white ring-2 ring-red-400/90 shadow-[0_0_12px_rgba(239,68,68,0.65)] hover:bg-red-700'
                              : 'text-blue-100 hover:bg-white/15 hover:text-white'
                        }`}
                      >
                        <Icon className="w-4 h-4 shrink-0" aria-hidden={true} />
                        <span>{tabCopy.label}</span>
                        {isCoachAlertTab && (
                          <span
                            className={`inline-flex items-center gap-0.5 rounded-full px-1.5 py-0.5 text-[10px] font-black leading-none ${
                              hasRedFlag
                                ? 'bg-red-600 text-white ring-1 ring-white/80 animate-pulse'
                                : 'bg-amber-400 text-[#172554] ring-1 ring-[#172554]/30'
                            }`}
                          >
                            {hasRedFlag
                              ? `😈 🚩 ${coachRedFlagCount}`
                              : `😈 ${coachTotalUnreadCount}`}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </nav>

              {/* Global Compact EN | Español Toggle Pill */}
              <div
                role="group"
                aria-label="Global language toggle"
                className="inline-flex items-center rounded-xl bg-white/10 border border-white/25 p-0.5 shrink-0"
              >
                <button
                  type="button"
                  aria-pressed={lang === 'en'}
                  onClick={() => setLang('en')}
                  className={`min-h-[44px] px-2 sm:px-2.5 py-1 rounded-lg text-xs font-extrabold transition-colors inline-flex items-center gap-1 cursor-pointer ${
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
                  className={`min-h-[44px] px-2 sm:px-2.5 py-1 rounded-lg text-xs font-extrabold transition-colors cursor-pointer ${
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

            {/* Tablet secondary row (md..lg) cleanly showing all 6 tabs */}
            <nav aria-label="Tablet audience sections" className="hidden md:block lg:hidden pb-2.5">
              <div
                role="tablist"
                aria-label="Audience navigation tablet"
                className="grid grid-cols-6 gap-1.5"
              >
                {AUDIENCE_TABS.map((tab, idx) => {
                  const Icon = tab.icon;
                  const selected = activeTab === tab.id;
                  const tabCopy = shell.tabs[tab.id];
                  const isCoachAlertTab = tab.id === 'coach' && coachTotalUnreadCount > 0;
                  const hasRedFlag = tab.id === 'coach' && coachRedFlagCount > 0;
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
                      className={`inline-flex items-center justify-center gap-1 min-h-[44px] px-2 py-2 rounded-xl text-xs font-extrabold transition-colors cursor-pointer ${
                        selected
                          ? 'bg-yellow-400 text-slate-950 shadow-xs'
                          : hasRedFlag
                            ? 'bg-red-700 text-white ring-2 ring-red-400/90'
                            : 'bg-white/10 text-blue-100 hover:bg-white/20'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden={true} />
                      <span className="truncate">{tabCopy.label}</span>
                      {isCoachAlertTab && (
                        <span
                          className={`inline-flex items-center rounded-full px-1.5 py-0.5 text-[9.5px] font-black leading-none shrink-0 ${
                            hasRedFlag
                              ? 'bg-red-600 text-white ring-1 ring-white/80 animate-pulse'
                              : 'bg-amber-400 text-[#172554]'
                          }`}
                        >
                          {hasRedFlag
                            ? `😈🚩${coachRedFlagCount}`
                            : `😈${coachTotalUnreadCount}`}
                        </span>
                      )}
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
                publicState={publicState}
                resolvedBoysSchedule={resolvedBoysSchedule}
                resolvedGirlsSchedule={resolvedGirlsSchedule}
                onJumpToTab={switchTab}
                onJumpToParentSlides={handleJumpToParentSlides}
                onJumpToCoachAlert={handleJumpToCoachAlert}
                coachRedFlagCount={coachRedFlagCount}
                coachTotalUnreadCount={coachTotalUnreadCount}
              />
            )}
            {activeTab === 'cards' && (
              <PlayerCardsTab
                lang={lang}
                activeTeam={activeTeam}
                onOpenPlayerTools={handleOpenPlayerToolsFromCard}
              />
            )}
            {activeTab === 'players' && (
              <PlayersBrigadeTab
                lang={lang}
                activeTeam={activeTeam}
                selectedWeekDate={selectedWeekDate}
                onChangeWeekDate={setSelectedWeekDate}
                onJumpToPlayerTools={handleJumpToPlayerToolsByRole}
              />
            )}
            {activeTab === 'tools' && (
              <PlayerToolsTab
                lang={lang}
                activeTeam={activeTeam}
                initialCardCode={selectedToolsCardCode}
                initialRole={selectedToolsRole}
                onJumpToParentForm={handleJumpToParentForm}
                onPreparePrintTools={setPlayerToolsPrint}
              />
            )}
            {activeTab === 'parents' && (
              <ParentsFamiliesTab
                lang={lang}
                activeTeam={activeTeam}
                focusSection={parentFocusSection}
                focusRequestId={parentFocusRequestId}
                onChangeLang={setLang}
                onPreparePrintIntake={setParentIntakePrint}
                onAlertSubmitted={refreshCoachAlerts}
              />
            )}
            {activeTab === 'coach' && (
              <UnifiedCoachesTab
                lang={lang}
                activeTeam={activeTeam}
                publicState={publicState}
                resolvedBoysSchedule={resolvedBoysSchedule}
                resolvedGirlsSchedule={resolvedGirlsSchedule}
                onUpdatePublicState={updatePublicState}
                initialSubTab={coachInitialSubTab}
                autoScrollToPin={autoScrollToPin}
                onConsumedAutoScroll={() => setAutoScrollToPin(false)}
                coachAlerts={coachAlerts}
                coachRedFlagCount={coachRedFlagCount}
                coachTotalUnreadCount={coachTotalUnreadCount}
                coachAlertsLoading={coachAlertsLoading}
                coachAlertsLastChecked={coachAlertsLastChecked}
                coachAlertsError={coachAlertsError}
                onRefreshCoachAlerts={refreshCoachAlerts}
                onResolveCoachAlert={handleResolveCoachAlert}
              />
            )}
          </div>
        </main>

        {/* CLEAN BILINGUAL FOOTER WITH DIRECT 1-PAGE PRINT SHORTCUTS */}
        <footer className="print:hidden bg-white border-t border-slate-200 mt-8">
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
                  {lang === 'es' ? 'Co-Entrenadores' : 'Co-Coaches'} {PROGRAM_INFO.headCoach} (
                  {lang === 'es' ? 'Salón C105' : 'Room C105'} ·{' '}
                  <a
                    href={buildMailtoHref(buildCoachGreenEmailOptions(lang))}
                    target="_top"
                    className="font-bold text-[#1e3a8a] underline hover:text-[#172554]"
                  >
                    {PROGRAM_INFO.coachEmail}
                  </a>{' '}
                  · {lang === 'es' ? 'Texto' : 'Text'}{' '}
                  <a
                    href={`sms:${PROGRAM_INFO.parentTextSms}`}
                    className="font-bold text-[#1e3a8a] underline hover:text-[#172554]"
                  >
                    {PROGRAM_INFO.parentText}
                  </a>
                  ) &amp; {PROGRAM_INFO.coCoach} (
                  <a
                    href={buildMailtoHref(buildCoachNairEmailOptions(lang))}
                    target="_top"
                    className="font-bold text-[#1e3a8a] underline hover:text-[#172554]"
                  >
                    {PROGRAM_INFO.coCoachEmail}
                  </a>
                  ) · {lang === 'es' ? 'Femenil:' : 'Girls:'}{' '}
                  <a
                    href={buildMailtoHref(buildCoachHooverEmailOptions(lang))}
                    target="_top"
                    className="font-bold text-[#1e3a8a] underline hover:text-[#172554]"
                  >
                    {PROGRAM_INFO.girlsCoach}
                  </a>
                </p>
                <p className="mt-1.5 inline-flex items-center gap-1.5 rounded-md bg-slate-100 border border-slate-200 px-2 py-0.5 text-[11px] font-extrabold text-slate-600">
                  {lang === 'es' ? ROSTER_BUILD_STAMP_ES : ROSTER_BUILD_STAMP_EN}
                </p>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={handleFooterPrintBlankIntake}
                className="inline-flex items-center gap-1.5 min-h-[44px] px-3 py-2 rounded-lg bg-amber-100 hover:bg-amber-200 border border-amber-300 text-slate-950 font-bold text-xs transition-colors cursor-pointer"
              >
                <Printer className="w-4 h-4 shrink-0" aria-hidden="true" />
                {shell.footerPrintIntake}
              </button>
              <button
                type="button"
                onClick={() => triggerPrintDocument('eligibility')}
                className="inline-flex items-center gap-1.5 min-h-[44px] px-3 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 border border-slate-300 text-[#172554] font-bold text-xs transition-colors cursor-pointer"
              >
                <Printer className="w-4 h-4 shrink-0" aria-hidden="true" />
                {shell.footerPrintEligibility}
              </button>
              <button
                type="button"
                onClick={() => triggerPrintDocument('family-rules')}
                className="inline-flex items-center gap-1.5 min-h-[44px] px-3 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 border border-slate-300 text-[#172554] font-bold text-xs transition-colors cursor-pointer"
              >
                <Printer className="w-4 h-4 shrink-0" aria-hidden="true" />
                {shell.footerPrintFamilyRules}
              </button>
            </div>
          </div>
        </footer>

        {/* MOBILE ACCESSIBLE BOTTOM 6-TAB BAR (ZERO OVERFLOW, ZERO HORIZONTAL SCROLL NEEDED) */}
        <nav
          aria-label="Mobile audience navigation"
          className="print:hidden md:hidden fixed bottom-0 inset-x-0 z-40 bg-[#172554] border-t-2 border-yellow-400 shadow-lg"
        >
          <div
            role="tablist"
            aria-label="Audience navigation mobile"
            className="grid grid-cols-6"
          >
            {AUDIENCE_TABS.map((tab, idx) => {
              const Icon = tab.icon;
              const selected = activeTab === tab.id;
              const tabCopy = shell.tabs[tab.id];
              const isCoachAlertTab = tab.id === 'coach' && coachTotalUnreadCount > 0;
              const hasRedFlag = tab.id === 'coach' && coachRedFlagCount > 0;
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
                  className={`relative flex flex-col items-center justify-center gap-0.5 min-h-[56px] px-1 py-1.5 text-[10px] font-extrabold transition-colors cursor-pointer ${
                    selected
                      ? 'bg-yellow-400 text-slate-950'
                      : hasRedFlag
                        ? 'bg-red-700/90 text-white'
                        : 'text-blue-100 hover:bg-white/10'
                  }`}
                >
                  {isCoachAlertTab && (
                    <span
                      className={`absolute top-0.5 right-0.5 rounded-full px-1 py-0.2 text-[8.5px] font-black leading-tight ${
                        hasRedFlag
                          ? 'bg-red-600 text-white ring-1 ring-white animate-pulse'
                          : 'bg-amber-400 text-[#172554]'
                      }`}
                    >
                      {hasRedFlag ? `😈🚩${coachRedFlagCount}` : `😈${coachTotalUnreadCount}`}
                    </span>
                  )}
                  <Icon className="w-4 h-4 shrink-0" aria-hidden={true} />
                  <span className="truncate max-w-full leading-tight">{tabCopy.short}</span>
                </button>
              );
            })}
          </div>
        </nav>
      </div>

      {/* DEDICATED SINGLE-PAGE 8.5x11 US LETTER PRINT SHEETS */}
      <PrintSheets
        selectedWeekDate={selectedWeekDate}
        parentLang={lang}
        activeTeam={activeTeam}
        playerToolsPrint={playerToolsPrint}
        parentIntakePrint={parentIntakePrint}
      />

      {/* MANDATORY PARENT MEETING TAKEOVER */}
      {showMeetingAlert && (
        <MandatoryMeetingAlert
          lang={lang}
          onToggleLang={() => setLang((prev) => (prev === 'en' ? 'es' : 'en'))}
          onAcknowledge={() => setShowMeetingAlert(false)}
          onOpenParentForm={handleOpenParentFormFromAlert}
        />
      )}

      {/* LIVE COACH-PUBLISHED FULL-SCREEN URGENT TAKEOVER */}
      {!showMeetingAlert && activeLiveTakeover && (
        <MandatoryMeetingAlert
          lang={lang}
          onToggleLang={() => setLang((prev) => (prev === 'en' ? 'es' : 'en'))}
          liveUrgentAnnouncement={activeLiveTakeover.ann}
          onAcknowledge={() => setDismissedLiveTakeoverKey(activeLiveTakeover.key)}
        />
      )}
    </>
  );
}

export default App;
