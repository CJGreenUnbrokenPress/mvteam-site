import { AlertTriangle, Bus, CheckCircle2, Clock, Droplets, Sparkles, Trophy } from 'lucide-react';
import { Lang, UI } from '../data/teamData';

interface Props {
  lang: Lang;
}

export function PracticeBusAlert({ lang }: Props) {
  const t = UI[lang];
  return (
    <section
      aria-label="Practice, Bus, and Wednesday Half-Day Alert"
      className="grid gap-3 md:grid-cols-2"
    >
      <div className="rounded-xl border-2 border-amber-400 bg-amber-50 p-4 shadow-xs">
        <div className="flex items-start gap-3">
          <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-amber-600 text-white">
            <Bus className="h-5 w-5" />
          </div>
          <div>
            <h2 className="font-athletic text-base font-extrabold text-[#0f2547] sm:text-lg">
              {t.busRegularTitle}
            </h2>
            <p className="mt-1 text-sm leading-relaxed text-slate-800">{t.busRegularText}</p>
            <p className="mt-2 inline-flex items-center gap-1.5 rounded-md bg-amber-100 px-2.5 py-1 text-xs font-bold text-amber-950">
              <Clock className="h-3.5 w-3.5 shrink-0" />
              {t.promptPickupLine}
            </p>
          </div>
        </div>
      </div>

      <div className="rounded-xl border-2 border-red-500 bg-red-50 p-4 shadow-xs">
        <div className="flex items-start gap-3">
          <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-red-600 text-white">
            <AlertTriangle className="h-5 w-5" />
          </div>
          <div>
            <h2 className="font-athletic text-base font-extrabold text-red-900 sm:text-lg">
              {t.busWedTitle}
            </h2>
            <p className="mt-1 text-sm leading-relaxed font-medium text-red-950">{t.busWedText}</p>
          </div>
        </div>
      </div>
    </section>
  );
}

export function GameDayRulesGrid({ lang }: Props) {
  const t = UI[lang];
  return (
    <section className="space-y-3">
      <div>
        <h2 className="font-athletic text-xl font-extrabold text-[#0f2547] sm:text-2xl">
          {t.csdRulesTitle}
        </h2>
        <p className="text-sm text-slate-600">{t.csdRulesSub}</p>
      </div>
      <div className="grid gap-3 md:grid-cols-3">
        <article className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
          <div className="flex items-center gap-2 text-blue-700">
            <Droplets className="h-5 w-5 shrink-0" />
            <h3 className="font-athletic text-base font-extrabold">{t.csdRule1Title}</h3>
          </div>
          <p className="mt-2 text-sm leading-relaxed text-slate-700">{t.csdRule1Body}</p>
        </article>
        <article className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
          <div className="flex items-center gap-2 text-emerald-700">
            <Sparkles className="h-5 w-5 shrink-0" />
            <h3 className="font-athletic text-base font-extrabold">{t.csdRule2Title}</h3>
          </div>
          <p className="mt-2 text-sm leading-relaxed text-slate-700">{t.csdRule2Body}</p>
        </article>
        <article className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
          <div className="flex items-center gap-2 text-amber-700">
            <Trophy className="h-5 w-5 shrink-0" />
            <h3 className="font-athletic text-base font-extrabold">{t.csdRule3Title}</h3>
          </div>
          <p className="mt-2 text-sm leading-relaxed text-slate-700">{t.csdRule3Body}</p>
        </article>
      </div>
    </section>
  );
}

export function SquadColorStrip({ lang }: Props) {
  return (
    <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-5">
      {[
        { cls: 'squad-red', en: 'Red Squad', es: 'Escuadra Roja', subEn: '5-Man Shift', subEs: 'Turno de 5' },
        { cls: 'squad-yellow', en: 'Yellow Squad', es: 'Escuadra Amarilla', subEn: '5-Man Shift', subEs: 'Turno de 5' },
        { cls: 'squad-blue', en: 'Blue Squad', es: 'Escuadra Azul', subEn: '5-Man Shift', subEs: 'Turno de 5' },
        { cls: 'squad-black', en: 'Black Squad', es: 'Escuadra Negra', subEn: '5-Man Shift', subEs: 'Turno de 5' },
        { cls: 'squad-green', en: 'Green Squad', es: 'Escuadra Verde', subEn: '5-Man Shift', subEs: 'Turno de 5' },
      ].map((sq) => (
        <div
          key={sq.cls}
          className={`${sq.cls} flex flex-col items-start justify-between rounded-xl px-3.5 py-3 shadow-xs`}
        >
          <span className="font-athletic text-sm font-extrabold sm:text-base">
            {lang === 'es' ? sq.es : sq.en}
          </span>
          <span className="mt-0.5 flex items-center gap-1 text-xs font-semibold opacity-90">
            <CheckCircle2 className="h-3.5 w-3.5" />
            {lang === 'es' ? sq.subEs : sq.subEn}
          </span>
        </div>
      ))}
    </div>
  );
}
