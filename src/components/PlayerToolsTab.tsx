import React, { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  Apple,
  BookOpen,
  CheckCircle2,
  Circle,
  ClipboardList,
  Dumbbell,
  Printer,
  RotateCcw,
  Shield,
  Sparkles,
  UserCheck,
} from 'lucide-react';
import { ParentLang, PROGRAM_INFO, ScheduleTeam } from '../data/programData';
import {
  createDefaultTradingCardSlots,
  formatGradeLabel,
  getRoleMeta,
  getTierMeta,
  PlayerRoleKey,
  ROLE_ORDER,
  TradingCardSlot,
} from '../data/tradingCardsData';
import {
  BREAK_WORKOUT_BLOCKS,
  NUTRITION_GUIDE,
  PlayerToolsSubTab,
  ROLE_PLAYBOOK_GUIDES,
} from '../data/playerToolsData';
import { safeGetStorage, safeSetStorage, triggerPrintDocument } from '../utils/helpers';

export interface PlayerToolsPrintContext {
  team: ScheduleTeam;
  studentName: string;
  tierLabel: string;
  role: PlayerRoleKey;
  grade: string;
  jerseyNumber: string;
  subTab: PlayerToolsSubTab;
}

interface PlayerToolsTabProps {
  lang: ParentLang;
  activeTeam: ScheduleTeam;
  initialCardCode?: string | null;
  initialRole?: PlayerRoleKey | null;
  onJumpToParentForm: () => void;
  onPreparePrintTools: (ctx: PlayerToolsPrintContext) => void;
}

