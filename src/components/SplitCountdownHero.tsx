import React, { useEffect, useMemo, useState } from 'react';
import { AlertTriangle, Calendar, Clock, MapPin, Radio, Trophy } from 'lucide-react';
import { ParentLang, PublicProgramState, ScheduleTeam } from '../data/programData';

export interface TeamCountdownGame {
  id: string;
  startIso: string;
  matchupEn: string;
  matchupEs: string;
  dateEn: string;
  dateEs: string;
  tipoffEn: string;
  tipoffEs: string;
  venuePillEn: string;
  venuePillEs: string;
  venueType: 'home' | 'away' | 'post';
  isGame1Pending?: boolean;
  specialNoteEn?: string;
  specialNoteEs?: string;
}

const LIVE_WINDOW_MS = 60 * 60 * 1000; // 60 minutes after tip-off

function pad2(n: number): string {
  return String(Math.max(0, Math.floor(n))).padStart(2, '0');
}

function getTickParts(targetMs: number, nowMs: number) {
  const diff = Math.max(0, targetMs - nowMs);
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const mins = Math.floor((diff / (1000 * 60)) % 60);
  const secs = Math.floor((diff / 1000) % 60);
  return { days, hours, mins, secs };
}

function buildTeamSchedules(game1Date: '2027-01-05' | '2027-01-07', game1Confirmed: boolean): {
  boys: TeamCountdownGame[];
  girls: TeamCountdownGame[];
} {
  const isJan7 = game1Date === '2027-01-07';
  const g1DateEn = isJan7 ? 'Thu, Jan 7, 2027' : 'Tue, Jan 5, 2027';
  const g1DateEs = isJan7 ? 'Jue, 7 de ene de 2027' : 'Mar, 5 de ene de 2027';
  const pendingFlag = !game1Confirmed;

  const boys: TeamCountdownGame[] = [
    {
      id: 'boys-g1',
      startIso: `${game1Date}T17:30:00-07:00`,
      matchupEn: 'Gateway (GW) @ Monte Vista',
      matchupEs: 'Gateway (GW) en Monte Vista',
      dateEn: g1DateEn,
      dateEs: g1DateEs,
      tipoffEn: '5:30 PM MST',
      tipoffEs: '5:30 PM MST',
      venuePillEn: 'At Monte Vista Gym',
      venuePillEs: 'En Gimnasio Monte Vista',
      venueType: 'home',
      isGame1Pending: pendingFlag,
    },
    {
      id: 'boys-g2',
      startIso: '2027-01-12T16:30:00-07:00',
      matchupEn: 'Larry C. Kennedy (LCK) @ Monte Vista',
      matchupEs: 'Larry C. Kennedy (LCK) en Monte Vista',
      dateEn: 'Tue, Jan 12, 2027',
      dateEs: 'Mar, 12 de ene de 2027',
      tipoffEn: '4:30 PM MST',
      tipoffEs: '4:30 PM MST',
      venuePillEn: 'At Monte Vista Gym',
      venuePillEs: 'En Gimnasio Monte Vista',
      venueType: 'home',
    },
    {
      id: 'boys-g3',
      startIso: '2027-01-19T17:30:00-07:00',
      matchupEn: 'Monte Vista @ Machan (MA)',
      matchupEs: 'Monte Vista vs. Machan (MA)',
      dateEn: 'Tue, Jan 19, 2027',
      dateEs: 'Mar, 19 de ene de 2027',
      tipoffEn: '5:30 PM MST',
      tipoffEs: '5:30 PM MST',
      venuePillEn: 'At Monte Vista Gym',
      venuePillEs: 'En Gimnasio Monte Vista',
      venueType: 'home',
    },
    {
      id: 'boys-g4',
      startIso: '2027-01-21T16:30:00-07:00',
      matchupEn: 'Iron Mountain (IMA) @ Monte Vista',
      matchupEs: 'Iron Mountain (IMA) en Monte Vista',
      dateEn: 'Thu, Jan 21, 2027',
      dateEs: 'Jue, 21 de ene de 2027',
      tipoffEn: '4:30 PM MST',
      tipoffEs: '4:30 PM MST',
      venuePillEn: 'At Monte Vista Gym',
      venuePillEs: 'En Gimnasio Monte Vista',
      venueType: 'home',
    },
    {
      id: 'boys-g5',
      startIso: '2027-01-26T16:30:00-07:00',
      matchupEn: 'Monte Vista @ Biltmore Prep (BPA)',
      matchupEs: 'Monte Vista en Biltmore Prep (BPA)',
      dateEn: 'Tue, Jan 26, 2027',
      dateEs: 'Mar, 26 de ene de 2027',
      tipoffEn: '4:30 PM MST',
      tipoffEs: '4:30 PM MST',
      venuePillEn: 'Away @ BPA · 4601 N. 34th St.',
      venuePillEs: 'Visitante @ BPA · 4601 N. 34th St.',
      venueType: 'away',
    },
    {
      id: 'boys-g6',
      startIso: '2027-01-28T17:30:00-07:00',
      matchupEn: 'Monte Vista @ Excelencia (EX)',
      matchupEs: 'Monte Vista vs. Excelencia (EX)',
      dateEn: 'Thu, Jan 28, 2027',
      dateEs: 'Jue, 28 de ene de 2027',
      tipoffEn: '5:30 PM MST',
      tipoffEs: '5:30 PM MST',
      venuePillEn: 'Away @ TCA · 2802 E. McDowell Rd.',
      venuePillEs: 'Visitante @ TCA · 2802 E. McDowell Rd.',
      venueType: 'away',
    },
    {
      id: 'boys-g7',
      startIso: '2027-02-18T17:30:00-07:00',
      matchupEn: 'The Creighton Academy (TCA) @ Monte Vista',
      matchupEs: 'The Creighton Academy (TCA) en Monte Vista',
      dateEn: 'Thu, Feb 18, 2027',
      dateEs: 'Jue, 18 de feb de 2027',
      tipoffEn: '5:30 PM MST',
      tipoffEs: '5:30 PM MST',
      venuePillEn: 'At Monte Vista Gym',
      venuePillEs: 'En Gimnasio Monte Vista',
      venueType: 'home',
    },
    {
      id: 'boys-g8',
      startIso: '2027-02-22T16:30:00-07:00',
      matchupEn: 'Monte Vista @ Loma Linda (LL)',
      matchupEs: 'Monte Vista vs. Loma Linda (LL)',
      dateEn: 'Mon, Feb 22, 2027',
      dateEs: 'Lun, 22 de feb de 2027',
      tipoffEn: '4:30 PM MST',
      tipoffEs: '4:30 PM MST',
      venuePillEn: 'At Monte Vista Gym',
      venuePillEs: 'En Gimnasio Monte Vista',
      venueType: 'home',
    },
    {
      id: 'boys-p1',
      startIso: '2027-02-23T16:30:00-07:00',
      matchupEn: 'CSD Playoff Semifinals',
      matchupEs: 'Semifinales Playoffs CSD',
      dateEn: 'Tue, Feb 23, 2027',
      dateEs: 'Mar, 23 de feb de 2027',
      tipoffEn: '4:30 PM MST Window',
      tipoffEs: 'Ventana 4:30 PM MST',
      venuePillEn: 'Higher Seed’s Gym',
      venuePillEs: 'Gimnasio del Mejor Sembrado',
      venueType: 'post',
    },
    {
      id: 'boys-p2',
      startIso: '2027-02-25T16:30:00-07:00',
      matchupEn: 'CSD Boys Championship',
      matchupEs: 'Campeonato Varonil CSD',
      dateEn: 'Thu, Feb 25, 2027',
      dateEs: 'Jue, 25 de feb de 2027',
      tipoffEn: '4:30 PM MST Window',
      tipoffEs: 'Ventana 4:30 PM MST',
      venuePillEn: 'CSD Championship Site',
      venuePillEs: 'Sede del Campeonato CSD',
      venueType: 'post',
    },
  ];

  // Girls schedule — NO GAME on Tue Jan 12 (LCK has no girls team)
  const girls: TeamCountdownGame[] = [
    {
      id: 'girls-g1',
      startIso: `${game1Date}T16:30:00-07:00`,
      matchupEn: 'Gateway (GW) @ Monte Vista',
      matchupEs: 'Gateway (GW) en Monte Vista',
      dateEn: g1DateEn,
      dateEs: g1DateEs,
      tipoffEn: '4:30 PM MST',
      tipoffEs: '4:30 PM MST',
      venuePillEn: 'At Monte Vista Gym',
      venuePillEs: 'En Gimnasio Monte Vista',
      venueType: 'home',
      isGame1Pending: pendingFlag,
    },
    {
      id: 'girls-g3',
      startIso: '2027-01-19T16:30:00-07:00',
      matchupEn: 'Monte Vista @ Machan (MA)',
      matchupEs: 'Monte Vista vs. Machan (MA)',
      dateEn: 'Tue, Jan 19, 2027',
      dateEs: 'Mar, 19 de ene de 2027',
      tipoffEn: '4:30 PM MST',
      tipoffEs: '4:30 PM MST',
      venuePillEn: 'At Monte Vista Gym',
      venuePillEs: 'En Gimnasio Monte Vista',
      venueType: 'home',
      specialNoteEn: 'Bye on Tue 1/12 — LCK has no girls team',
      specialNoteEs: 'Descanso mar 12 ene — LCK no tiene equipo femenil',
    },
    {
      id: 'girls-g4',
      startIso: '2027-01-21T17:30:00-07:00',
      matchupEn: 'Iron Mountain (IMA) @ Monte Vista',
      matchupEs: 'Iron Mountain (IMA) en Monte Vista',
      dateEn: 'Thu, Jan 21, 2027',
      dateEs: 'Jue, 21 de ene de 2027',
      tipoffEn: '5:30 PM MST',
      tipoffEs: '5:30 PM MST',
      venuePillEn: 'At Monte Vista Gym',
      venuePillEs: 'En Gimnasio Monte Vista',
      venueType: 'home',
    },
    {
      id: 'girls-g5',
      startIso: '2027-01-26T17:30:00-07:00',
      matchupEn: 'Monte Vista @ Biltmore Prep (BPA)',
      matchupEs: 'Monte Vista en Biltmore Prep (BPA)',
      dateEn: 'Tue, Jan 26, 2027',
      dateEs: 'Mar, 26 de ene de 2027',
      tipoffEn: '5:30 PM MST',
      tipoffEs: '5:30 PM MST',
      venuePillEn: 'Away @ BPA · 4601 N. 34th St.',
      venuePillEs: 'Visitante @ BPA · 4601 N. 34th St.',
      venueType: 'away',
    },
    {
      id: 'girls-g6',
      startIso: '2027-01-28T16:30:00-07:00',
      matchupEn: 'Monte Vista @ Excelencia (EX)',
      matchupEs: 'Monte Vista vs. Excelencia (EX)',
      dateEn: 'Thu, Jan 28, 2027',
      dateEs: 'Jue, 28 de ene de 2027',
      tipoffEn: '4:30 PM MST',
      tipoffEs: '4:30 PM MST',
      venuePillEn: 'Away @ TCA · 2802 E. McDowell Rd.',
      venuePillEs: 'Visitante @ TCA · 2802 E. McDowell Rd.',
      venueType: 'away',
    },
    {
      id: 'girls-g7',
      startIso: '2027-02-18T16:30:00-07:00',
      matchupEn: 'The Creighton Academy (TCA) @ Monte Vista',
      matchupEs: 'The Creighton Academy (TCA) en Monte Vista',
      dateEn: 'Thu, Feb 18, 2027',
      dateEs: 'Jue, 18 de feb de 2027',
      tipoffEn: '4:30 PM MST',
      tipoffEs: '4:30 PM MST',
      venuePillEn: 'At Monte Vista Gym',
      venuePillEs: 'En Gimnasio Monte Vista',
      venueType: 'home',
    },
    {
      id: 'girls-g8',
      startIso: '2027-02-22T17:30:00-07:00',
      matchupEn: 'Monte Vista @ Loma Linda (LL)',
      matchupEs: 'Monte Vista vs. Loma Linda (LL)',
      dateEn: 'Mon, Feb 22, 2027',
      dateEs: 'Lun, 22 de feb de 2027',
      tipoffEn: '5:30 PM MST',
      tipoffEs: '5:30 PM MST',
      venuePillEn: 'At Monte Vista Gym',
      venuePillEs: 'En Gimnasio Monte Vista',
      venueType: 'home',
    },
    {
      id: 'girls-p1',
      startIso: '2027-02-23T16:30:00-07:00',
      matchupEn: 'CSD Playoff Semifinals',
      matchupEs: 'Semifinales Playoffs CSD',
      dateEn: 'Tue, Feb 23, 2027',
      dateEs: 'Mar, 23 de feb de 2027',
      tipoffEn: '4:30 PM MST Window',
      tipoffEs: 'Ventana 4:30 PM MST',
      venuePillEn: 'Higher Seed’s Gym',
      venuePillEs: 'Gimnasio del Mejor Sembrado',
      venueType: 'post',
    },
    {
      id: 'girls-p2',
      startIso: '2027-02-25T16:30:00-07:00',
      matchupEn: 'CSD Girls Championship',
      matchupEs: 'Campeonato Femenil CSD',
      dateEn: 'Thu, Feb 25, 2027',
      dateEs: 'Jue, 25 de feb de 2027',
      tipoffEn: '4:30 PM MST Window',
      tipoffEs: 'Ventana 4:30 PM MST',
      venuePillEn: 'CSD Championship Site',
      venuePillEs: 'Sede del Campeonato CSD',
      venueType: 'post',
    },
  ];

  return { boys, girls };
}

