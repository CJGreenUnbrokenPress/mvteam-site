import { useState } from 'react';
import { Check, Droplets, Flame, X } from 'lucide-react';
import {
  FUEL_TIMELINE,
  GREEN_LIGHT_FOODS,
  Lang,
  RED_LIGHT_TRAPS,
  UI,
} from '../data/teamData';
import { safeGetStorage, safeSetStorage } from '../utils/helpers';
import { GameDayRulesGrid } from './PracticeBusAlert';

interface Props {
  lang: Lang;
}

export function FuelGuideTab({ lang }: Props) {
  const t = UI[lang];
  const [stageId, setStageId] = useState(FUEL_TIMELINE[0].id);
  const [waterMap, setWaterMap] = useState<Record<string, boolean>>(() => {
    try {
      const parsed = JSON.parse(safeGetStorage('mv_water_checks', '{}'));
      return parsed && typeof parsed === 'object' ? parsed : {};
    } catch {
      return {};
    }
  });

  const activeStage = FUEL_TIMELINE.find((s) => s.id === stageId) || FUEL_TIMELINE[0];
  const bottleKeys = ['b1', 'b2', 'b3', 'b4'] as const;
  const checkedCount = bottleKeys.filter((k) => !!waterMap[k]).length;

  const toggleBottle = (key: string) => {
    setWaterMap((prev) => {
      const next = { ...prev, [key]: !prev[key] };
      safeSetStorage('mv_water_checks', JSON.stringify(next));
      return next;
    });
  };

  return (
    <div className="space-y-6">
      <section className="rounded-2xl bg-[#0f2547] p-5 text-white shadow-sm sm:p-6">
        <div className="flex items-center gap-2 text-amber-400">
          <Flame className="h-5 w-5" />
          <h1 className="font-athletic text-2xl font-extrabold text-white">{t.fuelTitle}</h1>
        </div>
        <p className="mt-1 max-w-2xl text-sm text-slate-200">{t.fuelSub}</p>
      </section>

      {/* Interactive 5-Stage Countdown */}
      <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs sm:p-5">
        <div
          className="grid grid-cols-2 gap-2 sm:grid-cols-5"
          role="tablist"
          aria-label="Game-Day Fuel Countdown"
        >
          {FUEL_TIMELINE.map((st) => {
            const selected = st.id === stageId;
            return (
              <button
                key={st.id}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => setStageId(st.id)}
                className={`rounded-xl border p-3 text-left transition ${
                  selected
                    ? 'border-blue-700 bg-[#0f2547] text-white shadow-xs'
                    : 'border-slate-200 bg-slate-50 text-slate-800 hover:bg-slate-100'
                }`}
              >
                <div
                  className={`text-[11px] font-extrabold uppercase ${
                    selected ? 'text-amber-300' : 'text-blue-700'
                  }`}
                >
                  {st.step[lang]}
                </div>
                <div className="font-athletic mt-0.5 text-xs font-extrabold leading-snug">
                  {st.name[lang]}
                </div>
              </button>
            );
          })}
        </div>

        <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-4">
          <div className="flex flex-wrap items-center gap-2 text-xs font-extrabold">
            <span className="text-[#0f2547]">{activeStage.step[lang]}</span>
            <span className="text-slate-400">·</span>
            <span className="text-blue-700">
              {t.fuelWaterLbl} {activeStage.water[lang]}
            </span>
          </div>
          <h2 className="font-athletic mt-1 text-xl font-extrabold text-[#0f2547]">
            {activeStage.name[lang]}
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-800">{activeStage.food[lang]}</p>
          <div className="mt-3 rounded-lg border border-amber-300 bg-amber-50 px-3.5 py-2.5 text-xs font-semibold text-amber-950">
            <strong>{t.fuelTipLbl}</strong> {activeStage.tip[lang]}
          </div>
        </div>
      </section>

      {/* Daily 4-Bottle Phoenix Hydration Tracker */}
      <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs sm:p-5">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <h2 className="font-athletic text-lg font-extrabold text-[#0f2547]">{t.waterTitle}</h2>
            <p className="text-xs text-slate-600">{t.waterSub}</p>
          </div>
          <span className="tabular-nums text-sm font-extrabold text-blue-700">
            {checkedCount} / 4
          </span>
        </div>

        <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          {bottleKeys.map((k) => {
            const active = !!waterMap[k];
            return (
              <button
                key={k}
                type="button"
                aria-pressed={active}
                onClick={() => toggleBottle(k)}
                className={`flex min-h-[54px] items-center justify-center gap-2 rounded-xl border-2 px-3 py-2.5 text-xs font-extrabold transition ${
                  active
                    ? 'border-blue-700 bg-blue-50 text-blue-900'
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                <Droplets
                  className={`h-4 w-4 shrink-0 ${active ? 'fill-blue-600 text-blue-700' : 'text-slate-400'}`}
                />
                <span>{t[k]}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Green Light Fuel vs. Red Light Traps */}
      <section className="grid gap-4 md:grid-cols-2">
        <article className="rounded-xl border-2 border-emerald-500 bg-emerald-50/60 p-4 sm:p-5">
          <h2 className="font-athletic text-lg font-extrabold text-emerald-900">{t.greenTitle}</h2>
          <ul className="mt-3 space-y-2.5 text-sm text-slate-800">
            {GREEN_LIGHT_FOODS.map((item, idx) => (
              <li key={idx} className="flex items-start gap-2">
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" />
                <span>{item[lang]}</span>
              </li>
            ))}
          </ul>
        </article>

        <article className="rounded-xl border-2 border-red-400 bg-red-50/70 p-4 sm:p-5">
          <h2 className="font-athletic text-lg font-extrabold text-red-900">{t.redTitle}</h2>
          <ul className="mt-3 space-y-2.5 text-sm text-slate-800">
            {RED_LIGHT_TRAPS.map((item, idx) => (
              <li key={idx} className="flex items-start gap-2">
                <X className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
                <span>{item[lang]}</span>
              </li>
            ))}
          </ul>
        </article>
      </section>

      <GameDayRulesGrid lang={lang} />
    </div>
  );
}
