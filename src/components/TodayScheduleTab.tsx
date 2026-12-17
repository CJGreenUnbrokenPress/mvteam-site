import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Bus,
  Calendar,
  CalendarPlus,
  Check,
  CheckCircle2,
  ClipboardCheck,
  Copy,
  ExternalLink,
  Mail,
  MapPin,
  Megaphone,
  MessageSquare,
  Shield,
  Trophy,
  Users,
  Wrench,
  X,
} from 'lucide-react';
import {
  ParentLang,
  PROGRAM_INFO,
  PublicProgramState,
  ScheduleFilter,
  ScheduleGame,
  ScheduleTeam,
  SHELL_COPY,
} from '../data/programData';
import { PRESENTATION_COPY } from '../data/parentPresentationData';
import { loadLatestLocalParentAck } from '../utils/parentAckSync';
import {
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
import {
  buildCoachGreenEmailOptions,
  buildCoachHooverEmailOptions,
  buildCoachNairEmailOptions,
  buildGmailWebHref,
  buildMailtoHref,
} from '../utils/emailLauncher';
import { ParentPrivacyControls } from './ParentPrivacyControls';
import { SplitCountdownHero } from './SplitCountdownHero';
import { TeamPhotoBook } from './TeamPhotoBook';
import { OfficialRosterPosters } from './OfficialRosterPosters';

interface TodayScheduleTabProps {
  lang: ParentLang;
  activeTeam: ScheduleTeam;
  publicState: PublicProgramState;
  resolvedBoysSchedule: ScheduleGame[];
  resolvedGirlsSchedule: ScheduleGame[];
  onJumpToTab: (tab: 'cards' | 'tools' | 'parents' | 'players' | 'coach') => void;
  onJumpToParentSlides?: () => void;
  onJumpToCoachAlert?: () => void;
  coachRedFlagCount?: number;
  coachTotalUnreadCount?: number;
}

export const TodayScheduleTab: React.FC<TodayScheduleTabProps> = ({
  lang,
  activeTeam,
  publicState,
  resolvedBoysSchedule,
  resolvedGirlsSchedule,
  onJumpToTab,
  onJumpToParentSlides,
  onJumpToCoachAlert,
  coachRedFlagCount = 0,
  coachTotalUnreadCount = 0,
}) => {
  const copy = SHELL_COPY[lang].today;
  const pt = PRESENTATION_COPY[lang];
  const savedSlideReceipt = useMemo(() => loadLatestLocalParentAck(), []);
  const [filter, setFilter] = useState<ScheduleFilter>('all');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [nowMs, setNowMs] = useState<number>(() => Date.now());
  const [dismissedAlertKey, setDismissedAlertKey] = useState<string | null>(null);

  // .ics Calendar Fallback Modal state
  const [calendarModalOpen, setCalendarModalOpen] = useState<boolean>(false);
  const [calendarNotice, setCalendarNotice] = useState<string | null>(null);

  const activeSchedule = resolvedBoysSchedule;
  const hubSchedule = resolvedBoysSchedule;

  const scrollToElementById = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  // Paired doubleheader reference rows (Boys + Girls by date) for Coach Hoover companion panel
  const doubleheaderRows = useMemo(() => {
    const girlsByDate = new Map<string, ScheduleGame>();
    for (const g of resolvedGirlsSchedule) {
      if (g.isoDate) girlsByDate.set(g.isoDate, g);
    }
    return resolvedBoysSchedule
      .filter((b) => Boolean(b.isoDate))
      .map((boysGame) => {
        const girlsGame = boysGame.isoDate ? girlsByDate.get(boysGame.isoDate) : undefined;
        const isPost = boysGame.filterGroup === 'post';
        let orderEn = 'Girls 1st → Boys 2nd';
        let orderEs = 'Femenil 1.º → Varonil 2.º';
        let orderTone: 'girlsFirst' | 'boysFirst' | 'boysOnly' | 'post' = 'girlsFirst';

        if (isPost) {
          orderEn = 'CSD Postseason Window';
          orderEs = 'Ventana Postemporada CSD';
          orderTone = 'post';
        } else if (!girlsGame) {
          orderEn = 'Boys Only (Girls Bye)';
          orderEs = 'Solo Varonil (Descanso Femenil)';
          orderTone = 'boysOnly';
        } else if (boysGame.boysTipoff.startsWith('4:30')) {
          orderEn = 'Boys 1st → Girls 2nd';
          orderEs = 'Varonil 1.º → Femenil 2.º';
          orderTone = 'boysFirst';
        }

        return {
          id: boysGame.id,
          dateEn: boysGame.dateLabel,
          dateEs: boysGame.dateLabelEs,
          matchupEn: boysGame.matchup,
          matchupEs: boysGame.matchupEs,
          venueName: boysGame.venueName,
          isRoad: boysGame.filterGroup === 'road',
          isPost,
          boysTipoff: boysGame.boysTipoff,
          girlsTipoff: girlsGame
            ? girlsGame.boysTipoff
            : lang === 'es'
              ? 'Descanso (LCK sin femenil)'
              : 'Bye (LCK has no girls team)',
          hasGirlsGame: Boolean(girlsGame),
          orderEn,
          orderEs,
          orderTone,
        };
      });
  }, [resolvedBoysSchedule, resolvedGirlsSchedule, lang]);

  useEffect(() => {
    const id = window.setInterval(() => setNowMs(Date.now()), 30000);
    return () => window.clearInterval(id);
  }, []);

  const phoenix = useMemo(() => getPhoenixNow(nowMs), [nowMs]);

  const isPreseasonWindow =
    phoenix.isoDate >= '2026-12-03' && phoenix.isoDate <= '2027-01-04';

  // Active team-scoped live announcement (not expired in America/Phoenix & not dismissed)
  const activeAnnouncement = useMemo(() => {
    const ann =
      publicState.teams?.[activeTeam]?.announcement ??
      (activeTeam === 'boys' ? publicState.announcement : null);
    if (!ann || !ann.textEn.trim()) return null;
    if (ann.expiresIso && phoenix.isoDate > ann.expiresIso) return null;
    const key = `${activeTeam}:${ann.id}:${ann.updatedAt || ann.textEn}`;
    if (dismissedAlertKey === key) return null;
    return { ...ann, dismissKey: key };
  }, [publicState.teams, publicState.announcement, activeTeam, phoenix.isoDate, dismissedAlertKey]);

  const nextActiveGame: ScheduleGame | undefined = useMemo(() => {
    const dated = activeSchedule.filter((g) => Boolean(g.startIso));
    const upcoming = dated.find((g) => {
      const startMs = new Date(g.startIso!).getTime();
      return startMs + 60 * 60 * 1000 > nowMs;
    });
    return upcoming ?? activeSchedule[activeSchedule.length - 1];
  }, [activeSchedule, nowMs]);

  const todaysGame = useMemo(
    () => hubSchedule.find((g) => g.isoDate === phoenix.isoDate && Boolean(g.startIso)),
    [hubSchedule, phoenix.isoDate]
  );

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

    // 5. Official Game Day Override (automatically uses locked Game 1 date & active team!)
    if (todaysGame) {
      const matchup = lang === 'es' ? todaysGame.matchupEs : todaysGame.matchup;
      const tipLabelEn = activeTeam === 'girls' ? 'Girls Tip-Off' : 'Boys Tip-Off';
      return {
        tone: 'gameday' as const,
        headline:
          lang === 'es'
            ? `DÍA DE JUEGO: ${matchup} · Inicio ${todaysGame.boysTipoff}`
            : `GAME DAY: ${matchup} · ${tipLabelEn} ${todaysGame.boysTipoff}`,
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

  // Live CSD 3-1-0 Standings & Points Allowed (Tiebreaker #2) for whichever schedule is active (Boys OR Girls!)
  const standings = useMemo(() => {
    let wins = 0;
    let losses = 0;
    let ties = 0;
    let pointsAllowed = 0;
    let gamesPlayed = 0;

    for (const g of activeSchedule) {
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
  }, [activeSchedule]);

  const filteredGames = useMemo(() => {
    if (filter === 'all') return activeSchedule;
    return activeSchedule.filter((g) => g.filterGroup === filter);
  }, [filter, activeSchedule]);

  const filterCounts = useMemo(() => {
    const mv = activeSchedule.filter((g) => g.filterGroup === 'mv').length;
    const road = activeSchedule.filter((g) => g.filterGroup === 'road').length;
    const post = activeSchedule.filter((g) => g.filterGroup === 'post').length;
    return { all: activeSchedule.length, mv, road, post };
  }, [activeSchedule]);

  const handleCopyAddress = async (id: string, address: string) => {
    const ok = await copyTextSafely(address);
    if (ok) {
      setCopiedId(id);
      window.setTimeout(() => {
        setCopiedId((prev) => (prev === id ? null : prev));
      }, 2200);
    }
  };

  const handleDownloadIcs = (team: ScheduleTeam = 'boys') => {
    const targetSchedule = team === 'girls' ? resolvedGirlsSchedule : resolvedBoysSchedule;
    const icsContent = generateSeasonIcs(targetSchedule, lang, team);
    const downloaded = downloadSeasonIcsFile(icsContent, team);
    const datedCount = targetSchedule.filter((g) => Boolean(g.startIso)).length;
    const teamLabelEn = team === 'girls' ? 'Girls' : 'Boys';
    const teamLabelEs = team === 'girls' ? 'Femenil' : 'Varonil';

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
          ? `¡Calendario ${teamLabelEs} .ics descargado! Ábrelo para agregar los ${datedCount} partidos a tu teléfono.`
          : `${teamLabelEn} calendar (.ics) downloaded! Open the file to add all ${datedCount} games to your phone calendar.`
      );
      window.setTimeout(() => setCalendarNotice(null), 5000);
    }
  };

  return (
    <div className="space-y-6">
      {/* 0. FULL-WIDTH SPLIT COUNTDOWN TO NEXT GAME HERO (BOYS HUB + DOUBLEHEADER REF) */}
      <SplitCountdownHero
        lang={lang}
        publicState={publicState}
        onJumpToBoysSchedule={() => scrollToElementById('season-schedule-section')}
        onJumpToDoubleheader={() => scrollToElementById('doubleheader-girls-schedule')}
      />

      {/* 0A. COMPACT QUICK-JUMP SECTION STRIP (1-TAP MOBILE & IPAD NAVIGATION) */}
      <nav
        aria-label={lang === 'es' ? 'Accesos rápidos de la página' : 'Quick page section jumps'}
        className="flex flex-wrap items-center gap-2 rounded-2xl bg-white border border-slate-200 px-3 py-2 shadow-xs"
      >
        <span className="text-[11px] font-black uppercase tracking-wider text-slate-500 px-1">
          {lang === 'es' ? 'Ir a:' : 'Jump to:'}
        </span>
        {[
          {
            id: 'season-schedule-section',
            labelEn: 'Boys Schedule',
            labelEs: 'Calendario',
          },
          {
            id: 'doubleheader-girls-schedule',
            labelEn: 'Doubleheader & Girls Times',
            labelEs: 'Horarios Femenil',
          },
          {
            id: 'official-posters-section',
            labelEn: 'Roster Posters',
            labelEs: 'Pósteres',
          },
          {
            id: 'team-photobook-section',
            labelEn: 'Photo Book',
            labelEs: 'Álbum de Fotos',
          },
        ].map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => scrollToElementById(item.id)}
            className="min-h-[40px] px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-[#172554] hover:text-white text-[#172554] text-xs font-extrabold transition-colors"
          >
            {lang === 'es' ? item.labelEs : item.labelEn}
          </button>
        ))}
        <div className="flex flex-wrap items-center gap-2 ml-auto">
          <button
            type="button"
            onClick={() => (onJumpToCoachAlert ? onJumpToCoachAlert() : onJumpToTab('parents'))}
            className="min-h-[40px] px-3.5 py-1.5 rounded-xl bg-red-700 hover:bg-red-800 text-white text-xs font-black shadow-xs transition-colors cursor-pointer"
          >
            {lang === 'es'
              ? '📨 Reportar Ausencia / Mensaje a Coach Green'
              : '📨 Report Absence / Message Coach Green'}
          </button>
          <button
            type="button"
            onClick={() => (onJumpToParentSlides ? onJumpToParentSlides() : onJumpToTab('parents'))}
            className="min-h-[40px] px-3 py-1.5 rounded-xl bg-[#0B2351] hover:bg-[#1D4ED8] text-[#FDE047] text-xs font-extrabold transition-colors cursor-pointer"
          >
            {lang === 'es' ? 'Presentación Obligatoria →' : 'Required Parent Slides →'}
          </button>
        </div>
      </nav>

      {/* 0A2. HIGH-VISIBILITY REQUIRED PARENT PRESENTATION & DIGITAL SIGN-OFF CALLOUT */}
      <section
        aria-label={pt.homeCtaTitle}
        className="rounded-2xl bg-gradient-to-r from-[#0B2351] via-[#13326E] to-[#0B2351] border-2 border-[#F59E0B] p-5 sm:p-6 text-white shadow-sm"
      >
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-start gap-3.5 max-w-3xl">
            <div className="w-11 h-11 rounded-xl bg-[#F59E0B] text-slate-950 flex items-center justify-center shrink-0 mt-0.5">
              <ClipboardCheck className="w-6 h-6" aria-hidden="true" />
            </div>
            <div className="space-y-1">
              <div className="text-xs font-extrabold text-[#FCD34D]">
                {pt.moduleBadge}
                {savedSlideReceipt && (
                  <>
                    {' '}
                    ·{' '}
                    <span className="inline-flex items-center gap-1 text-emerald-300">
                      <CheckCircle2 className="w-3.5 h-3.5 inline" aria-hidden="true" />
                      {pt.homeCtaCompletedBadge} ({savedSlideReceipt.studentName})
                    </span>
                  </>
                )}
              </div>
              <h2 className="font-athletic text-xl sm:text-2xl font-black text-white leading-tight [text-wrap:balance]">
                {pt.homeCtaTitle}
              </h2>
              <p className="text-sm text-blue-100 leading-relaxed">{pt.moduleSubtitle}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => (onJumpToParentSlides ? onJumpToParentSlides() : onJumpToTab('parents'))}
            className="inline-flex items-center justify-center gap-2 min-h-[48px] px-5 py-3 rounded-xl bg-[#F59E0B] hover:bg-[#FBBF24] text-slate-950 font-black text-sm shadow-sm transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <span>{pt.homeCtaButton}</span>
          </button>
        </div>
      </section>

      {/* 0A3. ONE-STOP AUDIENCE QUICK LAUNCH CARDS (PLAYER HUB · PARENT HUB · COACH HUB) */}
      <section
        aria-label={lang === 'es' ? 'Acceso Directo por Perfil' : 'One-Stop Quick Launch Hubs'}
        className="grid grid-cols-1 md:grid-cols-3 gap-3"
      >
        <button
          type="button"
          onClick={() => onJumpToTab('tools')}
          className="group text-left rounded-2xl bg-white hover:bg-blue-50/70 border-2 border-slate-200 hover:border-[#1e3a8a] p-4 shadow-xs transition-all cursor-pointer flex flex-col justify-between gap-3"
        >
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#172554] text-amber-300 flex items-center justify-center shrink-0">
              <Trophy className="w-5 h-5" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <p className="text-[11px] font-black uppercase tracking-wider text-[#1e3a8a]">
                {lang === 'es' ? 'Para Jugadores' : 'For Players'}
              </p>
              <h2 className="font-athletic text-lg font-black text-[#172554] leading-tight mt-0.5">
                {lang === 'es' ? 'Zona de Jugadores' : 'Player Hub'}
              </h2>
              <p className="text-xs font-medium text-slate-600 mt-1 leading-relaxed">
                {lang === 'es'
                  ? 'Encuesta Anónima de Cohesión (12 jugadores), Guía de Posiciones y Nutrición.'
                  : 'Anonymous Team Cohesion Survey (12 players), Position Guide & Pre-Game Fuel.'}
              </p>
            </div>
          </div>
          <span className="inline-flex items-center gap-1 text-xs font-black text-[#1e3a8a] group-hover:translate-x-0.5 transition-transform">
            {lang === 'es' ? 'Abrir Zona de Jugadores' : 'Open Player Hub'}
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </span>
        </button>

        <button
          type="button"
          onClick={() => onJumpToTab('parents')}
          className="group text-left rounded-2xl bg-amber-50/70 hover:bg-amber-50 border-2 border-[#F59E0B] p-4 shadow-xs transition-all cursor-pointer flex flex-col justify-between gap-3"
        >
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#F59E0B] text-slate-950 flex items-center justify-center shrink-0">
              <Users className="w-5 h-5" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <p className="text-[11px] font-black uppercase tracking-wider text-amber-900">
                {lang === 'es' ? 'Para Padres y Familias' : 'For Parents & Families'}
              </p>
              <h2 className="font-athletic text-lg font-black text-[#172554] leading-tight mt-0.5">
                {lang === 'es' ? 'Padres y Elegibilidad' : 'Parent Hub (Eligibility)'}
              </h2>
              <p className="text-xs font-medium text-slate-700 mt-1 leading-relaxed">
                {lang === 'es'
                  ? 'Lista de Elegibilidad, Aktivate, Firma de 17 Diapositivas, Cuota de $25 y Salida.'
                  : 'Eligibility At-A-Glance, Aktivate, 17-Slide Sign-Off, $25 Tax Credit Fee & Intake.'}
              </p>
            </div>
          </div>
          <span className="inline-flex items-center gap-1 text-xs font-black text-[#172554] group-hover:translate-x-0.5 transition-transform">
            {lang === 'es' ? 'Ir a Elegibilidad Familiar' : 'Open Parent Eligibility Hub'}
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </span>
        </button>

        <button
          type="button"
          onClick={() => onJumpToTab('coach')}
          className={`group text-left rounded-2xl p-4 shadow-xs transition-all cursor-pointer flex flex-col justify-between gap-3 border-2 ${
            coachRedFlagCount > 0
              ? 'bg-red-50/60 hover:bg-red-50 border-red-500 ring-2 ring-red-400/50'
              : 'bg-white hover:bg-slate-50 border-slate-200 hover:border-[#172554]'
          }`}
        >
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-slate-900 text-amber-300 flex items-center justify-center shrink-0">
              <Wrench className="w-5 h-5" aria-hidden="true" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center justify-between gap-1.5">
                <p className="text-[11px] font-black uppercase tracking-wider text-slate-600">
                  {lang === 'es' ? 'Para Co-Entrenadores' : 'For Co-Coaches'}
                </p>
                {coachRedFlagCount > 0 ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-red-600 text-white px-2 py-0.5 text-[11px] font-black shadow-xs animate-pulse">
                    😈 🚩 {coachRedFlagCount}
                  </span>
                ) : coachTotalUnreadCount > 0 ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#172554] text-amber-300 border border-amber-400 px-2 py-0.5 text-[11px] font-black">
                    😈 {coachTotalUnreadCount}
                  </span>
                ) : null}
              </div>
              <h2 className="font-athletic text-lg font-black text-[#172554] leading-tight mt-0.5">
                {lang === 'es' ? 'Entrenadores' : 'Coach Hub'}
              </h2>
              <p className="text-xs font-medium text-slate-600 mt-1 leading-relaxed">
                {lang === 'es'
                  ? '🚩 Bandeja de Alertas, 17 Boletas Semanales, Firmas de Padres y Bóveda Cohesión.'
                  : '🚩 Action Inbox, 17 Weekly Eligibility Slips, Parent Compliance & Cohesion Vault.'}
              </p>
            </div>
          </div>
          <span className="inline-flex items-center gap-1 text-xs font-black text-[#172554] group-hover:translate-x-0.5 transition-transform">
            {lang === 'es' ? 'Abrir Centro de Entrenadores' : 'Open Coach Hub'}
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </span>
        </button>
      </section>

      {/* 0B. LIVE TEAM ANNOUNCEMENT BANNER (COACH PIN PUBLISHER) */}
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

      {/* 1. MONTE VISTA BLUE DEVILS BOYS BASKETBALL HUB HEADER CARD */}
      <section
        aria-label="Program Header"
        className="rounded-2xl text-white shadow-sm border-2 bg-[#172554] border-[#1e3a8a] overflow-hidden"
      >
        <div className="p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-extrabold uppercase tracking-wider text-slate-950 bg-yellow-400">
                <Shield className="w-3.5 h-3.5" aria-hidden="true" />
                {lang === 'es' ? PROGRAM_INFO.districtEs : PROGRAM_INFO.district}
              </span>
              <span className="rounded-md bg-white/15 border border-white/25 px-2.5 py-1 text-xs font-extrabold uppercase tracking-wider text-white">
                {lang === 'es' ? 'Centro Varonil · 2026–2027' : 'Boys Basketball Hub · 2026–2027'}
              </span>
            </div>
            <span className="text-xs font-semibold text-blue-200">
              {lang === 'es' ? phoenix.friendlyEs : phoenix.friendlyEn} · {copy.phoenixTime}
            </span>
          </div>

          <div className="flex items-center gap-4">
            <div className="w-16 h-20 sm:w-[72px] sm:h-[88px] rounded-2xl bg-white border-2 border-yellow-400 p-1.5 shadow-md shrink-0 flex items-center justify-center">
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
            <div className="rounded-xl bg-white/10 border border-white/15 p-3.5 space-y-2">
              <p className="text-xs font-bold uppercase tracking-wider text-yellow-200">
                {copy.boysHeadCoach}
              </p>
              <div className="space-y-1 text-sm">
                <p className="font-bold text-white">
                  {PROGRAM_INFO.headCoach}{' '}
                  <span className="font-normal text-blue-100">
                    ({lang === 'es' ? PROGRAM_INFO.coachTitleEs : PROGRAM_INFO.coachTitle})
                  </span>
                </p>
                <p className="font-bold text-white">
                  {PROGRAM_INFO.coCoach}{' '}
                  <span className="font-normal text-blue-100">
                    ({lang === 'es' ? PROGRAM_INFO.coCoachTitleEs : PROGRAM_INFO.coCoachTitle})
                  </span>
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2 pt-0.5">
                <a
                  href={`sms:${PROGRAM_INFO.parentTextSms}`}
                  className="inline-flex items-center gap-1.5 min-h-[44px] px-3 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs sm:text-sm transition-colors"
                >
                  <MessageSquare className="w-4 h-4 shrink-0" aria-hidden="true" />
                  {copy.textBtn}: {PROGRAM_INFO.parentText}
                </a>
                <div className="inline-flex items-stretch rounded-lg overflow-hidden border border-white/20 bg-white/15">
                  <a
                    href={buildMailtoHref(buildCoachGreenEmailOptions(lang))}
                    target="_top"
                    className="inline-flex items-center gap-1.5 min-h-[44px] px-3 py-2 hover:bg-white/15 text-white font-semibold text-xs sm:text-sm transition-colors"
                  >
                    <Mail className="w-4 h-4 shrink-0 text-amber-300" aria-hidden="true" />
                    <span>{lang === 'es' ? 'Correo Coach Green' : 'Email Coach Green'}</span>
                  </a>
                  <a
                    href={buildGmailWebHref(buildCoachGreenEmailOptions(lang))}
                    target="_blank"
                    rel="noopener noreferrer"
                    title="Open pre-filled draft in Gmail Web"
                    className="inline-flex items-center px-2.5 py-2 border-l border-white/20 bg-white/10 hover:bg-white/25 text-amber-200 font-extrabold text-[11px] transition-colors"
                  >
                    Gmail
                  </a>
                </div>
                <div className="inline-flex items-stretch rounded-lg overflow-hidden border border-white/20 bg-white/15">
                  <a
                    href={buildMailtoHref(buildCoachNairEmailOptions(lang))}
                    target="_top"
                    className="inline-flex items-center gap-1.5 min-h-[44px] px-3 py-2 hover:bg-white/15 text-white font-semibold text-xs sm:text-sm transition-colors"
                  >
                    <Mail className="w-4 h-4 shrink-0 text-amber-300" aria-hidden="true" />
                    <span>{lang === 'es' ? 'Correo Coach Nair' : 'Email Coach Nair'}</span>
                  </a>
                  <a
                    href={buildGmailWebHref(buildCoachNairEmailOptions(lang))}
                    target="_blank"
                    rel="noopener noreferrer"
                    title="Open pre-filled draft in Gmail Web"
                    className="inline-flex items-center px-2.5 py-2 border-l border-white/20 bg-white/10 hover:bg-white/25 text-amber-200 font-extrabold text-[11px] transition-colors"
                  >
                    Gmail
                  </a>
                </div>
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
              <p className="text-xs sm:text-sm text-blue-100 leading-relaxed">
                <strong className="text-white">
                  {lang === 'es' ? 'Entrenadora Principal Femenil:' : 'Girls Basketball Head Coach:'}
                </strong>{' '}
                {PROGRAM_INFO.girlsCoach} (
                <a
                  href={buildMailtoHref(buildCoachHooverEmailOptions(lang))}
                  target="_top"
                  className="underline decoration-amber-300 underline-offset-2 hover:text-amber-200 font-semibold"
                >
                  {PROGRAM_INFO.girlsCoachEmail}
                </a>
                {' · '}
                <a
                  href={buildGmailWebHref(buildCoachHooverEmailOptions(lang))}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline decoration-sky-300 underline-offset-2 text-sky-200 hover:text-white font-bold"
                >
                  Gmail Web
                </a>
                ) ·{' '}
                <span className="font-bold text-sky-200">
                  {lang === 'es'
                    ? 'Femenil: 4:30 PM MST | Varonil: 5:30 PM MST'
                    : 'Girls Tip-Off: 4:30 PM MST | Boys Tip-Off: 5:30 PM MST'}
                </span>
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

      {/* 2. TODAY'S PRACTICE & ACTIVITY BUS STATUS BANNER */}
      <section aria-label="Today's Practice and Activity Bus Status">
        <div
          className={`rounded-2xl p-5 shadow-sm border-2 grid grid-cols-1 lg:grid-cols-12 gap-4 items-center ${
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
          <div className="lg:col-span-7">
            <div className="flex flex-wrap items-center gap-2 mb-1.5">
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
              {isPreseasonWindow && (
                <span className="rounded-md bg-[#1e3a8a] text-white px-2 py-0.5 text-[11px] font-extrabold uppercase tracking-wider">
                  {copy.preseasonBadge}
                </span>
              )}
            </div>
            <h2 className="font-athletic text-lg sm:text-xl font-black text-slate-950 leading-snug">
              {practiceStatus.headline}
            </h2>
            <p className="mt-1.5 text-sm text-slate-800">{practiceStatus.detail}</p>
            {isPreseasonWindow && (
              <p className="mt-2.5 rounded-lg bg-amber-50 border border-amber-300 px-3 py-2 text-xs sm:text-sm text-slate-900">
                <strong className="text-amber-900">{copy.preseasonFocusTitle}</strong>{' '}
                {copy.preseasonFocusBody}
              </p>
            )}
          </div>

          <div className="lg:col-span-5 pt-3 lg:pt-0 lg:pl-4 border-t lg:border-t-0 lg:border-l border-slate-200/80 space-y-2 text-sm">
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

      {/* 3. HOME-GYM ADVANTAGE CALLOUT (BOYS 6 OF 8 AT MONTE VISTA) */}
      <div className="rounded-xl border-l-4 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-blue-50 border-[#1e3a8a]">
        <div>
          <p className="font-extrabold text-[#172554] text-base">
            {lang === 'es'
              ? '¡6 de 8 Juegos de Temporada Regular Varonil Se Juegan en el Gimnasio de Monte Vista!'
              : "6 of 8 Regular-Season Boys Games Are Played Inside Monte Vista's Gym!"}
          </p>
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

      {/* 4. LIVE CSD 3-1-0 STANDINGS BAR (BOYS BASKETBALL) */}
      <section
        aria-label={copy.standingsTitle}
        className="rounded-2xl border-2 p-4 sm:p-5 shadow-xs space-y-3 bg-white border-slate-300"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-md px-2 py-0.5 text-[11px] font-black uppercase tracking-wider text-slate-950 bg-yellow-400">
              {lang === 'es' ? 'Posiciones Varonil' : 'Boys Standings'}
            </span>
            <h2 className="font-athletic text-lg sm:text-xl font-black text-[#172554] flex items-center gap-2">
              <Trophy className="w-5 h-5 shrink-0 text-amber-600" aria-hidden="true" />
              {copy.standingsTitle}
            </h2>
          </div>
          <span className="inline-flex items-center gap-1 rounded-md bg-blue-50 border border-blue-200 px-2.5 py-1 text-xs font-extrabold text-[#1e3a8a]">
            <Shield className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            {copy.tiebreakerBadge}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="rounded-xl bg-white border border-slate-200 p-3.5">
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

      {/* 5. OFFICIAL 2026–27 BOYS SCHEDULE + DOUBLEHEADER & GIRLS REFERENCE TABLE */}
      <section
        id="season-schedule-section"
        aria-label={copy.scheduleTitle}
        className="space-y-4 scroll-mt-20"
      >
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-3">
          <div>
            <h2 className="font-athletic text-2xl font-black text-[#172554]">{copy.scheduleTitle}</h2>
            <p className="text-sm text-slate-700">{copy.scheduleSub}</p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => handleDownloadIcs('boys')}
              className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2 rounded-xl font-extrabold text-sm shadow-xs transition-colors bg-amber-500 hover:bg-amber-400 text-slate-950"
            >
              <CalendarPlus className="w-4 h-4 shrink-0" aria-hidden="true" />
              {lang === 'es'
                ? 'Agregar Calendario Varonil (.ics)'
                : 'Add Boys Schedule to Phone Calendar (.ics)'}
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

        {/* Dynamic Filter Bar (Boys: 11/6/2/3 | Girls: 9/5/2/2) */}
        <div
          role="group"
          aria-label="Filter games by location or postseason"
          className="flex flex-wrap gap-2"
        >
          {(
            [
              {
                id: 'all',
                label:
                  lang === 'es'
                    ? `Todos (${filterCounts.all})`
                    : `All Games (${filterCounts.all})`,
              },
              {
                id: 'mv',
                label:
                  lang === 'es'
                    ? `En Gimnasio MV (${filterCounts.mv})`
                    : `At Monte Vista Gym (${filterCounts.mv})`,
              },
              {
                id: 'road',
                label:
                  lang === 'es'
                    ? `Viajes Fuera (${filterCounts.road})`
                    : `True Road Trips (${filterCounts.road})`,
              },
              {
                id: 'post',
                label:
                  lang === 'es'
                    ? `Postemporada (${filterCounts.post})`
                    : `Postseason (${filterCounts.post})`,
              },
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
            const isNext = nextActiveGame?.id === game.id;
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
            const afterBannerTitle =
              lang === 'es' ? game.afterBannerTitleEs : game.afterBannerTitle;
            const afterBannerText = lang === 'es' ? game.afterBannerEs : game.afterBanner;
            const tipoffPrefix = copy.boysTipoffLabel;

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
                        <span className="font-extrabold px-2 py-0.5 rounded text-amber-900 bg-amber-100">
                          {tipoffPrefix} {game.boysTipoff}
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

                {/* Inline Girls Bye Notice Card OR Calendar / Bye-Stretch Traffic Banner */}
                {(filter === 'all' || (game.afterBannerTone === 'sky' && filter === 'mv')) &&
                  afterBannerText && (
                    <div
                      className={`rounded-xl border-2 p-4 flex items-start gap-3 ${
                        game.afterBannerTone === 'sky'
                          ? 'bg-sky-50 border-sky-400'
                          : 'bg-amber-50 border-amber-400'
                      }`}
                    >
                      {game.afterBannerTone === 'sky' ? (
                        <Calendar
                          className="w-5 h-5 text-sky-700 shrink-0 mt-0.5"
                          aria-hidden="true"
                        />
                      ) : (
                        <AlertTriangle
                          className="w-5 h-5 text-amber-800 shrink-0 mt-0.5"
                          aria-hidden="true"
                        />
                      )}
                      <div className="space-y-1">
                        {afterBannerTitle && (
                          <p className="font-athletic text-sm sm:text-base font-black text-[#0c4a6e]">
                            {afterBannerTitle}
                          </p>
                        )}
                        <p className="text-sm font-semibold text-slate-900 leading-relaxed">
                          {afterBannerText}
                        </p>
                      </div>
                    </div>
                  )}
              </React.Fragment>
            );
          })}
        </div>
        {/* COMPACT DOUBLEHEADER ORDER & GIRLS GAME SCHEDULE COMPANION PANEL */}
        <div
          id="doubleheader-girls-schedule"
          className="scroll-mt-24 rounded-2xl bg-sky-50/75 border-2 border-sky-300 p-4 sm:p-5 shadow-xs space-y-3.5"
        >
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-sky-200 pb-3">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-md bg-sky-700 text-white px-2.5 py-0.5 text-[11px] font-black uppercase tracking-wider">
                {lang === 'es'
                  ? 'Referencia de Doble Jornada · Solo Horarios'
                  : 'Doubleheader Reference · Schedule & Times Only'}
              </span>
              <h3 className="font-athletic text-lg sm:text-xl font-black text-[#0c4a6e] mt-1">
                {lang === 'es'
                  ? `Orden de Doble Jornada y Calendario Femenil (Entrenadora ${PROGRAM_INFO.girlsCoach})`
                  : `Doubleheader Order & Girls Game Schedule (Coach ${PROGRAM_INFO.girlsCoach})`}
              </h3>
              <p className="text-xs sm:text-sm text-slate-700 mt-0.5">
                {lang === 'es'
                  ? 'Varonil y Femenil enfrentan a los mismos rivales en 7 jornadas dobles (4:30 PM 1.er juego · 5:30 PM 2.º juego). Nota: el mar 12 de ene es solo Varonil (LCK no tiene equipo femenil).'
                  : 'Girls & Boys play the same opponents on 7 shared doubleheader dates (4:30 PM 1st game · 5:30 PM 2nd game). Note: Tue, Jan 12 is Boys-only (LCK has no girls team).'}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => handleDownloadIcs('girls')}
                className="inline-flex items-center justify-center gap-1.5 min-h-[42px] px-3.5 py-2 rounded-xl bg-sky-700 hover:bg-sky-800 text-white font-extrabold text-xs transition-colors"
              >
                <CalendarPlus className="w-4 h-4 shrink-0" aria-hidden="true" />
                {lang === 'es' ? 'Calendario Femenil (.ics)' : 'Girls Calendar (.ics)'}
              </button>
              <a
                href={`mailto:${PROGRAM_INFO.girlsCoachEmail}`}
                className="inline-flex items-center justify-center gap-1.5 min-h-[42px] px-3.5 py-2 rounded-xl bg-white hover:bg-sky-100 border border-sky-400 text-[#0c4a6e] font-extrabold text-xs transition-colors"
              >
                <Mail className="w-4 h-4 shrink-0" aria-hidden="true" />
                {lang === 'es' ? 'Correo a Ms. Hoover' : 'Email Ms. Hoover'}
              </a>
            </div>
          </div>

          <div className="overflow-x-auto rounded-xl border border-sky-200 bg-white">
            <table className="w-full text-left border-collapse text-xs sm:text-sm">
              <thead>
                <tr className="bg-[#0c4a6e] text-white">
                  <th className="px-3 py-2.5 font-extrabold whitespace-nowrap">
                    {lang === 'es' ? 'Fecha' : 'Date'}
                  </th>
                  <th className="px-3 py-2.5 font-extrabold">
                    {lang === 'es' ? 'Rival y Gimnasio' : 'Opponent & Gym'}
                  </th>
                  <th className="px-3 py-2.5 font-extrabold whitespace-nowrap">
                    {lang === 'es' ? 'Femenil (Ms. Hoover)' : 'Girls Tip-Off'}
                  </th>
                  <th className="px-3 py-2.5 font-extrabold whitespace-nowrap">
                    {lang === 'es' ? 'Varonil (Green/Nair)' : 'Boys Tip-Off'}
                  </th>
                  <th className="px-3 py-2.5 font-extrabold whitespace-nowrap">
                    {lang === 'es' ? 'Orden del Día' : 'Doubleheader Order'}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {doubleheaderRows.map((row) => (
                  <tr
                    key={row.id}
                    className={row.orderTone === 'boysOnly' ? 'bg-amber-50/50' : 'hover:bg-sky-50/40'}
                  >
                    <td className="px-3 py-2.5 font-bold text-[#172554] whitespace-nowrap">
                      {lang === 'es' ? row.dateEs : row.dateEn}
                    </td>
                    <td className="px-3 py-2.5">
                      <p className="font-bold text-slate-900">
                        {lang === 'es' ? row.matchupEs : row.matchupEn}
                      </p>
                      <p className="text-[11px] font-semibold text-slate-600">
                        {row.venueName}
                        {row.isRoad
                          ? lang === 'es'
                            ? ' · Visitante'
                            : ' · Away Road Trip'
                          : !row.isPost
                            ? lang === 'es'
                              ? ' · En Gimnasio MV'
                              : ' · At MV Gym'
                            : ''}
                      </p>
                    </td>
                    <td className="px-3 py-2.5 whitespace-nowrap">
                      <span
                        className={`inline-block rounded-md px-2 py-0.5 text-xs font-extrabold ${
                          row.hasGirlsGame
                            ? 'bg-sky-100 text-sky-950 border border-sky-300'
                            : 'bg-slate-100 text-slate-600 border border-slate-300'
                        }`}
                      >
                        {row.girlsTipoff}
                      </span>
                    </td>
                    <td className="px-3 py-2.5 whitespace-nowrap">
                      <span className="inline-block rounded-md px-2 py-0.5 text-xs font-extrabold bg-amber-100 text-amber-950 border border-amber-300">
                        {row.boysTipoff}
                      </span>
                    </td>
                    <td className="px-3 py-2.5 whitespace-nowrap">
                      <span
                        className={`inline-block rounded-md px-2 py-0.5 text-[11px] font-black uppercase ${
                          row.orderTone === 'girlsFirst'
                            ? 'bg-sky-50 text-sky-900 border border-sky-300'
                            : row.orderTone === 'boysFirst'
                              ? 'bg-blue-50 text-[#172554] border border-blue-300'
                              : row.orderTone === 'boysOnly'
                                ? 'bg-amber-100 text-amber-950 border border-amber-400'
                                : 'bg-slate-900 text-amber-300'
                        }`}
                      >
                        {lang === 'es' ? row.orderEs : row.orderEn}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* 5A. OFFICIAL 2026-27 BOYS TEAM ROSTER POSTERS SHOWCASE */}
      <div id="official-posters-section" className="scroll-mt-24">
        <OfficialRosterPosters
          lang={lang}
          variant="grid"
          onOpenPlayerCards={() => onJumpToTab('cards')}
        />
      </div>

      {/* 5B. PARENT PHOTO & NAME PRIVACY CONTROLS (FERPA OPT-IN / IMMEDIATE OPT-OUT) */}
      <div id="parent-privacy-section" className="scroll-mt-24">
        <ParentPrivacyControls lang={lang} />
      </div>

      {/* 6. INTERACTIVE BLUE DEVILS TEAM PHOTO BOOK (GOOGLE DRIVE + FAMILY PIN) */}
      <div id="team-photobook-section" className="scroll-mt-24">
        <TeamPhotoBook lang={lang} activeTeam={activeTeam} publicState={publicState} />
      </div>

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
              {buildCopyableScheduleText(activeSchedule, lang, 'boys')}
            </pre>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() =>
                  handleCopyAddress(
                    'ics-text',
                    buildCopyableScheduleText(activeSchedule, lang, 'boys')
                  )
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
                  handleCopyAddress(
                    'ics-raw',
                    generateSeasonIcs(activeSchedule, lang, 'boys')
                  )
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
    </div>
  );
};