function resolveActiveGame(schedule: TeamCountdownGame[], nowMs: number) {
  for (const game of schedule) {
    const tipOffMs = new Date(game.startIso).getTime();
    if (nowMs < tipOffMs + LIVE_WINDOW_MS) {
      const isLive = nowMs >= tipOffMs;
      return { game, tipOffMs, isLive, seasonComplete: false };
    }
  }
  const lastGame = schedule[schedule.length - 1];
  return {
    game: lastGame,
    tipOffMs: new Date(lastGame.startIso).getTime(),
    isLive: false,
    seasonComplete: true,
  };
}

interface ScoreboardSideCardProps {
  variant: ScheduleTeam;
  lang: ParentLang;
  schedule: TeamCountdownGame[];
  nowMs: number;
  isActiveHub: boolean;
  onSelect?: () => void;
}

const ScoreboardSideCard: React.FC<ScoreboardSideCardProps> = ({
  variant,
  lang,
  schedule,
  nowMs,
  isActiveHub,
  onSelect,
}) => {
  const isBoys = variant === 'boys';
  const active = resolveActiveGame(schedule, nowMs);
  const { game, tipOffMs, isLive, seasonComplete } = active;
  const ticks = getTickParts(tipOffMs, nowMs);

  const unitLabels =
    lang === 'es'
      ? [
          { value: pad2(ticks.days), label: 'DÍAS' },
          { value: pad2(ticks.hours), label: 'HRS' },
          { value: pad2(ticks.mins), label: 'MIN' },
          { value: pad2(ticks.secs), label: 'SEG' },
        ]
      : [
          { value: pad2(ticks.days), label: 'DAYS' },
          { value: pad2(ticks.hours), label: 'HRS' },
          { value: pad2(ticks.mins), label: 'MIN' },
          { value: pad2(ticks.secs), label: 'SEC' },
        ];

  const cardShellClass = isBoys
    ? 'w-full text-left border-[3px] border-yellow-400 ring-2 ring-yellow-300/40 shadow-[0_0_24px_rgba(250,204,21,0.28)] rounded-2xl bg-slate-900/95 p-4 sm:p-5 flex flex-col justify-between gap-4 transition-transform hover:scale-[1.008] focus:outline-none focus-visible:ring-4 focus-visible:ring-yellow-300 cursor-pointer'
    : 'w-full text-left border-[3px] border-sky-400 ring-2 ring-sky-300/40 shadow-[0_0_24px_rgba(56,189,248,0.32)] rounded-2xl bg-slate-900/95 p-4 sm:p-5 flex flex-col justify-between gap-4 transition-transform hover:scale-[1.008] focus:outline-none focus-visible:ring-4 focus-visible:ring-sky-300 cursor-pointer';

  const headerBadgeClass = isBoys
    ? 'inline-flex items-center gap-1.5 rounded-lg bg-yellow-400 text-slate-950 px-2.5 py-1 text-xs font-black uppercase tracking-wider shadow-xs'
    : 'inline-flex items-center gap-1.5 rounded-lg bg-sky-400 text-slate-950 px-2.5 py-1 text-xs font-black uppercase tracking-wider shadow-xs';

  const numeralClass = isBoys
    ? 'text-yellow-300 font-mono tabular-nums text-2xl sm:text-3xl font-black tracking-tight leading-none'
    : 'text-sky-300 font-mono tabular-nums text-2xl sm:text-3xl font-black tracking-tight leading-none';

  const tileBorderClass = isBoys
    ? 'rounded-xl bg-slate-950/90 border border-yellow-400/35 px-2 py-2.5 text-center shadow-inner'
    : 'rounded-xl bg-slate-950/90 border border-sky-400/35 px-2 py-2.5 text-center shadow-inner';

  const tipoffBadgeClass = isBoys
    ? 'inline-flex items-center gap-1.5 rounded-lg bg-yellow-400/15 border border-yellow-400/50 px-2.5 py-1 text-xs sm:text-sm font-extrabold text-yellow-200'
    : 'inline-flex items-center gap-1.5 rounded-lg bg-sky-400/15 border border-sky-400/50 px-2.5 py-1 text-xs sm:text-sm font-extrabold text-sky-200';

  const venuePillClass =
    game.venueType === 'away'
      ? 'inline-flex items-center gap-1.5 rounded-lg bg-amber-500/20 border border-amber-400/60 px-2.5 py-1 text-xs font-extrabold text-amber-200'
      : game.venueType === 'post'
        ? 'inline-flex items-center gap-1.5 rounded-lg bg-emerald-500/20 border border-emerald-400/60 px-2.5 py-1 text-xs font-extrabold text-emerald-200'
        : isBoys
          ? 'inline-flex items-center gap-1.5 rounded-lg bg-slate-800 border border-yellow-400/30 px-2.5 py-1 text-xs font-bold text-slate-100'
          : 'inline-flex items-center gap-1.5 rounded-lg bg-slate-800 border border-sky-400/30 px-2.5 py-1 text-xs font-bold text-slate-100';

  const teamBadgeText = isBoys
    ? lang === 'es'
      ? 'BÁSQUETBOL VARONIL (6–8)'
      : 'BOYS BASKETBALL (6–8)'
    : lang === 'es'
      ? 'BÁSQUETBOL FEMENIL'
      : 'GIRLS BASKETBALL';

  const coachLine = isBoys
    ? lang === 'es'
      ? 'Entrenador Mr. Cameron Green'
      : 'Coach Mr. Cameron Green'
    : lang === 'es'
      ? 'Entrenadora Ms. Savana Hoover'
      : 'Coach Ms. Savana Hoover';

  return (
    <button
      type="button"
      onClick={onSelect}
      aria-pressed={isActiveHub}
      className={cardShellClass}
    >
      {/* Top Badge Row */}
      <div className="flex flex-wrap items-center justify-between gap-2 w-full">
        <div className="flex flex-wrap items-center gap-2">
          <span className={headerBadgeClass}>{teamBadgeText}</span>
          <span className="text-xs font-semibold text-slate-300">{coachLine}</span>
        </div>

        <div className="flex items-center gap-1.5">
          {isActiveHub && (
            <span
              className={`inline-flex items-center rounded-md px-2 py-0.5 text-[11px] font-black uppercase tracking-wider border ${
                isBoys
                  ? 'bg-yellow-400/20 border-yellow-300 text-yellow-200'
                  : 'bg-sky-400/20 border-sky-300 text-sky-200'
              }`}
            >
              {lang === 'es' ? 'HUB ACTIVO ✓' : 'ACTIVE HUB ✓'}
            </span>
          )}
          {isLive && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-red-600 border border-red-400 px-2.5 py-1 text-[11px] font-black uppercase tracking-wider text-white animate-pulse shadow-md">
              <Radio className="w-3.5 h-3.5" aria-hidden="true" />
              {lang === 'es' ? '¡JUEGO EN VIVO!' : 'GAME LIVE NOW!'}
            </span>
          )}
        </div>
      </div>

      {/* Live Digital Countdown Tiles (DD : HH : MM : SS) */}
      {seasonComplete ? (
        <div className="w-full rounded-xl bg-slate-950/90 border border-slate-700 px-4 py-4 text-center">
          <p className="inline-flex items-center gap-2 font-athletic text-lg font-black text-amber-300">
            <Trophy className="w-5 h-5" aria-hidden="true" />
            {lang === 'es'
              ? 'Temporada 2026–27 Completa · ¡Vamos Blue Devils!'
              : '2026–27 Season Complete · Go Blue Devils!'}
          </p>
        </div>
      ) : (
        <div
          aria-label={
            isBoys
              ? lang === 'es'
                ? 'Reloj regresivo equipo varonil'
                : 'Boys next game countdown'
              : lang === 'es'
                ? 'Reloj regresivo equipo femenil'
                : 'Girls next game countdown'
          }
          className="w-full grid grid-cols-4 gap-2 sm:gap-2.5"
        >
          {unitLabels.map((unit) => (
            <div key={unit.label} className={tileBorderClass}>
              <div className={numeralClass}>{isLive ? '00' : unit.value}</div>
              <div className="mt-1 text-[10px] sm:text-[11px] font-extrabold tracking-widest text-slate-400 uppercase">
                {unit.label}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Matchup, Date, Tip-Off & Venue Pill */}
      <div className="w-full space-y-2 pt-1 border-t border-slate-800">
        <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
          <h2 className="font-athletic text-lg sm:text-xl font-black text-white leading-snug">
            {lang === 'es' ? game.matchupEs : game.matchupEn}
          </h2>
          <span className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-slate-300 shrink-0">
            <Calendar className="w-3.5 h-3.5 text-slate-400 shrink-0" aria-hidden="true" />
            {lang === 'es' ? game.dateEs : game.dateEn}
          </span>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className={tipoffBadgeClass}>
              <Clock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              {lang === 'es' ? game.tipoffEs : game.tipoffEn}
            </span>
            <span className={venuePillClass}>
              <MapPin className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              {lang === 'es' ? game.venuePillEs : game.venuePillEn}
            </span>
          </div>

          {onSelect && (
            <span
              className={`text-[11px] font-extrabold uppercase tracking-wider ${
                isActiveHub
                  ? isBoys
                    ? 'text-yellow-300'
                    : 'text-sky-300'
                  : 'text-slate-400'
              }`}
            >
              {isActiveHub
                ? lang === 'es'
                  ? 'HUB ACTIVO ✓'
                  : 'ACTIVE HUB ✓'
                : isBoys
                  ? lang === 'es'
                    ? 'Cambiar al Centro Varonil →'
                    : 'Switch to Boys Hub →'
                  : lang === 'es'
                    ? 'Cambiar al Centro Femenil →'
                    : 'Switch to Girls Hub →'}
            </span>
          )}
        </div>

        {game.isGame1Pending && (
          <p className="inline-flex items-center gap-1.5 rounded-lg bg-amber-400/15 border border-amber-400/50 px-2.5 py-1 text-[11px] font-extrabold text-amber-200">
            <AlertTriangle className="w-3.5 h-3.5 shrink-0 text-amber-300" aria-hidden="true" />
            {lang === 'es'
              ? 'Fecha de Apertura pendiente de confirmación AD (5 vs. 7 ene)'
              : 'Opening Night pending final AD confirmation (Jan 5 vs. Jan 7)'}
          </p>
        )}

        {(game.specialNoteEn || game.specialNoteEs) && (
          <p className="rounded-lg bg-sky-500/15 border border-sky-400/40 px-2.5 py-1.5 text-xs font-bold text-sky-200">
            {lang === 'es' ? game.specialNoteEs : game.specialNoteEn}
          </p>
        )}
      </div>
    </button>
  );
};

interface SplitCountdownHeroProps {
  lang: ParentLang;
  publicState: PublicProgramState;
  activeTeam?: ScheduleTeam;
  onSelectHubTeam?: (team: ScheduleTeam) => void;
}

export const SplitCountdownHero: React.FC<SplitCountdownHeroProps> = ({
  lang,
  publicState,
  activeTeam = 'boys',
  onSelectHubTeam,
}) => {
  const [nowMs, setNowMs] = useState<number>(() => Date.now());

  useEffect(() => {
    const id = window.setInterval(() => setNowMs(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const schedules = useMemo(
    () => buildTeamSchedules(publicState.game1Date, publicState.game1Confirmed),
    [publicState.game1Date, publicState.game1Confirmed]
  );

  return (
    <section
      aria-label={
        lang === 'es'
          ? 'Cuenta Regresiva al Próximo Juego Varonil y Femenil'
          : 'Countdown to Next Game for Boys and Girls Basketball'
      }
      className="w-full rounded-2xl bg-gradient-to-b from-slate-950 via-[#0c1a3a] to-slate-950 border-2 border-slate-800 p-4 sm:p-5 shadow-xl space-y-4"
    >
      {/* Centered Arena Scoreboard Header Bar */}
      <div className="flex items-center justify-center gap-3 text-center border-b border-white/10 pb-3">
        <span className="hidden sm:inline-block h-1 w-8 rounded-full bg-yellow-400" aria-hidden="true" />
        <p className="font-athletic text-xs sm:text-sm md:text-base font-black uppercase tracking-[0.14em] text-white">
          {lang === 'es'
            ? 'CUENTA REGRESIVA AL PRÓXIMO JUEGO · MONTE VISTA BLUE DEVILS'
            : 'COUNTDOWN TO NEXT GAME · MONTE VISTA BLUE DEVILS'}
        </p>
        <span className="hidden sm:inline-block h-1 w-8 rounded-full bg-sky-400" aria-hidden="true" />
      </div>

      {/* Split 2-Column Boys (Bright Yellow Rim) & Girls (Bright Blue Rim) Scoreboard */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <ScoreboardSideCard
          variant="boys"
          lang={lang}
          schedule={schedules.boys}
          nowMs={nowMs}
          isActiveHub={activeTeam === 'boys'}
          onSelect={onSelectHubTeam ? () => onSelectHubTeam('boys') : undefined}
        />
        <ScoreboardSideCard
          variant="girls"
          lang={lang}
          schedule={schedules.girls}
          nowMs={nowMs}
          isActiveHub={activeTeam === 'girls'}
          onSelect={onSelectHubTeam ? () => onSelectHubTeam('girls') : undefined}
        />
      </div>
    </section>
  );
};
