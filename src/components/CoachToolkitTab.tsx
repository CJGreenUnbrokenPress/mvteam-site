import React, { useEffect, useState } from 'react';
import {
  AlertOctagon,
  AlertTriangle,
  CheckCircle2,
  Circle,
  ClipboardList,
  HeartPulse,
  Minus,
  Plus,
  RefreshCw,
  RotateCcw,
  ShieldAlert,
  Timer,
  Users,
} from 'lucide-react';
import {
  COACH_HOSTING_CHECKLIST,
  COLOR_PLATOONS,
} from '../data/programData';
import { safeGetStorage, safeSetStorage } from '../utils/helpers';

type PeriodKey = 'Q1' | 'Q2' | 'Q3' | 'Q4' | 'OT';

interface PeriodFouls {
  mv: number;
  opp: number;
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

export const CoachToolkitTab: React.FC = () => {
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

  // 2. Live Court-Side Game Helper State
  const [period, setPeriod] = useState<PeriodKey>('Q1');
  const [activeSquadIdx, setActiveSquadIdx] = useState<number>(0);
  const [activeShiftIdx, setActiveShiftIdx] = useState<number>(0);
  const [foulsByPeriod, setFoulsByPeriod] = useState<Record<PeriodKey, PeriodFouls>>(INITIAL_FOULS);

  // Timeouts: 2 Full (1-min) per Half, 3 Twenty-Second per Game, +1 in 3-min OT
  const [fullH1, setFullH1] = useState<[boolean, boolean]>([false, false]);
  const [fullH2, setFullH2] = useState<[boolean, boolean]>([false, false]);
  const [twentySec, setTwentySec] = useState<[boolean, boolean, boolean]>([false, false, false]);
  const [otTimeout, setOtTimeout] = useState<boolean>(false);

  // +10 Point Lead Press Cap Alert Toggle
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

  return (
    <div className="space-y-6">
      {/* HEADER */}
      <section className="rounded-2xl bg-[#172554] text-white p-5 sm:p-6 shadow-sm">
        <p className="text-xs font-extrabold uppercase tracking-wider text-amber-300">
          Coach Mr. Cameron Green · Bench &amp; Home-Gym Operations
        </p>
        <h1 className="font-athletic text-2xl sm:text-3xl font-black text-white mt-1">
          Coach Toolkit &amp; Live Court-Side Tracker
        </h1>
        <p className="text-sm sm:text-base text-blue-100 mt-1">
          Pre-game CSD hosting checklist, 2-minute 5-Color Platoon shifter, quarterly 5-foul bonus monitor, timeout tracker, +10 lead press cap alert, and emergency protocols.
        </p>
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
                Saved automatically on this device · Reset before each game night.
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
              onClick={() => setCheckedIds([])}
              className="inline-flex items-center gap-1.5 min-h-[44px] px-3.5 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-900 border border-slate-300 font-bold text-sm transition-colors"
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              Reset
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
                  <p className={`font-bold text-base ${done ? 'line-through text-slate-600' : 'text-slate-950'}`}>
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
            onClick={resetFullGameTracker}
            className="inline-flex items-center gap-1.5 min-h-[44px] px-3.5 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-900 border border-slate-300 font-bold text-sm transition-colors"
          >
            <RefreshCw className="w-4 h-4" aria-hidden="true" />
            New Game Reset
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

            {/* Active vs On-Deck */}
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

            {/* Direct Squad Selector */}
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

            {/* Target Score-Table Queue Marks */}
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
                onClick={resetCurrentQuarterFouls}
                className="min-h-[44px] px-3 py-1.5 rounded-lg bg-white hover:bg-slate-100 text-slate-800 border border-slate-300 text-xs font-bold"
              >
                Reset {period}
              </button>
            </div>

            {/* Period Selector */}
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

            {/* MV vs Opponent Foul Counters */}
            <div className="grid grid-cols-2 gap-3">
              {(
                [
                  { key: 'mv' as const, label: 'Monte Vista', count: currentFouls.mv },
                  { key: 'opp' as const, label: 'Opponent', count: currentFouls.opp },
                ]
              ).map((side) => {
                const inBonus = side.count >= 5;
                return (
                  <div
                    key={side.key}
                    className={`rounded-xl p-3.5 border-2 flex flex-col justify-between ${
                      inBonus
                        ? 'bg-red-50 border-red-600'
                        : 'bg-white border-slate-300'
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
            {/* Full 1-Min per Half */}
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

            {/* 3 Twenty-Second per Game */}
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

            {/* +1 Extra Overtime Timeout */}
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

      {/* 3. QUICK-REFERENCE EMERGENCY PROTOCOLS CARD */}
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
