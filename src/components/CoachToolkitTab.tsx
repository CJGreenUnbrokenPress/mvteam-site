import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  AlertOctagon,
  AlertTriangle,
  CalendarCheck2,
  Camera,
  CheckCircle2,
  Circle,
  ClipboardList,
  HeartPulse,
  ImagePlus,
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
  COLOR_PLATOONS,
  Game1DateOption,
  GameScore,
  LiveAnnouncement,
  PhotoVisibility,
  PublicProgramState,
  ScheduleGame,
  TeamPhoto,
} from '../data/programData';
import {
  buildDriveThumbnailUrl,
  compressImageToJpegBase64,
  extractDriveFileId,
  getPhoenixNow,
  safeGetStorage,
  safeSetStorage,
} from '../utils/helpers';
import {
  getAppsScriptUrl,
  loadCachedFamilyPhotos,
  publishAnnouncementToCloud,
  publishGame1DateToCloud,
  publishGameScoreToCloud,
  saveCachedFamilyPhotos,
  setCustomAppsScriptUrl,
  uploadPhotoToCloud,
} from '../utils/appsScript';

type PeriodKey = 'Q1' | 'Q2' | 'Q3' | 'Q4' | 'OT';

interface PeriodFouls {
  mv: number;
  opp: number;
}

interface CoachToolkitTabProps {
  publicState: PublicProgramState;
  resolvedSchedule: ScheduleGame[];
  onUpdatePublicState: (updater: (prev: PublicProgramState) => PublicProgramState) => void;
}

const CHECKLIST_STORAGE_KEY = 'mv_coach_hosting_checklist_v1';

const INITIAL_FOULS: Record<PeriodKey, PeriodFouls> = {
  Q1: { mv: 0, opp: 0 },
  Q2: { mv: 0, opp: 0 },
  Q3: { mv: 0, opp: 0 },
  Q4: { mv: 0, opp: 0 },
  OT: { mv: 0, opp: 0 },
};

