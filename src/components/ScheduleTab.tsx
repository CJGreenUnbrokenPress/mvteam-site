import { Fragment, useState } from 'react';
import { AlertTriangle, Check, Copy, MapPin, Shield } from 'lucide-react';
import { GameFilterGroup, Lang, TEAM_DATA, UI } from '../data/teamData';
import { copyTextSafely } from '../utils/helpers';
import { GameDayRulesGrid, PracticeBusAlert } from './PracticeBusAlert';

interface Props {
  lang: Lang;
}

export function ScheduleTab({ lang }: Props) {
  const t = UI[lang];
  const [filter, setFilter] = useState<'all' | GameFilterGroup>('all');
  const [copiedGymId, setCopiedGymId] = useState<string | null>(null);

  const filteredGames = TEAM_DATA.gameSchedule.filter(
    (g) => filter === 'all' || g.filterGroup === filter
  );

  const handleCopyAddress = async (gymId: string, address: string) => {
    await copyTextSafely(address);
    setCopiedGymId(gymId);
    window.setTimeout(() => {
      setCopiedGymId((cur) => (cur === gymId ? null : cur));
    }, 2200);
  };

  const siteBadge = (group: GameFilterGroup) => {
    if (group === 'mv') {
      return { text: t.siteMv, cls: 'text-blue-700' };
    }
    if (group === 'road') {
      return { text: t.siteRoad, cls: 'text-amber-700' };
    }
    return { text: t.sitePost, cls: 'text-[#0f2547]' };
  };

  return (
    <div className="space-y-6">
      <PracticeBusAlert lang={lang} />

      {/* Daily After-School Flow */}
      <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs sm:p-5">
        <h2 className="font-athletic text-xl font-extrabold text-[#0f2547]">{t.schedFlowTitle}</h2>
        <div className="mt-3 grid gap-3 md:grid-cols-3">
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-3.5">
            <div className="tabular-nums text-sm font-extrabold text-[#0f2547]">{t.flow1Time}</div>
            <p className="mt-1 text-sm text-slate-700">{t.flow1Desc}</p>
          </div>
          <div className="rounded-lg border border-blue-200 bg-blue-50 p-3.5">
            <div className="tabular-nums text-sm font-extrabold text-blue-900">{t.flow2Time}</div>
            <p className="mt-1 text-sm text-slate-800">{t.flow2Desc}</p>
          </div>
          <div className="rounded-lg border border-amber-300 bg-amber-50 p-3.5">
            <div className="tabular-nums text-sm font-extrabold text-amber-900">{t.flow3Time}</div>
            <p className="mt-1 text-sm text-slate-800">{t.flow3Desc}</p>
          </div>
        </div>
      </section>

      {/* Weekly Mon–Fri Matrix */}
      <section className="space-y-3">
        <h2 className="font-athletic text-xl font-extrabold text-[#0f2547]">{t.schedWeekTitle}</h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {TEAM_DATA.weeklyPracticeAndBus.map((d) => (
            <article
              key={d.dayKey}
              className={`rounded-xl border p-3.5 shadow-xs ${
                d.hasPractice
                  ? 'border-slate-200 bg-white'
                  : 'border-2 border-red-400 bg-red-50'
              }`}
            >
              <div className="font-athletic text-base font-extrabold text-[#0f2547]">
                {d.day[lang]}
              </div>
              <div
                className={`mt-1 text-xs font-extrabold ${
                  d.hasPractice ? 'text-blue-700' : 'text-red-700'
                }`}
              >
                {d.hasPractice ? t.busYesLabel : t.busNoLabel}
              </div>
              <div className="tabular-nums mt-1.5 text-xs font-semibold text-slate-500">
                {d.time[lang]}
              </div>
              <p className="mt-2 text-xs leading-relaxed text-slate-700">{d.focus[lang]}</p>
            </article>
          ))}
        </div>
      </section>

      {/* Official 2026–27 Boys Basketball Schedule */}
      <section className="space-y-3">
        <div className="flex flex-col justify-between gap-3 md:flex-row md:items-end">
          <div>
            <h2 className="font-athletic text-xl font-extrabold text-[#0f2547] sm:text-2xl">
              {t.schedGamesTitle}
            </h2>
            <p className="text-sm text-slate-600">{t.schedGamesSub}</p>
          </div>
          <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter games">
            {(
              [
                { k: 'all', l: t.gamesFilterAll },
                { k: 'mv', l: t.gamesFilterMv },
                { k: 'road', l: t.gamesFilterRoad },
                { k: 'post', l: t.gamesFilterPost },
              ] as const
            ).map((f) => (
              <button
                key={f.k}
                type="button"
                onClick={() => setFilter(f.k)}
                aria-pressed={filter === f.k}
                className={`min-h-[40px] rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                  filter === f.k
                    ? 'bg-[#0f2547] text-white'
                    : 'border border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                {f.l}
              </button>
            ))}
          </div>
        </div>

        {/* Desktop Table */}
        <div className="hidden overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs md:block">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead className="bg-[#0f2547] text-xs font-bold tracking-wide text-white uppercase">
                <tr>
                  <th className="px-4 py-3">{t.colGame}</th>
                  <th className="px-4 py-3">{t.colDate}</th>
                  <th className="px-4 py-3">{t.colMatchup}</th>
                  <th className="px-4 py-3">{t.colTipoff}</th>
                  <th className="px-4 py-3">{t.colVenue}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {filteredGames.map((g) => {
                  const badge = siteBadge(g.filterGroup);
                  return (
                    <Fragment key={g.id}>
                      <tr className="hover:bg-slate-50">
                        <td className="px-4 py-3 align-top">
                          <div className="tabular-nums font-extrabold text-[#0f2547]">
                            {g.label[lang]}
                          </div>
                          <div className={`text-xs font-bold ${badge.cls}`}>{badge.text}</div>
                        </td>
                        <td className="tabular-nums whitespace-nowrap px-4 py-3 align-top font-semibold text-slate-800">
                          {g.date[lang]}
                        </td>
                        <td className="px-4 py-3 align-top">
                          <div className="font-bold text-[#0f2547]">{g.matchup[lang]}</div>
                          {g.badgeNote && (
                            <div className="mt-1 inline-block rounded-md border border-amber-300 bg-amber-50 px-2 py-0.5 text-xs font-semibold text-amber-900">
                              {g.badgeNote[lang]}
                            </div>
                          )}
                        </td>
                        <td className="px-4 py-3 align-top">
                          <div className="tabular-nums whitespace-nowrap font-extrabold text-[#0f2547]">
                            {g.tipoff[lang]}
                          </div>
                          <div className="text-xs text-slate-600">{g.orderNote[lang]}</div>
                        </td>
                        <td className="px-4 py-3 align-top">
                          <div className="font-bold text-slate-900">{g.venue[lang]}</div>
                          <div className="text-xs text-slate-600">{g.address}</div>
                        </td>
                      </tr>
                      {g.afterNote && (
                        <tr className="bg-blue-50/90">
                          <td colSpan={5} className="px-4 py-2.5 text-xs font-bold text-[#0f2547]">
                            {g.afterNote[lang]}
                          </td>
                        </tr>
                      )}
                    </Fragment>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Mobile Cards (Zero Horizontal Overflow at 360px) */}
        <div className="space-y-3 md:hidden">
          {filteredGames.map((g) => {
            const badge = siteBadge(g.filterGroup);
            return (
              <Fragment key={g.id}>
                <article className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
                  <div className="flex items-center justify-between gap-2 text-xs font-bold">
                    <span className="tabular-nums text-[#0f2547]">
                      {g.label[lang]} · {g.date[lang]}
                    </span>
                    <span className={badge.cls}>{badge.text}</span>
                  </div>
                  <h3 className="font-athletic mt-1 text-base font-extrabold text-[#0f2547]">
                    {g.matchup[lang]}
                  </h3>
                  <div className="mt-2 space-y-1 text-sm text-slate-700">
                    <div>
                      <strong className="tabular-nums text-[#0f2547]">
                        {t.colTipoff}: {g.tipoff[lang]}
                      </strong>{' '}
                      <span className="text-xs text-slate-600">({g.orderNote[lang]})</span>
                    </div>
                    <div className="text-xs font-semibold text-slate-800">
                      {g.venue[lang]} — <span className="font-normal text-slate-600">{g.address}</span>
                    </div>
                  </div>
                  {g.badgeNote && (
                    <div className="mt-2 rounded-md border border-amber-300 bg-amber-50 px-2.5 py-1.5 text-xs font-semibold text-amber-900">
                      {g.badgeNote[lang]}
                    </div>
                  )}
                </article>
                {g.afterNote && (
                  <div className="rounded-xl border border-blue-200 bg-blue-50 px-3.5 py-2.5 text-xs font-bold text-[#0f2547]">
                    {g.afterNote[lang]}
                  </div>
                )}
              </Fragment>
            );
          })}
        </div>
      </section>

      {/* Creighton District Gym Directory */}
      <section className="space-y-3">
        <div>
          <h2 className="font-athletic text-xl font-extrabold text-[#0f2547] sm:text-2xl">
            {t.gymDirTitle}
          </h2>
          <p className="text-sm text-slate-600">{t.gymDirSub}</p>
        </div>

        <div className="grid gap-3 md:grid-cols-2">
          {TEAM_DATA.gymDirectory.map((gym) => {
            const isCopied = copiedGymId === gym.id;
            return (
              <article
                key={gym.id}
                className={`flex flex-col justify-between gap-3 rounded-xl p-4 shadow-xs ${
                  gym.gateAlert
                    ? 'border-2 border-amber-400 bg-amber-50/70'
                    : 'border border-slate-200 bg-white'
                }`}
              >
                <div>
                  <div className="flex items-start gap-2">
                    <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-blue-700" />
                    <div>
                      <h3 className="font-athletic text-base font-extrabold text-[#0f2547]">
                        {gym.name[lang]}
                      </h3>
                      <p className="text-xs font-bold text-blue-700">{gym.hosts[lang]}</p>
                    </div>
                  </div>
                  <p className="mt-2 text-sm font-bold text-slate-900">{gym.address}</p>
                  {gym.gateAlert && (
                    <div className="mt-2.5 flex items-start gap-2 rounded-lg border border-red-300 bg-red-50 p-2.5 text-xs font-bold text-red-900">
                      <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
                      <span>{gym.gateAlert[lang]}</span>
                    </div>
                  )}
                </div>

                <div>
                  <button
                    type="button"
                    onClick={() => handleCopyAddress(gym.id, gym.address)}
                    className={`inline-flex min-h-[42px] items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-bold transition ${
                      isCopied
                        ? 'bg-emerald-600 text-white'
                        : 'border border-slate-300 bg-white text-[#0f2547] hover:bg-slate-50'
                    }`}
                  >
                    {isCopied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                    {isCopied ? t.btnCopiedAddr : t.btnCopyAddr}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* CSD League Standings & Team-Defense Tiebreaker Box */}
      <section className="rounded-2xl bg-[#0f2547] p-5 text-white shadow-sm sm:p-6">
        <div className="flex items-center gap-2 text-amber-400">
          <Shield className="h-5 w-5" />
          <h2 className="font-athletic text-xl font-extrabold text-white">{t.playoffTitle}</h2>
        </div>
        <p className="mt-1 text-sm text-slate-200">{t.playoffSub}</p>
        <div className="mt-4 grid grid-cols-3 gap-2.5">
          <div className="rounded-xl border border-white/15 bg-white/10 p-3 text-center">
            <div className="font-athletic tabular-nums text-base font-extrabold text-amber-400 sm:text-lg">
              {t.playoffWin}
            </div>
          </div>
          <div className="rounded-xl border border-white/15 bg-white/10 p-3 text-center">
            <div className="font-athletic tabular-nums text-base font-extrabold text-amber-400 sm:text-lg">
              {t.playoffTie}
            </div>
          </div>
          <div className="rounded-xl border border-white/15 bg-white/10 p-3 text-center">
            <div className="font-athletic tabular-nums text-base font-extrabold text-slate-200 sm:text-lg">
              {t.playoffLoss}
            </div>
          </div>
        </div>
        <div className="mt-4 rounded-xl border border-amber-400/50 bg-white/10 p-4">
          <div className="font-athletic text-base font-extrabold text-amber-300">
            {t.playoffTbTitle}
          </div>
          <p className="mt-1 text-sm leading-relaxed text-slate-100">{t.playoffTbBody}</p>
        </div>
      </section>

      {/* 3 Mandatory Game-Day Rules */}
      <GameDayRulesGrid lang={lang} />
    </div>
  );
}
