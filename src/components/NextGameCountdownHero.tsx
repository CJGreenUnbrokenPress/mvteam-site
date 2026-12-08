import { useEffect, useMemo, useState } from 'react';
import { Calendar, Check, Copy, Droplets, MapPin, Radio, Trophy } from 'lucide-react';
import { GameScheduleItem, Lang, TabId, TEAM_DATA, UI } from '../data/teamData';
import { copyTextSafely } from '../utils/helpers';

interface Props {
  lang: Lang;
  onNavigate: (tab: TabId) => void;
}

const LIVE_WINDOW_MS = 75 * 60 * 1000;

interface CountdownTarget {
  mode: 'pregame' | 'live' | 'complete';
  game: GameScheduleItem | null;
  remainingMs: number;
}

function computeCountdownTarget(nowMs: number): CountdownTarget {
  const scheduled = TEAM_DATA.gameSchedule.filter((g) => Boolean(g.startIso));
  for (const game of scheduled) {
    const startMs = Date.parse(game.startIso!);
    if (Number.isNaN(startMs)) continue;
    const endMs = startMs + LIVE_WINDOW_MS;
    if (nowMs < endMs) {
      if (nowMs < startMs) {
        return { mode: 'pregame', game, remainingMs: startMs - nowMs };
      }
      return { mode: 'live', game, remainingMs: 0 };
    }
  }
  return { mode: 'complete', game: null, remainingMs: 0 };
}

