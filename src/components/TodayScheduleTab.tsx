import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Bus,
  Calendar,
  CalendarPlus,
  Camera,
  Check,
  Clock,
  Copy,
  ExternalLink,
  FolderOpen,
  Lock,
  Mail,
  MapPin,
  Megaphone,
  MessageSquare,
  Shield,
  Trophy,
  Unlock,
  X,
} from 'lucide-react';
import {
  ParentLang,
  PROGRAM_INFO,
  PublicProgramState,
  ScheduleFilter,
  ScheduleGame,
  SHELL_COPY,
  TeamPhoto,
} from '../data/programData';
import {
  buildDriveThumbnailUrl,
  buildGoogleMapsUrl,
  copyTextSafely,
  getPhoenixNow,
} from '../utils/helpers';
import {
  buildCopyableScheduleText,
  downloadSeasonIcsFile,
  generateSeasonIcs,
  isRunningInsideIframe,
} from '../utils/calendar';
import { fetchFamilyPhotos } from '../utils/appsScript';

function getCountdownParts(targetIso: string, nowMs: number) {
  const diff = new Date(targetIso).getTime() - nowMs;
  if (diff <= 0) return null;
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const mins = Math.floor((diff / (1000 * 60)) % 60);
  return { days, hours, mins };
}

interface TodayScheduleTabProps {
  lang: ParentLang;
  publicState: PublicProgramState;
  resolvedSchedule: ScheduleGame[];
  onJumpToTab: (tab: 'parents' | 'players' | 'coach') => void;
}

