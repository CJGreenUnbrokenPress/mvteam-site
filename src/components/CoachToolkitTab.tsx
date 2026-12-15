import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  AlertOctagon,
  AlertTriangle,
  CalendarCheck2,
  CheckCircle2,
  Circle,
  ClipboardList,
  HeartPulse,
  KeyRound,
  Link2,
  Lock,
  Megaphone,
  Minus,
  Plus,
  RefreshCw,
  RotateCcw,
  Save,
  ShieldAlert,
  Smartphone,
  Timer,
  Trash2,
  Trophy,
  Unlock,
  Users,
} from 'lucide-react';
import {
  AnnouncementTone,
  COACH_HOSTING_CHECKLIST,
  Game1DateOption,
  GameScore,
  LiveAnnouncement,
  PROGRAM_INFO,
  PublicProgramState,
  ScheduleGame,
  ScheduleTeam,
  updateTeamSlice,
} from '../data/programData';
import {
  getRoleMeta,
  TradingCardSlot,
} from '../data/tradingCardsData';
import {
  fetchTradingCardsFromCloud,
  loadCachedTradingCardsRoster,
} from '../utils/tradingCardsSync';
import {
  safeGetStorage,
  safeSetStorage,
} from '../utils/helpers';
import {
  getAppsScriptUrl,
  publishAnnouncementToCloud,
  publishGame1DateToCloud,
  publishGameScoreToCloud,
  resetAppsScriptUrlToDefault,
  setCustomAppsScriptUrl,
  verifyCoachPin,
} from '../utils/appsScript';
import { PhotoBookStudio } from './PhotoBookStudio';

type PeriodKey = 'Q1' | 'Q2' | 'Q3' | 'Q4' | 'OT';

interface PeriodFouls {
  mv: number;
  opp: number;
}

interface CoachToolkitTabProps {
  activeTeam: ScheduleTeam;
  publicState: PublicProgramState;
  resolvedBoysSchedule: ScheduleGame[];
  resolvedGirlsSchedule: ScheduleGame[];
  onUpdatePublicState: (updater: (prev: PublicProgramState) => PublicProgramState) => void;
  autoScrollToPin?: boolean;
  onConsumedAutoScroll?: () => void;
}

function getChecklistStorageKey(team: ScheduleTeam): string {
  return `mv_coach_hosting_checklist_${team}_v2`;
}

function readChecklistForTeam(team: ScheduleTeam): string[] {
  const raw = safeGetStorage(getChecklistStorageKey(team), '[]');
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((v): v is string => typeof v === 'string') : [];
  } catch {
    return [];
  }
}

const INITIAL_FOULS: Record<PeriodKey, PeriodFouls> = {
  Q1: { mv: 0, opp: 0 },
  Q2: { mv: 0, opp: 0 },
  Q3: { mv: 0, opp: 0 },
  Q4: { mv: 0, opp: 0 },
  OT: { mv: 0, opp: 0 },
};

type CourtPositionKey = 'PG' | 'SG' | 'SF' | 'PF' | 'C';
const COURT_POSITIONS: CourtPositionKey[] = ['PG', 'SG', 'SF', 'PF', 'C'];

function buildDepthByPosition(cards: TradingCardSlot[]): Record<CourtPositionKey, string[]> {
  const map: Record<CourtPositionKey, string[]> = { PG: [], SG: [], SF: [], PF: [], C: [] };
  const active = cards.filter(
    (c) => c.visible !== false && c.role !== 'OPS' && !c.isTemplatePlaceholder && c.displayName.trim()
  );
  // Roster Players first, then Active Reserves
  const ordered = [
    ...active.filter((c) => c.tier === 'roster'),
    ...active.filter((c) => c.tier === 'reserve'),
  ];
  for (const s of ordered) {
    if (s.role === 'OPS') continue;
    const jerseyPrefix =
      s.jerseyNumber && s.jerseyNumber !== 'TBD' ? `#${s.jerseyNumber} ` : '';
    const tag = s.tier === 'reserve' ? ' [Res]' : '';
    map[s.role].push(`${jerseyPrefix}${s.displayName.trim()}${tag}`);
  }
  return map;
}

const GIRLS_ROTATION_SETS = [
  { id: 'unit-a', label: 'Unit 1 (Starters)', note: 'Primary 5-Position Half-Court Alignment' },
  { id: 'unit-b', label: 'Unit 2 (Rotation)', note: 'Fresh Legs · Active Reserves Mix' },
  { id: 'press-break', label: 'Press Break 2-1-2', note: 'Ball-Handlers + Middle Flash' },
  { id: 'zone-23', label: '2-3 Zone Lock', note: 'Protect Paint · Tiebreaker #2 Defense' },
];

type WakeLockSentinelLike = {
  released: boolean;
  release: () => Promise<void>;
  addEventListener: (type: 'release', listener: () => void) => void;
};

type NavigatorWithWakeLock = Navigator & {
  wakeLock?: {
    request: (type: 'screen') => Promise<WakeLockSentinelLike>;
  };
};

