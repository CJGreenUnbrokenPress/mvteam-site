import React, { useMemo } from 'react';
import { ArrowRight, Calendar, Clock, Globe, MapPin, Shield } from 'lucide-react';
import {
  ParentLang,
  PROGRAM_INFO,
  ScheduleGame,
  ScheduleTeam,
} from '../data/programData';

interface TeamSplashScreenProps {
  lang: ParentLang;
  onToggleLang: () => void;
  resolvedBoysSchedule: ScheduleGame[];
  resolvedGirlsSchedule: ScheduleGame[];
  onSelectTeam: (team: ScheduleTeam) => void;
}

function getNextUpcomingGame(schedule: ScheduleGame[]): ScheduleGame | undefined {
  const nowMs = Date.now();
  const dated = schedule.filter((g) => Boolean(g.startIso));
  const upcoming = dated.find((g) => new Date(g.startIso!).getTime() + 60 * 60 * 1000 > nowMs);
  return upcoming ?? dated[0];
}

export const TeamSplashScreen: React.FC<TeamSplashScreenProps> = ({
  lang,
  onToggleLang,
  resolvedBoysSchedule,
  resolvedGirlsSchedule,
  onSelectTeam,
}) => {
  const nextBoysGame = useMemo(
    () => getNextUpcomingGame(resolvedBoysSchedule),
    [resolvedBoysSchedule]
  );
  const nextGirlsGame = useMemo(
    () => getNextUpcomingGame(resolvedGirlsSchedule),
    [resolvedGirlsSchedule]
  );

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-950 via-[#0c1a3a] to-slate-950 text-white flex flex-col">
      {/* Top Bar with Language Toggle */}
      <header className="w-full max-w-5xl mx-auto px-4 pt-4 sm:pt-6 flex items-center justify-between gap-3">
        <span className="inline-flex items-center gap-1.5 rounded-md bg-white/10 border border-white/15 px-3 py-1.5 text-xs font-extrabold uppercase tracking-wider text-blue-100">
          <Shield className="w-3.5 h-3.5 text-amber-300 shrink-0" aria-hidden="true" />
          {lang === 'es' ? PROGRAM_INFO.districtEs : PROGRAM_INFO.district}
        </span>

        <button
          type="button"
          onClick={onToggleLang}
          aria-label={lang === 'en' ? 'Cambiar a Español' : 'Switch to English'}
          className="inline-flex items-center gap-1.5 min-h-[42px] px-3.5 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 border border-amber-300/60 text-xs sm:text-sm font-extrabold text-amber-300 transition-colors"
        >
          <Globe className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>{lang === 'en' ? 'EN | Español' : 'Español | EN'}</span>
        </button>
      </header>

      {/* Main Arena Selector */}
      <main className="flex-1 w-full max-w-5xl mx-auto px-4 py-6 sm:py-10 flex flex-col justify-center space-y-7 sm:space-y-8">
        {/* School Crest & Headline */}
        <div className="text-center space-y-3">
          <div className="mx-auto w-20 h-24 sm:w-24 sm:h-28 rounded-2xl bg-white border-2 border-amber-400 p-2 shadow-[0_0_32px_rgba(250,204,21,0.22)] flex items-center justify-center">
            <img
              src={PROGRAM_INFO.mascotLogoUrl}
              alt="Monte Vista Elementary School Blue Devils mascot"
              className="w-full h-full object-contain"
            />
          </div>
          <div className="space-y-1">
            <p className="font-athletic text-xs sm:text-sm font-black uppercase tracking-[0.18em] text-amber-300">
              {lang === 'es'
                ? 'TEMPORADA DE BÁSQUETBOL 2026–27 · MVTEAM.WIN'
                : '2026–27 BASKETBALL PROGRAM HUB · MVTEAM.WIN'}
            </p>
            <h1 className="font-athletic text-3xl sm:text-4xl md:text-5xl font-black tracking-tight text-white leading-tight">
              {lang === 'es' ? PROGRAM_INFO.schoolEs : PROGRAM_INFO.school}
            </h1>
            <p className="text-sm sm:text-base text-blue-100 max-w-2xl mx-auto">
              {lang === 'es'
                ? 'Selecciona tu equipo para ver horarios, avisos en vivo, reglas CSD, fotos del equipo y contacto del entrenador.'
                : 'Choose your team hub to view live game alerts, schedules, CSD rules, team photos, and direct coach contact.'}
            </p>
          </div>
        </div>

        {/* Two Side-by-Side Team Hub Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6">
          {/* LEFT / TOP: BOYS BASKETBALL (BRIGHT YELLOW RIM) */}
          <div className="rounded-2xl bg-slate-900/95 border-[3px] border-yellow-400 shadow-[0_0_28px_rgba(250,204,21,0.3)] p-5 sm:p-6 flex flex-col justify-between gap-5">
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center rounded-lg bg-yellow-400 text-slate-950 px-3 py-1 text-xs font-black uppercase tracking-wider">
                  {lang === 'es'
                    ? 'BÁSQUETBOL VARONIL (GRADOS 6–8)'
                    : 'BOYS BASKETBALL (GRADES 6–8)'}
                </span>
                <span className="text-xs font-extrabold uppercase tracking-wider text-yellow-200">
                  {lang === 'es' ? '8 Juegos + Playoffs' : '8 Games + Playoffs'}
                </span>
              </div>

              <div>
                <h2 className="font-athletic text-2xl sm:text-3xl font-black text-white leading-tight">
                  {lang === 'es' ? 'Centro Varonil Blue Devils' : 'Boys Basketball Hub'}
                </h2>
                <div className="mt-1.5 space-y-0.5 text-sm font-bold text-yellow-200">
                  <p>
                    {lang === 'es'
                      ? `Co-Entrenador: ${PROGRAM_INFO.headCoach} · Salón C105`
                      : `Co-Coach: ${PROGRAM_INFO.headCoach} · Room C105`}
                  </p>
                  <p>
                    {lang === 'es'
                      ? `Co-Entrenador: ${PROGRAM_INFO.coCoach}`
                      : `Co-Coach: ${PROGRAM_INFO.coCoach}`}
                  </p>
                </div>
                <p className="text-xs sm:text-sm text-slate-300 mt-1.5">
                  {lang === 'es' ? PROGRAM_INFO.boysTaglineEs : PROGRAM_INFO.boysTaglineEn}
                </p>
              </div>

              {nextBoysGame && (
                <div className="rounded-xl bg-slate-950/90 border border-yellow-400/35 p-3.5 space-y-1.5">
                  <p className="text-[11px] font-extrabold uppercase tracking-wider text-yellow-300">
                    {lang === 'es' ? 'Próximo Partido Varonil' : 'Next Boys Game'}
                  </p>
                  <p className="font-athletic text-base sm:text-lg font-black text-white leading-snug">
                    {lang === 'es' ? nextBoysGame.matchupEs : nextBoysGame.matchup}
                  </p>
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-bold text-slate-300">
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5 text-yellow-300" aria-hidden="true" />
                      {lang === 'es' ? nextBoysGame.dateLabelEs : nextBoysGame.dateLabel}
                    </span>
                    <span className="inline-flex items-center gap-1 text-yellow-200">
                      <Clock className="w-3.5 h-3.5 text-yellow-300" aria-hidden="true" />
                      {nextBoysGame.boysTipoff} MST
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 inline-flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" aria-hidden="true" />
                    {nextBoysGame.venueName}
                  </p>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => onSelectTeam('boys')}
              className="w-full min-h-[54px] px-5 py-3 rounded-xl bg-yellow-400 hover:bg-yellow-300 active:scale-[0.99] text-slate-950 font-athletic text-base sm:text-lg font-black uppercase tracking-wide flex items-center justify-center gap-2 shadow-md transition-all"
            >
              <span>
                {lang === 'es' ? 'Entrar al Centro Varonil' : 'Enter Boys Team Hub'}
              </span>
              <ArrowRight className="w-5 h-5 shrink-0" aria-hidden="true" />
            </button>
          </div>

          {/* RIGHT / BOTTOM: GIRLS BASKETBALL (BRIGHT BLUE RIM) */}
          <div className="rounded-2xl bg-slate-900/95 border-[3px] border-sky-400 shadow-[0_0_28px_rgba(56,189,248,0.32)] p-5 sm:p-6 flex flex-col justify-between gap-5">
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center rounded-lg bg-sky-400 text-slate-950 px-3 py-1 text-xs font-black uppercase tracking-wider">
                  {lang === 'es'
                    ? 'BÁSQUETBOL FEMENIL (GRADOS 6–8)'
                    : 'GIRLS BASKETBALL (GRADES 6–8)'}
                </span>
                <span className="text-xs font-extrabold uppercase tracking-wider text-sky-200">
                  {lang === 'es' ? '7 Juegos + Playoffs' : '7 Games + Playoffs'}
                </span>
              </div>

              <div>
                <h2 className="font-athletic text-2xl sm:text-3xl font-black text-white leading-tight">
                  {lang === 'es' ? 'Centro Femenil Blue Devils' : 'Girls Basketball Hub'}
                </h2>
                <p className="text-sm sm:text-base font-bold text-sky-200 mt-1">
                  {lang === 'es'
                    ? `Entrenadora: ${PROGRAM_INFO.girlsCoach}`
                    : `Head Coach: ${PROGRAM_INFO.girlsCoach}`}
                </p>
                <p className="text-xs sm:text-sm text-slate-300 mt-1">
                  {lang === 'es'
                    ? '5 de 7 juegos en Monte Vista · Reglas CSD 28.5" · Hoja de Elegibilidad y Fotos'
                    : '5 of 7 regular-season games at Monte Vista · Official 28.5" CSD Rules · Photos'}
                </p>
              </div>

              {nextGirlsGame && (
                <div className="rounded-xl bg-slate-950/90 border border-sky-400/35 p-3.5 space-y-1.5">
                  <p className="text-[11px] font-extrabold uppercase tracking-wider text-sky-300">
                    {lang === 'es' ? 'Próximo Partido Femenil' : 'Next Girls Game'}
                  </p>
                  <p className="font-athletic text-base sm:text-lg font-black text-white leading-snug">
                    {lang === 'es' ? nextGirlsGame.matchupEs : nextGirlsGame.matchup}
                  </p>
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-bold text-slate-300">
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5 text-sky-300" aria-hidden="true" />
                      {lang === 'es' ? nextGirlsGame.dateLabelEs : nextGirlsGame.dateLabel}
                    </span>
                    <span className="inline-flex items-center gap-1 text-sky-200">
                      <Clock className="w-3.5 h-3.5 text-sky-300" aria-hidden="true" />
                      {nextGirlsGame.boysTipoff} MST
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 inline-flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" aria-hidden="true" />
                    {nextGirlsGame.venueName}
                  </p>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => onSelectTeam('girls')}
              className="w-full min-h-[54px] px-5 py-3 rounded-xl bg-sky-400 hover:bg-sky-300 active:scale-[0.99] text-slate-950 font-athletic text-base sm:text-lg font-black uppercase tracking-wide flex items-center justify-center gap-2 shadow-md transition-all"
            >
              <span>
                {lang === 'es' ? 'Entrar al Centro Femenil' : 'Enter Girls Team Hub'}
              </span>
              <ArrowRight className="w-5 h-5 shrink-0" aria-hidden="true" />
            </button>
          </div>
        </div>
      </main>

      <footer className="w-full max-w-5xl mx-auto px-4 pb-6 text-center text-xs text-slate-400">
        {PROGRAM_INFO.schoolAddress} · {PROGRAM_INFO.domain} ·{' '}
        {lang === 'es'
          ? 'Puedes cambiar entre Varonil y Femenil en cualquier momento desde la barra superior.'
          : 'Switch between Boys & Girls hubs anytime from the top navigation bar.'}
      </footer>
    </div>
  );
};