export const TodayScheduleTab: React.FC<TodayScheduleTabProps> = ({
  lang,
  publicState,
  resolvedSchedule,
  onJumpToTab,
}) => {
  const copy = SHELL_COPY[lang].today;
  const [filter, setFilter] = useState<ScheduleFilter>('all');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [nowMs, setNowMs] = useState<number>(() => Date.now());
  const [dismissedAlertKey, setDismissedAlertKey] = useState<string | null>(null);

  // .ics Calendar Fallback Modal state
  const [calendarModalOpen, setCalendarModalOpen] = useState<boolean>(false);
  const [calendarNotice, setCalendarNotice] = useState<string | null>(null);

  // Practice Highlights & Family PIN unlock state
  const [familyPinInput, setFamilyPinInput] = useState<string>('');
  const [familyUnlocked, setFamilyUnlocked] = useState<boolean>(false);
  const [familyPhotos, setFamilyPhotos] = useState<TeamPhoto[]>([]);
  const [familyFolderOverride, setFamilyFolderOverride] = useState<string | undefined>(undefined);
  const [familyPinMsg, setFamilyPinMsg] = useState<string | null>(null);
  const [familyLoading, setFamilyLoading] = useState<boolean>(false);
  const [lightboxPhoto, setLightboxPhoto] = useState<TeamPhoto | null>(null);

  useEffect(() => {
    const id = window.setInterval(() => setNowMs(Date.now()), 30000);
    return () => window.clearInterval(id);
  }, []);

  const phoenix = useMemo(() => getPhoenixNow(nowMs), [nowMs]);

  const isPreseasonWindow =
    phoenix.isoDate >= '2026-12-03' && phoenix.isoDate <= '2027-01-04';

  // Active live announcement (not expired in America/Phoenix & not dismissed)
  const activeAnnouncement = useMemo(() => {
    const ann = publicState.announcement;
    if (!ann || !ann.textEn.trim()) return null;
    if (ann.expiresIso && phoenix.isoDate > ann.expiresIso) return null;
    const key = `${ann.id}:${ann.updatedAt || ann.textEn}`;
    if (dismissedAlertKey === key) return null;
    return { ...ann, dismissKey: key };
  }, [publicState.announcement, phoenix.isoDate, dismissedAlertKey]);

  const nextGame: ScheduleGame | undefined = useMemo(() => {
    const dated = resolvedSchedule.filter((g) => Boolean(g.startIso));
    const upcoming = dated.find((g) => {
      const startMs = new Date(g.startIso!).getTime();
      return startMs + 2 * 60 * 60 * 1000 > nowMs;
    });
    return upcoming ?? resolvedSchedule[resolvedSchedule.length - 1];
  }, [resolvedSchedule, nowMs]);

  const countdown = useMemo(() => {
    if (!nextGame?.startIso) return null;
    return getCountdownParts(nextGame.startIso, nowMs);
  }, [nextGame, nowMs]);

  const todaysGame = useMemo(
    () => resolvedSchedule.find((g) => g.isoDate === phoenix.isoDate && Boolean(g.startIso)),
    [resolvedSchedule, phoenix.isoDate]
  );

  const isGameDayToday = Boolean(todaysGame);

  // Today's practice status with priority overrides (Winter Break, Holidays, Official Game Days)
  const practiceStatus = useMemo(() => {
    const d = phoenix.isoDate;

    // 1. Winter Break (Dec 21, 2026 – Jan 3, 2027)
    if (d >= '2026-12-21' && d <= '2027-01-03') {
      return {
        tone: 'amber' as const,
        headline:
          lang === 'es'
            ? 'Vacaciones de Invierno — Sin Práctica y Sin Camión Escolar'
            : 'Winter Break — No Practice & No Activity Bus',
        detail:
          lang === 'es'
            ? 'Las prácticas se reanudan el lunes 4 de enero de 2027 a las 3:00 PM.'
            : 'Practices resume Mon, Jan 4, 2027 at 3:00 PM (4:00 PM bus & pick-up).',
      };
    }

    // 2. Parent-Teacher Conferences (Thu, Jan 14, 2027)
    if (d === '2027-01-14') {
      return {
        tone: 'amber' as const,
        headline:
          lang === 'es'
            ? 'Conferencias de Padres y Maestros — Sin Práctica ni Juegos'
            : 'Parent-Teacher Conferences — No Practice & No Games',
        detail:
          lang === 'es'
            ? 'No hay práctica de básquetbol ni partidos hoy por conferencias escolares.'
            : 'No basketball practice, no games, and no 4:00 PM activity bus today.',
      };
    }

    // 3. MLK Jr. Day (Mon, Jan 18, 2027)
    if (d === '2027-01-18') {
      return {
        tone: 'amber' as const,
        headline:
          lang === 'es'
            ? 'Día de MLK Jr. — No Hay Clases ni Práctica'
            : 'MLK Jr. Day — No School & No Practice',
        detail:
          lang === 'es'
            ? 'No hay clases, juegos ni actividades hoy. La práctica regresa el martes.'
            : 'No school, games, or after-school activities today. Regular practice resumes Tuesday.',
      };
    }

    // 4. Presidents' Day (Mon, Feb 15, 2027)
    if (d === '2027-02-15') {
      return {
        tone: 'amber' as const,
        headline:
          lang === 'es'
            ? 'Día de los Presidentes — No Hay Clases ni Práctica'
            : 'Presidents’ Day — No School & No Practice',
        detail:
          lang === 'es'
            ? 'Escuela cerrada hoy. Las prácticas regulares regresan el martes (3:00–3:55 PM).'
            : 'Campus closed today. Regular practice resumes Tuesday (3:00–3:55 PM).',
      };
    }

    // 5. Official Game Day Override (automatically uses locked Game 1 date!)
    if (todaysGame) {
      const matchup = lang === 'es' ? todaysGame.matchupEs : todaysGame.matchup;
      return {
        tone: 'gameday' as const,
        headline:
          lang === 'es'
            ? `DÍA DE JUEGO: ${matchup} · Inicio ${todaysGame.boysTipoff}`
            : `GAME DAY: ${matchup} · Boys Tip-Off ${todaysGame.boysTipoff}`,
        detail:
          lang === 'es'
            ? `Sede: ${todaysGame.venueName} (${todaysGame.address}). Sin práctica regular 3:00–3:55 PM — trae tu botella de agua marcada y por favor recoge puntualmente al terminar el partido.`
            : `Venue: ${todaysGame.venueName} (${todaysGame.address}). Regular 3:00–3:55 PM practice is replaced by game schedule — bring a labeled water bottle and please be prompt for post-game pick-up.`,
      };
    }

    // 6. First Day Back From Break (Mon, Jan 4, 2027)
    if (d === '2027-01-04') {
      return {
        tone: 'navy' as const,
        headline:
          lang === 'es'
            ? 'Lun 4 de Ene — Regreso de Vacaciones (Sin Juegos)'
            : 'Mon, Jan 4 — First Day Back From Break (No Games)',
        detail:
          lang === 'es'
            ? 'Práctica de 3:00–3:55 PM. Camión escolar y recogida familiar puntual a las 4:00 PM.'
            : 'Practice runs 3:00–3:55 PM. Activity Bus & prompt Parent Pick-Up at 4:00 PM sharp ahead of Opening Night.',
      };
    }

    // 7. Standard Weekday Rules
    if (phoenix.dow === 3) {
      return {
        tone: 'red' as const,
        headline:
          lang === 'es'
            ? 'MIÉRCOLES: NO Hay Práctica y NO Hay Camión Escolar'
            : 'WEDNESDAY: NO Practice & NO Activity Bus',
        detail:
          lang === 'es'
            ? 'Día de salida temprana por capacitación docente. NO hay práctica, NO hay camión de 4:00 PM y NO hay tutoría.'
            : 'Early-release teacher training day. NO basketball practice, NO 4:00 PM bus, and NO after-school tutoring. Go straight home at dismissal.',
      };
    }

    if (phoenix.dow === 0 || phoenix.dow === 6) {
      return {
        tone: 'slate' as const,
        headline:
          lang === 'es'
            ? 'Fin de Semana — Sin Práctica Escolar Hoy'
            : 'Weekend — No School Practice Today',
        detail:
          lang === 'es'
            ? 'Prácticas regulares Lun, Mar, Jue y Vie (3:00–3:55 PM) con camión escolar y recogida a las 4:00 PM.'
            : 'Regular practices run Mon, Tue, Thu & Fri (3:00–3:55 PM) with 4:00 PM Activity Bus & prompt Parent Pick-Up.',
      };
    }

    return {
      tone: 'navy' as const,
      headline:
        lang === 'es'
          ? 'Día de Práctica: 3:00–3:55 PM · Camión / Recogida 4:00 PM'
          : 'Practice Day: 3:00–3:55 PM · Pick-Up / Bus 4:00 PM Sharp',
      detail:
        lang === 'es'
          ? 'Salida 2:38 PM → Práctica 3:00–3:55 PM → Camión escolar sale a las 4:00 PM O recogida familiar puntual a las 4:00 PM.'
          : 'Dismissal 2:38 PM → Practice 3:00–3:55 PM → 4:00 PM Activity Bus departs sharply OR prompt 4:00 PM Parent Pick-Up.',
    };
  }, [phoenix, todaysGame, lang]);

  // Live CSD 3-1-0 Standings & Points Allowed (Tiebreaker #2) across regular-season games
  const standings = useMemo(() => {
    let wins = 0;
    let losses = 0;
    let ties = 0;
    let pointsAllowed = 0;
    let gamesPlayed = 0;

    for (const g of resolvedSchedule) {
      if (g.filterGroup === 'post') continue;
      if (typeof g.mvScore === 'number' && typeof g.oppScore === 'number') {
        gamesPlayed += 1;
        pointsAllowed += g.oppScore;
        if (g.mvScore > g.oppScore) wins += 1;
        else if (g.mvScore < g.oppScore) losses += 1;
        else ties += 1;
      }
    }

    const csdPoints = wins * 3 + ties * 1;
    const avgAllowed = gamesPlayed > 0 ? (pointsAllowed / gamesPlayed).toFixed(1) : '—';
    return { wins, losses, ties, csdPoints, pointsAllowed, avgAllowed, gamesPlayed };
  }, [resolvedSchedule]);

  const filteredGames = useMemo(() => {
    if (filter === 'all') return resolvedSchedule;
    return resolvedSchedule.filter((g) => g.filterGroup === filter);
  }, [filter, resolvedSchedule]);

  const handleCopyAddress = async (id: string, address: string) => {
    const ok = await copyTextSafely(address);
    if (ok) {
      setCopiedId(id);
      window.setTimeout(() => {
        setCopiedId((prev) => (prev === id ? null : prev));
      }, 2200);
    }
  };

  const handleDownloadIcs = () => {
    const icsContent = generateSeasonIcs(resolvedSchedule, lang);
    const downloaded = downloadSeasonIcsFile(icsContent);
    if (!downloaded || isRunningInsideIframe()) {
      setCalendarNotice(
        lang === 'es'
          ? 'Si tu iPad o marco de Google Sites bloquea la descarga directa, copia el calendario o el archivo .ics aquí abajo.'
          : 'If your school iPad or Google Sites frame blocks direct downloads, copy the dates or .ics calendar text below.'
      );
      setCalendarModalOpen(true);
    } else {
      setCalendarNotice(
        lang === 'es'
          ? '¡Calendario .ics descargado! Ábrelo para agregar los 10 partidos a tu teléfono.'
          : 'Calendar (.ics) downloaded! Open the file to add all 10 games to your phone calendar.'
      );
      window.setTimeout(() => setCalendarNotice(null), 5000);
    }
  };

  const handleUnlockFamilyPhotos = async (e: React.FormEvent) => {
    e.preventDefault();
    setFamilyLoading(true);
    setFamilyPinMsg(null);
    const res = await fetchFamilyPhotos(familyPinInput);
    setFamilyLoading(false);
    if (res.ok) {
      setFamilyUnlocked(true);
      setFamilyPhotos(res.photos);
      if (res.sharedDriveFolderUrl) setFamilyFolderOverride(res.sharedDriveFolderUrl);
      if (res.message) setFamilyPinMsg(res.message);
    } else {
      setFamilyUnlocked(false);
      setFamilyPinMsg(
        res.message ||
          (lang === 'es' ? 'PIN familiar incorrecto.' : 'Incorrect Family PIN.')
      );
    }
  };

  const visiblePhotos = useMemo(() => {
    const map = new Map<string, TeamPhoto>();
    for (const p of publicState.publicPhotos) {
      map.set(p.id, p);
    }
    if (familyUnlocked) {
      for (const p of familyPhotos) {
        map.set(p.id, p);
      }
    }
    return Array.from(map.values()).sort((a, b) => b.dateIso.localeCompare(a.dateIso));
  }, [publicState.publicPhotos, familyUnlocked, familyPhotos]);

  const effectiveSharedFolderUrl =
    familyFolderOverride || publicState.sharedDriveFolderUrl || '';

  return (
    <div className="space-y-6">
      {/* 0. LIVE TEAM ANNOUNCEMENT BANNER (COACH PIN PUBLISHER) */}
      {activeAnnouncement && (
        <section
          role="status"
          aria-live="polite"
          className={`rounded-2xl border-2 p-4 shadow-sm flex items-start justify-between gap-3 ${
            activeAnnouncement.tone === 'urgent'
              ? 'bg-red-600 border-red-800 text-white'
              : activeAnnouncement.tone === 'important'
                ? 'bg-amber-100 border-amber-500 text-slate-950'
                : 'bg-blue-50 border-[#1e3a8a] text-[#172554]'
          }`}
        >
          <div className="flex items-start gap-3 min-w-0">
            <Megaphone
              className={`w-5 h-5 shrink-0 mt-0.5 ${
                activeAnnouncement.tone === 'urgent'
                  ? 'text-amber-300'
                  : activeAnnouncement.tone === 'important'
                    ? 'text-amber-900'
                    : 'text-[#1e3a8a]'
              }`}
              aria-hidden="true"
            />
            <div className="min-w-0">
              <p className="text-xs font-extrabold uppercase tracking-wider opacity-85">
                {copy.liveAlertLabel}
              </p>
              <p className="font-bold text-base leading-snug mt-0.5">
                {lang === 'es' && activeAnnouncement.textEs
                  ? activeAnnouncement.textEs
                  : activeAnnouncement.textEn}
              </p>
            </div>
          </div>
          <button
            type="button"
            aria-label={copy.dismissAlert}
            onClick={() => setDismissedAlertKey(activeAnnouncement.dismissKey)}
            className={`min-h-[44px] min-w-[44px] rounded-xl flex items-center justify-center shrink-0 transition-colors ${
              activeAnnouncement.tone === 'urgent'
                ? 'hover:bg-white/15 text-white'
                : 'hover:bg-black/10 text-slate-900'
            }`}
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </section>
      )}

      {/* 1. PROGRAM HEADER CARD */}
      <section
        aria-label="Program Header"
        className="rounded-2xl bg-[#172554] text-white shadow-sm border border-[#1e3a8a] overflow-hidden"
      >
        <div className="p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <span className="inline-flex items-center gap-1.5 rounded-md bg-amber-500 px-2.5 py-1 text-xs font-extrabold uppercase tracking-wider text-slate-950">
              <Shield className="w-3.5 h-3.5" aria-hidden="true" />
              {lang === 'es' ? PROGRAM_INFO.districtEs : PROGRAM_INFO.district}
            </span>
            <span className="text-xs font-semibold text-blue-200">
              {lang === 'es' ? phoenix.friendlyEs : phoenix.friendlyEn} · {copy.phoenixTime}
            </span>
          </div>

          <div className="flex items-center gap-4">
            <div className="w-16 h-20 sm:w-[72px] sm:h-[88px] rounded-2xl bg-white border-2 border-amber-400 p-1.5 shadow-md shrink-0 flex items-center justify-center">
              <img
                src={PROGRAM_INFO.mascotLogoUrl}
                alt="Monte Vista Elementary School Blue Devils mascot"
                className="w-full h-full object-contain"
              />
            </div>
            <div className="min-w-0">
              <h1 className="font-athletic text-2xl sm:text-3xl font-black tracking-tight text-white leading-tight">
                {lang === 'es' ? PROGRAM_INFO.schoolEs : PROGRAM_INFO.school}
              </h1>
              <p className="mt-1 text-base sm:text-lg font-bold text-amber-300">
                {lang === 'es' ? PROGRAM_INFO.seasonTitleEs : PROGRAM_INFO.seasonTitle}
              </p>
            </div>
          </div>

          <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
            <div className="rounded-xl bg-white/10 border border-white/15 p-3.5 space-y-1.5">
              <p className="text-xs font-bold uppercase tracking-wider text-blue-200">
                {copy.boysHeadCoach}
              </p>
              <p className="font-bold text-white text-base">
                {PROGRAM_INFO.headCoach}{' '}
                <span className="font-normal text-blue-100">
                  ({lang === 'es' ? PROGRAM_INFO.coachTitleEs : PROGRAM_INFO.coachTitle})
                </span>
              </p>
              <div className="flex flex-wrap gap-2 pt-1">
                <a
                  href={`sms:${PROGRAM_INFO.parentTextSms}`}
                  className="inline-flex items-center gap-1.5 min-h-[44px] px-3 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-sm transition-colors"
                >
                  <MessageSquare className="w-4 h-4 shrink-0" aria-hidden="true" />
                  {copy.textBtn}: {PROGRAM_INFO.parentText}
                </a>
                <a
                  href={`mailto:${PROGRAM_INFO.coachEmail}`}
                  className="inline-flex items-center gap-1.5 min-h-[44px] px-3 py-2 rounded-lg bg-white/15 hover:bg-white/25 text-white font-semibold text-sm transition-colors"
                >
                  <Mail className="w-4 h-4 shrink-0" aria-hidden="true" />
                  {PROGRAM_INFO.coachEmail}
                </a>
              </div>
            </div>

            <div className="rounded-xl bg-white/10 border border-white/15 p-3.5 space-y-1.5">
              <p className="text-xs font-bold uppercase tracking-wider text-blue-200">
                {copy.homeCampusGirls}
              </p>
              <p className="font-semibold text-white flex items-start gap-1.5">
                <MapPin className="w-4 h-4 text-amber-300 shrink-0 mt-0.5" aria-hidden="true" />
                <span>{PROGRAM_INFO.schoolAddress}</span>
              </p>
              <p className="text-sm text-blue-100">
                <strong className="text-white">{copy.girlsCoachLabel}</strong>{' '}
                {PROGRAM_INFO.girlsCoach} (
                <a
                  href={`mailto:${PROGRAM_INFO.girlsCoachEmail}`}
                  className="underline decoration-amber-300 underline-offset-2 hover:text-amber-200"
                >
                  {PROGRAM_INFO.girlsCoachEmail}
                </a>
                )
              </p>
              <div className="pt-1 flex flex-wrap gap-2">
                <a
                  href={buildGoogleMapsUrl(PROGRAM_INFO.schoolAddress)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 min-h-[44px] px-3 py-2 rounded-lg bg-white/15 hover:bg-white/25 text-white font-semibold text-sm transition-colors"
                >
                  <ExternalLink className="w-4 h-4 shrink-0" aria-hidden="true" />
                  {copy.mvGymMap}
                </a>
                <button
                  type="button"
                  onClick={() => onJumpToTab('parents')}
                  className="inline-flex items-center gap-1.5 min-h-[44px] px-3 py-2 rounded-lg border border-amber-300/70 bg-amber-500/15 hover:bg-amber-500/25 text-amber-200 font-bold text-sm transition-colors"
                >
                  {copy.parentRulesBtn}
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. SMART "NEXT UP" & TODAY'S PRACTICE STATUS BANNER */}
      <section aria-label="Next Up and Practice Status" className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Next Game / Preseason Card */}
        <div className="lg:col-span-7 rounded-2xl bg-white border-2 border-[#1e3a8a] p-5 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
            <span className="inline-flex items-center gap-1.5 rounded-md bg-[#1e3a8a] text-white px-2.5 py-1 text-xs font-extrabold uppercase tracking-wider">
              <Calendar className="w-3.5 h-3.5" aria-hidden="true" />
              {isGameDayToday
                ? copy.gameDayBadge
                : isPreseasonWindow
                  ? copy.preseasonBadge
                  : copy.nextGameBadge}
            </span>
            {countdown && (
              <span className="tabular-nums text-xs font-extrabold uppercase tracking-wide text-[#1e3a8a] bg-blue-50 border border-blue-200 px-2.5 py-1 rounded-md">
                {countdown.days > 0
                  ? `${countdown.days}d ${countdown.hours}h ${copy.untilTipoff}`
                  : `${countdown.hours}h ${countdown.mins}m ${copy.untilTipoff}`}
              </span>
            )}
          </div>

          {isPreseasonWindow && (
            <p className="mb-3 rounded-lg bg-amber-50 border border-amber-300 px-3 py-2 text-sm text-slate-900">
              <strong className="text-amber-900">{copy.preseasonFocusTitle}</strong>{' '}
              {copy.preseasonFocusBody}
            </p>
          )}

          {nextGame && (
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-slate-600">
                {lang === 'es' ? nextGame.gameOrderEs : nextGame.gameOrder} ·{' '}
                {lang === 'es' ? nextGame.dateLabelEs : nextGame.dateLabel}
              </p>
              <h2 className="font-athletic text-xl sm:text-2xl font-black text-slate-950 mt-0.5">
                {lang === 'es' ? nextGame.matchupEs : nextGame.matchup}
              </h2>
              <div className="mt-2.5 flex flex-wrap items-center gap-2 text-sm">
                <span className="inline-flex items-center gap-1.5 rounded-lg bg-amber-100 text-amber-950 border border-amber-300 px-2.5 py-1 font-extrabold">
                  <Clock className="w-4 h-4" aria-hidden="true" />
                  {copy.boysTipoffLabel} {nextGame.boysTipoff}
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-lg bg-slate-100 text-slate-900 border border-slate-300 px-2.5 py-1 font-bold">
                  <MapPin className="w-4 h-4 text-[#1e3a8a]" aria-hidden="true" />
                  {lang === 'es' ? nextGame.venueBadgeEs : nextGame.venueBadge}
                </span>
              </div>
              <p className="mt-2 text-sm text-slate-700">
                {lang === 'es' ? nextGame.gameSlotNoteEs : nextGame.gameSlotNote} ·{' '}
                <strong>{nextGame.venueName}</strong> ({nextGame.address})
              </p>
              {nextGame.isGame1Pending && (
                <p className="mt-2 inline-flex items-center gap-1.5 rounded-lg bg-amber-100 border border-amber-400 px-3 py-1.5 text-xs font-extrabold text-amber-950">
                  <AlertTriangle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  {copy.pendingGame1Pill}
                </p>
              )}
              {!nextGame.isGame1Pending && (lang === 'es' ? nextGame.noteEs : nextGame.note) && (
                <p className="mt-2 text-sm font-medium text-[#1e3a8a] bg-blue-50 border border-blue-200 rounded-lg px-3 py-2">
                  {lang === 'es' ? nextGame.noteEs : nextGame.note}
                </p>
              )}
            </div>
          )}
        </div>

        {/* Today's Practice & Activity Bus Status Card */}
        <div
          className={`lg:col-span-5 rounded-2xl p-5 shadow-sm border-2 flex flex-col justify-between ${
            practiceStatus.tone === 'red'
              ? 'bg-red-50 border-red-600 text-slate-950'
              : practiceStatus.tone === 'gameday'
                ? 'bg-emerald-50 border-emerald-600 text-slate-950'
                : practiceStatus.tone === 'amber'
                  ? 'bg-amber-50 border-amber-500 text-slate-950'
                  : practiceStatus.tone === 'navy'
                    ? 'bg-white border-slate-300 text-slate-950'
                    : 'bg-slate-100 border-slate-300 text-slate-950'
          }`}
        >
          <div>
            <div className="flex items-center gap-2 mb-2">
              {practiceStatus.tone === 'red' || practiceStatus.tone === 'amber' ? (
                <AlertTriangle
                  className={`w-5 h-5 shrink-0 ${
                    practiceStatus.tone === 'red' ? 'text-red-700' : 'text-amber-800'
                  }`}
                  aria-hidden="true"
                />
              ) : practiceStatus.tone === 'gameday' ? (
                <Trophy className="w-5 h-5 text-emerald-700 shrink-0" aria-hidden="true" />
              ) : (
                <Bus className="w-5 h-5 text-[#1e3a8a] shrink-0" aria-hidden="true" />
              )}
              <span className="text-xs font-extrabold uppercase tracking-wider text-slate-700">
                {copy.todayStatusLabel}
              </span>
            </div>
            <h2 className="font-athletic text-lg sm:text-xl font-black text-slate-950 leading-snug">
              {practiceStatus.headline}
            </h2>
            <p className="mt-2 text-sm text-slate-800">{practiceStatus.detail}</p>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-200/80 space-y-2 text-sm">
            <div className="flex items-start gap-2">
              <span className="font-extrabold text-[#1e3a8a] shrink-0">{copy.monFriShort}</span>
              <span className="text-slate-800">{copy.monFriDetail}</span>
            </div>
            <div className="flex items-start gap-2">
              <span className="font-extrabold text-red-700 shrink-0">{copy.wedShort}</span>
              <span className="text-slate-800">{copy.wedDetail}</span>
            </div>
          </div>
        </div>
      </section>

      {/* 3. HOME-GYM ADVANTAGE CALLOUT */}
      <div className="rounded-xl bg-blue-50 border-l-4 border-[#1e3a8a] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <p className="font-extrabold text-[#172554] text-base">{copy.homeAdvTitle}</p>
          <p className="text-sm text-slate-800 mt-0.5">{copy.homeAdvBody}</p>
        </div>
        <button
          type="button"
          onClick={() => onJumpToTab('players')}
          className="shrink-0 min-h-[44px] px-4 py-2 rounded-lg bg-[#1e3a8a] hover:bg-[#172554] text-white font-bold text-sm transition-colors"
        >
          {copy.weeklyEligBtn}
        </button>
      </div>

      {/* 4. LIVE CSD 3-1-0 STANDINGS, SCORES & DEFENSE (POINTS ALLOWED) BAR */}
      <section
        aria-label={copy.standingsTitle}
        className="rounded-2xl bg-white border-2 border-slate-300 p-4 sm:p-5 shadow-xs space-y-3"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-athletic text-lg sm:text-xl font-black text-[#172554] flex items-center gap-2">
            <Trophy className="w-5 h-5 text-amber-600 shrink-0" aria-hidden="true" />
            {copy.standingsTitle}
          </h2>
          <span className="inline-flex items-center gap-1 rounded-md bg-blue-50 border border-blue-200 px-2.5 py-1 text-xs font-extrabold text-[#1e3a8a]">
            <Shield className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            {copy.tiebreakerBadge}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="rounded-xl bg-slate-50 border border-slate-200 p-3.5">
            <p className="text-xs font-extrabold uppercase tracking-wider text-slate-600">
              {copy.overallRecord}
            </p>
            <p className="tabular-nums font-athletic text-2xl sm:text-3xl font-black text-[#172554] mt-0.5">
              {standings.wins}–{standings.losses}–{standings.ties}
            </p>
          </div>

          <div className="rounded-xl bg-blue-50/70 border border-blue-200 p-3.5">
            <p className="text-xs font-extrabold uppercase tracking-wider text-[#1e3a8a]">
              {copy.csdPoints}
            </p>
            <div className="flex items-baseline gap-2 mt-0.5">
              <p className="tabular-nums font-athletic text-2xl sm:text-3xl font-black text-[#172554]">
                {standings.csdPoints}
              </p>
              <span className="text-xs font-bold text-slate-700">{copy.csdPointsFormula}</span>
            </div>
          </div>

          <div className="rounded-xl bg-amber-50/80 border border-amber-300 p-3.5">
            <p className="text-xs font-extrabold uppercase tracking-wider text-amber-900">
              {copy.pointsAllowed}
            </p>
            <div className="flex items-baseline gap-2 mt-0.5">
              <p className="tabular-nums font-athletic text-2xl sm:text-3xl font-black text-slate-950">
                {standings.pointsAllowed}
              </p>
              <span className="text-xs font-bold text-amber-950">
                ({standings.avgAllowed} {copy.perGame})
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* 5. OFFICIAL 2026–27 SCHEDULE WITH FILTERS & ONE-TAP .ICS CALENDAR EXPORT */}
      <section aria-label={copy.scheduleTitle} className="space-y-4">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-3">
          <div>
            <h2 className="font-athletic text-2xl font-black text-[#172554]">
              {copy.scheduleTitle}
            </h2>
            <p className="text-sm text-slate-700">{copy.scheduleSub}</p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleDownloadIcs}
              className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-extrabold text-sm shadow-xs transition-colors"
            >
              <CalendarPlus className="w-4 h-4 shrink-0" aria-hidden="true" />
              {copy.addCalendarBtn}
            </button>
            <button
              type="button"
              onClick={() => setCalendarModalOpen(true)}
              className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3 py-2 rounded-xl bg-white hover:bg-slate-100 text-slate-800 border border-slate-300 font-bold text-xs transition-colors"
            >
              <Copy className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              {copy.calendarFallbackLink}
            </button>
          </div>
        </div>

        {calendarNotice && (
          <div className="rounded-xl bg-emerald-50 border border-emerald-400 px-4 py-2.5 text-sm font-semibold text-emerald-950 flex items-center justify-between gap-2">
            <span>{calendarNotice}</span>
            <button
              type="button"
              onClick={() => setCalendarNotice(null)}
              className="text-emerald-900 hover:underline text-xs font-extrabold"
            >
              OK
            </button>
          </div>
        )}

        {/* Filter Bar */}
        <div
          role="group"
          aria-label="Filter games by location or postseason"
          className="flex flex-wrap gap-2"
        >
          {(
            [
              { id: 'all', label: copy.filters.all },
              { id: 'mv', label: copy.filters.mv },
              { id: 'road', label: copy.filters.road },
              { id: 'post', label: copy.filters.post },
            ] as const
          ).map((btn) => {
            const active = filter === btn.id;
            return (
              <button
                key={btn.id}
                type="button"
                aria-pressed={active}
                onClick={() => setFilter(btn.id)}
                className={`min-h-[44px] px-4 py-2 rounded-lg text-sm font-bold border transition-colors ${
                  active
                    ? 'bg-[#172554] text-white border-[#172554] shadow-xs'
                    : 'bg-white text-slate-800 border-slate-300 hover:bg-slate-100'
                }`}
              >
                {btn.label}
              </button>
            );
          })}
        </div>

        {/* Game Cards List */}
        <div className="space-y-3">
          {filteredGames.map((game) => {
            const isHomeGym = game.filterGroup === 'mv';
            const isRoad = game.filterGroup === 'road';
            const isPost = game.filterGroup === 'post';
            const isNext = nextGame?.id === game.id;
            const hasScore =
              typeof game.mvScore === 'number' && typeof game.oppScore === 'number';
            const resultCode = hasScore
              ? game.mvScore! > game.oppScore!
                ? 'W'
                : game.mvScore! < game.oppScore!
                  ? 'L'
                  : 'T'
              : null;
            const resultLetter =
              resultCode === 'W'
                ? copy.winLetter
                : resultCode === 'L'
                  ? copy.lossLetter
                  : copy.tieLetter;

            const noteText = lang === 'es' ? game.noteEs : game.note;
            const afterBannerText = lang === 'es' ? game.afterBannerEs : game.afterBanner;

            return (
              <React.Fragment key={game.id}>
                <article
                  className={`rounded-2xl bg-white border p-4 sm:p-5 shadow-xs transition-shadow ${
                    isNext
                      ? 'border-2 border-[#1e3a8a] ring-2 ring-blue-100'
                      : 'border-slate-200'
                  }`}
                >
                  <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                    <div className="space-y-1.5 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs font-extrabold uppercase tracking-wider text-slate-600">
                          {lang === 'es' ? game.gameOrderEs : game.gameOrder}
                        </span>
                        <span
                          className={`inline-flex items-center gap-1 rounded-md px-2.5 py-0.5 text-xs font-extrabold uppercase tracking-wide ${
                            isHomeGym
                              ? 'bg-[#1e3a8a] text-white'
                              : isRoad
                                ? 'bg-amber-600 text-white'
                                : 'bg-slate-900 text-amber-300'
                          }`}
                        >
                          {isPost && <Trophy className="w-3.5 h-3.5" aria-hidden="true" />}
                          {lang === 'es' ? game.venueBadgeEs : game.venueBadge}
                        </span>
                        {isNext && !hasScore && (
                          <span className="rounded-md bg-emerald-100 text-emerald-900 border border-emerald-300 px-2 py-0.5 text-xs font-extrabold uppercase">
                            {copy.nextUpPill}
                          </span>
                        )}
                        {hasScore && resultCode && (
                          <span
                            className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-0.5 text-xs font-extrabold uppercase tabular-nums border ${
                              resultCode === 'W'
                                ? 'bg-emerald-100 text-emerald-950 border-emerald-400'
                                : resultCode === 'L'
                                  ? 'bg-red-100 text-red-950 border-red-400'
                                  : 'bg-amber-100 text-amber-950 border-amber-400'
                            }`}
                          >
                            {resultLetter} · {copy.finalLabel}: MV {game.mvScore} – {game.oppScore}
                          </span>
                        )}
                      </div>

                      <h3 className="font-athletic text-lg sm:text-xl font-black text-slate-950 leading-snug">
                        {lang === 'es' ? game.matchupEs : game.matchup}
                      </h3>

                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-slate-800">
                        <span className="font-bold text-[#172554] flex items-center gap-1.5">
                          <Calendar className="w-4 h-4 shrink-0" aria-hidden="true" />
                          {lang === 'es' ? game.dateLabelEs : game.dateLabel}
                        </span>
                        <span className="font-extrabold text-amber-900 bg-amber-100 px-2 py-0.5 rounded">
                          {copy.boysTipoffLabel} {game.boysTipoff}
                        </span>
                        <span className="text-slate-700">
                          {lang === 'es' ? game.gameSlotNoteEs : game.gameSlotNote}
                        </span>
                      </div>

                      <p className="text-sm text-slate-700 pt-0.5">
                        <strong className="text-slate-900">{game.venueName}</strong> · {game.address}{' '}
                        <span className="text-slate-600">
                          ({lang === 'es' ? game.scoreboardRoleEs : game.scoreboardRole})
                        </span>
                      </p>

                      {game.isGame1Pending && (
                        <p className="mt-1.5 inline-flex items-center gap-1.5 rounded-lg bg-amber-100 border border-amber-400 px-3 py-1.5 text-xs font-extrabold text-amber-950">
                          <AlertTriangle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                          {copy.pendingGame1Pill}
                        </p>
                      )}

                      {!game.isGame1Pending && noteText && (
                        <p className="mt-1.5 text-sm font-medium text-[#172554] bg-blue-50 border border-blue-200 rounded-lg px-3 py-2">
                          {noteText}
                        </p>
                      )}
                    </div>

                    {/* Venue Action Buttons */}
                    <div className="flex flex-row md:flex-col gap-2 shrink-0">
                      <a
                        href={buildGoogleMapsUrl(game.address)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex-1 md:flex-none inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3.5 py-2 rounded-lg bg-[#1e3a8a] hover:bg-[#172554] text-white font-bold text-sm transition-colors"
                      >
                        <MapPin className="w-4 h-4 shrink-0" aria-hidden="true" />
                        {copy.googleMapsBtn}
                      </a>
                      <button
                        type="button"
                        onClick={() => handleCopyAddress(game.id, game.address)}
                        className="flex-1 md:flex-none inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3.5 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-900 border border-slate-300 font-semibold text-sm transition-colors"
                      >
                        {copiedId === game.id ? (
                          <>
                            <Check className="w-4 h-4 text-emerald-700 shrink-0" aria-hidden="true" />
                            {copy.copiedBtn}
                          </>
                        ) : (
                          <>
                            <Copy className="w-4 h-4 shrink-0" aria-hidden="true" />
                            {copy.copyAddrBtn}
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </article>

                {/* Inline Calendar / Bye-Stretch Traffic Banner */}
                {filter === 'all' && afterBannerText && (
                  <div className="rounded-xl bg-amber-50 border-2 border-amber-400 p-4 flex items-start gap-3">
                    <AlertTriangle
                      className="w-5 h-5 text-amber-800 shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <p className="text-sm font-semibold text-slate-900 leading-relaxed">
                      {afterBannerText}
                    </p>
                  </div>
                )}
              </React.Fragment>
            );
          })}
        </div>
      </section>

      {/* 6. PRACTICE & SEASON HIGHLIGHTS GALLERY (GOOGLE DRIVE + FAMILY PIN) */}
      <section
        aria-label={copy.highlightsTitle}
        className="rounded-2xl bg-white border-2 border-slate-300 p-5 sm:p-6 shadow-xs space-y-4"
      >
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-[#1e3a8a]">
              <Camera className="w-5 h-5 shrink-0" aria-hidden="true" />
              <h2 className="font-athletic text-xl sm:text-2xl font-black text-[#172554]">
                {copy.highlightsTitle}
              </h2>
            </div>
            <p className="text-sm text-slate-700 mt-1">{copy.highlightsSub}</p>
          </div>

          {effectiveSharedFolderUrl && (
            <a
              href={effectiveSharedFolderUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="shrink-0 inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2 rounded-xl bg-[#1e3a8a] hover:bg-[#172554] text-white font-bold text-sm transition-colors"
            >
              <FolderOpen className="w-4 h-4 shrink-0" aria-hidden="true" />
              {copy.openFolderBtn}
            </a>
          )}
        </div>

        {/* Family PIN Unlock Bar */}
        <div className="rounded-xl bg-slate-50 border border-slate-300 p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          {!familyUnlocked ? (
            <form
              onSubmit={handleUnlockFamilyPhotos}
              className="flex flex-wrap items-center gap-2 w-full"
            >
              <label className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#172554] mr-1">
                <Lock className="w-4 h-4 text-[#1e3a8a]" aria-hidden="true" />
                {copy.unlockFamilyLabel}:
              </label>
              <input
                type="password"
                inputMode="numeric"
                maxLength={8}
                value={familyPinInput}
                onChange={(e) => setFamilyPinInput(e.target.value)}
                placeholder={copy.unlockFamilyPlaceholder}
                aria-label={copy.unlockFamilyLabel}
                className="w-36 min-h-[44px] px-3 py-2 rounded-lg bg-white border border-slate-300 text-sm font-bold text-slate-900 focus:outline-none focus:border-[#1e3a8a]"
              />
              <button
                type="submit"
                disabled={familyLoading || !familyPinInput.trim()}
                className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-4 py-2 rounded-lg bg-[#172554] hover:bg-[#1e3a8a] disabled:opacity-50 text-white font-bold text-sm transition-colors"
              >
                <Unlock className="w-4 h-4 shrink-0" aria-hidden="true" />
                {copy.unlockFamilyBtn}
              </button>
              {familyPinMsg && (
                <span className="text-xs font-bold text-amber-900">{familyPinMsg}</span>
              )}
            </form>
          ) : (
            <div className="flex flex-wrap items-center justify-between gap-2 w-full">
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-md bg-emerald-100 border border-emerald-300 px-2.5 py-1 text-xs font-extrabold text-emerald-900">
                  <Unlock className="w-3.5 h-3.5" aria-hidden="true" />
                  {copy.familyUnlockedBadge}
                </span>
                {familyPinMsg && (
                  <span className="text-xs font-semibold text-slate-700">{familyPinMsg}</span>
                )}
              </div>
              <button
                type="button"
                onClick={() => {
                  setFamilyUnlocked(false);
                  setFamilyPinInput('');
                  setFamilyPinMsg(null);
                }}
                className="min-h-[44px] px-3 py-1.5 rounded-lg bg-white hover:bg-slate-100 border border-slate-300 text-xs font-bold text-slate-800"
              >
                {copy.lockFamilyBtn}
              </button>
            </div>
          )}
        </div>

        {/* Photo Strip Grid */}
        {visiblePhotos.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {visiblePhotos.map((photo) => {
              const captionText =
                lang === 'es' && photo.captionEs ? photo.captionEs : photo.caption;
              return (
                <button
                  key={photo.id}
                  type="button"
                  onClick={() => setLightboxPhoto(photo)}
                  className="group text-left rounded-xl overflow-hidden border border-slate-300 bg-slate-50 hover:border-[#1e3a8a] transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1e3a8a]"
                >
                  <div className="aspect-[16/10] w-full bg-slate-200 overflow-hidden relative">
                    <img
                      src={buildDriveThumbnailUrl(photo.driveFileId)}
                      alt={captionText}
                      loading="lazy"
                      className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                    />
                    <span
                      className={`absolute top-2 left-2 rounded-md px-2 py-0.5 text-[11px] font-extrabold uppercase ${
                        photo.visibility === 'family'
                          ? 'bg-amber-500 text-slate-950'
                          : 'bg-[#172554]/90 text-white'
                      }`}
                    >
                      {photo.visibility === 'family'
                        ? lang === 'es'
                          ? 'Familia'
                          : 'Family'
                        : lang === 'es'
                          ? 'Público · FERPA'
                          : 'Public · FERPA'}
                    </span>
                  </div>
                  <div className="p-3">
                    <p className="text-xs font-bold text-slate-600">{photo.dateIso}</p>
                    <p className="font-bold text-sm text-slate-950 line-clamp-2 mt-0.5">
                      {captionText}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        ) : (
          <div className="rounded-xl bg-slate-50 border border-dashed border-slate-300 p-6 text-center text-sm text-slate-700">
            {copy.publicEmpty}
          </div>
        )}
      </section>

      {/* IFRAME-SAFE CALENDAR FALLBACK MODAL */}
      {calendarModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Season Schedule Export"
          className="fixed inset-0 z-50 bg-slate-950/60 flex items-center justify-center p-4"
        >
          <div className="bg-white rounded-2xl border-2 border-[#172554] max-w-xl w-full p-5 shadow-xl space-y-4 max-h-[85vh] flex flex-col">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="font-athletic text-xl font-black text-[#172554]">
                  {lang === 'es'
                    ? 'Calendario 2026–27 (Copia Rápida / .ics)'
                    : '2026–27 Season Schedule (Copy / .ics)'}
                </h3>
                <p className="text-xs text-slate-700 mt-0.5">
                  {lang === 'es'
                    ? 'Copia las fechas o el texto .ics si tu navegador escolar restringe descargas en marcos.'
                    : 'Copy the formatted schedule or raw .ics text if a school iframe restricts direct file downloads.'}
                </p>
              </div>
              <button
                type="button"
                aria-label="Close"
                onClick={() => setCalendarModalOpen(false)}
                className="min-h-[44px] min-w-[44px] rounded-xl bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-900"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>

            <pre className="flex-1 overflow-auto rounded-xl bg-slate-50 border border-slate-300 p-3 text-xs text-slate-900 whitespace-pre-wrap font-mono">
              {buildCopyableScheduleText(resolvedSchedule, lang)}
            </pre>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() =>
                  handleCopyAddress('ics-text', buildCopyableScheduleText(resolvedSchedule, lang))
                }
                className="flex-1 min-h-[44px] px-4 py-2 rounded-xl bg-[#1e3a8a] hover:bg-[#172554] text-white font-bold text-sm inline-flex items-center justify-center gap-1.5"
              >
                {copiedId === 'ics-text' ? (
                  <>
                    <Check className="w-4 h-4" aria-hidden="true" />
                    {copy.copiedBtn}
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4" aria-hidden="true" />
                    {lang === 'es' ? 'Copiar Lista de Fechas' : 'Copy Dates & Addresses'}
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={() =>
                  handleCopyAddress('ics-raw', generateSeasonIcs(resolvedSchedule, lang))
                }
                className="flex-1 min-h-[44px] px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-extrabold text-sm inline-flex items-center justify-center gap-1.5"
              >
                {copiedId === 'ics-raw' ? (
                  <>
                    <Check className="w-4 h-4" aria-hidden="true" />
                    {copy.copiedBtn}
                  </>
                ) : (
                  <>
                    <CalendarPlus className="w-4 h-4" aria-hidden="true" />
                    {lang === 'es' ? 'Copiar Código .ics' : 'Copy Raw .ics File'}
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* PHOTO LIGHTBOX MODAL */}
      {lightboxPhoto && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Photo Preview"
          onClick={() => setLightboxPhoto(null)}
          className="fixed inset-0 z-50 bg-slate-950/80 flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-2xl overflow-hidden max-w-2xl w-full shadow-2xl border-2 border-[#172554]"
          >
            <div className="bg-slate-950 relative">
              <img
                src={buildDriveThumbnailUrl(lightboxPhoto.driveFileId)}
                alt={lightboxPhoto.caption}
                className="w-full max-h-[65vh] object-contain mx-auto"
              />
              <button
                type="button"
                aria-label="Close photo"
                onClick={() => setLightboxPhoto(null)}
                className="absolute top-3 right-3 min-h-[44px] min-w-[44px] rounded-xl bg-slate-900/80 hover:bg-slate-900 text-white flex items-center justify-center"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>
            <div className="p-4">
              <p className="text-xs font-bold text-slate-600">{lightboxPhoto.dateIso}</p>
              <p className="font-bold text-base text-slate-950 mt-0.5">
                {lang === 'es' && lightboxPhoto.captionEs
                  ? lightboxPhoto.captionEs
                  : lightboxPhoto.caption}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