export const PlayerToolsTab: React.FC<PlayerToolsTabProps> = ({
  lang,
  activeTeam,
  initialCardCode,
  initialRole,
  onJumpToParentForm,
  onPreparePrintTools,
}) => {
  const isEs = lang === 'es';
  const isGirls = activeTeam === 'girls';

  const boysSlots = useMemo(() => createDefaultTradingCardSlots(), []);
  const rosterPlayers = useMemo(() => boysSlots.filter((s) => s.tier === 'roster'), [boysSlots]);
  const activeReserves = useMemo(() => boysSlots.filter((s) => s.tier === 'reserve'), [boysSlots]);
  const opsCrew = useMemo(() => boysSlots.filter((s) => s.tier === 'ops'), [boysSlots]);

  const [selectedBoysCode, setSelectedBoysCode] = useState<string>(
    () => initialCardCode || rosterPlayers[0]?.cardCode || '03'
  );
  const [selectedGirlsRole, setSelectedGirlsRole] = useState<PlayerRoleKey>(
    () => initialRole || 'PG'
  );
  const [subTab, setSubTab] = useState<PlayerToolsSubTab>('playbook');

  // Respond when user jumps in from a Player Card or Playbook position
  useEffect(() => {
    if (!isGirls && initialCardCode && boysSlots.some((s) => s.cardCode === initialCardCode)) {
      setSelectedBoysCode(initialCardCode);
    } else if (!isGirls && initialRole) {
      const match = boysSlots.find((s) => s.role === initialRole);
      if (match) setSelectedBoysCode(match.cardCode);
    } else if (isGirls && initialRole) {
      setSelectedGirlsRole(initialRole);
    }
  }, [initialCardCode, initialRole, isGirls, boysSlots]);

  const selectedBoysCard: TradingCardSlot =
    boysSlots.find((s) => s.cardCode === selectedBoysCode) || rosterPlayers[0];

  const activeRole: PlayerRoleKey = isGirls ? selectedGirlsRole : selectedBoysCard.role;
  const roleMeta = getRoleMeta(activeRole);
  const tierMeta = getTierMeta(isGirls ? (activeRole === 'OPS' ? 'ops' : 'roster') : selectedBoysCard.tier);
  const playbook = ROLE_PLAYBOOK_GUIDES[activeRole];

  const workoutStorageKey = `mv_break_workout_${activeTeam}_${isGirls ? activeRole : selectedBoysCard.cardCode}_v1`;
  const [checkedWorkoutIds, setCheckedWorkoutIds] = useState<string[]>(() => {
    const raw = safeGetStorage(workoutStorageKey, '[]');
    try {
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed.filter((v): v is string => typeof v === 'string') : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    const raw = safeGetStorage(workoutStorageKey, '[]');
    try {
      const parsed = JSON.parse(raw);
      setCheckedWorkoutIds(
        Array.isArray(parsed) ? parsed.filter((v): v is string => typeof v === 'string') : []
      );
    } catch {
      setCheckedWorkoutIds([]);
    }
  }, [workoutStorageKey]);

  const toggleWorkoutItem = (id: string) => {
    setCheckedWorkoutIds((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id];
      safeSetStorage(workoutStorageKey, JSON.stringify(next));
      return next;
    });
  };

  const resetWorkoutChecks = () => {
    setCheckedWorkoutIds([]);
    safeSetStorage(workoutStorageKey, '[]');
  };

  const totalWorkoutItems = useMemo(
    () => BREAK_WORKOUT_BLOCKS.reduce((sum, b) => sum + b.items.length, 0),
    []
  );

  const studentDisplayName = isGirls
    ? isEs
      ? `Jugadora Femenil · ${roleMeta.badgeLabelEs}`
      : `Girls Basketball · ${roleMeta.badgeLabelEn}`
    : selectedBoysCard.displayName;

  const gradeText = isGirls
    ? isEs
      ? 'Grados 6–8'
      : 'Grades 6–8'
    : formatGradeLabel(selectedBoysCard.grade, lang);

  const jerseyText = activeRole === 'OPS' ? 'Ops' : `#${selectedBoysCard.jerseyNumber || 'TBD'}`;

  const handlePrintActiveSheet = () => {
    onPreparePrintTools({
      team: activeTeam,
      studentName: studentDisplayName,
      tierLabel: isEs ? tierMeta.labelEs : tierMeta.labelEn,
      role: activeRole,
      grade: gradeText,
      jerseyNumber: isGirls ? 'TBD' : selectedBoysCard.jerseyNumber || 'TBD',
      subTab,
    });
    window.setTimeout(() => {
      triggerPrintDocument('player-tools');
    }, 60);
  };

  return (
    <div className="space-y-5">
      {/* 1. HERO + QUICK PLAYER / ROLE SELECTOR */}
      <section
        className={`rounded-2xl text-white border-2 shadow-sm overflow-hidden ${
          isGirls
            ? 'bg-gradient-to-br from-[#0c4a6e] via-[#123763] to-[#172554] border-sky-400'
            : 'bg-gradient-to-br from-[#172554] via-[#1e3a8a] to-[#0f172a] border-yellow-400'
        }`}
      >
        <div className="p-5 sm:p-6 space-y-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div>
              <p
                className={`text-xs font-extrabold uppercase tracking-wider ${
                  isGirls ? 'text-sky-300' : 'text-yellow-300'
                }`}
              >
                {isEs
                  ? 'Centro Personalizado del Estudiante-Atleta'
                  : 'Personalized Student-Athlete Hub'}
              </p>
              <h1 className="font-athletic text-2xl sm:text-3xl font-black text-white mt-0.5">
                {isEs ? 'Herramientas del Jugador' : 'Player Tools'}
              </h1>
              <p className="text-xs sm:text-sm text-blue-100 mt-1">
                {isGirls
                  ? isEs
                    ? 'Selecciona tu posición para ver tu guía de juego, hoja de nutrición pre-partido y rutina de entrenamiento en casa.'
                    : 'Choose your position below for your tailored playbook, pre-game fuel sheet, and no-gym break workout.'
                  : isEs
                    ? 'Toca tu nombre abajo para abrir tu guía personalizada de posición, nutrición pre-partido y entrenamiento en casa.'
                    : 'Tap your name below to open your personalized position playbook, pre-game nutrition sheet, and break workout.'}
              </p>
            </div>

            <div className="flex flex-wrap gap-2 shrink-0">
              <button
                type="button"
                onClick={handlePrintActiveSheet}
                className="min-h-[44px] px-4 py-2 rounded-xl bg-white hover:bg-slate-100 text-[#172554] font-extrabold text-xs sm:text-sm inline-flex items-center gap-1.5 shadow-xs"
              >
                <Printer className="w-4 h-4 shrink-0" aria-hidden="true" />
                {isEs ? 'Imprimir Mi Hoja' : 'Print My Sheet'}
              </button>
              <button
                type="button"
                onClick={onJumpToParentForm}
                className={`min-h-[44px] px-4 py-2 rounded-xl font-extrabold text-xs sm:text-sm inline-flex items-center gap-1.5 shadow-xs ${
                  isGirls
                    ? 'bg-sky-400 hover:bg-sky-300 text-slate-950'
                    : 'bg-yellow-400 hover:bg-yellow-300 text-slate-950'
                }`}
              >
                <ClipboardList className="w-4 h-4 shrink-0" aria-hidden="true" />
                {isEs ? 'Formulario Padres' : 'Parent Intake Form'}
              </button>
            </div>
          </div>

          {/* INTERACTIVE PLAYER / ROLE SELECTOR */}
          {isGirls ? (
            <div className="rounded-xl bg-slate-950/60 border border-sky-300/35 p-3.5 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs font-extrabold uppercase tracking-wider text-sky-200 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                  {isEs
                    ? 'Selecciona Tu Posición Femenil (Nombres del plantel próximamente)'
                    : 'Select Your Girls Position / Role (Individual names coming soon)'}
                </p>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2">
                {ROLE_ORDER.map((rKey) => {
                  const rm = getRoleMeta(rKey);
                  const active = selectedGirlsRole === rKey;
                  return (
                    <button
                      key={rKey}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setSelectedGirlsRole(rKey)}
                      className={`min-h-[44px] px-3 py-2 rounded-xl text-xs font-black border-2 transition-all ${
                        active
                          ? 'scale-[1.02] shadow-md'
                          : 'bg-white/10 border-white/20 text-white hover:bg-white/20'
                      }`}
                      style={
                        active
                          ? {
                              backgroundColor: rm.accentBrightHex,
                              borderColor: '#ffffff',
                              color: rKey === 'PG' ? '#0f172a' : '#ffffff',
                            }
                          : undefined
                      }
                    >
                      {isEs ? rm.badgeLabelEs : rm.badgeLabelEn}
                    </button>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="rounded-xl bg-slate-950/65 border border-white/20 p-3.5 space-y-3">
              {/* Mobile-friendly Quick Dropdown + Grouped Chips */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <label className="text-xs font-extrabold uppercase tracking-wider text-yellow-200 flex items-center gap-1.5">
                  <UserCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
                  {isEs ? 'Elige Tu Nombre (29 Estudiantes):' : 'Select Your Name (29 Students):'}
                </label>
                <select
                  aria-label={isEs ? 'Seleccionar estudiante' : 'Select student'}
                  value={selectedBoysCode}
                  onChange={(e) => setSelectedBoysCode(e.target.value)}
                  className="min-h-[44px] px-3 py-1.5 rounded-xl bg-white text-slate-950 font-extrabold text-sm border-2 border-yellow-400 focus:outline-none sm:w-72"
                >
                  <optgroup label={isEs ? 'Jugadores del Plantel (12)' : 'Roster Players (12)'}>
                    {rosterPlayers.map((p) => (
                      <option key={p.cardCode} value={p.cardCode}>
                        {p.displayName} — {p.role} ({p.grade})
                      </option>
                    ))}
                  </optgroup>
                  <optgroup label={isEs ? 'Reservas Activas (5)' : 'Active Reserves (5)'}>
                    {activeReserves.map((p) => (
                      <option key={p.cardCode} value={p.cardCode}>
                        {p.displayName} — {p.role} ({p.grade})
                      </option>
                    ))}
                  </optgroup>
                  <optgroup label={isEs ? 'Operaciones / Ops (12)' : 'Ops Crew (12)'}>
                    {opsCrew.map((p) => (
                      <option key={p.cardCode} value={p.cardCode}>
                        {p.displayName} — Ops ({p.grade})
                      </option>
                    ))}
                  </optgroup>
                </select>
              </div>

              {/* Quick Tap Chips Grouped by Tier */}
              <div className="space-y-2 pt-1">
                {[
                  {
                    label: isEs ? 'Plantel (12)' : 'Roster Players (12)',
                    items: rosterPlayers,
                  },
                  {
                    label: isEs ? 'Reservas Activas (5)' : 'Active Reserves (5)',
                    items: activeReserves,
                  },
                  {
                    label: isEs ? 'Operaciones (12)' : 'Ops (12)',
                    items: opsCrew,
                  },
                ].map((group) => (
                  <div key={group.label} className="space-y-1">
                    <p className="text-[10px] font-black uppercase tracking-wider text-blue-200">
                      {group.label}
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {group.items.map((student) => {
                        const rm = getRoleMeta(student.role);
                        const selected = student.cardCode === selectedBoysCode;
                        return (
                          <button
                            key={student.cardCode}
                            type="button"
                            onClick={() => setSelectedBoysCode(student.cardCode)}
                            className={`min-h-[36px] px-2.5 py-1 rounded-lg text-xs font-extrabold border transition-all inline-flex items-center gap-1.5 ${
                              selected
                                ? 'shadow-sm ring-2 ring-white'
                                : 'bg-white/10 hover:bg-white/20 text-white border-white/15'
                            }`}
                            style={
                              selected
                                ? {
                                    backgroundColor: rm.accentBrightHex,
                                    borderColor: rm.accentHex,
                                    color: student.role === 'PG' ? '#0f172a' : '#ffffff',
                                  }
                                : undefined
                            }
                          >
                            <span
                              className="w-2 h-2 rounded-full shrink-0"
                              style={{ backgroundColor: selected ? '#0f172a' : rm.accentBrightHex }}
                              aria-hidden="true"
                            />
                            <span>{student.displayName}</span>
                            <span className="text-[10px] opacity-80">{student.role}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* 2. PERSONALIZED ACTIVE PLAYER BANNER */}
      <section
        className="rounded-2xl bg-white border-2 p-4 sm:p-5 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3"
        style={{ borderColor: roleMeta.accentHex }}
      >
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className={`px-2.5 py-0.5 rounded-md text-xs font-black uppercase ${tierMeta.badgeClass}`}>
              {isEs ? tierMeta.labelEs : tierMeta.labelEn}
            </span>
            <span
              className="px-2.5 py-0.5 rounded-md text-xs font-black uppercase"
              style={{
                backgroundColor: roleMeta.accentHex,
                color: activeRole === 'PG' ? '#0f172a' : '#ffffff',
              }}
            >
              {isEs ? roleMeta.badgeLabelEs : roleMeta.badgeLabelEn}
            </span>
            <span className="px-2.5 py-0.5 rounded-md bg-slate-100 border border-slate-300 text-xs font-extrabold text-slate-800">
              {isEs ? 'Grado:' : 'Grade:'} {gradeText}
            </span>
            {activeRole !== 'OPS' && (
              <span className="px-2.5 py-0.5 rounded-md bg-amber-100 border border-amber-300 text-xs font-black text-amber-950">
                {isEs ? 'Camiseta' : 'Jersey'} {jerseyText}
              </span>
            )}
          </div>
          <h2 className="font-athletic text-2xl font-black text-[#172554]">
            {studentDisplayName}
          </h2>
          <p className="text-xs font-semibold text-slate-600">
            {isGirls
              ? `${PROGRAM_INFO.girlsCoach} · ${PROGRAM_INFO.girlsCoachEmail}`
              : `${PROGRAM_INFO.boysCoCoachesLabel} · Room C105`}
          </p>
        </div>

        <button
          type="button"
          onClick={handlePrintActiveSheet}
          className="shrink-0 min-h-[44px] px-4 py-2 rounded-xl font-extrabold text-xs sm:text-sm inline-flex items-center justify-center gap-1.5 shadow-xs"
          style={{
            backgroundColor: roleMeta.accentHex,
            color: activeRole === 'PG' ? '#0f172a' : '#ffffff',
          }}
        >
          <Printer className="w-4 h-4 shrink-0" aria-hidden="true" />
          {isEs ? 'Imprimir Esta Guía (1 Pág.)' : 'Print This Sheet (1 Page)'}
        </button>
      </section>

      {/* 3. THREE SUB-TABS: POSITION PLAYBOOK | NUTRITION | BREAK WORKOUT */}
      <div
        role="tablist"
        aria-label={isEs ? 'Herramientas del jugador' : 'Player tool sheets'}
        className="grid grid-cols-1 sm:grid-cols-3 gap-2"
      >
        {(
          [
            {
              id: 'playbook' as const,
              icon: BookOpen,
              titleEn: 'A. My Position & Role Playbook',
              titleEs: 'A. Mi Guía de Posición y Rol',
            },
            {
              id: 'nutrition' as const,
              icon: Apple,
              titleEn: 'B. Pre-Game Fuel & Hydration',
              titleEs: 'B. Nutrición e Hidratación',
            },
            {
              id: 'workout' as const,
              icon: Dumbbell,
              titleEn: 'C. Break Stretches & Workout',
              titleEs: 'C. Estiramientos y Rutina en Casa',
            },
          ]
        ).map((tab) => {
          const Icon = tab.icon;
          const active = subTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setSubTab(tab.id)}
              className={`min-h-[50px] px-4 py-2.5 rounded-xl font-extrabold text-xs sm:text-sm border-2 inline-flex items-center justify-center gap-2 transition-colors ${
                active
                  ? 'bg-[#172554] text-amber-300 border-[#172554] shadow-sm'
                  : 'bg-white hover:bg-slate-50 text-slate-800 border-slate-300'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{isEs ? tab.titleEs : tab.titleEn}</span>
            </button>
          );
        })}
      </div>

      {/* ================= TAB A: POSITION / ROLE PLAYBOOK ================= */}
      {subTab === 'playbook' && (
        <section className="rounded-2xl bg-white border border-slate-200 p-5 sm:p-6 shadow-xs space-y-5">
          <div className="border-b border-slate-200 pb-4">
            <h3 className="font-athletic text-xl sm:text-2xl font-black text-[#172554]">
              {isEs ? playbook.headlineEs : playbook.headlineEn}
            </h3>
            <p className="text-sm text-slate-700 mt-1 leading-relaxed">
              {isEs ? playbook.missionEs : playbook.missionEn}
            </p>
            <div
              className="mt-3 rounded-xl px-3.5 py-2.5 text-sm font-black inline-flex items-center gap-2"
              style={{
                backgroundColor: `${roleMeta.accentBrightHex}20`,
                borderLeft: `4px solid ${roleMeta.accentHex}`,
                color: '#0f172a',
              }}
            >
              <Shield className="w-4 h-4 shrink-0" style={{ color: roleMeta.accentHex }} aria-hidden="true" />
              <span>{isEs ? playbook.gameCueEs : playbook.gameCueEn}</span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="rounded-xl bg-slate-50 border border-slate-200 p-4 space-y-2.5">
              <h4 className="font-athletic text-base font-black text-[#172554]">
                {isEs ? playbook.section1TitleEs : playbook.section1TitleEn}
              </h4>
              <ul className="space-y-2 text-sm text-slate-800">
                {(isEs ? playbook.section1BulletsEs : playbook.section1BulletsEn).map((b, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <CheckCircle2
                      className="w-4 h-4 shrink-0 mt-0.5"
                      style={{ color: roleMeta.accentHex }}
                      aria-hidden="true"
                    />
                    <span>{b}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-xl bg-slate-50 border border-slate-200 p-4 space-y-2.5">
              <h4 className="font-athletic text-base font-black text-[#172554]">
                {isEs ? playbook.section2TitleEs : playbook.section2TitleEn}
              </h4>
              <ul className="space-y-2 text-sm text-slate-800">
                {(isEs ? playbook.section2BulletsEs : playbook.section2BulletsEn).map((b, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <CheckCircle2
                      className="w-4 h-4 shrink-0 mt-0.5 text-emerald-700"
                      aria-hidden="true"
                    />
                    <span>{b}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="rounded-xl bg-blue-50/80 border border-blue-200 p-4 space-y-2">
            <h4 className="font-athletic text-base font-black text-[#172554] flex items-center gap-1.5">
              <Activity className="w-4 h-4 text-[#1e3a8a]" aria-hidden="true" />
              {isEs ? 'Hábitos Diarios de Campeón' : 'Daily Championship Habits'}
            </h4>
            <ul className="grid grid-cols-1 md:grid-cols-3 gap-2.5 text-xs sm:text-sm font-semibold text-slate-800">
              {(isEs ? playbook.dailyHabitsEs : playbook.dailyHabitsEn).map((h, i) => (
                <li key={i} className="rounded-lg bg-white border border-blue-200 p-3">
                  {h}
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {/* ================= TAB B: PRE-GAME FUEL & HYDRATION ================= */}
      {subTab === 'nutrition' && (
        <section className="rounded-2xl bg-white border border-slate-200 p-5 sm:p-6 shadow-xs space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-3">
            <div>
              <h3 className="font-athletic text-xl sm:text-2xl font-black text-[#172554]">
                {isEs
                  ? 'Hoja de Nutrición e Hidratación Pre-Partido (Blue Devils)'
                  : 'Blue Devils Pre-Game Fuel & Hydration Sheet'}
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
                {isEs
                  ? 'Energía limpia para 4 cuartos completos en el clima seco de Phoenix.'
                  : 'Clean energy built for 4 full quarters in Phoenix dry heat.'}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {NUTRITION_GUIDE.map((sec) => {
              const cardColors =
                sec.tone === 'red'
                  ? 'bg-red-50/80 border-red-400'
                  : sec.tone === 'emerald'
                    ? 'bg-emerald-50/70 border-emerald-300'
                    : sec.tone === 'sky'
                      ? 'bg-sky-50/75 border-sky-300'
                      : sec.tone === 'amber'
                        ? 'bg-amber-50/80 border-amber-300'
                        : 'bg-blue-50/70 border-blue-300';
              const badgeColors =
                sec.tone === 'red'
                  ? 'bg-red-700 text-white'
                  : sec.tone === 'emerald'
                    ? 'bg-emerald-700 text-white'
                    : sec.tone === 'sky'
                      ? 'bg-sky-700 text-white'
                      : sec.tone === 'amber'
                        ? 'bg-amber-600 text-white'
                        : 'bg-[#172554] text-amber-300';

              return (
                <article
                  key={sec.id}
                  className={`rounded-xl border-2 p-4 space-y-2.5 ${cardColors} ${
                    sec.id === 'avoid' ? 'md:col-span-2' : ''
                  }`}
                >
                  <span className={`inline-block px-2.5 py-0.5 rounded-md text-[11px] font-black uppercase ${badgeColors}`}>
                    {isEs ? sec.timingEs : sec.timingEn}
                  </span>
                  <h4 className="font-athletic text-lg font-black text-slate-950">
                    {isEs ? sec.titleEs : sec.titleEn}
                  </h4>
                  <ul className="space-y-1.5 text-xs sm:text-sm text-slate-800">
                    {(isEs ? sec.itemsEs : sec.itemsEn).map((item, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <span className="font-black text-slate-900 mt-0.5">•</span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </article>
              );
            })}
          </div>
        </section>
      )}

      {/* ================= TAB C: BREAK STRETCHES & AT-HOME WORKOUT ================= */}
      {subTab === 'workout' && (
        <section className="rounded-2xl bg-white border border-slate-200 p-5 sm:p-6 shadow-xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 pb-4">
            <div>
              <h3 className="font-athletic text-xl sm:text-2xl font-black text-[#172554]">
                {isEs
                  ? 'Estiramientos y Entrenamiento en Casa (Sin Gimnasio)'
                  : 'Break Stretches & At-Home Workout Circuit (No Gym Needed)'}
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
                {isEs
                  ? 'Marca cada ejercicio al completarlo — tu progreso se guarda automáticamente en este dispositivo.'
                  : 'Tap each drill as you complete it — your progress saves automatically on this device.'}
              </p>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <span className="px-3 py-1.5 rounded-xl bg-emerald-100 border border-emerald-400 text-emerald-950 font-black text-xs sm:text-sm tabular-nums">
                {checkedWorkoutIds.length} / {totalWorkoutItems} {isEs ? 'Listo' : 'Done'}
              </span>
              <button
                type="button"
                onClick={resetWorkoutChecks}
                className="min-h-[44px] px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 border border-slate-300 text-slate-800 font-bold text-xs inline-flex items-center gap-1"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                {isEs ? 'Reiniciar' : 'Reset'}
              </button>
            </div>
          </div>

          <div className="space-y-4">
            {BREAK_WORKOUT_BLOCKS.map((block) => (
              <div
                key={block.id}
                className="rounded-xl bg-slate-50 border border-slate-200 p-4 space-y-2.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <h4 className="font-athletic text-base sm:text-lg font-black text-[#172554]">
                    {isEs ? block.phaseEs : block.phaseEn}
                  </h4>
                  <span className="px-2.5 py-0.5 rounded-md bg-[#172554] text-amber-300 text-[11px] font-black uppercase">
                    {isEs ? block.durationEs : block.durationEn}
                  </span>
                </div>

                <div className="space-y-2">
                  {block.items.map((item) => {
                    const done = checkedWorkoutIds.includes(item.id);
                    return (
                      <button
                        key={item.id}
                        type="button"
                        role="checkbox"
                        aria-checked={done}
                        onClick={() => toggleWorkoutItem(item.id)}
                        className={`w-full min-h-[52px] p-3 rounded-xl border text-left flex items-start gap-3 transition-colors ${
                          done
                            ? 'bg-emerald-50 border-emerald-400 text-slate-900'
                            : 'bg-white border-slate-300 hover:bg-blue-50/40 text-slate-900'
                        }`}
                      >
                        {done ? (
                          <CheckCircle2
                            className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5"
                            aria-hidden="true"
                          />
                        ) : (
                          <Circle
                            className="w-5 h-5 text-slate-400 shrink-0 mt-0.5"
                            aria-hidden="true"
                          />
                        )}
                        <div className="min-w-0">
                          <p
                            className={`font-bold text-sm ${
                              done ? 'line-through text-slate-500' : 'text-slate-950'
                            }`}
                          >
                            {isEs ? item.labelEs : item.labelEn}
                          </p>
                          <p className="text-xs text-slate-700 mt-0.5">
                            {isEs ? item.detailEs : item.detailEn}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