export function NextGameCountdownHero({ lang, onNavigate }: Props) {
  const t = UI[lang];
  const [nowMs, setNowMs] = useState<number>(() => Date.now());
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const intervalId = window.setInterval(() => {
      setNowMs(Date.now());
    }, 1000);
    return () => window.clearInterval(intervalId);
  }, []);

  const target = useMemo(() => computeCountdownTarget(nowMs), [nowMs]);

  const handleCopyAddress = async (address: string) => {
    await copyTextSafely(address);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2200);
  };

  /* Post-Season Complete State (after Feb 25, 2027 + 75 mins) */
  if (target.mode === 'complete' || !target.game) {
    return (
      <section
        aria-label="Season Complete Banner"
        className="overflow-hidden rounded-2xl border-2 border-amber-400 bg-gradient-to-br from-[#0f2547] via-[#133261] to-[#09172e] p-5 text-white shadow-lg sm:p-7"
      >
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 rounded-md bg-amber-500/20 px-3 py-1 text-xs font-extrabold tracking-wider text-amber-300 uppercase">
              <Trophy className="h-4 w-4" />
              mvteam.win · 2026–27
            </div>
            <h2 className="font-athletic text-2xl font-extrabold text-white sm:text-3xl">
              {t.cdSeasonDoneTitle}
            </h2>
            <p className="max-w-2xl text-sm text-slate-200">{t.cdSeasonDoneSub}</p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('board')}
            className="inline-flex min-h-[44px] shrink-0 items-center justify-center rounded-xl bg-amber-500 px-5 py-2.5 text-sm font-extrabold text-slate-950 transition hover:bg-amber-400"
          >
            {t.tabBoard}
          </button>
        </div>
      </section>
    );
  }

  const game = target.game;
  const totalSec = Math.max(0, Math.floor(target.remainingMs / 1000));
  const days = Math.floor(totalSec / 86400);
  const hours = Math.floor((totalSec % 86400) / 3600);
  const mins = Math.floor((totalSec % 3600) / 60);
  const secs = totalSec % 60;

  const siteBadge =
    game.filterGroup === 'mv'
      ? { label: t.cdBadgeHome, cls: 'bg-blue-600 text-white border border-blue-400' }
      : game.filterGroup === 'road'
      ? { label: t.cdBadgeAway, cls: 'bg-amber-500 text-slate-950 border border-amber-300' }
      : { label: t.cdBadgePost, cls: 'bg-emerald-600 text-white border border-emerald-400' };

  return (
    <section
      aria-label="Next Game Live Scoreboard Countdown"
      className="overflow-hidden rounded-2xl border-2 border-amber-500/70 bg-gradient-to-br from-[#09172e] via-[#0f2547] to-[#163464] text-white shadow-lg"
    >
      {/* Top Scoreboard Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/15 bg-[#071225]/90 px-4 py-2.5 sm:px-6">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[11px] font-extrabold tracking-widest text-amber-400 uppercase">
            {t.cdKicker}
          </span>
          {game.gameCountLabel && (
            <span className="rounded bg-white/10 px-2 py-0.5 text-[11px] font-extrabold text-white">
              {game.gameCountLabel[lang]}
            </span>
          )}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className={`rounded-md px-2.5 py-1 text-[11px] font-extrabold uppercase ${siteBadge.cls}`}>
            {siteBadge.label}
          </span>
          <span className="inline-flex items-center gap-1 rounded-md border border-sky-400/50 bg-sky-500/20 px-2.5 py-1 text-[11px] font-extrabold text-sky-200">
            <Droplets className="h-3.5 w-3.5 shrink-0" />
            {t.cdWaterPill}
          </span>
        </div>
      </div>

      {/* Main Scoreboard Body */}
      <div className="grid gap-5 p-4 sm:p-6 lg:grid-cols-12 lg:items-center">
        {/* Left: Matchup + Details */}
        <div className="space-y-2 lg:col-span-6">
          <div className="tabular-nums text-xs font-extrabold tracking-wide text-amber-300 uppercase">
            {game.date[lang]} · {t.nextGameTipoff} {game.tipoff[lang]} ({game.orderNote[lang]})
          </div>
          <h2 className="font-athletic text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
            {game.matchup[lang]}
          </h2>
          <div className="flex items-start gap-1.5 text-sm font-semibold text-slate-200">
            <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
            <span>
              <strong className="text-white">{game.venue[lang]}</strong> — {game.address}
            </span>
          </div>
          {game.badgeNote && (
            <div className="inline-block rounded-md border border-amber-400/40 bg-amber-500/15 px-2.5 py-1 text-xs font-bold text-amber-200">
              {game.badgeNote[lang]}
            </div>
          )}

          <div className="flex flex-wrap gap-2 pt-2">
            <button
              type="button"
              onClick={() => handleCopyAddress(game.address)}
              className={`inline-flex min-h-[42px] items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-extrabold transition ${
                copied
                  ? 'bg-emerald-500 text-slate-950'
                  : 'bg-amber-500 text-slate-950 hover:bg-amber-400'
              }`}
            >
              {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
              {copied ? t.cdCopiedAddr : t.cdCopyAddr}
            </button>
            <button
              type="button"
              onClick={() => onNavigate('schedule')}
              className="inline-flex min-h-[42px] items-center gap-1.5 rounded-lg border border-white/25 bg-white/10 px-3.5 py-2 text-xs font-bold text-white transition hover:bg-white/20"
            >
              <Calendar className="h-4 w-4" />
              {t.nextGameBtn}
            </button>
          </div>
        </div>

        {/* Right: Digital Scoreboard Tiles OR Pulsing Live Game Banner */}
        <div className="lg:col-span-6">
          {target.mode === 'live' ? (
            <div className="rounded-xl border-2 border-emerald-400 bg-emerald-950/80 p-5 text-center shadow-inner">
              <div className="inline-flex items-center gap-2 rounded-md bg-emerald-500 px-3 py-1 text-xs font-extrabold text-slate-950 uppercase">
                <Radio className="h-4 w-4 animate-pulse" />
                LIVE · {game.tipoff[lang]}
              </div>
              <div className="font-athletic mt-3 animate-pulse text-xl font-extrabold text-white sm:text-2xl">
                {t.cdLiveTitle}
              </div>
              <p className="mt-1.5 text-xs font-bold text-emerald-200 sm:text-sm">
                {t.cdLiveSub}
              </p>
            </div>
          ) : (
            <div
              className="grid grid-cols-4 gap-2 sm:gap-3"
              role="timer"
              aria-live="off"
              aria-label="Countdown to tip-off"
            >
              {[
                { val: String(days).padStart(2, '0'), lbl: t.cdDays },
                { val: String(hours).padStart(2, '0'), lbl: t.cdHours },
                { val: String(mins).padStart(2, '0'), lbl: t.cdMins },
                { val: String(secs).padStart(2, '0'), lbl: t.cdSecs },
              ].map((tile) => (
                <div
                  key={tile.lbl}
                  className="flex flex-col items-center justify-center rounded-xl border border-white/20 bg-[#061022] px-2 py-3.5 shadow-inner sm:py-5"
                >
                  <span className="font-athletic tabular-nums text-2xl font-extrabold tracking-tight text-amber-400 sm:text-4xl">
                    {tile.val}
                  </span>
                  <span className="mt-1 text-[10px] font-extrabold tracking-widest text-slate-300 uppercase sm:text-xs">
                    {tile.lbl}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
