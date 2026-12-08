import React, { useMemo, useState } from 'react';
import {
  Calendar,
  ChevronDown,
  ChevronUp,
  ClipboardCheck,
  Printer,
  Search,
  ShieldCheck,
  Users,
} from 'lucide-react';
import {
  COLOR_PLATOONS,
  COURT_BRIGADE_ROLES,
  PLAYER_CSD_RULES,
  UNIT_POSITIONS,
} from '../data/programData';
import {
  getSchoolWeekBounds,
  triggerPrintDocument,
} from '../utils/helpers';

interface PlayersBrigadeTabProps {
  selectedWeekDate: string;
  onChangeWeekDate: (isoDate: string) => void;
}

function getTodayIso(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(
    now.getDate()
  ).padStart(2, '0')}`;
}

function addDaysIso(iso: string, days: number): string {
  const [y, m, d] = iso.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  dt.setDate(dt.getDate() + days);
  return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(
    dt.getDate()
  ).padStart(2, '0')}`;
}

export const PlayersBrigadeTab: React.FC<PlayersBrigadeTabProps> = ({
  selectedWeekDate,
  onChangeWeekDate,
}) => {
  const [activePosIdx, setActivePosIdx] = useState<number>(0);
  const [brigadeQuery, setBrigadeQuery] = useState<string>('');
  const [brigadeFilter, setBrigadeFilter] = useState<'all' | 'ops' | 'court' | 'analytics'>('all');
  const [expandedRole, setExpandedRole] = useState<number | null>(1);

  const weekBounds = useMemo(
    () => getSchoolWeekBounds(selectedWeekDate),
    [selectedWeekDate]
  );

  const activePosition = UNIT_POSITIONS[activePosIdx];

  const filteredBrigade = useMemo(() => {
    const q = brigadeQuery.trim().toLowerCase();
    return COURT_BRIGADE_ROLES.filter((role) => {
      if (brigadeFilter !== 'all' && role.category !== brigadeFilter) return false;
      if (!q) return true;
      return (
        role.title.toLowerCase().includes(q) ||
        role.leadDuty.toLowerCase().includes(q) ||
        role.crossoverDuty.toLowerCase().includes(q)
      );
    });
  }, [brigadeQuery, brigadeFilter]);

  return (
    <div className="space-y-6">
      {/* 1. 5-COLOR PLATOON SYSTEM */}
      <section className="rounded-2xl bg-white border-2 border-[#1e3a8a] p-5 sm:p-6 shadow-sm space-y-5">
        <div>
          <p className="text-xs font-extrabold uppercase tracking-wider text-[#1e3a8a]">
            Blue Devils Playing System · Zero Scripted Plays
          </p>
          <h1 className="font-athletic text-2xl sm:text-3xl font-black text-[#172554] mt-1">
            5-Color Platoon System &amp; Unit Positions
          </h1>
          <p className="text-base text-slate-700 mt-1">
            Every player competes in a 5-man Color Squad running relentless{' '}
            <strong>2-minute all-out shifts</strong>. No slow memorized plays — play fast, read space, share the ball, and sprint back on defense.
          </p>
        </div>

        {/* Official 5 Shirt Colors */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
          {COLOR_PLATOONS.map((squad) => (
            <div
              key={squad.id}
              className={`${squad.cssClass} rounded-xl p-3.5 shadow-xs border border-black/10 flex flex-col justify-between min-h-[88px]`}
            >
              <span className="font-athletic text-lg font-black leading-tight">
                {squad.name}
              </span>
              <span className="text-xs font-semibold opacity-90 mt-1">
                2-Min 5-Man Shift
              </span>
            </div>
          ))}
        </div>

        {/* Interactive #1-#5 Position Selector */}
        <div className="rounded-xl bg-slate-50 border border-slate-300 p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-athletic text-lg font-black text-[#172554]">
              Know Your Spot (#1–#5) Inside Any 5-Man Unit
            </h2>
            <span className="text-xs font-bold uppercase tracking-wider text-slate-600">
              Tap a position
            </span>
          </div>

          <div
            role="group"
            aria-label="Select basketball unit position 1 through 5"
            className="grid grid-cols-5 gap-2"
          >
            {UNIT_POSITIONS.map((pos, idx) => {
              const selected = idx === activePosIdx;
              return (
                <button
                  key={pos.num}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => setActivePosIdx(idx)}
                  className={`min-h-[48px] rounded-xl font-athletic font-black text-base sm:text-lg border transition-colors ${
                    selected
                      ? 'bg-[#172554] text-white border-[#172554] shadow-xs'
                      : 'bg-white text-slate-900 border-slate-300 hover:bg-blue-50'
                  }`}
                >
                  {pos.num}
                </button>
              );
            })}
          </div>

          <div className="rounded-xl bg-white border border-slate-200 p-4 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-athletic text-lg font-black text-[#172554]">
                {activePosition.num} · {activePosition.title}
              </h3>
              <span className="rounded-md bg-amber-100 border border-amber-300 px-2.5 py-1 text-xs font-extrabold text-amber-950">
                Callout: {activePosition.callout}
              </span>
            </div>
            <p className="text-sm sm:text-base text-slate-800">
              <strong className="text-[#1e3a8a]">Offense:</strong> {activePosition.offense}
            </p>
            <p className="text-sm sm:text-base text-slate-800">
              <strong className="text-[#1e3a8a]">Defense:</strong> {activePosition.defense}
            </p>
          </div>
        </div>
      </section>

      {/* 2. 5 MUST-KNOW CSD ON-COURT RULES FOR PLAYERS */}
      <section aria-label="5 Must-Know CSD On-Court Rules" className="space-y-3">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-6 h-6 text-[#1e3a8a]" aria-hidden="true" />
          <h2 className="font-athletic text-xl sm:text-2xl font-black text-[#172554]">
            5 Must-Know CSD On-Court Rules (August 2026 Rule Book)
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {PLAYER_CSD_RULES.map((rule) => (
            <article
              key={rule.num}
              className={`rounded-2xl bg-white border border-slate-300 p-4 sm:p-5 shadow-xs ${
                rule.num === 5 ? 'md:col-span-2 border-l-4 border-l-amber-500' : ''
              }`}
            >
              <div className="flex items-start gap-3">
                <span className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-[#172554] text-amber-300 font-athletic font-black text-base shrink-0">
                  {rule.num}
                </span>
                <div>
                  <h3 className="font-athletic text-lg font-black text-[#172554] leading-snug">
                    {rule.title}
                  </h3>
                  <p className="mt-1.5 text-sm sm:text-base text-slate-800 leading-relaxed">
                    {rule.summary}
                  </p>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* 3. WEEKLY ROOM C105 ELIGIBILITY + DYNAMIC WEEK PICKER + 1-PAGE PRINT */}
      <section
        aria-label="Weekly Room C105 Eligibility Form"
        className="rounded-2xl bg-white border-2 border-[#172554] p-5 sm:p-6 shadow-sm space-y-4"
      >
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-md bg-blue-50 border border-blue-200 px-2.5 py-1 text-xs font-extrabold uppercase tracking-wider text-[#1e3a8a]">
              <ClipboardCheck className="w-3.5 h-3.5" aria-hidden="true" />
              Room C105 Academic &amp; Behavior Standard
            </span>
            <h2 className="font-athletic text-2xl font-black text-[#172554] mt-1.5">
              Weekly Room C105 Eligibility Form
            </h2>
            <p className="text-sm sm:text-base text-slate-700 mt-1">
              Maintain a <strong>C or above</strong> in every class with satisfactory behavior. A failing grade or behavior flag triggers <strong>1 week of non-playing probation</strong> (practice allowed; unresolved after 1 week = removed from roster).
            </p>
          </div>

          <button
            type="button"
            onClick={() => triggerPrintDocument('eligibility')}
            className="shrink-0 inline-flex items-center justify-center gap-2 min-h-[48px] px-5 py-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-extrabold text-sm sm:text-base shadow-xs transition-colors"
          >
            <Printer className="w-5 h-5 shrink-0" aria-hidden="true" />
            Print This Week’s Eligibility Form
          </button>
        </div>

        {/* Dynamic School Week Picker */}
        <div className="rounded-xl bg-slate-50 border border-slate-300 p-4 space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <p className="text-xs font-extrabold uppercase tracking-wider text-slate-600">
                Selected School Week (Auto-Populates Printed Form)
              </p>
              <p className="font-athletic text-lg sm:text-xl font-black text-[#172554] flex items-center gap-2 mt-0.5">
                <Calendar className="w-5 h-5 text-[#1e3a8a] shrink-0" aria-hidden="true" />
                {weekBounds.rangeEn}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => onChangeWeekDate(getTodayIso())}
                className="min-h-[44px] px-3.5 py-2 rounded-lg bg-white hover:bg-blue-50 text-[#172554] border border-slate-300 font-bold text-sm transition-colors"
              >
                This Week
              </button>
              <button
                type="button"
                onClick={() => onChangeWeekDate(addDaysIso(weekBounds.mondayIso, 7))}
                className="min-h-[44px] px-3.5 py-2 rounded-lg bg-white hover:bg-blue-50 text-[#172554] border border-slate-300 font-bold text-sm transition-colors"
              >
                Next Week
              </button>
              <label className="inline-flex items-center gap-2 min-h-[44px] px-3 py-1.5 rounded-lg bg-white border border-slate-300 text-sm font-semibold text-slate-800">
                <span className="sr-only">Pick any date in the target school week</span>
                <input
                  type="date"
                  value={selectedWeekDate}
                  onChange={(e) => {
                    if (e.target.value) onChangeWeekDate(e.target.value);
                  }}
                  aria-label="Choose any date in the school week"
                  className="bg-transparent text-slate-900 font-bold focus:outline-none"
                />
              </label>
            </div>
          </div>

          {/* Preview summary of what prints */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs sm:text-sm text-slate-800 pt-1">
            <div className="rounded-lg bg-white border border-slate-200 px-3 py-2">
              <strong>Includes:</strong> Student Name, Grade (6–8), 5-Color Squad, &amp; Jersey #
            </div>
            <div className="rounded-lg bg-white border border-slate-200 px-3 py-2">
              <strong>7 Class Rows:</strong> Subject, Grade (A–F), Behavior (S/N/U), Teacher Sign-Off
            </div>
            <div className="rounded-lg bg-white border border-slate-200 px-3 py-2">
              <strong>Sign-Offs:</strong> Parent Signature + Coach Green (Room C105) + CSD Sick Rule
            </div>
          </div>
        </div>
      </section>

      {/* 4. 10 "COURT BRIGADE" STUDENT OPERATIONS ROLES */}
      <section aria-label="Court Brigade Student Operations Roles" className="space-y-4">
        <div className="rounded-2xl bg-[#172554] text-white p-5 sm:p-6">
          <div className="flex items-center gap-2 text-amber-300 mb-1">
            <Users className="w-5 h-5" aria-hidden="true" />
            <span className="text-xs font-extrabold uppercase tracking-wider">
              20 Volunteer Seats · Grades 6–8 · Apply in Room C105
            </span>
          </div>
          <h2 className="font-athletic text-2xl font-black text-white">
            The “Court Brigade” — 10 Student Operations Roles
          </h2>
          <p className="text-sm sm:text-base text-blue-100 mt-1">
            Every role pairs a <strong>Lead</strong> and a <strong>Crossover</strong> partner (20 student seats total) so our Blue Devils practices and 6 home-gym game nights run like a varsity program.
          </p>
        </div>

        {/* Search & Category Filter */}
        <div className="flex flex-col sm:flex-row gap-3">
          <label className="relative flex-1">
            <span className="sr-only">Search Court Brigade roles</span>
            <Search
              className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2"
              aria-hidden="true"
            />
            <input
              type="search"
              value={brigadeQuery}
              onChange={(e) => setBrigadeQuery(e.target.value)}
              placeholder="Search roles (e.g., Hydration, Sub Marshall, Rebound)..."
              className="w-full min-h-[44px] pl-10 pr-4 py-2 rounded-xl bg-white border border-slate-300 text-slate-900 placeholder:text-slate-500 focus:outline-none focus:border-[#1e3a8a] focus:ring-2 focus:ring-blue-200"
            />
          </label>

          <div role="group" aria-label="Filter Court Brigade roles" className="flex flex-wrap gap-2">
            {(
              [
                { id: 'all', label: 'All 10' },
                { id: 'ops', label: 'Game Ops' },
                { id: 'court', label: 'On-Court' },
                { id: 'analytics', label: 'Charting' },
              ] as const
            ).map((cat) => (
              <button
                key={cat.id}
                type="button"
                aria-pressed={brigadeFilter === cat.id}
                onClick={() => setBrigadeFilter(cat.id)}
                className={`min-h-[44px] px-3.5 py-2 rounded-xl text-sm font-bold border transition-colors ${
                  brigadeFilter === cat.id
                    ? 'bg-[#172554] text-white border-[#172554]'
                    : 'bg-white text-slate-800 border-slate-300 hover:bg-slate-100'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>
        </div>

        {/* Expandable Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {filteredBrigade.map((role) => {
            const isOpen = expandedRole === role.num;
            const catLabel =
              role.category === 'ops'
                ? 'Game Ops'
                : role.category === 'court'
                  ? 'On-Court'
                  : 'Charting';

            return (
              <div
                key={role.num}
                className="rounded-2xl bg-white border border-slate-300 shadow-xs overflow-hidden"
              >
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setExpandedRole(isOpen ? null : role.num)}
                  className="w-full min-h-[56px] p-4 text-left flex items-center justify-between gap-3 hover:bg-slate-50 transition-colors"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-[#1e3a8a] text-white font-athletic font-black text-sm shrink-0">
                      {role.num}
                    </span>
                    <div className="min-w-0">
                      <p className="font-athletic text-base sm:text-lg font-black text-[#172554] truncate">
                        {role.title}
                      </p>
                      <p className="text-xs font-bold uppercase tracking-wider text-slate-600">
                        {catLabel} · 2 Seats (Lead + Crossover)
                      </p>
                    </div>
                  </div>
                  {isOpen ? (
                    <ChevronUp className="w-5 h-5 text-slate-600 shrink-0" aria-hidden="true" />
                  ) : (
                    <ChevronDown className="w-5 h-5 text-slate-600 shrink-0" aria-hidden="true" />
                  )}
                </button>

                {isOpen && (
                  <div className="px-4 pb-4 pt-1 border-t border-slate-200 space-y-2 text-sm text-slate-800 bg-slate-50/70">
                    <p>
                      <strong className="text-[#172554]">Lead Duty:</strong> {role.leadDuty}
                    </p>
                    <p>
                      <strong className="text-[#172554]">Crossover Duty:</strong>{' '}
                      {role.crossoverDuty}
                    </p>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {filteredBrigade.length === 0 && (
          <p className="text-center py-6 text-slate-700 bg-white rounded-xl border border-slate-200">
            No Court Brigade roles matched “{brigadeQuery}”. Clear the search to see all 10 roles.
          </p>
        )}
      </section>
    </div>
  );
};
