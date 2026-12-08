import { useMemo, useState } from 'react';
import { Calendar, FileCheck2, MapPin, MessageSquare, ShieldCheck } from 'lucide-react';
import { Lang, TabId, TEAM_DATA, UI } from '../data/teamData';
import { GameDayRulesGrid, PracticeBusAlert, SquadColorStrip } from './PracticeBusAlert';

interface Props {
  lang: Lang;
  onNavigate: (tab: TabId) => void;
}

export function BulletinTab({ lang, onNavigate }: Props) {
  const t = UI[lang];
  const [annFilter, setAnnFilter] = useState<'all' | 'schedule' | 'eligibility' | 'gear' | 'culture'>('all');
  const [winsFilter, setWinsFilter] = useState<'all' | 'conditioning' | 'teamwork' | 'attitude'>('all');

  const nextGame = useMemo(() => {
    const now = new Date();
    const todayIso = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(
      now.getDate()
    ).padStart(2, '0')}`;
    return (
      TEAM_DATA.gameSchedule.find((g) => g.isoDate >= todayIso) || TEAM_DATA.gameSchedule[0]
    );
  }, []);

  const filteredAnnouncements = TEAM_DATA.announcements.filter(
    (a) => annFilter === 'all' || a.category === annFilter
  );
  const filteredWins = TEAM_DATA.teamWinsMilestones.filter(
    (w) => winsFilter === 'all' || w.pillarKey === winsFilter
  );

  const catLabels: Record<string, string> = {
    all: t.filterAll,
    schedule: t.filterSchedule,
    eligibility: t.filterEligibility,
    gear: t.filterGear,
    culture: t.filterCulture,
  };

  return (
    <div className="space-y-6">
      {/* Welcome Hero Card */}
      <section className="overflow-hidden rounded-2xl bg-[#0f2547] text-white shadow-md">
        <div className="grid gap-6 p-5 sm:p-7 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-8">
            <p className="text-xs font-bold tracking-wider text-amber-400 uppercase">
              {t.heroKicker}
            </p>
            <h1 className="font-athletic mt-1.5 text-2xl font-extrabold tracking-tight sm:text-4xl">
              {t.heroTitle}
            </h1>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-200 sm:text-base">
              {t.heroWelcome}
            </p>
            <div className="mt-5 flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={() => onNavigate('eligibility')}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-amber-500 px-4 py-2.5 text-sm font-extrabold text-slate-950 transition hover:bg-amber-400"
              >
                <FileCheck2 className="h-4 w-4" />
                {t.heroBtnElig}
              </button>
              <button
                type="button"
                onClick={() => onNavigate('schedule')}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-blue-500"
              >
                <Calendar className="h-4 w-4" />
                {t.heroBtnSched}
              </button>
              <button
                type="button"
                onClick={() => onNavigate('contact')}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-white/30 bg-white/10 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-white/20"
              >
                <MessageSquare className="h-4 w-4" />
                {t.heroBtnContact}
              </button>
            </div>
          </div>

          <div className="rounded-xl border border-white/15 bg-white/10 p-4 lg:col-span-4">
            <div className="flex items-center gap-2 text-amber-300">
              <ShieldCheck className="h-5 w-5" />
              <span className="font-athletic text-sm font-extrabold uppercase">
                {lang === 'es' ? 'Programa 40 Fuertes · Solo Equipo' : '40-Strong · Team Wins Only'}
              </span>
            </div>
            <div className="mt-3 grid grid-cols-2 gap-2.5">
              <div className="rounded-lg bg-[#09172e]/70 p-3">
                <div className="font-athletic tabular-nums text-2xl font-extrabold text-amber-400">
                  5
                </div>
                <div className="text-xs leading-snug text-slate-200">
                  {lang === 'es' ? 'Escuadras de Color (Turnos 2 min)' : 'Color Squads (2-Min Shifts)'}
                </div>
              </div>
              <div className="rounded-lg bg-[#09172e]/70 p-3">
                <div className="font-athletic tabular-nums text-2xl font-extrabold text-amber-400">
                  10
                </div>
                <div className="text-xs leading-snug text-slate-200">
                  {lang === 'es' ? 'Parejas de Apoyo (20 Alumnos)' : 'Support Pairs (20 Crew)'}
                </div>
              </div>
            </div>
            <div className="mt-3 border-t border-white/15 pt-3 text-xs text-slate-200">
              <div>
                <strong>{TEAM_DATA.programInfo.coachName}</strong> · {TEAM_DATA.programInfo.coachRoom}
              </div>
              <div className="mt-0.5 text-amber-200">
                {TEAM_DATA.programInfo.coachEmail} · {TEAM_DATA.programInfo.parentTextCell}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Next Upcoming Game Highlight Card */}
      {nextGame && (
        <section className="rounded-xl border-2 border-blue-700 bg-white p-4 shadow-xs sm:p-5">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
            <div className="space-y-1">
              <div className="text-xs font-extrabold tracking-wide text-blue-700 uppercase">
                {t.nextGameKicker} · {nextGame.label[lang]} · {nextGame.date[lang]}
              </div>
              <h2 className="font-athletic text-xl font-extrabold text-[#0f2547] sm:text-2xl">
                {nextGame.matchup[lang]}
              </h2>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm font-semibold text-slate-700">
                <span>
                  {t.nextGameTipoff}{' '}
                  <strong className="tabular-nums text-[#0f2547]">{nextGame.tipoff[lang]}</strong>{' '}
                  <span className="font-normal text-slate-600">({nextGame.orderNote[lang]})</span>
                </span>
                <span className="inline-flex items-center gap-1 text-blue-800">
                  <MapPin className="h-4 w-4 shrink-0" />
                  <strong>{nextGame.venue[lang]}</strong> — {nextGame.address}
                </span>
              </div>
              {nextGame.badgeNote && (
                <p className="mt-1 inline-block rounded-md border border-amber-300 bg-amber-50 px-2.5 py-1 text-xs font-bold text-amber-900">
                  {nextGame.badgeNote[lang]}
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={() => onNavigate('schedule')}
              className="inline-flex min-h-[44px] shrink-0 items-center justify-center rounded-lg bg-[#0f2547] px-4 py-2.5 text-sm font-bold text-white transition hover:bg-blue-800"
            >
              {t.nextGameBtn}
            </button>
          </div>
        </section>
      )}

      {/* Prominent Practice / 4:00 PM Bus / Wednesday Half-Day Alert */}
      <PracticeBusAlert lang={lang} />

      {/* 5 Official Shirt & Squad Colors */}
      <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs sm:p-5">
        <h2 className="font-athletic text-xl font-extrabold text-[#0f2547]">{t.squadsTitle}</h2>
        <p className="mt-0.5 mb-3 text-sm text-slate-600">{t.squadsSub}</p>
        <SquadColorStrip lang={lang} />
      </section>

      {/* Three Non-Negotiable Pillars */}
      <section className="space-y-3">
        <h2 className="font-athletic text-xl font-extrabold text-[#0f2547] sm:text-2xl">
          {t.pillarsTitle}
        </h2>
        <div className="grid gap-3 md:grid-cols-3">
          <article className="rounded-xl border-t-4 border-t-blue-700 border-slate-200 bg-white p-4 shadow-xs">
            <div className="text-xs font-extrabold tracking-wide text-blue-700 uppercase">{t.p1Num}</div>
            <h3 className="font-athletic mt-1 text-lg font-extrabold text-[#0f2547]">{t.p1Title}</h3>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-700">{t.p1Desc}</p>
          </article>
          <article className="rounded-xl border-t-4 border-t-amber-500 border-slate-200 bg-white p-4 shadow-xs">
            <div className="text-xs font-extrabold tracking-wide text-amber-700 uppercase">{t.p2Num}</div>
            <h3 className="font-athletic mt-1 text-lg font-extrabold text-[#0f2547]">{t.p2Title}</h3>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-700">{t.p2Desc}</p>
          </article>
          <article className="rounded-xl border-t-4 border-t-emerald-600 border-slate-200 bg-white p-4 shadow-xs">
            <div className="text-xs font-extrabold tracking-wide text-emerald-700 uppercase">{t.p3Num}</div>
            <h3 className="font-athletic mt-1 text-lg font-extrabold text-[#0f2547]">{t.p3Title}</h3>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-700">{t.p3Desc}</p>
          </article>
        </div>
      </section>

      {/* Filterable Team & Parent Bulletin Board */}
      <section className="space-y-3">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <h2 className="font-athletic text-xl font-extrabold text-[#0f2547] sm:text-2xl">
              {t.bulletinTitle}
            </h2>
            <p className="text-sm text-slate-600">{t.bulletinSub}</p>
          </div>
          <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter announcements">
            {(['all', 'schedule', 'eligibility', 'gear', 'culture'] as const).map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setAnnFilter(cat)}
                aria-pressed={annFilter === cat}
                className={`min-h-[38px] rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                  annFilter === cat
                    ? 'bg-[#0f2547] text-white'
                    : 'border border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                {catLabels[cat]}
              </button>
            ))}
          </div>
        </div>

        <div className="grid gap-3">
          {filteredAnnouncements.map((a) => (
            <article
              key={a.id}
              className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs"
            >
              <div className="flex flex-wrap items-center gap-2 text-xs font-bold text-blue-700">
                <span>{catLabels[a.category]}</span>
                <span aria-hidden="true">·</span>
                <span className="text-slate-500">{a.date[lang]}</span>
              </div>
              <h3 className="font-athletic mt-1 text-base font-extrabold text-[#0f2547] sm:text-lg">
                {a.title[lang]}
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-700">{a.body[lang]}</p>
            </article>
          ))}
        </div>
      </section>

      {/* 3 Mandatory Game-Day Rules */}
      <GameDayRulesGrid lang={lang} />

      {/* 40-Strong Collective Team Wins Meters */}
      <section className="space-y-3">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <h2 className="font-athletic text-xl font-extrabold text-[#0f2547] sm:text-2xl">
              {t.winsTitle}
            </h2>
            <p className="text-sm text-slate-600">{t.winsSub}</p>
          </div>
          <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter team milestones">
            {[
              { k: 'all', l: t.winsAll },
              { k: 'conditioning', l: lang === 'es' ? 'Pilar 1' : 'Pillar 1' },
              { k: 'teamwork', l: lang === 'es' ? 'Pilar 2' : 'Pillar 2' },
              { k: 'attitude', l: lang === 'es' ? 'Pilar 3' : 'Pillar 3' },
            ].map((p) => (
              <button
                key={p.k}
                type="button"
                onClick={() => setWinsFilter(p.k as typeof winsFilter)}
                aria-pressed={winsFilter === p.k}
                className={`min-h-[38px] rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                  winsFilter === p.k
                    ? 'bg-blue-700 text-white'
                    : 'border border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                {p.l}
              </button>
            ))}
          </div>
        </div>

        <div className="grid gap-3 md:grid-cols-3">
          {filteredWins.map((w) => {
            const pct = Math.min(100, Math.round((w.current / w.target) * 100));
            return (
              <article
                key={w.id}
                className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-4 shadow-xs"
              >
                <div>
                  <div className="flex items-center justify-between text-xs font-bold text-slate-500">
                    <span>{w.pillar[lang]}</span>
                    <span className="tabular-nums text-[#0f2547]">{pct}%</span>
                  </div>
                  <h3 className="font-athletic mt-1 text-base font-extrabold text-[#0f2547]">
                    {w.title[lang]}
                  </h3>
                  <div className="mt-3 h-3 w-full overflow-hidden rounded-full bg-slate-200">
                    <div
                      className={`h-full rounded-full ${w.barColorClass}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <div className="tabular-nums mt-1.5 text-xs font-bold text-slate-700">
                    {w.current} {t.winsOf} {w.target} {w.unit[lang]}
                  </div>
                </div>
                <p className="mt-2.5 text-xs leading-relaxed text-slate-600">{w.note[lang]}</p>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}
