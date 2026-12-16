import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Calendar,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Layers,
  Printer,
  Shield,
  ShieldCheck,
  Trophy,
  Users,
} from 'lucide-react';
import {
  COURT_BRIGADE_ROLES,
  ParentLang,
  PLAYER_CSD_RULES,
  PROGRAM_INFO,
  ScheduleTeam,
  TRADITIONAL_GAME_SYSTEMS,
  TraditionalGameSystem,
  UNIT_POSITIONS,
} from '../data/programData';
import {
  createDefaultTradingCardSlots,
  getRoleMeta,
  PlayerRoleKey,
  TradingCardSlot,
} from '../data/tradingCardsData';
import { getSchoolWeekBounds, triggerPrintDocument } from '../utils/helpers';
import { OfficialRosterPosters } from './OfficialRosterPosters';

interface PlayersBrigadeTabProps {
  lang: ParentLang;
  activeTeam: ScheduleTeam;
  selectedWeekDate: string;
  onChangeWeekDate: (isoDate: string) => void;
  onJumpToPlayerTools?: (role: PlayerRoleKey) => void;
}

type CourtMode = 'unit1' | 'unit2' | 'reserves' | 'man' | 'zone23';

const UNIT_1_CODES: Record<Exclude<PlayerRoleKey, 'OPS'>, string> = {
  PG: '03',
  SG: '06',
  SF: '11',
  PF: '29',
  C: '30',
};

const UNIT_2_CODES: Record<Exclude<PlayerRoleKey, 'OPS'>, string> = {
  PG: '25',
  SG: '07',
  SF: '10',
  PF: '12',
  C: '02',
};

const FLEX_SUB_CODES: string[] = ['17', '20'];

const RESERVE_UNIT_CODES: Record<Exclude<PlayerRoleKey, 'OPS'>, string> = {
  PG: '19',
  SG: '15',
  SF: '27',
  PF: '18',
  C: '01',
};