export const CoachToolkitTab: React.FC<CoachToolkitTabProps> = ({
  activeTeam,
  publicState,
  resolvedBoysSchedule,
  resolvedGirlsSchedule,
  onUpdatePublicState,
  autoScrollToPin = false,
  onConsumedAutoScroll,
}) => {
  const isGirlsHub = activeTeam === 'girls';
  const pinGateRef = useRef<HTMLElement | null>(null);

  // Smooth scroll directly to Coach PIN gate when opened via ?tab=coach deep-link
  useEffect(() => {
    if (!autoScrollToPin) return;
    const timer = window.setTimeout(() => {
      pinGateRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      onConsumedAutoScroll?.();
    }, 120);
    return () => window.clearTimeout(timer);
  }, [autoScrollToPin, onConsumedAutoScroll]);

  // 1. Pre-Game & Home-Gym Hosting Checklist (namespaced by activeTeam in localStorage)
  const [checkedIds, setCheckedIds] = useState<string[]>(() => readChecklistForTeam(activeTeam));

  useEffect(() => {
    setCheckedIds(readChecklistForTeam(activeTeam));
  }, [activeTeam]);

  const toggleCheck = (id: string) => {
    setCheckedIds((prev) => {
      const next = prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id];
      safeSetStorage(getChecklistStorageKey(activeTeam), JSON.stringify(next));
      return next;
    });
  };

  const resetChecklistForTeam = () => {
    setCheckedIds([]);
    safeSetStorage(getChecklistStorageKey(activeTeam), '[]');
  };

  // Team-specific Pre-Game Hosting Checklist (29.5" Boys vs. 28.5" Girls game ball)
  const teamHostingChecklist = COACH_HOSTING_CHECKLIST.map((item) => {
    if (item.id !== 'gameball') return item;
    if (isGirlsHub) {
      return {
        ...item,
        label: 'Official 28.5" Women’s Game Ball placed at table',
        detail:
          'Confirm official 28.5" regulation girls basketball with referees before tip-off.',
      };
    }
    return {
      ...item,
      label: 'Official 29.5" Men’s Game Ball placed at table',
      detail:
        'Swap out 28.5" girls’ ball after 4:30 PM girls games — referees must verify before tip-off.',
    };
  });

  // 2. Two-Tap Confirmation State (3-second auto-revert for destructive resets)
  const [armedResetKey, setArmedResetKey] = useState<string | null>(null);
  const resetTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (resetTimerRef.current !== null) {
        window.clearTimeout(resetTimerRef.current);
      }
    };
  }, []);

  const handleTwoTapReset = (key: string, action: () => void) => {
    if (armedResetKey === key) {
      if (resetTimerRef.current !== null) {
        window.clearTimeout(resetTimerRef.current);
        resetTimerRef.current = null;
      }
      setArmedResetKey(null);
      action();
      return;
    }

    if (resetTimerRef.current !== null) {
      window.clearTimeout(resetTimerRef.current);
    }
    setArmedResetKey(key);
    resetTimerRef.current = window.setTimeout(() => {
      setArmedResetKey(null);
      resetTimerRef.current = null;
    }, 3000);
  };

  // 3. Screen Wake Lock (Bench Mode)
  const wakeLockSupported =
    typeof navigator !== 'undefined' &&
    Boolean((navigator as NavigatorWithWakeLock).wakeLock?.request);
  const [wakeLockDesired, setWakeLockDesired] = useState<boolean>(false);
  const [wakeLockActive, setWakeLockActive] = useState<boolean>(false);
  const [wakeLockError, setWakeLockError] = useState<string | null>(null);
  const wakeSentinelRef = useRef<WakeLockSentinelLike | null>(null);

  const requestWakeLock = useCallback(async () => {
    const nav = navigator as NavigatorWithWakeLock;
    if (!nav.wakeLock?.request) return;
    try {
      const sentinel = await nav.wakeLock.request('screen');
      wakeSentinelRef.current = sentinel;
      setWakeLockActive(true);
      setWakeLockError(null);
      sentinel.addEventListener('release', () => {
        setWakeLockActive(false);
      });
    } catch {
      setWakeLockActive(false);
      setWakeLockError('Blocked by browser battery or iframe policy.');
    }
  }, []);

  const releaseWakeLock = useCallback(async () => {
    if (wakeSentinelRef.current) {
      try {
        await wakeSentinelRef.current.release();
      } catch {
        // Ignore release errors
      }
      wakeSentinelRef.current = null;
    }
    setWakeLockActive(false);
  }, []);

  useEffect(() => {
    if (!wakeLockDesired) {
      void releaseWakeLock();
      return;
    }
    void requestWakeLock();

    const onVisChange = () => {
      if (document.visibilityState === 'visible' && wakeLockDesired) {
        void requestWakeLock();
      }
    };
    document.addEventListener('visibilitychange', onVisChange);
    return () => {
      document.removeEventListener('visibilitychange', onVisChange);
      void releaseWakeLock();
    };
  }, [wakeLockDesired, requestWakeLock, releaseWakeLock]);

  // 4. Live Court-Side Game Helper State
  const [period, setPeriod] = useState<PeriodKey>('Q1');
  const [lineupIndexByPos, setLineupIndexByPos] = useState<Record<CourtPositionKey, number>>({
    PG: 0,
    SG: 0,
    SF: 0,
    PF: 0,
    C: 0,
  });
  const [girlsSetIdx, setGirlsSetIdx] = useState<number>(0);
  const [foulsByPeriod, setFoulsByPeriod] = useState<Record<PeriodKey, PeriodFouls>>(INITIAL_FOULS);

  const [fullH1, setFullH1] = useState<[boolean, boolean]>([false, false]);
  const [fullH2, setFullH2] = useState<[boolean, boolean]>([false, false]);
  const [twentySec, setTwentySec] = useState<[boolean, boolean, boolean]>([false, false, false]);
  const [otTimeout, setOtTimeout] = useState<boolean>(false);
  const [tenPtLeadActive, setTenPtLeadActive] = useState<boolean>(false);

  const currentFouls = foulsByPeriod[period];

  const adjustFoul = (side: 'mv' | 'opp', delta: number) => {
    setFoulsByPeriod((prev) => {
      const cur = prev[period][side];
      const nextVal = Math.max(0, Math.min(15, cur + delta));
      return {
        ...prev,
        [period]: {
          ...prev[period],
          [side]: nextVal,
        },
      };
    });
  };

  // Live synced Player Cards roster for bench lineup rotation (reflects Jersey #s, promotions, & Girls additions)
  const [liveRosterCards, setLiveRosterCards] = useState<TradingCardSlot[]>(
    () => loadCachedTradingCardsRoster(activeTeam).cards
  );

  useEffect(() => {
    setLiveRosterCards(loadCachedTradingCardsRoster(activeTeam).cards);
    setLineupIndexByPos({ PG: 0, SG: 0, SF: 0, PF: 0, C: 0 });
    let active = true;
    void fetchTradingCardsFromCloud(activeTeam).then((res) => {
      if (active) setLiveRosterCards(res.roster.cards);
    });
    return () => {
      active = false;
    };
  }, [activeTeam]);

  const liveDepthByPos = React.useMemo(
    () => buildDepthByPosition(liveRosterCards),
    [liveRosterCards]
  );

  const hasLivePositionRoster = React.useMemo(
    () => COURT_POSITIONS.some((pos) => liveDepthByPos[pos].length > 0),
    [liveDepthByPos]
  );

  const cyclePositionPlayer = (pos: CourtPositionKey) => {
    setLineupIndexByPos((prev) => ({
      ...prev,
      [pos]: (prev[pos] + 1) % Math.max(1, liveDepthByPos[pos].length),
    }));
  };

  const applyLineupPreset = (preset: 'starters' | 'second' | 'reserves') => {
    const next: Record<CourtPositionKey, number> = { PG: 0, SG: 0, SF: 0, PF: 0, C: 0 };
    for (const pos of COURT_POSITIONS) {
      const list = liveDepthByPos[pos];
      if (preset === 'starters') next[pos] = 0;
      else if (preset === 'second') next[pos] = Math.min(1, Math.max(0, list.length - 1));
      else next[pos] = Math.max(0, list.length - 1);
    }
    setLineupIndexByPos(next);
  };

  const resetCurrentQuarterFouls = () => {
    setFoulsByPeriod((prev) => ({
      ...prev,
      [period]: { mv: 0, opp: 0 },
    }));
  };

  const resetFullGameTracker = () => {
    setPeriod('Q1');
    setLineupIndexByPos({ PG: 0, SG: 0, SF: 0, PF: 0, C: 0 });
    setGirlsSetIdx(0);
    setFoulsByPeriod(INITIAL_FOULS);
    setFullH1([false, false]);
    setFullH2([false, false]);
    setTwentySec([false, false, false]);
    setOtTimeout(false);
    setTenPtLeadActive(false);
  };

  // 5. Coach PIN Publishing Suite State (Verified Role: Boys Mr. Green vs. Girls Ms. Hoover)
  const [coachPin, setCoachPin] = useState<string>('');
  const [coachUnlocked, setCoachUnlocked] = useState<boolean>(false);
  const [coachRole, setCoachRole] = useState<ScheduleTeam | null>(null);
  const [pinVerifying, setPinVerifying] = useState<boolean>(false);
  const [pinError, setPinError] = useState<string | null>(null);
  const [endpointInput, setEndpointInput] = useState<string>(() => getAppsScriptUrl());
  const [endpointSavedMsg, setEndpointSavedMsg] = useState<string | null>(null);

  // Publishing dashboard automatically scopes to the unlocked Coach's team ('boys' or 'girls')
  const coachTeam: ScheduleTeam = coachRole ?? activeTeam;
  const coachTeamSlice = publicState.teams?.[coachTeam];
  const coachSchedule =
    coachTeam === 'girls' ? resolvedGirlsSchedule : resolvedBoysSchedule;
  const scoreableGames = coachSchedule.filter((g) => Boolean(g.startIso));

  // Announcement Publisher Form
  const [annTextEn, setAnnTextEn] = useState<string>(
    coachTeamSlice?.announcement?.textEn || ''
  );
  const [annTextEs, setAnnTextEs] = useState<string>(
    coachTeamSlice?.announcement?.textEs || ''
  );
  const [annTone, setAnnTone] = useState<AnnouncementTone>(
    coachTeamSlice?.announcement?.tone || 'important'
  );
  const [annExpires, setAnnExpires] = useState<string>(
    coachTeamSlice?.announcement?.expiresIso || ''
  );
  const [annFullScreen, setAnnFullScreen] = useState<boolean>(
    Boolean(coachTeamSlice?.announcement?.fullScreenTakeover)
  );
  const [annStatus, setAnnStatus] = useState<string | null>(null);
  const [annSaving, setAnnSaving] = useState<boolean>(false);

  // Sync announcement draft when switching unlocked team role
  useEffect(() => {
    const ann = publicState.teams?.[coachTeam]?.announcement ?? null;
    setAnnTextEn(ann?.textEn || '');
    setAnnTextEs(ann?.textEs || '');
    setAnnTone(ann?.tone || 'important');
    setAnnExpires(ann?.expiresIso || '');
    setAnnFullScreen(Boolean(ann?.fullScreenTakeover));
  }, [coachTeam, publicState.teams]);

  // Game 1 Date Lock Form
  const [g1DateDraft, setG1DateDraft] = useState<Game1DateOption>(publicState.game1Date);
  const [g1ConfirmedDraft, setG1ConfirmedDraft] = useState<boolean>(publicState.game1Confirmed);
  const [g1Status, setG1Status] = useState<string | null>(null);
  const [g1Saving, setG1Saving] = useState<boolean>(false);

  // Score Editor Form (scoped to unlocked coach's schedule)
  const [selectedGameId, setSelectedGameId] = useState<string>(() =>
    coachTeam === 'girls' ? 'gg1' : 'g1'
  );
  const [mvScoreInput, setMvScoreInput] = useState<string>('');
  const [oppScoreInput, setOppScoreInput] = useState<string>('');
  const [scoreStatus, setScoreStatus] = useState<string | null>(null);
  const [scoreSaving, setScoreSaving] = useState<boolean>(false);

  useEffect(() => {
    const firstId = scoreableGames[0]?.id || (coachTeam === 'girls' ? 'gg1' : 'g1');
    if (!scoreableGames.some((g) => g.id === selectedGameId)) {
      setSelectedGameId(firstId);
    }
  }, [coachTeam, scoreableGames, selectedGameId]);

  useEffect(() => {
    const teamScores = publicState.teams?.[coachTeam]?.scores ?? {};
    const existing = teamScores[selectedGameId];
    setMvScoreInput(existing ? String(existing.mvScore) : '');
    setOppScoreInput(existing ? String(existing.oppScore) : '');
  }, [selectedGameId, coachTeam, publicState.teams]);

  const handleCoachUnlock = async (e: React.FormEvent) => {
    e.preventDefault();
    if (coachPin.trim().length < 4) return;
    setPinVerifying(true);
    setPinError(null);
    const res = await verifyCoachPin(coachPin.trim());
    setPinVerifying(false);
    if (!res.ok || !res.coachRole) {
      setCoachUnlocked(false);
      setCoachRole(null);
      setPinError(res.error || 'Invalid Coach PIN. Please try again.');
      return;
    }
    setCoachRole(res.coachRole);
    setCoachUnlocked(true);
    setSelectedGameId(res.coachRole === 'girls' ? 'gg1' : 'g1');
  };

  const handleSaveEndpoint = () => {
    const result = setCustomAppsScriptUrl(endpointInput);
    setEndpointInput(result.url);
    setEndpointSavedMsg(
      result.usedDefault
        ? 'Restored built-in default MV Blue Devils Apps Script URL.'
        : 'Custom Apps Script Web App URL saved on this device.'
    );
    window.setTimeout(() => setEndpointSavedMsg(null), 4000);
  };

  const handleResetEndpoint = () => {
    const defaultUrl = resetAppsScriptUrlToDefault();
    setEndpointInput(defaultUrl);
    setEndpointSavedMsg('Reset to the built-in live MV Blue Devils Apps Script URL.');
    window.setTimeout(() => setEndpointSavedMsg(null), 4000);
  };

  const handlePublishAnnouncement = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!annTextEn.trim()) return;
    setAnnSaving(true);
    setAnnStatus(null);
    const nextAnn: LiveAnnouncement = {
      id: `ann-${Date.now()}`,
      textEn: annTextEn.trim(),
      textEs: annTextEs.trim() || undefined,
      tone: annTone,
      expiresIso: annExpires.trim() || undefined,
      updatedAt: new Date().toISOString(),
      fullScreenTakeover: annFullScreen,
    };
    const res = await publishAnnouncementToCloud(coachPin.trim(), nextAnn, coachTeam);
    setAnnSaving(false);
    if (!res.ok && res.syncedToCloud) {
      setAnnStatus(res.error || 'Rejected by Apps Script (check Coach PIN).');
      return;
    }
    onUpdatePublicState((prev) =>
      updateTeamSlice(prev, coachTeam, (slice) => ({
        ...slice,
        announcement: nextAnn,
      }))
    );
    setAnnStatus(
      res.syncedToCloud
        ? `Published live to all ${coachTeam === 'girls' ? 'Girls' : 'Boys'} families via Apps Script!`
        : res.error || 'Published locally on this device (connect Apps Script URL to broadcast).'
    );
  };

  const handleClearAnnouncement = async () => {
    setAnnSaving(true);
    setAnnStatus(null);
    const res = await publishAnnouncementToCloud(coachPin.trim(), null, coachTeam);
    setAnnSaving(false);
    if (!res.ok && res.syncedToCloud) {
      setAnnStatus(res.error || 'Rejected by Apps Script (check Coach PIN).');
      return;
    }
    setAnnTextEn('');
    setAnnTextEs('');
    setAnnExpires('');
    setAnnFullScreen(false);
    onUpdatePublicState((prev) =>
      updateTeamSlice(prev, coachTeam, (slice) => ({
        ...slice,
        announcement: null,
      }))
    );
    setAnnStatus(res.syncedToCloud ? 'Live alert cleared.' : 'Cleared locally on this device.');
  };

  const handleSaveGame1Lock = async () => {
    setG1Saving(true);
    setG1Status(null);
    const res = await publishGame1DateToCloud(coachPin.trim(), g1DateDraft, g1ConfirmedDraft);
    setG1Saving(false);
    if (!res.ok && res.syncedToCloud) {
      setG1Status(res.error || 'Rejected by Apps Script (check Coach PIN).');
      return;
    }
    onUpdatePublicState((prev) => ({
      ...prev,
      game1Date: g1DateDraft,
      game1Confirmed: g1ConfirmedDraft,
      updatedAt: new Date().toISOString(),
    }));
    setG1Status(
      res.syncedToCloud
        ? 'Game 1 date synced across countdown, schedule, Game Day banner & .ics export!'
        : 'Game 1 date updated locally across countdown, schedule & .ics export.'
    );
  };

  const handleSaveScore = async (e: React.FormEvent) => {
    e.preventDefault();
    const mvNum = Number(mvScoreInput);
    const oppNum = Number(oppScoreInput);
    if (
      mvScoreInput.trim() === '' ||
      oppScoreInput.trim() === '' ||
      !Number.isFinite(mvNum) ||
      !Number.isFinite(oppNum) ||
      mvNum < 0 ||
      oppNum < 0
    ) {
      setScoreStatus('Enter valid non-negative scores for both teams.');
      return;
    }
    const score: GameScore = { mvScore: Math.round(mvNum), oppScore: Math.round(oppNum) };
    setScoreSaving(true);
    setScoreStatus(null);
    const res = await publishGameScoreToCloud(coachPin.trim(), selectedGameId, score, coachTeam);
    setScoreSaving(false);
    if (!res.ok && res.syncedToCloud) {
      setScoreStatus(res.error || 'Rejected by Apps Script (check Coach PIN).');
      return;
    }
    onUpdatePublicState((prev) =>
      updateTeamSlice(prev, coachTeam, (slice) => ({
        ...slice,
        scores: {
          ...slice.scores,
          [selectedGameId]: score,
        },
      }))
    );
    setScoreStatus(
      res.syncedToCloud
        ? `${coachTeam === 'girls' ? 'Girls' : 'Boys'} final score saved & CSD standings updated for all visitors!`
        : 'Final score saved locally & CSD standings updated.'
    );
  };

  const handleClearScore = async () => {
    setScoreSaving(true);
    setScoreStatus(null);
    const res = await publishGameScoreToCloud(coachPin.trim(), selectedGameId, null, coachTeam);
    setScoreSaving(false);
    if (!res.ok && res.syncedToCloud) {
      setScoreStatus(res.error || 'Rejected by Apps Script (check Coach PIN).');
      return;
    }
    onUpdatePublicState((prev) =>
      updateTeamSlice(prev, coachTeam, (slice) => {
        const nextScores = { ...slice.scores };
        delete nextScores[selectedGameId];
        return {
          ...slice,
          scores: nextScores,
        };
      })
    );
    setMvScoreInput('');
    setOppScoreInput('');
    setScoreStatus('Score cleared.');
  };

  return (
    <div className="space-y-6">
      {/* HEADER + BENCH MODE SCREEN WAKE LOCK */}
      <section
        className={`rounded-2xl text-white p-5 sm:p-6 shadow-sm ${
          isGirlsHub
            ? 'bg-gradient-to-br from-[#0c4a6e] via-[#123763] to-[#172554] border-2 border-sky-400'
            : 'bg-[#172554]'
        }`}
      >
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <p
              className={`text-xs font-extrabold uppercase tracking-wider ${
                isGirlsHub ? 'text-sky-300' : 'text-amber-300'
              }`}
            >
              {isGirlsHub
                ? `Coach ${PROGRAM_INFO.girlsCoach} · Girls Bench & Home-Gym Operations`
                : `Co-Coaches ${PROGRAM_INFO.boysCoCoachesLabel} · Bench & Home-Gym Operations`}
            </p>
            <h1 className="font-athletic text-2xl sm:text-3xl font-black text-white mt-1">
              {isGirlsHub
                ? 'Girls Coach Toolkit & Live Court-Side Tracker'
                : 'Coach Toolkit & Live Court-Side Tracker'}
            </h1>
            <p className="text-sm sm:text-base text-blue-100 mt-1">
              {isGirlsHub
                ? 'Pre-game 28.5" CSD hosting checklist, 5-position lineup helper, quarterly 5-foul bonus monitor, timeout tracker, +10 lead press cap alert, and Coach PIN publishing tools.'
                : 'Pre-game 29.5" CSD hosting checklist, 5-position lineup & depth tracker, quarterly 5-foul bonus monitor, timeout tracker, +10 lead press cap alert, and Coach PIN publishing tools.'}
            </p>
          </div>

          {/* Screen Wake Lock Toggle (Bench Mode) */}
          <div className="shrink-0 flex flex-col items-start md:items-end gap-1.5">
            <button
              type="button"
              disabled={!wakeLockSupported}
              aria-pressed={wakeLockDesired}
              onClick={() => setWakeLockDesired((v) => !v)}
              className={`inline-flex items-center gap-2 min-h-[48px] px-4 py-2.5 rounded-xl font-extrabold text-sm border-2 transition-colors ${
                !wakeLockSupported
                  ? 'bg-white/10 border-white/20 text-blue-200 cursor-not-allowed'
                  : wakeLockActive
                    ? 'bg-emerald-400 border-emerald-200 text-slate-950 shadow-xs'
                    : 'bg-white/15 hover:bg-white/25 border-amber-300/70 text-white'
              }`}
            >
              <Smartphone className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Keep Screen Awake (Bench Mode)</span>
            </button>
            <span className="text-xs font-bold text-blue-200">
              {!wakeLockSupported
                ? 'Not supported on this browser'
                : wakeLockActive
                  ? 'Screen Awake ON (auto-reacquires when tab returns)'
                  : wakeLockError
                    ? wakeLockError
                    : 'Screen Awake OFF'}
            </span>
          </div>
        </div>
      </section>

      {/* 1. INTERACTIVE PRE-GAME & HOME-GYM HOSTING CHECKLIST */}
      <section
        aria-label="Pre-Game and Home-Gym Hosting Checklist"
        className="rounded-2xl bg-white border-2 border-[#1e3a8a] p-5 sm:p-6 shadow-sm space-y-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <ClipboardList className="w-6 h-6 text-[#1e3a8a]" aria-hidden="true" />
            <div>
              <h2 className="font-athletic text-xl font-black text-[#172554]">
                Pre-Game &amp; Home-Gym Hosting Checklist
              </h2>
              <p className="text-sm text-slate-600">
                Saved automatically on this device · Protected with two-tap reset.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span
              className={`rounded-lg px-3 py-1.5 text-sm font-extrabold ${
                checkedIds.length === teamHostingChecklist.length
                  ? 'bg-emerald-100 text-emerald-900 border border-emerald-300'
                  : 'bg-blue-50 text-[#172554] border border-blue-200'
              }`}
            >
              {checkedIds.length} / {teamHostingChecklist.length} Ready
            </span>
            <button
              type="button"
              onClick={() => handleTwoTapReset('checklist', resetChecklistForTeam)}
              className={`inline-flex items-center gap-1.5 min-h-[44px] px-3.5 py-2 rounded-lg font-bold text-sm border transition-colors ${
                armedResetKey === 'checklist'
                  ? 'bg-red-600 hover:bg-red-700 text-white border-red-800'
                  : 'bg-slate-100 hover:bg-slate-200 text-slate-900 border-slate-300'
              }`}
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              {armedResetKey === 'checklist' ? 'Tap Again to Confirm' : 'Reset'}
            </button>
          </div>
        </div>

        <div className="space-y-2.5">
          {teamHostingChecklist.map((item) => {
            const done = checkedIds.includes(item.id);
            return (
              <button
                key={item.id}
                type="button"
                role="checkbox"
                aria-checked={done}
                onClick={() => toggleCheck(item.id)}
                className={`w-full min-h-[56px] p-3.5 rounded-xl border text-left flex items-start gap-3 transition-colors ${
                  done
                    ? 'bg-emerald-50/70 border-emerald-400 text-slate-900'
                    : 'bg-white border-slate-300 hover:bg-slate-50 text-slate-900'
                }`}
              >
                {done ? (
                  <CheckCircle2
                    className="w-6 h-6 text-emerald-700 shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                ) : (
                  <Circle className="w-6 h-6 text-slate-400 shrink-0 mt-0.5" aria-hidden="true" />
                )}
                <div>
                  <p
                    className={`font-bold text-base ${
                      done ? 'line-through text-slate-600' : 'text-slate-950'
                    }`}
                  >
                    {item.label}
                  </p>
                  <p className="text-sm text-slate-700 mt-0.5">{item.detail}</p>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* 2. LIVE COURT-SIDE GAME HELPER WIDGET */}
      <section
        aria-label="Live Court-Side Game Helper"
        className="rounded-2xl bg-white border-2 border-slate-300 p-5 sm:p-6 shadow-sm space-y-6"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-athletic text-2xl font-black text-[#172554]">
              Live Court-Side Game Helper
            </h2>
            <p className="text-sm text-slate-600">
              4 × 8-min running quarters · 5-min halftime · Clock stops last 2:00 of Q4 if within 10 pts.
            </p>
          </div>
          <button
            type="button"
            onClick={() => handleTwoTapReset('new-game', resetFullGameTracker)}
            className={`inline-flex items-center gap-1.5 min-h-[44px] px-3.5 py-2 rounded-lg font-bold text-sm border transition-colors ${
              armedResetKey === 'new-game'
                ? 'bg-red-600 hover:bg-red-700 text-white border-red-800'
                : 'bg-slate-100 hover:bg-slate-200 text-slate-900 border-slate-300'
            }`}
          >
            <RefreshCw className="w-4 h-4" aria-hidden="true" />
            {armedResetKey === 'new-game' ? 'Tap Again to Confirm' : 'New Game Reset'}
          </button>
        </div>

        {/* +10 POINT LEAD PRESS ALERT TOGGLE */}
        <div
          className={`rounded-xl p-4 border-2 transition-colors ${
            tenPtLeadActive
              ? 'bg-red-600 border-red-800 text-white'
              : 'bg-amber-50 border-amber-400 text-slate-950'
          }`}
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start gap-2.5">
              <AlertOctagon
                className={`w-6 h-6 shrink-0 mt-0.5 ${
                  tenPtLeadActive ? 'text-amber-300' : 'text-amber-800'
                }`}
                aria-hidden="true"
              />
              <div>
                <p className="font-athletic text-lg font-black uppercase tracking-wide">
                  {tenPtLeadActive
                    ? 'DROP FULL-COURT PRESS AT +10 LEAD — HALF-COURT DEFENSE ONLY!'
                    : '+10 Point Lead Press Cap Monitor (CSD Rule)'}
                </p>
                <p className={`text-sm ${tenPtLeadActive ? 'text-red-50' : 'text-slate-800'}`}>
                  {tenPtLeadActive
                    ? 'Active Alert: Monte Vista leads by 10+ points. Pull full-court press immediately and pick up at half-court.'
                    : 'Toggle ON the instant Monte Vista reaches a +10 point lead to alert the bench & players.'}
                </p>
              </div>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={tenPtLeadActive}
              onClick={() => setTenPtLeadActive((v) => !v)}
              className={`shrink-0 min-h-[48px] px-4 py-2 rounded-xl font-extrabold text-sm border-2 transition-colors ${
                tenPtLeadActive
                  ? 'bg-white text-red-700 border-white hover:bg-red-50'
                  : 'bg-[#172554] text-white border-[#172554] hover:bg-[#1e3a8a]'
              }`}
            >
              {tenPtLeadActive ? 'Lead Under 10 (Clear Alert)' : 'MV Leads by +10 (Trigger Alert)'}
            </button>
          </div>
        </div>

        {/* QUARTER SELECTOR + TRADITIONAL 5-POSITION LINEUP & ROTATION TRACKER */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {/* Traditional 5-Position Rotation Tracker */}
          <div className="rounded-xl bg-slate-50 border border-slate-300 p-4 space-y-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-athletic text-lg font-black text-[#172554] flex items-center gap-2">
                <Users className="w-5 h-5 text-[#1e3a8a]" aria-hidden="true" />
                5-Position Lineup &amp; Rotation Tracker
              </h3>
              {hasLivePositionRoster && (
                <div className="flex flex-wrap gap-1">
                  <button
                    type="button"
                    onClick={() => applyLineupPreset('starters')}
                    className="min-h-[36px] px-2.5 rounded-lg bg-[#172554] text-amber-300 text-[11px] font-extrabold"
                  >
                    Unit 1
                  </button>
                  <button
                    type="button"
                    onClick={() => applyLineupPreset('second')}
                    className="min-h-[36px] px-2.5 rounded-lg bg-white border border-slate-300 text-slate-800 text-[11px] font-extrabold hover:bg-slate-100"
                  >
                    Unit 2
                  </button>
                  <button
                    type="button"
                    onClick={() => applyLineupPreset('reserves')}
                    className="min-h-[36px] px-2.5 rounded-lg bg-sky-100 border border-sky-300 text-sky-950 text-[11px] font-extrabold hover:bg-sky-200"
                  >
                    Reserves
                  </button>
                </div>
              )}
            </div>

            {isGirlsHub && !hasLivePositionRoster ? (
              <div className="space-y-2">
                <p className="text-xs font-semibold text-slate-600">
                  Tap active alignment set for Girls bench coordination (28.5&quot; game ball) — or add player names in Player Cards to unlock live 5-position cycling:
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {GIRLS_ROTATION_SETS.map((set, idx) => (
                    <button
                      key={set.id}
                      type="button"
                      onClick={() => setGirlsSetIdx(idx)}
                      className={`min-h-[54px] rounded-xl p-3 text-left border-2 transition-colors ${
                        girlsSetIdx === idx
                          ? 'bg-[#0c4a6e] border-sky-400 text-white'
                          : 'bg-white border-slate-200 text-slate-800 hover:bg-sky-50'
                      }`}
                    >
                      <p className="text-sm font-black">{set.label}</p>
                      <p
                        className={`text-[11px] font-semibold ${
                          girlsSetIdx === idx ? 'text-sky-200' : 'text-slate-600'
                        }`}
                      >
                        {set.note}
                      </p>
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div className="space-y-2">
                <p className="text-xs font-semibold text-slate-600">
                  Synced live with Player Cards · Tap any position (1–5) to cycle through Roster Players &amp; Active Reserves:
                </p>
                <div className="space-y-1.5">
                  {COURT_POSITIONS.map((pos, idx) => {
                    const rMeta = getRoleMeta(pos);
                    const depthList = liveDepthByPos[pos];
                    const safeIdx = depthList.length > 0 ? lineupIndexByPos[pos] % depthList.length : 0;
                    const activePlayer = depthList[safeIdx] || '—';
                    return (
                      <button
                        key={pos}
                        type="button"
                        onClick={() => cyclePositionPlayer(pos)}
                        disabled={depthList.length === 0}
                        className="w-full min-h-[44px] px-3 py-2 rounded-xl bg-white hover:bg-blue-50/50 border-2 flex items-center justify-between gap-2 text-left transition-colors disabled:opacity-60"
                        style={{ borderColor: rMeta.accentHex }}
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <span
                            className="px-2 py-0.5 rounded-md text-xs font-black shrink-0"
                            style={{
                              backgroundColor: rMeta.accentHex,
                              color: pos === 'PG' ? '#0f172a' : '#ffffff',
                            }}
                          >
                            {idx + 1} · {pos}
                          </span>
                          <span className="font-bold text-sm text-slate-950 truncate">
                            {activePlayer}
                          </span>
                        </div>
                        <span className="text-[11px] font-extrabold text-slate-500 shrink-0">
                          {depthList.length > 1 ? `Sub (${safeIdx + 1}/${depthList.length}) →` : 'Locked'}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Per-Quarter Team Foul Counter */}
          <div className="rounded-xl bg-slate-50 border border-slate-300 p-4 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-athletic text-lg font-black text-[#172554]">
                Per-Quarter Team Fouls (5th = 2-Shot Bonus)
              </h3>
              <button
                type="button"
                onClick={() =>
                  handleTwoTapReset(`quarter-${period}`, resetCurrentQuarterFouls)
                }
                className={`min-h-[44px] px-3 py-1.5 rounded-lg text-xs font-bold border transition-colors ${
                  armedResetKey === `quarter-${period}`
                    ? 'bg-red-600 hover:bg-red-700 text-white border-red-800'
                    : 'bg-white hover:bg-slate-100 text-slate-800 border-slate-300'
                }`}
              >
                {armedResetKey === `quarter-${period}`
                  ? 'Tap Again to Confirm'
                  : `Reset ${period}`}
              </button>
            </div>

            <div
              role="group"
              aria-label="Select game quarter or overtime"
              className="grid grid-cols-5 gap-1.5"
            >
              {(['Q1', 'Q2', 'Q3', 'Q4', 'OT'] as PeriodKey[]).map((p) => (
                <button
                  key={p}
                  type="button"
                  aria-pressed={period === p}
                  onClick={() => setPeriod(p)}
                  className={`min-h-[44px] rounded-lg font-athletic font-black text-sm border transition-colors ${
                    period === p
                      ? 'bg-[#172554] text-white border-[#172554]'
                      : 'bg-white text-slate-800 border-slate-300 hover:bg-blue-50'
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-2 gap-3">
              {[
                { key: 'mv' as const, label: 'Monte Vista', count: currentFouls.mv },
                { key: 'opp' as const, label: 'Opponent', count: currentFouls.opp },
              ].map((side) => {
                const inBonus = side.count >= 5;
                return (
                  <div
                    key={side.key}
                    className={`rounded-xl p-3.5 border-2 flex flex-col justify-between ${
                      inBonus ? 'bg-red-50 border-red-600' : 'bg-white border-slate-300'
                    }`}
                  >
                    <div>
                      <p className="text-xs font-extrabold uppercase tracking-wider text-slate-600">
                        {side.label} ({period})
                      </p>
                      <p className="tabular-nums font-athletic text-4xl font-black text-slate-950 my-1">
                        {side.count}
                      </p>
                      {inBonus ? (
                        <span className="inline-block rounded-md bg-red-600 text-white px-2 py-0.5 text-xs font-extrabold uppercase tracking-wide animate-pulse">
                          BONUS: 2 SHOTS
                        </span>
                      ) : (
                        <span className="text-xs font-semibold text-slate-600">
                          {5 - side.count} to 2-shot bonus
                        </span>
                      )}
                    </div>
                    <div className="mt-3 grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        aria-label={`Remove foul from ${side.label}`}
                        onClick={() => adjustFoul(side.key, -1)}
                        className="min-h-[44px] rounded-lg bg-slate-100 hover:bg-slate-200 border border-slate-300 flex items-center justify-center text-slate-900"
                      >
                        <Minus className="w-5 h-5" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        aria-label={`Add foul to ${side.label}`}
                        onClick={() => adjustFoul(side.key, 1)}
                        className="min-h-[44px] rounded-lg bg-[#1e3a8a] hover:bg-[#172554] flex items-center justify-center text-white"
                      >
                        <Plus className="w-5 h-5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* TIMEOUT TRACKER */}
        <div className="rounded-xl bg-slate-50 border border-slate-300 p-4 space-y-3">
          <div className="flex items-center gap-2">
            <Timer className="w-5 h-5 text-[#1e3a8a]" aria-hidden="true" />
            <h3 className="font-athletic text-lg font-black text-[#172554]">
              CSD Timeout Tracker (Tap to Mark Used)
            </h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div className="rounded-xl bg-white border border-slate-200 p-3.5 space-y-2.5">
              <p className="text-xs font-extrabold uppercase tracking-wider text-slate-700">
                Full (1-Min) — 2 Per Half
              </p>
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-bold text-slate-800">1st Half:</span>
                  <div className="flex gap-2">
                    {fullH1.map((used, i) => (
                      <button
                        key={i}
                        type="button"
                        aria-pressed={used}
                        onClick={() =>
                          setFullH1((prev) =>
                            i === 0 ? [!prev[0], prev[1]] : [prev[0], !prev[1]]
                          )
                        }
                        className={`min-h-[44px] min-w-[60px] px-3 rounded-lg text-xs font-extrabold border transition-colors ${
                          used
                            ? 'bg-slate-200 text-slate-500 border-slate-300 line-through'
                            : 'bg-[#1e3a8a] text-white border-[#1e3a8a]'
                        }`}
                      >
                        Full #{i + 1}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-bold text-slate-800">2nd Half:</span>
                  <div className="flex gap-2">
                    {fullH2.map((used, i) => (
                      <button
                        key={i}
                        type="button"
                        aria-pressed={used}
                        onClick={() =>
                          setFullH2((prev) =>
                            i === 0 ? [!prev[0], prev[1]] : [prev[0], !prev[1]]
                          )
                        }
                        className={`min-h-[44px] min-w-[60px] px-3 rounded-lg text-xs font-extrabold border transition-colors ${
                          used
                            ? 'bg-slate-200 text-slate-500 border-slate-300 line-through'
                            : 'bg-[#1e3a8a] text-white border-[#1e3a8a]'
                        }`}
                      >
                        Full #{i + 1}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            <div className="rounded-xl bg-white border border-slate-200 p-3.5 space-y-2.5">
              <p className="text-xs font-extrabold uppercase tracking-wider text-slate-700">
                Twenty-Second (20s) — 3 Per Game
              </p>
              <div className="grid grid-cols-3 gap-2 pt-1">
                {twentySec.map((used, i) => (
                  <button
                    key={i}
                    type="button"
                    aria-pressed={used}
                    onClick={() =>
                      setTwentySec((prev) => {
                        const copy: [boolean, boolean, boolean] = [...prev];
                        copy[i] = !copy[i];
                        return copy;
                      })
                    }
                    className={`min-h-[48px] rounded-lg text-xs font-extrabold border transition-colors ${
                      used
                        ? 'bg-slate-200 text-slate-500 border-slate-300 line-through'
                        : 'bg-amber-500 text-slate-950 border-amber-600'
                    }`}
                  >
                    20s #{i + 1}
                  </button>
                ))}
              </div>
            </div>

            <div className="rounded-xl bg-white border border-slate-200 p-3.5 space-y-2.5">
              <p className="text-xs font-extrabold uppercase tracking-wider text-slate-700">
                3-Min Overtime — +1 Extra
              </p>
              <button
                type="button"
                aria-pressed={otTimeout}
                onClick={() => setOtTimeout((v) => !v)}
                className={`w-full min-h-[48px] rounded-lg text-sm font-extrabold border transition-colors ${
                  otTimeout
                    ? 'bg-slate-200 text-slate-500 border-slate-300 line-through'
                    : 'bg-[#172554] text-amber-300 border-[#172554]'
                }`}
              >
                {otTimeout ? 'OT Timeout Used' : '+1 Overtime Timeout Available'}
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 3. COACH PIN LIVE PUBLISHING SUITE (BOYS MR. GREEN & GIRLS MS. HOOVER) */}
      <section
        id="coach-pin-gate"
        ref={pinGateRef}
        aria-label="Coach PIN Live Publishing Tools"
        className="scroll-mt-20 rounded-2xl bg-white border-2 border-[#172554] p-5 sm:p-6 shadow-sm space-y-5"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <p className="text-xs font-extrabold uppercase tracking-wider text-[#1e3a8a]">
              Coach Mobile Command (Boys &amp; Girls) · Google Apps Script Sync
            </p>
            <h2 className="font-athletic text-2xl font-black text-[#172554]">
              Live Alerts, Game 1 Date Lock, Final Scores &amp; Photo Book Studio
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {coachUnlocked && coachRole && (
              <>
                <span
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-black uppercase tracking-wider border ${
                    coachRole === 'girls'
                      ? 'bg-sky-100 border-sky-400 text-[#0c4a6e]'
                      : 'bg-yellow-100 border-yellow-500 text-slate-950'
                  }`}
                >
                  <Unlock className="w-3.5 h-3.5" aria-hidden="true" />
                  {coachRole === 'girls'
                    ? 'Unlocked: Girls Coach Command (Ms. Hoover)'
                    : 'Unlocked: Boys Coach Command (Mr. Green)'}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setCoachUnlocked(false);
                    setCoachRole(null);
                    setCoachPin('');
                    setPinError(null);
                  }}
                  className="inline-flex items-center gap-1.5 min-h-[44px] px-3 py-1.5 rounded-lg bg-amber-100 hover:bg-amber-200 border border-amber-400 text-xs font-extrabold text-amber-950"
                >
                  <Lock className="w-4 h-4" aria-hidden="true" />
                  Lock Tools
                </button>
              </>
            )}
          </div>
        </div>

        {/* Coach PIN Gate */}
        {!coachUnlocked ? (
          <div className="space-y-2.5">
            <form
              onSubmit={handleCoachUnlock}
              className="rounded-xl bg-blue-50 border-2 border-[#1e3a8a] p-4 flex flex-col sm:flex-row sm:items-center gap-3"
            >
              <div className="flex items-center gap-2 text-[#172554]">
                <KeyRound className="w-5 h-5 shrink-0" aria-hidden="true" />
                <span className="font-extrabold text-sm">
                  Enter Boys or Girls Coach PIN to unlock publishing tools:
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <input
                  type="password"
                  inputMode="text"
                  autoComplete="off"
                  value={coachPin}
                  onChange={(e) => {
                    setCoachPin(e.target.value);
                    if (pinError) setPinError(null);
                  }}
                  placeholder="Coach PIN"
                  aria-label="Coach PIN"
                  className="w-44 min-h-[44px] px-3 py-2 rounded-lg bg-white border border-slate-300 text-sm font-bold text-slate-900"
                />
                <button
                  type="submit"
                  disabled={pinVerifying || coachPin.trim().length < 4}
                  className="inline-flex items-center gap-1.5 min-h-[44px] px-4 py-2 rounded-lg bg-[#172554] hover:bg-[#1e3a8a] disabled:opacity-50 text-white font-extrabold text-sm"
                >
                  <Unlock className="w-4 h-4" aria-hidden="true" />
                  {pinVerifying ? 'Verifying PIN...' : 'Unlock Coach Tools'}
                </button>
              </div>
            </form>
            {pinError && (
              <p
                role="alert"
                className="rounded-lg bg-red-50 border border-red-300 px-3.5 py-2 text-xs font-extrabold text-red-800"
              >
                {pinError}
              </p>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {/* A. LIVE ANNOUNCEMENT PUBLISHER (SCOPED TO UNLOCKED COACH TEAM) */}
            <form
              onSubmit={handlePublishAnnouncement}
              className="rounded-xl bg-slate-50 border border-slate-300 p-4 space-y-3"
            >
              <div className="flex items-center justify-between gap-2 text-[#172554]">
                <div className="flex items-center gap-2">
                  <Megaphone className="w-5 h-5 text-[#1e3a8a]" aria-hidden="true" />
                  <h3 className="font-athletic text-lg font-black">
                    Live Announcement Publisher
                  </h3>
                </div>
                <span
                  className={`rounded px-2 py-0.5 text-[11px] font-black uppercase ${
                    coachTeam === 'girls'
                      ? 'bg-sky-200 text-[#0c4a6e]'
                      : 'bg-yellow-300 text-slate-950'
                  }`}
                >
                  {coachTeam === 'girls' ? 'Girls Hub' : 'Boys Hub'}
                </span>
              </div>

              <div className="space-y-2">
                <label className="block text-xs font-extrabold uppercase text-slate-700">
                  English Message (1-line team alert)
                  <input
                    type="text"
                    required
                    value={annTextEn}
                    onChange={(e) => setAnnTextEn(e.target.value)}
                    placeholder="e.g., Bus leaves at 4:00 PM sharp — gym doors open 4:15 PM!"
                    className="mt-1 w-full min-h-[44px] px-3 py-2 rounded-lg bg-white border border-slate-300 text-sm font-normal text-slate-900"
                  />
                </label>

                <label className="block text-xs font-extrabold uppercase text-slate-700">
                  Spanish Translation (Optional)
                  <input
                    type="text"
                    value={annTextEs}
                    onChange={(e) => setAnnTextEs(e.target.value)}
                    placeholder="Opcional: Mensaje en español para familias"
                    className="mt-1 w-full min-h-[44px] px-3 py-2 rounded-lg bg-white border border-slate-300 text-sm font-normal text-slate-900"
                  />
                </label>

                <div className="grid grid-cols-2 gap-2">
                  <label className="block text-xs font-extrabold uppercase text-slate-700">
                    Alert Style
                    <select
                      value={annTone}
                      onChange={(e) => setAnnTone(e.target.value as AnnouncementTone)}
                      className="mt-1 w-full min-h-[44px] px-3 py-2 rounded-lg bg-white border border-slate-300 text-sm font-bold text-slate-900"
                    >
                      <option value="info">Info (Navy)</option>
                      <option value="important">Important (Amber)</option>
                      <option value="urgent">Urgent (Red)</option>
                    </select>
                  </label>

                  <label className="block text-xs font-extrabold uppercase text-slate-700">
                    Expires After (Optional)
                    <input
                      type="date"
                      value={annExpires}
                      onChange={(e) => setAnnExpires(e.target.value)}
                      className="mt-1 w-full min-h-[44px] px-3 py-2 rounded-lg bg-white border border-slate-300 text-sm font-bold text-slate-900"
                    />
                  </label>
                </div>

                <label className="flex items-start gap-2.5 rounded-xl bg-red-50 border border-red-200 p-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={annFullScreen}
                    onChange={(e) => setAnnFullScreen(e.target.checked)}
                    className="mt-0.5 w-4 h-4 accent-red-600 rounded shrink-0"
                  />
                  <span className="text-xs font-bold text-red-950 leading-snug">
                    <span className="font-black uppercase text-red-700 block">
                      Show as Full-Screen Urgent Takeover
                    </span>
                    Blocks the entry screen with a flashy alert modal until families tap &ldquo;I Understand&rdquo; (ideal for gym closures, bus delays, or mandatory meetings).
                  </span>
                </label>
              </div>

              <div className="flex flex-wrap gap-2 pt-1">
                <button
                  type="submit"
                  disabled={annSaving}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 min-h-[44px] px-4 py-2 rounded-lg bg-[#1e3a8a] hover:bg-[#172554] text-white font-bold text-sm"
                >
                  <Save className="w-4 h-4" aria-hidden="true" />
                  {annSaving ? 'Publishing...' : 'Publish Alert'}
                </button>
                <button
                  type="button"
                  disabled={annSaving}
                  onClick={handleClearAnnouncement}
                  className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3.5 py-2 rounded-lg bg-white hover:bg-red-50 text-red-700 border border-red-300 font-bold text-sm"
                >
                  <Trash2 className="w-4 h-4" aria-hidden="true" />
                  Clear
                </button>
              </div>
              {annStatus && <p className="text-xs font-bold text-[#172554]">{annStatus}</p>}
            </form>

            {/* B. GAME 1 DATE LOCK SWITCH + ENTER FINAL SCORE */}
            <div className="space-y-5">
              {/* Game 1 Date Lock */}
              <div className="rounded-xl bg-slate-50 border border-slate-300 p-4 space-y-3">
                <div className="flex items-center gap-2 text-[#172554]">
                  <CalendarCheck2 className="w-5 h-5 text-[#1e3a8a]" aria-hidden="true" />
                  <h3 className="font-athletic text-lg font-black">
                    Game 1 Date Lock (Gateway @ MV)
                  </h3>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  {(
                    [
                      { value: '2027-01-05', label: 'Tue, Jan 5, 2027' },
                      { value: '2027-01-07', label: 'Thu, Jan 7, 2027' },
                    ] as const
                  ).map((opt) => (
                    <button
                      key={opt.value}
                      type="button"
                      aria-pressed={g1DateDraft === opt.value}
                      onClick={() => setG1DateDraft(opt.value)}
                      className={`min-h-[44px] px-3 py-2 rounded-lg text-sm font-extrabold border transition-colors ${
                        g1DateDraft === opt.value
                          ? 'bg-[#172554] text-white border-[#172554]'
                          : 'bg-white text-slate-900 border-slate-300 hover:bg-blue-50'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>

                <label className="flex items-center gap-2.5 min-h-[44px] px-3 py-2 rounded-lg bg-white border border-slate-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={g1ConfirmedDraft}
                    onChange={(e) => setG1ConfirmedDraft(e.target.checked)}
                    className="w-5 h-5 accent-[#172554]"
                  />
                  <span className="text-sm font-bold text-slate-900">
                    Confirmed by AD (hides pending amber badge)
                  </span>
                </label>

                <button
                  type="button"
                  disabled={g1Saving}
                  onClick={handleSaveGame1Lock}
                  className="w-full min-h-[44px] px-4 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-extrabold text-sm"
                >
                  {g1Saving ? 'Saving...' : 'Apply Game 1 Date Across App & .ics'}
                </button>
                {g1Status && <p className="text-xs font-bold text-[#172554]">{g1Status}</p>}
              </div>

              {/* Enter Final Score */}
              <form
                onSubmit={handleSaveScore}
                className="rounded-xl bg-slate-50 border border-slate-300 p-4 space-y-3"
              >
                <div className="flex items-center justify-between gap-2 text-[#172554]">
                  <div className="flex items-center gap-2">
                    <Trophy className="w-5 h-5 text-amber-600" aria-hidden="true" />
                    <h3 className="font-athletic text-lg font-black">
                      Enter Final Score (CSD 3-1-0 Standings)
                    </h3>
                  </div>
                  <span
                    className={`rounded px-2 py-0.5 text-[11px] font-black uppercase ${
                      coachTeam === 'girls'
                        ? 'bg-sky-200 text-[#0c4a6e]'
                        : 'bg-yellow-300 text-slate-950'
                    }`}
                  >
                    {coachTeam === 'girls' ? 'Girls Schedule' : 'Boys Schedule'}
                  </span>
                </div>

                <label className="block text-xs font-extrabold uppercase text-slate-700">
                  Select Game
                  <select
                    value={selectedGameId}
                    onChange={(e) => setSelectedGameId(e.target.value)}
                    className="mt-1 w-full min-h-[44px] px-3 py-2 rounded-lg bg-white border border-slate-300 text-sm font-bold text-slate-900"
                  >
                    {scoreableGames.map((g) => (
                      <option key={g.id} value={g.id}>
                        {g.gameOrder}: {g.matchup} ({g.dateLabel})
                      </option>
                    ))}
                  </select>
                </label>

                <div className="grid grid-cols-2 gap-2.5">
                  <label className="block text-xs font-extrabold uppercase text-slate-700">
                    Monte Vista Score
                    <input
                      type="number"
                      min={0}
                      max={199}
                      value={mvScoreInput}
                      onChange={(e) => setMvScoreInput(e.target.value)}
                      placeholder="e.g. 42"
                      className="mt-1 w-full min-h-[44px] px-3 py-2 rounded-lg bg-white border border-slate-300 text-base font-black text-slate-900"
                    />
                  </label>
                  <label className="block text-xs font-extrabold uppercase text-slate-700">
                    Opponent Score (Pts Allowed)
                    <input
                      type="number"
                      min={0}
                      max={199}
                      value={oppScoreInput}
                      onChange={(e) => setOppScoreInput(e.target.value)}
                      placeholder="e.g. 31"
                      className="mt-1 w-full min-h-[44px] px-3 py-2 rounded-lg bg-white border border-slate-300 text-base font-black text-slate-900"
                    />
                  </label>
                </div>

                <div className="flex flex-wrap gap-2">
                  <button
                    type="submit"
                    disabled={scoreSaving}
                    className="flex-1 min-h-[44px] px-4 py-2 rounded-lg bg-[#1e3a8a] hover:bg-[#172554] text-white font-bold text-sm"
                  >
                    {scoreSaving ? 'Saving...' : 'Save Final Score'}
                  </button>
                  <button
                    type="button"
                    disabled={scoreSaving}
                    onClick={handleClearScore}
                    className="min-h-[44px] px-3.5 py-2 rounded-lg bg-white hover:bg-red-50 text-red-700 border border-red-300 font-bold text-sm"
                  >
                    Clear
                  </button>
                </div>
                {scoreStatus && <p className="text-xs font-bold text-[#172554]">{scoreStatus}</p>}
              </form>
            </div>

            {/* C. INTERACTIVE PHOTO BOOK STUDIO (SCOPED TO UNLOCKED COACH TEAM) */}
            <div className="lg:col-span-2">
              <PhotoBookStudio
                team={coachTeam}
                coachPin={coachPin}
                publicState={publicState}
                onUpdatePublicState={onUpdatePublicState}
              />
            </div>
          </div>
        )}

        {/* COLLAPSIBLE ADVANCED APPS SCRIPT URL OVERRIDE */}
        <details className="rounded-xl bg-slate-50 border border-slate-300 text-sm">
          <summary className="cursor-pointer select-none px-4 py-3 flex items-center justify-between gap-2 text-xs font-extrabold uppercase tracking-wider text-slate-700 hover:text-[#172554]">
            <span className="inline-flex items-center gap-2">
              <Link2 className="w-4 h-4 text-[#1e3a8a]" aria-hidden="true" />
              Advanced: Override Apps Script URL
            </span>
            <span className="text-[11px] font-bold text-emerald-800 normal-case">
              Live Web App Pre-Wired
            </span>
          </summary>
          <div className="px-4 pb-4 pt-1 border-t border-slate-200 space-y-2.5">
            <p className="text-xs text-slate-600">
              The live MV Blue Devils Google Apps Script Web App is pre-configured automatically. Only edit this if you deploy a new Web App URL.
            </p>
            <div className="flex flex-col sm:flex-row gap-2">
              <input
                type="url"
                value={endpointInput}
                onChange={(e) => setEndpointInput(e.target.value)}
                aria-label="Google Apps Script Web App URL"
                placeholder="https://script.google.com/macros/s/.../exec"
                className="flex-1 min-h-[44px] px-3 py-2 rounded-lg bg-white border border-slate-300 text-xs sm:text-sm font-mono text-slate-900"
              />
              <button
                type="button"
                onClick={handleSaveEndpoint}
                className="min-h-[44px] px-4 py-2 rounded-lg bg-[#172554] hover:bg-[#1e3a8a] text-white font-bold text-xs sm:text-sm"
              >
                Save URL
              </button>
              <button
                type="button"
                onClick={handleResetEndpoint}
                className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3.5 py-2 rounded-lg bg-white hover:bg-slate-100 border border-slate-300 text-slate-800 font-bold text-xs sm:text-sm"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                Reset to Default URL
              </button>
            </div>
            {endpointSavedMsg && (
              <p className="text-xs font-bold text-emerald-800">{endpointSavedMsg}</p>
            )}
          </div>
        </details>
      </section>

      {/* 4. QUICK-REFERENCE EMERGENCY PROTOCOLS CARD */}
      <section aria-label="Quick-Reference Emergency Protocols" className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <article className="rounded-2xl bg-amber-50 border-2 border-amber-500 p-5 space-y-2">
          <div className="flex items-center gap-2 text-amber-900">
            <AlertTriangle className="w-5 h-5 shrink-0" aria-hidden="true" />
            <h2 className="font-athletic text-lg font-black text-slate-950">
              Late / Missing Referee Protocol
            </h2>
          </div>
          <ol className="list-decimal list-inside space-y-1.5 text-sm sm:text-base text-slate-900">
            <li>Allow a <strong>7-minute buffer</strong> after scheduled tip-off time.</li>
            <li>Call the <strong>CSD Athletic Coordinator</strong> immediately.</li>
            <li>
              If no official arrives, both <strong>opposing head coaches referee together</strong> OR mutually agree on an experienced teacher/spectator to officiate.
            </li>
          </ol>
        </article>

        <article className="rounded-2xl bg-red-50 border-2 border-red-600 p-5 space-y-2">
          <div className="flex items-center gap-2 text-red-800">
            <HeartPulse className="w-5 h-5 shrink-0" aria-hidden="true" />
            <h2 className="font-athletic text-lg font-black text-red-950">
              Player Injury Protocol (CSD Mandatory)
            </h2>
          </div>
          <ol className="list-decimal list-inside space-y-1.5 text-sm sm:text-base text-slate-900">
            <li>
              Official stops clock for an <strong>automatic uncharged official timeout</strong>.
            </li>
            <li>
              The <strong>injured player must substitute out</strong> for evaluation (CDC Heads Up concussion check if head contact occurred).
            </li>
            <li>
              <strong>Report the injury immediately to the school administrator</strong> and notify parent/guardian.
            </li>
          </ol>
        </article>
      </section>

      {/* CSD Technical / Ejection Quick Reminder */}
      <div className="rounded-xl bg-slate-100 border border-slate-300 p-4 flex items-start gap-3 text-sm text-slate-800">
        <ShieldAlert className="w-5 h-5 text-[#172554] shrink-0 mt-0.5" aria-hidden="true" />
        <p>
          <strong>CSD Bench Conduct Reminder:</strong> Coaches are responsible for player, family, and spectator conduct. Technical foul = 1 shot; 2 technicals = automatic ejection + next-game suspension (repeat = league expulsion). Direct all on-court questions calmly through <strong>Player → Coach → Official/Admin</strong>.
        </p>
      </div>
    </div>
  );
};