const QUEUE_MARKS = [
  { shift: 'Shift 1', clock: '8:00 – 6:00', queueAt: 'Queue @ 6:20' },
  { shift: 'Shift 2', clock: '6:00 – 4:00', queueAt: 'Queue @ 4:20' },
  { shift: 'Shift 3', clock: '4:00 – 2:00', queueAt: 'Queue @ 2:20' },
  { shift: 'Shift 4', clock: '2:00 – 0:00', queueAt: 'Finish Qtr' },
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
  publicState,
  resolvedSchedule,
  onUpdatePublicState,
}) => {
  // 1. Pre-Game & Home-Gym Hosting Checklist (persisted in localStorage)
  const [checkedIds, setCheckedIds] = useState<string[]>(() => {
    const raw = safeGetStorage(CHECKLIST_STORAGE_KEY, '[]');
    try {
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed.filter((v): v is string => typeof v === 'string') : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    safeSetStorage(CHECKLIST_STORAGE_KEY, JSON.stringify(checkedIds));
  }, [checkedIds]);

  const toggleCheck = (id: string) => {
    setCheckedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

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
  const [activeSquadIdx, setActiveSquadIdx] = useState<number>(0);
  const [activeShiftIdx, setActiveShiftIdx] = useState<number>(0);
  const [foulsByPeriod, setFoulsByPeriod] = useState<Record<PeriodKey, PeriodFouls>>(INITIAL_FOULS);

  const [fullH1, setFullH1] = useState<[boolean, boolean]>([false, false]);
  const [fullH2, setFullH2] = useState<[boolean, boolean]>([false, false]);
  const [twentySec, setTwentySec] = useState<[boolean, boolean, boolean]>([false, false, false]);
  const [otTimeout, setOtTimeout] = useState<boolean>(false);
  const [tenPtLeadActive, setTenPtLeadActive] = useState<boolean>(false);

  const currentSquad = COLOR_PLATOONS[activeSquadIdx];
  const nextSquad = COLOR_PLATOONS[(activeSquadIdx + 1) % COLOR_PLATOONS.length];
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

  const advancePlatoon = () => {
    setActiveSquadIdx((prev) => (prev + 1) % COLOR_PLATOONS.length);
    setActiveShiftIdx((prev) => (prev + 1) % QUEUE_MARKS.length);
  };

  const resetCurrentQuarterFouls = () => {
    setFoulsByPeriod((prev) => ({
      ...prev,
      [period]: { mv: 0, opp: 0 },
    }));
  };

  const resetFullGameTracker = () => {
    setPeriod('Q1');
    setActiveSquadIdx(0);
    setActiveShiftIdx(0);
    setFoulsByPeriod(INITIAL_FOULS);
    setFullH1([false, false]);
    setFullH2([false, false]);
    setTwentySec([false, false, false]);
    setOtTimeout(false);
    setTenPtLeadActive(false);
  };

  // 5. Coach PIN Publishing Suite State (Announcement, Game 1 Lock, Scores, Photos)
  const [coachPin, setCoachPin] = useState<string>('');
  const [coachUnlocked, setCoachUnlocked] = useState<boolean>(false);
  const [endpointInput, setEndpointInput] = useState<string>(() => getAppsScriptUrl());
  const [showEndpointField, setShowEndpointField] = useState<boolean>(false);
  const [endpointSavedMsg, setEndpointSavedMsg] = useState<string | null>(null);

  // Announcement Publisher Form
  const [annTextEn, setAnnTextEn] = useState<string>(publicState.announcement?.textEn || '');
  const [annTextEs, setAnnTextEs] = useState<string>(publicState.announcement?.textEs || '');
  const [annTone, setAnnTone] = useState<AnnouncementTone>(
    publicState.announcement?.tone || 'important'
  );
  const [annExpires, setAnnExpires] = useState<string>(publicState.announcement?.expiresIso || '');
  const [annStatus, setAnnStatus] = useState<string | null>(null);
  const [annSaving, setAnnSaving] = useState<boolean>(false);

  // Game 1 Date Lock Form
  const [g1DateDraft, setG1DateDraft] = useState<Game1DateOption>(publicState.game1Date);
  const [g1ConfirmedDraft, setG1ConfirmedDraft] = useState<boolean>(publicState.game1Confirmed);
  const [g1Status, setG1Status] = useState<string | null>(null);
  const [g1Saving, setG1Saving] = useState<boolean>(false);

  // Score Editor Form
  const scoreableGames = resolvedSchedule.filter((g) => Boolean(g.startIso));
  const [selectedGameId, setSelectedGameId] = useState<string>('g1');
  const [mvScoreInput, setMvScoreInput] = useState<string>('');
  const [oppScoreInput, setOppScoreInput] = useState<string>('');
  const [scoreStatus, setScoreStatus] = useState<string | null>(null);
  const [scoreSaving, setScoreSaving] = useState<boolean>(false);

  useEffect(() => {
    const existing = publicState.scores[selectedGameId];
    setMvScoreInput(existing ? String(existing.mvScore) : '');
    setOppScoreInput(existing ? String(existing.oppScore) : '');
  }, [selectedGameId, publicState.scores]);

  // Practice Photo Uploader Form
  const [photoCaption, setPhotoCaption] = useState<string>('');
  const [photoCaptionEs, setPhotoCaptionEs] = useState<string>('');
  const [photoDate, setPhotoDate] = useState<string>(() => getPhoenixNow().isoDate);
  const [photoVisibility, setPhotoVisibility] = useState<PhotoVisibility>('public');
  const [photoDriveInput, setPhotoDriveInput] = useState<string>('');
  const [compressedPreview, setCompressedPreview] = useState<{
    dataUrl: string;
    base64: string;
    width: number;
    height: number;
    approxKb: number;
  } | null>(null);
  const [photoStatus, setPhotoStatus] = useState<string | null>(null);
  const [photoSaving, setPhotoSaving] = useState<boolean>(false);

  const parsedDriveId = extractDriveFileId(photoDriveInput);

  const handleCoachUnlock = (e: React.FormEvent) => {
    e.preventDefault();
    if (coachPin.trim().length < 4) return;
    setCoachUnlocked(true);
  };

  const handleSaveEndpoint = () => {
    setCustomAppsScriptUrl(endpointInput);
    setEndpointSavedMsg(
      endpointInput.trim()
        ? 'Apps Script Web App URL saved on this device.'
        : 'Cleared custom URL (running in local mode).'
    );
    window.setTimeout(() => setEndpointSavedMsg(null), 3000);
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
    };
    const res = await publishAnnouncementToCloud(coachPin.trim(), nextAnn);
    setAnnSaving(false);
    if (!res.ok && res.syncedToCloud) {
      setAnnStatus(res.error || 'Rejected by Apps Script (check Coach PIN).');
      return;
    }
    onUpdatePublicState((prev) => ({
      ...prev,
      announcement: nextAnn,
      updatedAt: new Date().toISOString(),
    }));
    setAnnStatus(
      res.syncedToCloud
        ? 'Published live to all families via Apps Script!'
        : res.error || 'Published locally on this device (connect Apps Script URL to broadcast).'
    );
  };

  const handleClearAnnouncement = async () => {
    setAnnSaving(true);
    setAnnStatus(null);
    const res = await publishAnnouncementToCloud(coachPin.trim(), null);
    setAnnSaving(false);
    if (!res.ok && res.syncedToCloud) {
      setAnnStatus(res.error || 'Rejected by Apps Script (check Coach PIN).');
      return;
    }
    setAnnTextEn('');
    setAnnTextEs('');
    setAnnExpires('');
    onUpdatePublicState((prev) => ({
      ...prev,
      announcement: null,
      updatedAt: new Date().toISOString(),
    }));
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
    const res = await publishGameScoreToCloud(coachPin.trim(), selectedGameId, score);
    setScoreSaving(false);
    if (!res.ok && res.syncedToCloud) {
      setScoreStatus(res.error || 'Rejected by Apps Script (check Coach PIN).');
      return;
    }
    onUpdatePublicState((prev) => ({
      ...prev,
      scores: {
        ...prev.scores,
        [selectedGameId]: score,
      },
      updatedAt: new Date().toISOString(),
    }));
    setScoreStatus(
      res.syncedToCloud
        ? 'Final score saved & CSD standings updated for all visitors!'
        : 'Final score saved locally & CSD standings updated.'
    );
  };

  const handleClearScore = async () => {
    setScoreSaving(true);
    setScoreStatus(null);
    const res = await publishGameScoreToCloud(coachPin.trim(), selectedGameId, null);
    setScoreSaving(false);
    if (!res.ok && res.syncedToCloud) {
      setScoreStatus(res.error || 'Rejected by Apps Script (check Coach PIN).');
      return;
    }
    onUpdatePublicState((prev) => {
      const nextScores = { ...prev.scores };
      delete nextScores[selectedGameId];
      return {
        ...prev,
        scores: nextScores,
        updatedAt: new Date().toISOString(),
      };
    });
    setMvScoreInput('');
    setOppScoreInput('');
    setScoreStatus('Score cleared.');
  };

  const handleSelectPhotoFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setPhotoStatus(null);
    try {
      const result = await compressImageToJpegBase64(file, 1280, 0.78);
      setCompressedPreview(result);
    } catch (err) {
      setCompressedPreview(null);
      setPhotoStatus(err instanceof Error ? err.message : 'Unable to process image.');
    }
  };

  const handlePostPhoto = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!photoCaption.trim()) {
      setPhotoStatus('Please add a short caption.');
      return;
    }
    if (!compressedPreview && !parsedDriveId) {
      setPhotoStatus('Choose a photo from your device OR paste a Google Drive link / file ID.');
      return;
    }

    setPhotoSaving(true);
    setPhotoStatus(null);

    const res = await uploadPhotoToCloud({
      coachPin: coachPin.trim(),
      caption: photoCaption.trim(),
      captionEs: photoCaptionEs.trim() || undefined,
      dateIso: photoDate || getPhoenixNow().isoDate,
      visibility: photoVisibility,
      imageBase64: compressedPreview?.base64,
      mimeType: compressedPreview ? 'image/jpeg' : undefined,
      driveFileId: parsedDriveId || undefined,
    });

    setPhotoSaving(false);

    if (!res.ok && res.syncedToCloud) {
      setPhotoStatus(res.error || 'Upload rejected by Apps Script (check Coach PIN).');
      return;
    }

    const finalDriveId = res.data?.driveFileId || res.data?.photo?.driveFileId || parsedDriveId;

    if (finalDriveId) {
      const newPhoto: TeamPhoto = res.data?.photo ?? {
        id: `photo-${Date.now()}`,
        driveFileId: finalDriveId,
        caption: photoCaption.trim(),
        captionEs: photoCaptionEs.trim() || undefined,
        dateIso: photoDate || getPhoenixNow().isoDate,
        visibility: photoVisibility,
      };

      if (newPhoto.visibility === 'public') {
        onUpdatePublicState((prev) => ({
          ...prev,
          publicPhotos: [newPhoto, ...prev.publicPhotos.filter((p) => p.id !== newPhoto.id)],
          updatedAt: new Date().toISOString(),
        }));
      } else {
        const existingFamily = loadCachedFamilyPhotos();
        saveCachedFamilyPhotos([
          newPhoto,
          ...existingFamily.filter((p) => p.id !== newPhoto.id),
        ]);
      }

      setPhotoCaption('');
      setPhotoCaptionEs('');
      setPhotoDriveInput('');
      setCompressedPreview(null);
      setPhotoStatus(
        res.syncedToCloud
          ? `Photo posted to ${photoVisibility === 'public' ? 'Public FERPA-Safe' : 'Family PIN'} gallery!`
          : `Drive photo added locally to ${photoVisibility === 'public' ? 'Public' : 'Family PIN'} gallery.`
      );
    } else {
      setPhotoStatus(
        'Compressed JPEG is ready — connect your Apps Script Web App URL to save camera uploads directly to Google Drive, or paste an existing Drive link.'
      );
    }
  };

  return (
    <div className="space-y-6">
      {/* HEADER + BENCH MODE SCREEN WAKE LOCK */}
      <section className="rounded-2xl bg-[#172554] text-white p-5 sm:p-6 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <p className="text-xs font-extrabold uppercase tracking-wider text-amber-300">
              Coach Mr. Cameron Green · Bench &amp; Home-Gym Operations
            </p>
            <h1 className="font-athletic text-2xl sm:text-3xl font-black text-white mt-1">
              Coach Toolkit &amp; Live Court-Side Tracker
            </h1>
            <p className="text-sm sm:text-base text-blue-100 mt-1">
              Pre-game CSD hosting checklist, 2-minute 5-Color Platoon shifter, quarterly 5-foul bonus monitor, timeout tracker, +10 lead press cap alert, and Coach PIN publishing tools.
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
                checkedIds.length === COACH_HOSTING_CHECKLIST.length
                  ? 'bg-emerald-100 text-emerald-900 border border-emerald-300'
                  : 'bg-blue-50 text-[#172554] border border-blue-200'
              }`}
            >
              {checkedIds.length} / {COACH_HOSTING_CHECKLIST.length} Ready
            </span>
            <button
              type="button"
              onClick={() => handleTwoTapReset('checklist', () => setCheckedIds([]))}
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
          {COACH_HOSTING_CHECKLIST.map((item) => {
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

        {/* QUARTER SELECTOR + 2-MINUTE PLATOON SHIFT TRACKER */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {/* Platoon Shift Tracker */}
          <div className="rounded-xl bg-slate-50 border border-slate-300 p-4 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-athletic text-lg font-black text-[#172554] flex items-center gap-2">
                <Users className="w-5 h-5 text-[#1e3a8a]" aria-hidden="true" />
                2-Minute Platoon Shift Tracker
              </h3>
              <button
                type="button"
                onClick={advancePlatoon}
                className="min-h-[44px] px-3.5 py-2 rounded-lg bg-[#1e3a8a] hover:bg-[#172554] text-white font-bold text-sm transition-colors"
              >
                Next 5-Man Shift →
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className={`${currentSquad.cssClass} rounded-xl p-3.5 shadow-xs`}>
                <p className="text-xs font-extrabold uppercase tracking-wider opacity-90">
                  On Court Now
                </p>
                <p className="font-athletic text-xl font-black mt-0.5">{currentSquad.name}</p>
              </div>
              <div className="rounded-xl bg-white border-2 border-dashed border-[#1e3a8a] p-3.5">
                <p className="text-xs font-extrabold uppercase tracking-wider text-slate-600">
                  Queue at Score Table
                </p>
                <p className="font-athletic text-xl font-black text-[#172554] mt-0.5">
                  {nextSquad.name}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-5 gap-1.5">
              {COLOR_PLATOONS.map((sq, i) => (
                <button
                  key={sq.id}
                  type="button"
                  aria-pressed={i === activeSquadIdx}
                  onClick={() => setActiveSquadIdx(i)}
                  className={`${sq.cssClass} min-h-[44px] rounded-lg text-xs font-extrabold transition-all ${
                    i === activeSquadIdx
                      ? 'ring-2 ring-offset-2 ring-[#172554] scale-[1.02]'
                      : 'opacity-75 hover:opacity-100'
                  }`}
                >
                  {sq.id.toUpperCase()}
                </button>
              ))}
            </div>

            <div className="space-y-1.5">
              <p className="text-xs font-extrabold uppercase tracking-wider text-slate-600">
                8:00 Running Clock Queue Marks (20–30s Early Check-In)
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {QUEUE_MARKS.map((mark, idx) => (
                  <button
                    key={mark.shift}
                    type="button"
                    onClick={() => setActiveShiftIdx(idx)}
                    className={`min-h-[44px] rounded-lg px-2 py-1.5 text-left border transition-colors ${
                      activeShiftIdx === idx
                        ? 'bg-[#172554] text-white border-[#172554]'
                        : 'bg-white text-slate-800 border-slate-300 hover:bg-blue-50'
                    }`}
                  >
                    <p className="text-xs font-extrabold">{mark.clock}</p>
                    <p
                      className={`text-[11px] font-bold ${
                        activeShiftIdx === idx ? 'text-amber-300' : 'text-[#1e3a8a]'
                      }`}
                    >
                      {mark.queueAt}
                    </p>
                  </button>
                ))}
              </div>
            </div>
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

      {/* 3. COACH PIN LIVE PUBLISHING SUITE (ALERTS, GAME 1 LOCK, SCORES, PHOTOS) */}
      <section
        aria-label="Coach PIN Live Publishing Tools"
        className="rounded-2xl bg-white border-2 border-[#172554] p-5 sm:p-6 shadow-sm space-y-5"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <p className="text-xs font-extrabold uppercase tracking-wider text-[#1e3a8a]">
              Coach Green Mobile Command · Google Apps Script Sync
            </p>
            <h2 className="font-athletic text-2xl font-black text-[#172554]">
              Live Alerts, Game 1 Date Lock, Final Scores &amp; Photo Uploader
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setShowEndpointField((v) => !v)}
              className="inline-flex items-center gap-1.5 min-h-[44px] px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 border border-slate-300 text-xs font-bold text-slate-800"
            >
              <Link2 className="w-4 h-4" aria-hidden="true" />
              Apps Script URL
            </button>
            {coachUnlocked && (
              <button
                type="button"
                onClick={() => {
                  setCoachUnlocked(false);
                  setCoachPin('');
                }}
                className="inline-flex items-center gap-1.5 min-h-[44px] px-3 py-1.5 rounded-lg bg-amber-100 hover:bg-amber-200 border border-amber-400 text-xs font-extrabold text-amber-950"
              >
                <Lock className="w-4 h-4" aria-hidden="true" />
                Lock Tools
              </button>
            )}
          </div>
        </div>

        {/* Optional Apps Script Endpoint Config */}
        {showEndpointField && (
          <div className="rounded-xl bg-slate-50 border border-slate-300 p-3.5 space-y-2">
            <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-700">
              Google Apps Script Web App URL (ends in /exec)
            </label>
            <div className="flex flex-col sm:flex-row gap-2">
              <input
                type="url"
                value={endpointInput}
                onChange={(e) => setEndpointInput(e.target.value)}
                placeholder="https://script.google.com/macros/s/.../exec"
                className="flex-1 min-h-[44px] px-3 py-2 rounded-lg bg-white border border-slate-300 text-sm text-slate-900"
              />
              <button
                type="button"
                onClick={handleSaveEndpoint}
                className="min-h-[44px] px-4 py-2 rounded-lg bg-[#172554] hover:bg-[#1e3a8a] text-white font-bold text-sm"
              >
                Save URL
              </button>
            </div>
            {endpointSavedMsg && (
              <p className="text-xs font-bold text-emerald-800">{endpointSavedMsg}</p>
            )}
          </div>
        )}

        {/* Coach PIN Gate */}
        {!coachUnlocked ? (
          <form
            onSubmit={handleCoachUnlock}
            className="rounded-xl bg-blue-50 border-2 border-[#1e3a8a] p-4 flex flex-col sm:flex-row sm:items-center gap-3"
          >
            <div className="flex items-center gap-2 text-[#172554]">
              <KeyRound className="w-5 h-5 shrink-0" aria-hidden="true" />
              <span className="font-extrabold text-sm">
                Enter Coach PIN to unlock publishing tools:
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <input
                type="password"
                inputMode="numeric"
                value={coachPin}
                onChange={(e) => setCoachPin(e.target.value)}
                placeholder="Coach PIN"
                aria-label="Coach PIN"
                className="w-40 min-h-[44px] px-3 py-2 rounded-lg bg-white border border-slate-300 text-sm font-bold text-slate-900"
              />
              <button
                type="submit"
                disabled={coachPin.trim().length < 4}
                className="inline-flex items-center gap-1.5 min-h-[44px] px-4 py-2 rounded-lg bg-[#172554] hover:bg-[#1e3a8a] disabled:opacity-50 text-white font-extrabold text-sm"
              >
                <Unlock className="w-4 h-4" aria-hidden="true" />
                Unlock Coach Tools
              </button>
            </div>
          </form>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {/* A. LIVE ANNOUNCEMENT PUBLISHER */}
            <form
              onSubmit={handlePublishAnnouncement}
              className="rounded-xl bg-slate-50 border border-slate-300 p-4 space-y-3"
            >
              <div className="flex items-center gap-2 text-[#172554]">
                <Megaphone className="w-5 h-5 text-[#1e3a8a]" aria-hidden="true" />
                <h3 className="font-athletic text-lg font-black">Live Announcement Publisher</h3>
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
                <div className="flex items-center gap-2 text-[#172554]">
                  <Trophy className="w-5 h-5 text-amber-600" aria-hidden="true" />
                  <h3 className="font-athletic text-lg font-black">
                    Enter Final Score (CSD 3-1-0 Standings)
                  </h3>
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

            {/* C. POST PRACTICE PHOTO (HTML5 CANVAS RESIZE + DRIVE LINK) */}
            <form
              onSubmit={handlePostPhoto}
              className="lg:col-span-2 rounded-xl bg-slate-50 border border-slate-300 p-4 space-y-3.5"
            >
              <div className="flex items-center gap-2 text-[#172554]">
                <Camera className="w-5 h-5 text-[#1e3a8a]" aria-hidden="true" />
                <h3 className="font-athletic text-lg font-black">
                  Post Practice Photo (Google Drive &amp; School-iPad Safe)
                </h3>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2.5">
                  <label className="block text-xs font-extrabold uppercase text-slate-700">
                    Option 1: Upload from Phone Camera / Library (Auto-Resizes to 1280px JPEG)
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleSelectPhotoFile}
                      className="mt-1 block w-full text-sm text-slate-700 file:mr-3 file:min-h-[44px] file:px-4 file:py-2 file:rounded-lg file:border-0 file:bg-[#172554] file:text-white file:font-bold hover:file:bg-[#1e3a8a]"
                    />
                  </label>

                  <label className="block text-xs font-extrabold uppercase text-slate-700">
                    Option 2: Paste Existing Google Drive Share Link or File ID
                    <input
                      type="text"
                      value={photoDriveInput}
                      onChange={(e) => setPhotoDriveInput(e.target.value)}
                      placeholder="https://drive.google.com/file/d/<ID>/view or file ID"
                      className="mt-1 w-full min-h-[44px] px-3 py-2 rounded-lg bg-white border border-slate-300 text-sm text-slate-900"
                    />
                  </label>

                  {parsedDriveId && (
                    <p className="text-xs font-bold text-emerald-800">
                      Detected Drive File ID: <span className="font-mono">{parsedDriveId}</span>
                    </p>
                  )}

                  {(compressedPreview || parsedDriveId) && (
                    <div className="rounded-lg bg-white border border-slate-300 p-2 flex items-center gap-3">
                      <img
                        src={
                          compressedPreview
                            ? compressedPreview.dataUrl
                            : buildDriveThumbnailUrl(parsedDriveId!)
                        }
                        alt="Selected preview"
                        className="w-24 h-16 object-cover rounded border border-slate-200 bg-slate-100"
                      />
                      <div className="text-xs text-slate-700">
                        {compressedPreview ? (
                          <>
                            <p className="font-bold text-slate-900">
                              Compressed JPEG Ready ({compressedPreview.approxKb} KB)
                            </p>
                            <p>
                              {compressedPreview.width} × {compressedPreview.height}px (Quality 0.78)
                            </p>
                          </>
                        ) : (
                          <p className="font-bold text-slate-900">
                            Google Drive Thumbnail Preview
                          </p>
                        )}
                      </div>
                    </div>
                  )}
                </div>

                <div className="space-y-2.5">
                  <label className="block text-xs font-extrabold uppercase text-slate-700">
                    Caption (English)
                    <input
                      type="text"
                      required
                      value={photoCaption}
                      onChange={(e) => setPhotoCaption(e.target.value)}
                      placeholder="e.g., 5-Out spacing scrimmage — Blue vs. Red Squad"
                      className="mt-1 w-full min-h-[44px] px-3 py-2 rounded-lg bg-white border border-slate-300 text-sm text-slate-900"
                    />
                  </label>

                  <label className="block text-xs font-extrabold uppercase text-slate-700">
                    Caption in Spanish (Optional)
                    <input
                      type="text"
                      value={photoCaptionEs}
                      onChange={(e) => setPhotoCaptionEs(e.target.value)}
                      placeholder="Opcional: Descripción en español"
                      className="mt-1 w-full min-h-[44px] px-3 py-2 rounded-lg bg-white border border-slate-300 text-sm text-slate-900"
                    />
                  </label>

                  <div className="grid grid-cols-2 gap-2">
                    <label className="block text-xs font-extrabold uppercase text-slate-700">
                      Date
                      <input
                        type="date"
                        value={photoDate}
                        onChange={(e) => setPhotoDate(e.target.value)}
                        className="mt-1 w-full min-h-[44px] px-3 py-2 rounded-lg bg-white border border-slate-300 text-sm font-bold text-slate-900"
                      />
                    </label>
                    <label className="block text-xs font-extrabold uppercase text-slate-700">
                      Privacy Tier
                      <select
                        value={photoVisibility}
                        onChange={(e) => setPhotoVisibility(e.target.value as PhotoVisibility)}
                        className="mt-1 w-full min-h-[44px] px-3 py-2 rounded-lg bg-white border border-slate-300 text-sm font-bold text-slate-900"
                      >
                        <option value="public">Public (FERPA-Safe)</option>
                        <option value="family">Family PIN Only</option>
                      </select>
                    </label>
                  </div>

                  <button
                    type="submit"
                    disabled={photoSaving}
                    className="w-full inline-flex items-center justify-center gap-2 min-h-[46px] px-4 py-2 rounded-lg bg-[#1e3a8a] hover:bg-[#172554] text-white font-extrabold text-sm"
                  >
                    <ImagePlus className="w-4 h-4" aria-hidden="true" />
                    {photoSaving ? 'Uploading Photo...' : 'Post Practice Photo'}
                  </button>
                </div>
              </div>
              {photoStatus && <p className="text-xs font-bold text-[#172554]">{photoStatus}</p>}
            </form>
          </div>
        )}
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