const GameSystemMiniDiagram: React.FC<{ id: TraditionalGameSystem['id'] }> = ({ id }) => {
  return (
    <svg
      viewBox="0 0 220 120"
      className="w-full h-28 rounded-xl bg-slate-950 border border-slate-800"
      aria-hidden="true"
    >
      {/* Half-court outline */}
      <rect x="8" y="8" width="204" height="104" rx="6" fill="#0f172a" stroke="#334155" strokeWidth="1.5" />
      <rect x="82" y="8" width="56" height="44" fill="#172554" fillOpacity="0.6" stroke="#475569" strokeWidth="1.2" />
      <circle cx="110" cy="18" r="5" fill="none" stroke="#f59e0b" strokeWidth="1.8" />
      <path d="M 32 8 A 78 72 0 0 0 188 8" fill="none" stroke="#475569" strokeWidth="1.2" strokeDasharray="3 3" />

      {id === 'motion' && (
        <>
          <line x1="110" y1="92" x2="54" y2="66" stroke="#f59e0b" strokeWidth="1.8" strokeDasharray="4 3" />
          <path d="M 110 88 Q 108 54 114 34" fill="none" stroke="#38bdf8" strokeWidth="2" />
          <line x1="146" y1="42" x2="162" y2="62" stroke="#10b981" strokeWidth="2.5" />
          <circle cx="110" cy="94" r="8" fill="#D97706" />
          <text x="110" y="97" textAnchor="middle" fill="#0f172a" fontSize="8" fontWeight="900">1</text>
          <circle cx="50" cy="64" r="8" fill="#2563EB" />
          <text x="50" y="67" textAnchor="middle" fill="#fff" fontSize="8" fontWeight="900">2</text>
          <circle cx="170" cy="64" r="8" fill="#059669" />
          <text x="170" y="67" textAnchor="middle" fill="#fff" fontSize="8" fontWeight="900">3</text>
          <circle cx="56" cy="28" r="8" fill="#EA580C" />
          <text x="56" y="31" textAnchor="middle" fill="#fff" fontSize="8" fontWeight="900">4</text>
          <circle cx="152" cy="34" r="8" fill="#DC2626" />
          <text x="152" y="37" textAnchor="middle" fill="#fff" fontSize="8" fontWeight="900">5</text>
        </>
      )}

      {id === 'press-break' && (
        <>
          <line x1="110" y1="16" x2="74" y2="48" stroke="#f59e0b" strokeWidth="1.8" strokeDasharray="4 3" />
          <line x1="74" y1="48" x2="110" y2="66" stroke="#38bdf8" strokeWidth="2" strokeDasharray="4 3" />
          <line x1="110" y1="66" x2="152" y2="96" stroke="#10b981" strokeWidth="2" />
          <circle cx="110" cy="18" r="8" fill="#DC2626" />
          <text x="110" y="21" textAnchor="middle" fill="#fff" fontSize="8" fontWeight="900">5</text>
          <circle cx="72" cy="48" r="8" fill="#D97706" />
          <text x="72" y="51" textAnchor="middle" fill="#0f172a" fontSize="8" fontWeight="900">1</text>
          <circle cx="148" cy="48" r="8" fill="#2563EB" />
          <text x="148" y="51" textAnchor="middle" fill="#fff" fontSize="8" fontWeight="900">2</text>
          <circle cx="110" cy="68" r="8" fill="#059669" />
          <text x="110" y="71" textAnchor="middle" fill="#fff" fontSize="8" fontWeight="900">3</text>
          <circle cx="152" cy="96" r="8" fill="#EA580C" />
          <text x="152" y="99" textAnchor="middle" fill="#fff" fontSize="8" fontWeight="900">4</text>
        </>
      )}

      {id === 'blob' && (
        <>
          <line x1="84" y1="30" x2="134" y2="30" stroke="#f59e0b" strokeWidth="2" />
          <path d="M 136 52 Q 160 36 178 24" fill="none" stroke="#38bdf8" strokeWidth="1.8" />
          <line x1="84" y1="52" x2="110" y2="88" stroke="#10b981" strokeWidth="1.8" strokeDasharray="3 3" />
          <circle cx="156" cy="12" r="7.5" fill="#059669" />
          <text x="156" y="15" textAnchor="middle" fill="#fff" fontSize="8" fontWeight="900">3</text>
          <circle cx="84" cy="30" r="8" fill="#EA580C" />
          <text x="84" y="33" textAnchor="middle" fill="#fff" fontSize="8" fontWeight="900">4</text>
          <circle cx="136" cy="30" r="8" fill="#DC2626" />
          <text x="136" y="33" textAnchor="middle" fill="#fff" fontSize="8" fontWeight="900">5</text>
          <circle cx="84" cy="54" r="8" fill="#D97706" />
          <text x="84" y="57" textAnchor="middle" fill="#0f172a" fontSize="8" fontWeight="900">1</text>
          <circle cx="136" cy="54" r="8" fill="#2563EB" />
          <text x="136" y="57" textAnchor="middle" fill="#fff" fontSize="8" fontWeight="900">2</text>
        </>
      )}

      {id === 'transition' && (
        <>
          <rect x="82" y="12" width="56" height="36" rx="4" fill="#ef4444" fillOpacity="0.22" stroke="#ef4444" strokeWidth="1.5" strokeDasharray="3 2" />
          <line x1="110" y1="92" x2="110" y2="62" stroke="#f59e0b" strokeWidth="2" />
          <line x1="56" y1="78" x2="92" y2="42" stroke="#38bdf8" strokeWidth="1.8" strokeDasharray="3 2" />
          <line x1="164" y1="78" x2="128" y2="42" stroke="#38bdf8" strokeWidth="1.8" strokeDasharray="3 2" />
          <circle cx="110" cy="30" r="8" fill="#DC2626" />
          <text x="110" y="33" textAnchor="middle" fill="#fff" fontSize="8" fontWeight="900">5</text>
          <circle cx="110" cy="64" r="8" fill="#D97706" />
          <text x="110" y="67" textAnchor="middle" fill="#0f172a" fontSize="8" fontWeight="900">1</text>
          <circle cx="86" cy="44" r="8" fill="#EA580C" />
          <text x="86" y="47" textAnchor="middle" fill="#fff" fontSize="8" fontWeight="900">4</text>
          <circle cx="134" cy="44" r="8" fill="#059669" />
          <text x="134" y="47" textAnchor="middle" fill="#fff" fontSize="8" fontWeight="900">3</text>
          <circle cx="58" cy="76" r="8" fill="#2563EB" />
          <text x="58" y="79" textAnchor="middle" fill="#fff" fontSize="8" fontWeight="900">2</text>
        </>
      )}
    </svg>
  );
};

