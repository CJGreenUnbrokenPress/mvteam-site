import { useEffect, useState } from 'react';
import { ChevronDown, ChevronUp, Pause, Play, Search, SkipForward, Users } from 'lucide-react';
import {
  CourtPoint,
  DRILL_STATIONS,
  Lang,
  SUPPORT_PAIRS,
  UI,
  UNIT_ROLES,
} from '../data/teamData';

interface Props {
  lang: Lang;
}

function lerpPoint(a: CourtPoint, b: CourtPoint, t: number): CourtPoint {
  return {
    x: a.x + (b.x - a.x) * t,
    y: a.y + (b.y - a.y) * t,
  };
}

export function DrillLabTab({ lang }: Props) {
  const t = UI[lang];
  const [selectedRoleId, setSelectedRoleId] = useState(UNIT_ROLES[0].id);
  const [stationId, setStationId] = useState<'A' | 'B' | 'C' | 'D'>('A');
  const [isPlaying, setIsPlaying] = useState(true);
  const [progress, setProgress] = useState(0);

  const [pairSearch, setPairSearch] = useState('');
  const [pairCat, setPairCat] = useState<'all' | 'ops' | 'court' | 'culture'>('all');
  const [openPairs, setOpenPairs] = useState<Record<number, boolean>>({ 1: true, 3: true, 10: true });

  const activeRole = UNIT_ROLES.find((r) => r.id === selectedRoleId) || UNIT_ROLES[0];
  const activeStation = DRILL_STATIONS.find((s) => s.id === stationId) || DRILL_STATIONS[0];

  useEffect(() => {
    if (!isPlaying) return;
    let rafId = 0;
    let lastTime = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      setProgress((prev) => (prev + dt * 0.45) % activeStation.frames.length);
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [isPlaying, activeStation.frames.length]);

  const frameCount = activeStation.frames.length;
  const baseIdx = Math.floor(progress) % frameCount;
  const nextIdx = (baseIdx + 1) % frameCount;
  const frac = progress - Math.floor(progress);
  const fA = activeStation.frames[baseIdx];
  const fB = activeStation.frames[nextIdx];

  const interpOffense = fA.offense.map((pt, i) => lerpPoint(pt, fB.offense[i], frac));
  const interpDefense = fA.defense.map((pt, i) => lerpPoint(pt, fB.defense[i], frac));
  const interpBall = lerpPoint(fA.ball, fB.ball, frac);

  const filteredPairs = SUPPORT_PAIRS.filter((p) => {
    if (pairCat !== 'all' && p.category !== pairCat) return false;
    const q = pairSearch.trim().toLowerCase();
    if (!q) return true;
    const haystack = [
      `pair ${p.num}`,
      `pareja ${p.num}`,
      p.title.en,
      p.title.es,
      p.prioA.en,
      p.prioA.es,
      p.prioB.en,
      p.prioB.es,
      p.prioC.en,
      p.prioC.es,
    ]
      .join(' ')
      .toLowerCase();
    return haystack.includes(q);
  });

  const togglePair = (num: number) => {
    setOpenPairs((prev) => ({ ...prev, [num]: !prev[num] }));
  };

  return (
    <div className="space-y-6">
      {/* 2-Minute Shifts & 5 Functional Roles */}
      <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs sm:p-5">
        <h1 className="font-athletic text-xl font-extrabold text-[#0f2547] sm:text-2xl">
          {t.shiftTitle}
        </h1>
        <p className="mt-1 text-sm text-slate-600">{t.shiftSub}</p>

        <div className="mt-4 grid gap-3 md:grid-cols-3">
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-3.5">
            <div className="tabular-nums text-sm font-extrabold text-[#0f2547]">{t.shift1Time}</div>
            <p className="mt-1 text-xs leading-relaxed text-slate-700">{t.shift1Text}</p>
          </div>
          <div className="rounded-lg border border-amber-300 bg-amber-50 p-3.5">
            <div className="tabular-nums text-sm font-extrabold text-amber-900">{t.shift2Time}</div>
            <p className="mt-1 text-xs leading-relaxed text-slate-800">{t.shift2Text}</p>
          </div>
          <div className="rounded-lg border border-blue-200 bg-blue-50 p-3.5">
            <div className="tabular-nums text-sm font-extrabold text-blue-900">{t.shift3Time}</div>
            <p className="mt-1 text-xs leading-relaxed text-slate-800">{t.shift3Text}</p>
          </div>
        </div>

        {/* 5 Functional Unit Roles */}
        <div className="mt-5">
          <p className="text-xs font-bold text-slate-600">{t.rolesHint}</p>
          <div className="mt-2 flex flex-wrap gap-2" role="tablist" aria-label="5 Functional Unit Roles">
            {UNIT_ROLES.map((role) => (
              <button
                key={role.id}
                type="button"
                role="tab"
                aria-selected={selectedRoleId === role.id}
                onClick={() => setSelectedRoleId(role.id)}
                className={`min-h-[40px] rounded-lg px-3.5 py-2 text-xs font-extrabold transition ${
                  selectedRoleId === role.id
                    ? 'bg-[#0f2547] text-white'
                    : 'border border-slate-300 bg-white text-slate-800 hover:bg-slate-50'
                }`}
              >
                #{role.num} · {role.title[lang]}
              </button>
            ))}
          </div>

          <div className="mt-3 grid gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4 md:grid-cols-2">
            <div>
              <div className="text-xs font-extrabold tracking-wide text-blue-700 uppercase">
                {t.roleOffense}
              </div>
              <p className="mt-1 text-sm text-slate-800">{activeRole.offense[lang]}</p>
            </div>
            <div>
              <div className="text-xs font-extrabold tracking-wide text-emerald-700 uppercase">
                {t.roleDefense}
              </div>
              <p className="mt-1 text-sm text-slate-800">{activeRole.defense[lang]}</p>
            </div>
            <div className="rounded-lg border border-amber-300 bg-amber-50 p-3">
              <div className="text-xs font-extrabold tracking-wide text-amber-800 uppercase">
                {t.roleCallout}
              </div>
              <div className="font-athletic mt-0.5 text-base font-extrabold text-[#0f2547]">
                {activeRole.callout[lang]}
              </div>
            </div>
            <div className="rounded-lg border border-blue-200 bg-blue-50 p-3">
              <div className="text-xs font-extrabold tracking-wide text-blue-800 uppercase">
                {t.roleImpact}
              </div>
              <p className="mt-0.5 text-sm font-medium text-slate-800">{activeRole.impact[lang]}</p>
            </div>
          </div>
        </div>
      </section>

      {/* Interactive Animated Inline SVG Half-Court (Stations A–D) */}
      <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs sm:p-5">
        <div className="flex flex-col justify-between gap-3 md:flex-row md:items-end">
          <div>
            <h2 className="font-athletic text-xl font-extrabold text-[#0f2547]">{t.courtTitle}</h2>
            <p className="text-sm text-slate-600">{t.courtSub}</p>
          </div>
          <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Drill Stations">
            {DRILL_STATIONS.map((st) => (
              <button
                key={st.id}
                type="button"
                role="tab"
                aria-selected={stationId === st.id}
                onClick={() => {
                  setStationId(st.id);
                  setProgress(0);
                }}
                className={`min-h-[40px] rounded-lg px-3.5 py-2 text-xs font-extrabold transition ${
                  stationId === st.id
                    ? 'bg-blue-700 text-white'
                    : 'border border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                {lang === 'es' ? `Estación ${st.id}` : `Station ${st.id}`}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-4 grid gap-5 lg:grid-cols-12 lg:items-start">
          {/* Inline SVG Half-Court */}
          <div className="lg:col-span-6">
            <div className="overflow-hidden rounded-xl border-2 border-[#0f2547] bg-[#f8e6c8] p-2 shadow-inner">
              <svg
                viewBox="0 0 400 320"
                className="h-auto w-full"
                role="img"
                aria-label={activeStation.name[lang]}
              >
                {/* Hardwood Floor */}
                <rect x="8" y="8" width="384" height="304" rx="6" fill="#f3d4a0" stroke="#0f2547" strokeWidth="3" />
                {/* Paint / Key */}
                <rect x="132" y="8" width="136" height="148" fill="#1d4ed8" fillOpacity="0.14" stroke="#0f2547" strokeWidth="2.5" />
                {/* Free-throw circle */}
                <circle cx="200" cy="156" r="46" fill="none" stroke="#0f2547" strokeWidth="2.5" />
                {/* 3-Point Arc */}
                <path
                  d="M 38 8 L 38 96 A 162 162 0 0 0 362 96 L 362 8"
                  fill="none"
                  stroke="#0f2547"
                  strokeWidth="2.5"
                />
                {/* Backboard & Rim */}
                <line x1="168" y1="30" x2="232" y2="30" stroke="#0f2547" strokeWidth="4" />
                <circle cx="200" cy="44" r="10" fill="none" stroke="#d97706" strokeWidth="3.5" />
                {/* Half-court center arc */}
                <path d="M 155 312 A 45 45 0 0 1 245 312" fill="none" stroke="#0f2547" strokeWidth="2.5" />

                {/* Opposition Defenders (X) */}
                {interpDefense.map((pt, idx) => (
                  <g key={`def-${idx}`} transform={`translate(${pt.x}, ${pt.y})`}>
                    <circle r="13" fill="#dc2626" stroke="#ffffff" strokeWidth="2" />
                    <text
                      textAnchor="middle"
                      dy="4"
                      fill="#ffffff"
                      fontSize="12"
                      fontWeight="800"
                    >
                      X{idx + 1}
                    </text>
                  </g>
                ))}

                {/* Blue Devils 5-Player Unit (1-5) */}
                {interpOffense.map((pt, idx) => (
                  <g key={`off-${idx}`} transform={`translate(${pt.x}, ${pt.y})`}>
                    <circle r="15" fill="#0f2547" stroke="#facc15" strokeWidth="2.5" />
                    <text
                      textAnchor="middle"
                      dy="4.5"
                      fill="#ffffff"
                      fontSize="13"
                      fontWeight="800"
                    >
                      {idx + 1}
                    </text>
                  </g>
                ))}

                {/* Basketball */}
                <g transform={`translate(${interpBall.x}, ${interpBall.y})`}>
                  <circle r="8.5" fill="#d97706" stroke="#0f2547" strokeWidth="2" />
                  <path d="M -8 0 H 8 M 0 -8 V 8" stroke="#0f2547" strokeWidth="1.2" />
                </g>
              </svg>
            </div>

            {/* Active Step Caption & Controls */}
            <div className="mt-2.5 rounded-lg bg-[#0f2547] px-3.5 py-2 text-xs font-bold text-amber-300">
              {fA.label[lang]}
            </div>
            <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2">
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setIsPlaying((p) => !p)}
                  className="inline-flex min-h-[42px] items-center gap-1.5 rounded-lg bg-blue-700 px-4 py-2 text-xs font-extrabold text-white transition hover:bg-blue-800"
                >
                  {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                  {isPlaying ? t.btnPause : t.btnPlay}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsPlaying(false);
                    setProgress((prev) => (Math.floor(prev) + 1) % frameCount);
                  }}
                  className="inline-flex min-h-[42px] items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-bold text-slate-800 hover:bg-slate-50"
                >
                  <SkipForward className="h-4 w-4" />
                  {t.btnStep}
                </button>
              </div>
              <div className="flex flex-wrap items-center gap-3 text-xs font-semibold text-slate-600">
                <span className="inline-flex items-center gap-1">
                  <span className="h-3 w-3 rounded-full bg-[#0f2547]" />
                  {t.legendOff}
                </span>
                <span className="inline-flex items-center gap-1">
                  <span className="h-3 w-3 rounded-full bg-red-600" />
                  {t.legendDef}
                </span>
                <span className="inline-flex items-center gap-1">
                  <span className="h-3 w-3 rounded-full bg-amber-600" />
                  {t.legendBall}
                </span>
              </div>
            </div>
          </div>

          {/* Station Details & Scoring Standard */}
          <div className="space-y-3 lg:col-span-6">
            <div>
              <span className="text-xs font-extrabold text-blue-700 uppercase">
                {activeStation.pillar[lang]} · {activeStation.duration[lang]}
              </span>
              <h3 className="font-athletic mt-0.5 text-xl font-extrabold text-[#0f2547]">
                {activeStation.name[lang]}
              </h3>
            </div>

            <div className="rounded-xl border border-amber-300 bg-amber-50 p-3.5">
              <div className="text-xs font-extrabold tracking-wide text-amber-900 uppercase">
                {t.scoredByLabel}
              </div>
              <p className="mt-1 text-sm font-semibold text-slate-900">
                {activeStation.scoredBy[lang]}
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
              <div className="text-xs font-extrabold tracking-wide text-[#0f2547] uppercase">
                {t.keyCuesLabel}
              </div>
              <ul className="mt-2 space-y-2 text-sm text-slate-700">
                {activeStation.cues.map((cue, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#0f2547] text-xs font-extrabold text-white">
                      {idx + 1}
                    </span>
                    <span>{cue[lang]}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* 10 Two-Person Support Pairs Explorer */}
      <section className="space-y-3">
        <div className="flex items-center gap-2">
          <Users className="h-5 w-5 text-blue-700" />
          <h2 className="font-athletic text-xl font-extrabold text-[#0f2547] sm:text-2xl">
            {t.pairsTitle}
          </h2>
        </div>
        <p className="text-sm text-slate-600">{t.pairsSub}</p>

        <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={pairSearch}
              onChange={(e) => setPairSearch(e.target.value)}
              placeholder={t.pairsSearchPh}
              className="w-full rounded-lg border border-slate-300 bg-white py-2.5 pr-3 pl-9 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
            />
          </div>
          <div className="flex flex-wrap gap-1.5">
            {(
              [
                { k: 'all', l: t.pairsAll },
                { k: 'ops', l: t.pairsOps },
                { k: 'court', l: t.pairsCourt },
                { k: 'culture', l: t.pairsCulture },
              ] as const
            ).map((c) => (
              <button
                key={c.k}
                type="button"
                onClick={() => setPairCat(c.k)}
                className={`min-h-[38px] rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                  pairCat === c.k
                    ? 'bg-[#0f2547] text-white'
                    : 'border border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                {c.l}
              </button>
            ))}
          </div>
        </div>

        <div className="grid gap-2.5 md:grid-cols-2">
          {filteredPairs.map((pair) => {
            const isOpen = !!openPairs[pair.num];
            return (
              <article
                key={pair.num}
                className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs"
              >
                <button
                  type="button"
                  onClick={() => togglePair(pair.num)}
                  aria-expanded={isOpen}
                  className="flex w-full items-center justify-between gap-3 px-4 py-3.5 text-left hover:bg-slate-50"
                >
                  <span className="font-athletic text-sm font-extrabold text-[#0f2547] sm:text-base">
                    {pair.title[lang]}
                  </span>
                  {isOpen ? (
                    <ChevronUp className="h-4 w-4 shrink-0 text-slate-500" />
                  ) : (
                    <ChevronDown className="h-4 w-4 shrink-0 text-slate-500" />
                  )}
                </button>
                {isOpen && (
                  <div className="space-y-2.5 border-t border-slate-100 bg-slate-50/70 px-4 py-3 text-xs leading-relaxed">
                    <div>
                      <div className="font-extrabold text-blue-800 uppercase">{t.prioA}</div>
                      <p className="mt-0.5 text-slate-800">{pair.prioA[lang]}</p>
                    </div>
                    <div>
                      <div className="font-extrabold text-amber-800 uppercase">{t.prioB}</div>
                      <p className="mt-0.5 text-slate-700">{pair.prioB[lang]}</p>
                    </div>
                    <div>
                      <div className="font-extrabold text-emerald-800 uppercase">{t.prioC}</div>
                      <p className="mt-0.5 text-slate-700">{pair.prioC[lang]}</p>
                    </div>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}
