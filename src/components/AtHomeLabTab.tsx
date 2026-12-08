import { useEffect, useState } from 'react';
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Home,
  Pause,
  Play,
  RotateCcw,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { HOME_DRILLS, Lang, UI } from '../data/teamData';
import { playWhistleBeep, safeGetStorage, safeSetStorage } from '../utils/helpers';

interface Props {
  lang: Lang;
}

export function AtHomeLabTab({ lang }: Props) {
  const t = UI[lang];
  const [drillIdx, setDrillIdx] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(HOME_DRILLS[0].durationSec);
  const [running, setRunning] = useState(false);
  const [soundOn, setSoundOn] = useState(true);
  const [quietMode, setQuietMode] = useState(false);
  const [sessionDone, setSessionDone] = useState(false);
  const [completedCount, setCompletedCount] = useState<number>(() => {
    const saved = Number(safeGetStorage('mv_home_sessions', '0'));
    return Number.isFinite(saved) && saved >= 0 ? saved : 0;
  });

  const activeDrill = HOME_DRILLS[drillIdx];

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev > 1) return prev - 1;
        if (soundOn) playWhistleBeep('end');
        if (drillIdx < HOME_DRILLS.length - 1) {
          const next = drillIdx + 1;
          setDrillIdx(next);
          return HOME_DRILLS[next].durationSec;
        }
        setRunning(false);
        setSessionDone(true);
        setCompletedCount((c) => {
          const nextCount = c + 1;
          safeSetStorage('mv_home_sessions', String(nextCount));
          return nextCount;
        });
        return 0;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [running, drillIdx, soundOn]);

  const selectDrill = (idx: number) => {
    setRunning(false);
    setSessionDone(false);
    setDrillIdx(idx);
    setSecondsLeft(HOME_DRILLS[idx].durationSec);
  };

  const handleStartPause = () => {
    if (!running && soundOn) playWhistleBeep('start');
    if (sessionDone) {
      setSessionDone(false);
      setDrillIdx(0);
      setSecondsLeft(HOME_DRILLS[0].durationSec);
      setRunning(true);
      return;
    }
    setRunning((r) => !r);
  };

  const handleReset = () => {
    setRunning(false);
    setSessionDone(false);
    setSecondsLeft(activeDrill.durationSec);
  };

  const mins = Math.floor(secondsLeft / 60);
  const secs = secondsLeft % 60;
  const formattedTime = `${mins}:${String(secs).padStart(2, '0')}`;

  // 2-Minute Finisher 30s Work / 15s Recover phase indicator
  const elapsed = activeDrill.durationSec - secondsLeft;
  const finisherCycle = elapsed % 45;
  const isWorkPhase = finisherCycle < 30;

  return (
    <div className="space-y-6">
      <section className="rounded-2xl bg-[#0f2547] p-5 text-white shadow-sm sm:p-6">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
          <div>
            <h1 className="font-athletic text-2xl font-extrabold">{t.homeTitle}</h1>
            <p className="mt-1 max-w-2xl text-sm text-slate-200">{t.homeSub}</p>
          </div>
          <div className="rounded-xl border border-white/15 bg-white/10 px-4 py-2.5 text-xs font-bold">
            <span className="text-slate-200">{t.homeSessionsLbl} </span>
            <span className="tabular-nums text-base font-extrabold text-amber-400">
              {completedCount}
            </span>
          </div>
        </div>
      </section>

      {/* Main Countdown Timer Card */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-extrabold tracking-wide text-blue-700 uppercase">
            {lang === 'es' ? `Bloque ${drillIdx + 1} de ${HOME_DRILLS.length}` : `Block ${drillIdx + 1} of ${HOME_DRILLS.length}`}
          </span>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setSoundOn((s) => !s)}
              className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold ${
                soundOn
                  ? 'bg-blue-50 text-blue-800 border border-blue-200'
                  : 'bg-slate-100 text-slate-600 border border-slate-200'
              }`}
            >
              {soundOn ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
              {soundOn ? t.soundOn : t.soundOff}
            </button>
            <button
              type="button"
              onClick={() => setQuietMode((q) => !q)}
              className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold ${
                quietMode
                  ? 'bg-amber-100 text-amber-950 border border-amber-300'
                  : 'bg-slate-100 text-slate-700 border border-slate-200'
              }`}
            >
              <Home className="h-4 w-4" />
              {quietMode ? t.quietOn : t.quietOff}
            </button>
          </div>
        </div>

        <h2 className="font-athletic mt-3 text-xl font-extrabold text-[#0f2547] sm:text-2xl">
          {activeDrill.title[lang]}
        </h2>

        <div className="mt-4 flex flex-col items-center rounded-2xl bg-slate-950 px-6 py-7 text-center text-white">
          <div className="font-athletic tabular-nums text-6xl font-extrabold tracking-tight text-amber-400 sm:text-7xl">
            {formattedTime}
          </div>

          {activeDrill.isFinisher && !sessionDone && (
            <div
              className={`mt-3 rounded-lg px-3.5 py-1.5 text-xs font-extrabold uppercase ${
                isWorkPhase ? 'bg-red-600 text-white' : 'bg-emerald-600 text-white'
              }`}
            >
              {isWorkPhase ? t.finisherWork : t.finisherRecover}
            </div>
          )}

          {sessionDone && (
            <div className="mt-3 flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-xs font-bold text-white">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>{t.homeDoneBanner}</span>
            </div>
          )}

          <div className="mt-5 flex flex-wrap justify-center gap-2.5">
            <button
              type="button"
              onClick={handleStartPause}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-amber-500 px-6 py-2.5 text-sm font-extrabold text-slate-950 transition hover:bg-amber-400"
            >
              {running ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
              {running ? t.timerPause : t.timerStart}
            </button>
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-white/25 bg-white/10 px-4 py-2.5 text-sm font-bold text-white hover:bg-white/20"
            >
              <RotateCcw className="h-4 w-4" />
              {t.timerReset}
            </button>
            <button
              type="button"
              disabled={drillIdx === 0}
              onClick={() => selectDrill(Math.max(0, drillIdx - 1))}
              className="inline-flex min-h-[44px] items-center gap-1 rounded-xl border border-white/25 bg-white/10 px-3.5 py-2.5 text-sm font-bold text-white disabled:opacity-40"
            >
              <ChevronLeft className="h-4 w-4" />
              {t.timerPrev}
            </button>
            <button
              type="button"
              disabled={drillIdx === HOME_DRILLS.length - 1}
              onClick={() => selectDrill(Math.min(HOME_DRILLS.length - 1, drillIdx + 1))}
              className="inline-flex min-h-[44px] items-center gap-1 rounded-xl border border-white/25 bg-white/10 px-3.5 py-2.5 text-sm font-bold text-white disabled:opacity-40"
            >
              {t.timerNext}
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Active Drill Cue Box */}
        <div className="mt-4 rounded-xl border border-blue-200 bg-blue-50 p-4">
          <div className="text-xs font-extrabold tracking-wide text-blue-900 uppercase">
            {quietMode
              ? lang === 'es'
                ? 'Modo Silencioso (Departamento / Interior)'
                : 'Apartment Quiet Mode Cue'
              : lang === 'es'
              ? 'Indicaciones del Ejercicio'
              : 'Drill Coaching Cue'}
          </div>
          <p className="mt-1 text-sm leading-relaxed font-medium text-slate-900">
            {quietMode ? activeDrill.quietCue[lang] : activeDrill.standardCue[lang]}
          </p>
        </div>
      </section>

      {/* All 5 Blocks List */}
      <section className="grid gap-2.5 md:grid-cols-5">
        {HOME_DRILLS.map((d, idx) => {
          const isCurrent = idx === drillIdx;
          return (
            <button
              key={d.id}
              type="button"
              onClick={() => selectDrill(idx)}
              className={`rounded-xl border p-3.5 text-left transition ${
                isCurrent
                  ? 'border-2 border-blue-700 bg-blue-50 shadow-xs'
                  : 'border-slate-200 bg-white hover:bg-slate-50'
              }`}
            >
              <div className="tabular-nums text-xs font-extrabold text-blue-700">2:00</div>
              <div className="font-athletic mt-1 text-xs font-extrabold text-[#0f2547]">
                {d.title[lang]}
              </div>
            </button>
          );
        })}
      </section>
    </div>
  );
}