export const PlayersBrigadeTab: React.FC<PlayersBrigadeTabProps> = ({
  lang,
  selectedWeekDate,
  onChangeWeekDate,
  onJumpToPlayerTools,
}) => {
  const isEs = lang === 'es';

  const [courtMode, setCourtMode] = useState<CourtMode>('unit1');
  const [selectedPosIdx, setSelectedPosIdx] = useState<number>(0);

  const selectedPos = UNIT_POSITIONS[selectedPosIdx];
  const selectedRoleMeta = getRoleMeta(selectedPos.roleKey);
  const weekBounds = getSchoolWeekBounds(selectedWeekDate);
  const weekRangeLabel = isEs ? weekBounds.rangeEs : weekBounds.rangeEn;

  const boysCards = useMemo(() => createDefaultTradingCardSlots(), []);
  const cardByCode = useMemo(() => {
    const map: Record<string, TradingCardSlot> = {};
    for (const c of boysCards) map[c.cardCode] = c;
    return map;
  }, [boysCards]);

  const playersByRoleAndTier = useMemo(() => {
    const map: Record<Exclude<PlayerRoleKey, 'OPS'>, { roster: TradingCardSlot[]; reserve: TradingCardSlot[] }> = {
      PG: { roster: [], reserve: [] },
      SG: { roster: [], reserve: [] },
      SF: { roster: [], reserve: [] },
      PF: { roster: [], reserve: [] },
      C: { roster: [], reserve: [] },
    };
    for (const c of boysCards) {
      if (c.role === 'OPS') continue;
      if (c.tier === 'roster') map[c.role].roster.push(c);
      if (c.tier === 'reserve') map[c.role].reserve.push(c);
    }
    return map;
  }, [boysCards]);

  const flexSubs = useMemo(
    () => FLEX_SUB_CODES.map((code) => cardByCode[code]).filter(Boolean),
    [cardByCode]
  );

  const opsNames = useMemo(
    () => boysCards.filter((c) => c.tier === 'ops').map((c) => c.displayName),
    [boysCards]
  );

  const getCourtPlayerForPos = (roleKey: Exclude<PlayerRoleKey, 'OPS'>): TradingCardSlot | undefined => {
    if (courtMode === 'unit1') return cardByCode[UNIT_1_CODES[roleKey]];
    if (courtMode === 'unit2') return cardByCode[UNIT_2_CODES[roleKey]];
    if (courtMode === 'reserves') return cardByCode[RESERVE_UNIT_CODES[roleKey]];
    return cardByCode[UNIT_1_CODES[roleKey]];
  };

  // 2-3 Zone court coordinates vs standard 5-position spacing
  const getCourtCoords = (pos: (typeof UNIT_POSITIONS)[number]) => {
    if (courtMode === 'zone23') {
      switch (pos.roleKey) {
        case 'PG':
          return { x: 112, y: 146 };
        case 'SG':
          return { x: 208, y: 146 };
        case 'SF':
          return { x: 64, y: 68 };
        case 'PF':
          return { x: 256, y: 68 };
        case 'C':
          return { x: 160, y: 54 };
      }
    }
    return { x: pos.courtX, y: pos.courtY };
  };

  const activeModePlayersForSelectedPos = useMemo((): TradingCardSlot[] => {
    const role = selectedPos.roleKey;
    if (courtMode === 'unit1') {
      const p = cardByCode[UNIT_1_CODES[role]];
      return p ? [p] : [];
    }
    if (courtMode === 'unit2') {
      const list: TradingCardSlot[] = [];
      const u2 = cardByCode[UNIT_2_CODES[role]];
      if (u2) list.push(u2);
      if (role === 'SF' || role === 'SG') {
        const flexWing = cardByCode['17'];
        if (flexWing) list.push(flexWing);
      }
      if (role === 'PF' || role === 'C') {
        const flexBig = cardByCode['20'];
        if (flexBig) list.push(flexBig);
      }
      return list;
    }
    if (courtMode === 'reserves') {
      return playersByRoleAndTier[role].reserve;
    }
    return playersByRoleAndTier[role].roster;
  }, [courtMode, selectedPos.roleKey, cardByCode, playersByRoleAndTier]);

  const activeModeLabel = useMemo(() => {
    switch (courtMode) {
      case 'unit1':
        return isEs ? 'Unidad 1 en Esta Posición' : 'Unit 1 Starter at This Position';
      case 'unit2':
        return isEs ? 'Unidad 2 y Versátiles en Esta Posición' : 'Unit 2 & Flex Subs at This Position';
      case 'reserves':
        return isEs ? 'Unidad de 5 Reservas Activas (Llamado Directo)' : 'Active Reserves 5-Man Call-Up Unit';
      case 'man':
        return isEs ? 'Plantel Varonil en Defensa Personal' : 'Boys Roster — Man-to-Man Depth';
      case 'zone23':
        return isEs ? 'Plantel Varonil en Zona 2-3' : 'Boys Roster — 2-3 Zone Depth';
    }
  }, [courtMode, isEs]);

  return (
    <div className="space-y-6">
      {/* HERO HEADER */}
      <section className="rounded-2xl text-white p-5 sm:p-6 shadow-sm border-2 bg-gradient-to-br from-[#172554] via-[#1e3a8a] to-[#0f172a] border-yellow-400">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="text-xs font-extrabold uppercase tracking-wider text-yellow-300">
              {isEs
                ? 'Básquetbol Varonil Tradicional de 5 Posiciones · Grados 6–8'
                : 'Boys Traditional 5-Position Basketball · Grades 6–8'}
            </p>
            <h1 className="font-athletic text-2xl sm:text-3xl font-black text-white mt-1">
              {isEs
                ? 'Libro de Jugadas, Operaciones y Elegibilidad'
                : 'Traditional Playbook, Ops Crew & Weekly Eligibility'}
            </h1>
            <p className="text-xs sm:text-sm text-blue-100 mt-1 max-w-2xl">
              {isEs
                ? 'Alineación de 5 posiciones (Unidad 1, Unidad 2 + Versátiles, Reservas Activas), sistemas ofensivos y defensivos, reglas CSD 29.5" y hoja semanal del Salón C105.'
                : '5-position court alignment (Unit 1, Unit 2 + Flex Subs, Active Reserves), core middle school systems, CSD 29.5" rules, and Room C105 weekly eligibility.'}
            </p>
          </div>
          {onJumpToPlayerTools && (
            <button
              type="button"
              onClick={() => onJumpToPlayerTools(selectedPos.roleKey)}
              className="shrink-0 inline-flex items-center justify-center gap-2 min-h-[46px] px-4 py-2.5 rounded-xl font-extrabold text-sm shadow-xs transition-colors bg-yellow-400 hover:bg-yellow-300 text-slate-950"
            >
              <BookOpen className="w-4 h-4 shrink-0" aria-hidden="true" />
              {isEs ? 'Abrir Herramientas del Jugador' : 'Open Player Tools'}
            </button>
          )}
        </div>
      </section>

      {/* 1. INTERACTIVE 5-POSITION COURT ALIGNMENT & DEPTH CHART VIEWER */}
      <section
        aria-label={isEs ? 'Diagrama de 5 Posiciones y Rotación' : '5-Position Court Alignment and Depth Chart'}
        className="rounded-2xl bg-white border-2 border-slate-200 p-5 sm:p-6 shadow-xs space-y-5"
      >
        <div className="space-y-3">
          <div>
            <h2 className="font-athletic text-xl sm:text-2xl font-black text-[#172554] flex items-center gap-2">
              <Layers className="w-5 h-5 text-[#1e3a8a]" aria-hidden="true" />
              {isEs
                ? 'Alineación de 5 Posiciones y Tabla de Profundidad'
                : '5-Position Court Alignment & Depth Chart'}
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
              {isEs
                ? 'Cambia entre Unidad 1, Unidad 2 + Versátiles, Reservas Activas o esquemas defensivos y toca cualquier posición (1–5) en la cancha.'
                : 'Toggle between Unit 1, Unit 2 + Flex Subs, Active Reserves, or defensive alignments, and tap any position (1–5) on the court.'}
            </p>
          </div>

          {/* 5 Explicit Mode Toggle Pills */}
          <div className="flex flex-wrap gap-1.5" role="tablist">
            {(
              [
                {
                  id: 'unit1' as const,
                  labelEn: 'Unit 1 (5)',
                  labelEs: 'Unidad 1 (5)',
                },
                {
                  id: 'unit2' as const,
                  labelEn: 'Unit 2 + Flex Subs',
                  labelEs: 'Unidad 2 + Versátiles',
                },
                {
                  id: 'reserves' as const,
                  labelEn: 'Active Reserves (5-Man)',
                  labelEs: 'Reservas Activas (5)',
                },
                {
                  id: 'man' as const,
                  labelEn: 'Man-to-Man Defense',
                  labelEs: 'Defensa Personal',
                },
                {
                  id: 'zone23' as const,
                  labelEn: '2-3 Zone Defense',
                  labelEs: 'Defensa Zona 2-3',
                },
              ]
            ).map((m) => (
              <button
                key={m.id}
                type="button"
                role="tab"
                aria-selected={courtMode === m.id}
                onClick={() => setCourtMode(m.id)}
                className={`min-h-[44px] px-3 py-2 rounded-xl text-xs font-extrabold border transition-colors ${
                  courtMode === m.id
                    ? 'bg-[#172554] text-amber-300 border-[#172554] shadow-xs'
                    : 'bg-slate-50 hover:bg-slate-100 text-slate-800 border-slate-300'
                }`}
              >
                {isEs ? m.labelEs : m.labelEn}
              </button>
            ))}
          </div>
        </div>

        {/* Interactive Half-Court Diagram + Position Detail Panel */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Interactive Half-Court SVG */}
          <div className="lg:col-span-6 space-y-3">
            <div className="rounded-2xl bg-slate-950 p-3 border-2 border-slate-800">
              <svg
                viewBox="0 0 320 220"
                className="w-full h-auto"
                role="img"
                aria-label="Half court 5-position alignment diagram"
              >
                {/* Hardwood surface */}
                <rect x="10" y="10" width="300" height="200" rx="8" fill="#1e293b" stroke="#64748b" strokeWidth="2" />
                {/* Key / Paint */}
                <rect x="115" y="10" width="90" height="84" fill="#172554" fillOpacity="0.8" stroke="#94a3b8" strokeWidth="1.5" />
                {/* Free throw circle */}
                <circle cx="160" cy="94" r="26" fill="none" stroke="#94a3b8" strokeWidth="1.5" strokeDasharray="4 4" />
                {/* 3-point arc */}
                <path d="M 38 10 L 38 68 A 122 118 0 0 0 282 68 L 282 10" fill="none" stroke="#eab308" strokeWidth="1.8" strokeOpacity="0.65" />
                {/* Backboard & Rim */}
                <line x1="142" y1="20" x2="178" y2="20" stroke="#f8fafc" strokeWidth="2.5" />
                <circle cx="160" cy="28" r="6" fill="none" stroke="#f59e0b" strokeWidth="2.2" />

                {/* 5 Interactive Position Nodes */}
                {UNIT_POSITIONS.map((pos, idx) => {
                  const coords = getCourtCoords(pos);
                  const rMeta = getRoleMeta(pos.roleKey);
                  const active = idx === selectedPosIdx;
                  const unitPlayer = getCourtPlayerForPos(pos.roleKey);
                  const shortName = unitPlayer ? unitPlayer.displayName.split(' ')[0] : '';
                  const showNameTag =
                    courtMode === 'unit1' || courtMode === 'unit2' || courtMode === 'reserves';

                  return (
                    <g
                      key={pos.roleKey}
                      onClick={() => setSelectedPosIdx(idx)}
                      className="cursor-pointer"
                    >
                      {active && (
                        <circle
                          cx={coords.x}
                          cy={coords.y}
                          r="23"
                          fill={rMeta.accentBrightHex}
                          fillOpacity="0.3"
                        />
                      )}
                      <circle
                        cx={coords.x}
                        cy={coords.y}
                        r="17"
                        fill={rMeta.accentHex}
                        stroke={active ? '#ffffff' : '#0f172a'}
                        strokeWidth={active ? '3' : '2'}
                      />
                      <text
                        x={coords.x}
                        y={coords.y - 2}
                        textAnchor="middle"
                        fill={pos.roleKey === 'PG' ? '#0f172a' : '#ffffff'}
                        fontSize="10.5"
                        fontWeight="900"
                      >
                        {pos.num}
                      </text>
                      <text
                        x={coords.x}
                        y={coords.y + 9}
                        textAnchor="middle"
                        fill={pos.roleKey === 'PG' ? '#0f172a' : '#ffffff'}
                        fontSize="8"
                        fontWeight="900"
                      >
                        {pos.roleKey}
                      </text>
                      {showNameTag && shortName && (
                        <>
                          <rect
                            x={coords.x - 27}
                            y={coords.y + 19}
                            width="54"
                            height="13"
                            rx="4"
                            fill="#020617"
                            fillOpacity="0.9"
                            stroke={active ? rMeta.accentBrightHex : '#334155'}
                            strokeWidth="1"
                          />
                          <text
                            x={coords.x}
                            y={coords.y + 28}
                            textAnchor="middle"
                            fill="#f8fafc"
                            fontSize="7.5"
                            fontWeight="800"
                          >
                            {shortName}
                          </text>
                        </>
                      )}
                    </g>
                  );
                })}
              </svg>
            </div>

            {/* Quick Position Pills */}
            <div className="grid grid-cols-5 gap-1.5">
              {UNIT_POSITIONS.map((pos, idx) => {
                const rMeta = getRoleMeta(pos.roleKey);
                const active = idx === selectedPosIdx;
                return (
                  <button
                    key={pos.roleKey}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setSelectedPosIdx(idx)}
                    className={`min-h-[44px] rounded-xl text-xs font-black border-2 transition-all ${
                      active
                        ? 'text-white shadow-xs scale-[1.02]'
                        : 'bg-white text-slate-800 border-slate-200 hover:bg-slate-50'
                    }`}
                    style={
                      active
                        ? {
                            backgroundColor: rMeta.accentHex,
                            borderColor: rMeta.accentDarkHex,
                            color: pos.roleKey === 'PG' ? '#0f172a' : '#ffffff',
                          }
                        : undefined
                    }
                  >
                    {pos.num} · {pos.roleKey}
                  </button>
                );
              })}
            </div>

            {/* Flex Subs Bar when viewing Unit 2 + Flex Subs */}
            {courtMode === 'unit2' && flexSubs.length > 0 && (
              <div className="rounded-xl bg-amber-50 border border-amber-300 p-3 space-y-1.5">
                <p className="text-[11px] font-black uppercase tracking-wider text-amber-900">
                  {isEs ? 'Suplentes Versátiles (Flex Subs — 12 Jugadores Activos)' : 'Flex Rotation Subs (12-Man Game Roster)'}
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {flexSubs.map((sub) => (
                    <span
                      key={sub.cardCode}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white border border-amber-400 text-xs font-extrabold text-slate-900"
                    >
                      <span>{sub.displayName}</span>
                      <span className="text-[10px] font-bold text-amber-900">
                        {isEs ? sub.unitRoleEs : sub.unitRoleEn}
                      </span>
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Right: Active Position Breakdown + Live Depth Chart */}
          <div
            className="lg:col-span-6 rounded-2xl border-2 p-4 sm:p-5 bg-slate-50/70 space-y-4"
            style={{ borderColor: selectedRoleMeta.accentHex }}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span
                  className="inline-flex items-center justify-center w-9 h-9 rounded-xl font-athletic text-lg font-black"
                  style={{
                    backgroundColor: selectedRoleMeta.accentHex,
                    color: selectedPos.roleKey === 'PG' ? '#0f172a' : '#ffffff',
                  }}
                >
                  {selectedPos.num}
                </span>
                <div>
                  <h3 className="font-athletic text-xl font-black text-[#172554]">
                    {isEs ? selectedPos.titleEs : selectedPos.title}
                  </h3>
                  <p className="text-xs font-extrabold uppercase tracking-wider text-slate-600">
                    {isEs ? selectedPos.calloutEs : selectedPos.callout}
                  </p>
                </div>
              </div>
            </div>

            {/* Depth Chart Assignment Box */}
            <div className="rounded-xl bg-white border border-slate-200 p-3.5 space-y-2">
              <p className="text-[11px] font-black uppercase tracking-wider text-slate-500">
                {activeModeLabel}
              </p>

              <div className="flex flex-wrap gap-1.5">
                {activeModePlayersForSelectedPos.map((player) => (
                  <span
                    key={player.cardCode}
                    className="inline-flex flex-wrap items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-extrabold border"
                    style={{
                      backgroundColor: `${selectedRoleMeta.accentBrightHex}18`,
                      borderColor: selectedRoleMeta.accentHex,
                      color: '#0f172a',
                    }}
                  >
                    <span>
                      {player.displayName} ({player.grade})
                    </span>
                    {(isEs ? player.unitRoleEs : player.unitRoleEn) && (
                      <span className="rounded bg-slate-900 text-amber-300 px-1.5 py-0.5 text-[10px] font-black">
                        {isEs ? player.unitRoleEs : player.unitRoleEn}
                      </span>
                    )}
                  </span>
                ))}
              </div>
            </div>

            {/* Offense / Defense / 2-3 Zone Details */}
            <div className="space-y-2.5 text-sm">
              <div className="rounded-xl bg-white border border-slate-200 p-3">
                <p className="text-[11px] font-black uppercase tracking-wider text-[#1e3a8a]">
                  {isEs ? 'Rol Ofensivo' : 'Offensive Role'}
                </p>
                <p className="text-slate-800 mt-0.5 leading-relaxed">
                  {isEs ? selectedPos.offenseEs : selectedPos.offense}
                </p>
              </div>

              <div className="rounded-xl bg-white border border-slate-200 p-3">
                <p className="text-[11px] font-black uppercase tracking-wider text-emerald-800">
                  {courtMode === 'zone23'
                    ? isEs
                      ? 'Responsabilidad en Zona 2-3'
                      : '2-3 Zone Defensive Assignment'
                    : isEs
                      ? 'Defensa Personal (Man-to-Man)'
                      : 'Man-to-Man Defensive Assignment'}
                </p>
                <p className="text-slate-800 mt-0.5 leading-relaxed">
                  {courtMode === 'zone23'
                    ? isEs
                      ? selectedPos.zoneDefenseEs
                      : selectedPos.zoneDefense
                    : isEs
                      ? selectedPos.defenseEs
                      : selectedPos.defense}
                </p>
              </div>
            </div>

            {onJumpToPlayerTools && (
              <button
                type="button"
                onClick={() => onJumpToPlayerTools(selectedPos.roleKey)}
                className="w-full min-h-[44px] px-4 py-2 rounded-xl font-extrabold text-xs sm:text-sm inline-flex items-center justify-center gap-2 transition-opacity hover:opacity-95"
                style={{
                  backgroundColor: selectedRoleMeta.accentHex,
                  color: selectedPos.roleKey === 'PG' ? '#0f172a' : '#ffffff',
                }}
              >
                <BookOpen className="w-4 h-4 shrink-0" aria-hidden="true" />
                {isEs
                  ? `Ver Guía Completa de ${selectedPos.titleEs}`
                  : `Open Full ${selectedPos.title} Guide in Player Tools`}
                <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>

        <div className="pt-2">
          <OfficialRosterPosters
            lang={lang}
            variant="single"
            posterId={courtMode === 'reserves' ? 'reserve' : 'roster'}
          />
        </div>
      </section>

      {/* 2. CORE MIDDLE SCHOOL GAME SYSTEMS (4 VISUAL CARDS) */}
      <section aria-label={isEs ? 'Sistemas de Juego' : 'Core Middle School Game Systems'} className="space-y-4">
        <div>
          <h2 className="font-athletic text-2xl font-black text-[#172554]">
            {isEs ? 'Sistemas Fundamentales de Juego (Secundaria)' : 'Core Middle School Game Systems'}
          </h2>
          <p className="text-sm text-slate-600">
            {isEs
              ? 'Los 4 pilares tácticos que ejecuta el equipo varonil Monte Vista Blue Devils esta temporada.'
              : 'The 4 core tactical systems executed by the Monte Vista Blue Devils Boys squad this season.'}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {TRADITIONAL_GAME_SYSTEMS.map((sys) => (
            <article
              key={sys.id}
              className="rounded-2xl bg-white border border-slate-200 p-4 sm:p-5 shadow-xs flex flex-col justify-between gap-3"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-md bg-blue-50 border border-blue-200 px-2.5 py-0.5 text-[11px] font-black uppercase tracking-wider text-[#1e3a8a]">
                    {isEs ? sys.badgeEs : sys.badgeEn}
                  </span>
                </div>
                <div>
                  <h3 className="font-athletic text-lg font-black text-[#172554] leading-snug">
                    {isEs ? sys.titleEs : sys.titleEn}
                  </h3>
                  <p className="text-xs sm:text-sm font-semibold text-slate-600 mt-0.5">
                    {isEs ? sys.taglineEs : sys.taglineEn}
                  </p>
                </div>

                <GameSystemMiniDiagram id={sys.id} />

                <ol className="space-y-1.5 text-xs sm:text-sm text-slate-800 list-decimal pl-5">
                  {(isEs ? sys.stepsEs : sys.stepsEn).map((step, i) => (
                    <li key={i} className="leading-snug">
                      {step}
                    </li>
                  ))}
                </ol>
              </div>

              <div className="rounded-xl bg-amber-50 border border-amber-300 px-3 py-2 text-xs font-extrabold text-amber-950">
                {isEs ? sys.keyCueEs : sys.keyCueEn}
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* 3. GAME-DAY OPERATIONS & CSD RULE QUICK-TRACKER */}
      <section
        aria-label={isEs ? 'Rastreador Rápido de Reglas CSD' : 'Game-Day Operations and CSD Quick-Tracker'}
        className="rounded-2xl bg-white border-2 border-[#1e3a8a] p-5 sm:p-6 shadow-xs space-y-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-athletic text-xl sm:text-2xl font-black text-[#172554] flex items-center gap-2">
              <Shield className="w-5 h-5 text-[#1e3a8a]" aria-hidden="true" />
              {isEs
                ? 'Operaciones de Partido y Reglas Rápidas CSD (Agosto 2026)'
                : 'Game-Day Operations & CSD Rule Quick-Tracker (Aug 2026)'}
            </h2>
          </div>
          <span className="rounded-lg bg-[#172554] text-amber-300 px-3 py-1 text-xs font-black uppercase">
            29.5&quot; Boys Ball
          </span>
        </div>

        {/* 4 Quick Reference Tiles */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="rounded-xl bg-slate-50 border border-slate-200 p-3.5">
            <p className="text-[11px] font-black uppercase tracking-wider text-slate-500 flex items-center gap-1">
              <Clock className="w-3.5 h-3.5 text-[#1e3a8a]" aria-hidden="true" />
              {isEs ? 'Reloj de Juego' : 'Quarter Clock'}
            </p>
            <p className="font-athletic text-lg font-black text-[#172554] mt-1">
              4 × 8:00 {isEs ? 'Corrido' : 'Running'}
            </p>
            <p className="text-xs text-slate-700 mt-0.5">
              {isEs
                ? '5 min medio tiempo · Para en últimos 2:00 del 4.º cuarto si diferencia ≤10.'
                : '5-min half · Stops final 2:00 of Q4 if score is within 10 pts.'}
            </p>
          </div>

          <div className="rounded-xl bg-red-50/70 border border-red-200 p-3.5">
            <p className="text-[11px] font-black uppercase tracking-wider text-red-800">
              {isEs ? 'Bono por Cuarto' : 'Quarterly Foul Bonus'}
            </p>
            <p className="font-athletic text-lg font-black text-red-950 mt-1">
              {isEs ? '5.ª Falta = 2 Tiros' : '5th Foul = 2 Shots'}
            </p>
            <p className="text-xs text-red-900 mt-0.5">
              {isEs
                ? 'Sin 1-y-1 · Se reinicia cada cuarto · Rebote hasta que toque el aro.'
                : 'No 1-and-1 · Resets every quarter · Rim-contact free throws.'}
            </p>
          </div>

          <div className="rounded-xl bg-amber-50/80 border border-amber-300 p-3.5">
            <p className="text-[11px] font-black uppercase tracking-wider text-amber-900 flex items-center gap-1">
              <Trophy className="w-3.5 h-3.5" aria-hidden="true" />
              {isEs ? 'Posiciones y Desempate' : 'CSD Standings & Defense'}
            </p>
            <p className="font-athletic text-lg font-black text-slate-950 mt-1">
              {isEs ? 'Vic = 3 · Emp = 1' : 'Win = 3 · Tie = 1'}
            </p>
            <p className="text-xs text-amber-950 mt-0.5">
              {isEs
                ? 'Desempate #2: Menos Puntos Permitidos (¡defensa!).'
                : 'Tiebreaker #2: Fewest Points Allowed (defense wins!).'}
            </p>
          </div>

          <div className="rounded-xl bg-blue-50/80 border border-blue-200 p-3.5">
            <p className="text-[11px] font-black uppercase tracking-wider text-[#1e3a8a]">
              {isEs ? 'Balón y Regla +10' : 'Ball Spec & +10 Cap'}
            </p>
            <p className="font-athletic text-lg font-black text-[#172554] mt-1">
              {isEs ? '29.5" Varonil' : '29.5" Boys'}
            </p>
            <p className="text-xs text-slate-700 mt-0.5">
              {isEs
                ? 'Al liderar por +10 puntos, retroceder de inmediato a media cancha.'
                : 'At +10 point lead, drop full-court press immediately to half-court.'}
            </p>
          </div>
        </div>

        {/* 5 Official CSD Rules */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {PLAYER_CSD_RULES.map((rule) => {
            const title = isEs ? rule.titleEs : rule.title;
            const summary = isEs ? rule.summaryEs : rule.summary;
            return (
              <div
                key={rule.num}
                className="rounded-xl bg-slate-50 border border-slate-200 p-3.5 flex items-start gap-3"
              >
                <span className="w-7 h-7 rounded-lg bg-[#172554] text-amber-300 font-athletic font-black text-sm flex items-center justify-center shrink-0">
                  {rule.num}
                </span>
                <div>
                  <h3 className="font-bold text-sm text-[#172554]">{title}</h3>
                  <p className="text-xs text-slate-700 mt-1 leading-relaxed">{summary}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 4. WEEKLY ROOM C105 ELIGIBILITY FORM (PRESERVED + PRINTABLE) */}
      <section
        aria-label={isEs ? 'Hoja Semanal de Elegibilidad' : 'Weekly Academic Eligibility Form'}
        className="rounded-2xl bg-white border-2 border-slate-300 p-5 sm:p-6 shadow-xs space-y-4"
      >
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div>
            <h2 className="font-athletic text-xl sm:text-2xl font-black text-[#172554] flex items-center gap-2">
              <ClipboardCheck className="w-5 h-5 text-emerald-700" aria-hidden="true" />
              {isEs
                ? 'Hoja Semanal de Elegibilidad Académica (Salón C105)'
                : 'Weekly Academic Eligibility Form (Room C105)'}
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
              {isEs
                ? 'Cada maestro marca Elegible o No Elegible (académico y conducta). Calificación C o superior + conducta satisfactoria + asistencia de medio día.'
                : 'Every teacher marks Eligible or Ineligible (academics & behavior). Requires C or above in every class + satisfactory behavior + half-day attendance.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <label className="inline-flex items-center gap-1.5 text-xs font-extrabold text-slate-700 bg-slate-50 border border-slate-300 rounded-xl px-3 min-h-[44px]">
              <Calendar className="w-4 h-4 text-[#1e3a8a]" aria-hidden="true" />
              <span>{isEs ? 'Semana:' : 'Week:'}</span>
              <input
                type="date"
                value={selectedWeekDate}
                onChange={(e) => onChangeWeekDate(e.target.value)}
                className="bg-transparent font-bold text-slate-900 focus:outline-none"
              />
            </label>
            <button
              type="button"
              onClick={() => triggerPrintDocument('eligibility')}
              className="inline-flex items-center gap-2 min-h-[44px] px-4 py-2 rounded-xl bg-[#172554] hover:bg-[#1e3a8a] text-white font-extrabold text-sm transition-colors"
            >
              <Printer className="w-4 h-4" aria-hidden="true" />
              {isEs ? 'Imprimir Hoja (1 Pág.)' : 'Print 1-Page Form'}
            </button>
          </div>
        </div>

        <div className="rounded-xl bg-red-50 border-2 border-red-300 p-3.5 text-xs sm:text-sm text-red-950 font-bold leading-snug">
          {isEs
            ? 'Regla de Elegibilidad de Maestros: Cada maestro marca [ ] ELEGIBLE o [ ] NO ELEGIBLE (Académico / Conducta). Si CUALQUIER maestro marca a un estudiante como NO ELEGIBLE por calificaciones o conducta, ese estudiante NO JUGARÁ esa semana.'
            : 'Teacher Clearance Rule: Every teacher checks [ ] ELIGIBLE or [ ] INELIGIBLE (Academics / Behavior). If ANY teacher marks a student INELIGIBLE due to academics or behavior, that student WILL NOT PLAY that week.'}
        </div>

        <div className="rounded-xl bg-blue-50/70 border border-blue-200 p-3.5 text-xs sm:text-sm text-slate-800 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 font-bold text-[#172554]">
            <ShieldCheck className="w-4 h-4 text-emerald-700 shrink-0" aria-hidden="true" />
            <span>
              {isEs ? 'Semana Seleccionada:' : 'Selected Week:'} {weekRangeLabel}
            </span>
          </div>
          <span className="font-semibold text-slate-700">
            {PROGRAM_INFO.boysCoCoachesLabel} · Room C105
          </span>
        </div>
      </section>

      {/* 5. BLUE DEVILS OPS CREW */}
      <section
        aria-label="Blue Devils Ops Crew Roles"
        className="rounded-2xl bg-white border border-slate-200 p-5 sm:p-6 shadow-xs space-y-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-athletic text-xl sm:text-2xl font-black text-[#172554] flex items-center gap-2">
              <Users className="w-5 h-5 text-teal-700" aria-hidden="true" />
              {isEs
                ? 'Equipo de Operaciones Blue Devils (Ops Crew)'
                : 'Blue Devils Ops Crew (Game-Day & Practice Leaders)'}
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
              {isEs
                ? 'Nuestros 4 Managers del Equipo / Operaciones hacen que el libro, reloj, estadísticas, video y banca funcionen como un equipo de campeonato.'
                : 'Our 4 Team Managers / Ops Crew leaders power the official scorebook, clock, live stats, game film, equipment, and championship bench energy.'}
            </p>
          </div>
          {onJumpToPlayerTools && (
            <button
              type="button"
              onClick={() => onJumpToPlayerTools('OPS')}
              className="min-h-[44px] px-4 py-2 rounded-xl bg-teal-700 hover:bg-teal-800 text-white font-extrabold text-xs sm:text-sm inline-flex items-center gap-1.5"
            >
              <BookOpen className="w-4 h-4" aria-hidden="true" />
              {isEs ? 'Guía de Operaciones' : 'Open Ops Guide'}
            </button>
          )}
        </div>

        {/* Official Blue Devils Ops Crew Poster */}
        <OfficialRosterPosters lang={lang} variant="single" posterId="ops" />

        {/* Named Boys Ops Roster Chips */}
        <div className="rounded-xl bg-teal-50/80 border border-teal-300 p-3.5 space-y-1.5">
          <p className="text-[11px] font-black uppercase tracking-wider text-teal-900">
            {isEs
              ? `Managers Oficiales / Equipo de Operaciones (${opsNames.length})`
              : `Official Team Managers / Ops Crew (${opsNames.length})`}
          </p>
          <div className="flex flex-wrap gap-1.5">
            {opsNames.map((name) => (
              <span
                key={name}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white border border-teal-400 text-xs font-extrabold text-teal-950"
              >
                <CheckCircle2 className="w-3 h-3 text-teal-700" aria-hidden="true" />
                {name}
              </span>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {COURT_BRIGADE_ROLES.map((role) => (
            <div
              key={role.num}
              className="rounded-xl bg-slate-50 border border-slate-200 p-3.5 space-y-1.5"
            >
              <p className="font-bold text-sm text-[#172554]">
                {role.num}. {isEs ? role.titleEs : role.title}
              </p>
              <p className="text-xs text-slate-800 leading-relaxed">
                {isEs ? role.leadDutyEs : role.leadDuty}
              </p>
              <p className="text-[11px] font-semibold text-teal-900">
                {isEs ? role.crossoverDutyEs : role.crossoverDuty}
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
