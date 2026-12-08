import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Bus,
  Calendar,
  Check,
  Clock,
  Copy,
  ExternalLink,
  Mail,
  MapPin,
  MessageSquare,
  Shield,
  Trophy,
} from 'lucide-react';
import {
  OFFICIAL_SCHEDULE,
  PROGRAM_INFO,
  ScheduleFilter,
  ScheduleGame,
} from '../data/programData';
import { buildGoogleMapsUrl, copyTextSafely } from '../utils/helpers';

/** Compute Phoenix MST (UTC-07:00 year-round, no DST) date parts */
function getPhoenixNow(nowMs: number) {
  const phoenixMs = nowMs - 7 * 60 * 60 * 1000;
  const d = new Date(phoenixMs);
  const year = d.getUTCFullYear();
  const month = d.getUTCMonth() + 1;
  const day = d.getUTCDate();
  const dow = d.getUTCDay(); // 0=Sun, 1=Mon, ..., 6=Sat
  const isoDate = `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
  const weekdayName = [
    'Sunday',
    'Monday',
    'Tuesday',
    'Wednesday',
    'Thursday',
    'Friday',
    'Saturday',
  ][dow];
  const monthNames = [
    'Jan',
    'Feb',
    'Mar',
    'Apr',
    'May',
    'Jun',
    'Jul',
    'Aug',
    'Sep',
    'Oct',
    'Nov',
    'Dec',
  ];
  const friendlyDate = `${weekdayName}, ${monthNames[month - 1]} ${day}, ${year}`;
  return { isoDate, dow, friendlyDate };
}

function getCountdownParts(targetIso: string, nowMs: number) {
  const diff = new Date(targetIso).getTime() - nowMs;
  if (diff <= 0) return null;
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const mins = Math.floor((diff / (1000 * 60)) % 60);
  return { days, hours, mins };
}

interface TodayScheduleTabProps {
  onJumpToTab: (tab: 'parents' | 'players' | 'coach') => void;
}

export const TodayScheduleTab: React.FC<TodayScheduleTabProps> = ({ onJumpToTab }) => {
  const [filter, setFilter] = useState<ScheduleFilter>('all');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [nowMs, setNowMs] = useState<number>(() => Date.now());

  useEffect(() => {
    const id = window.setInterval(() => setNowMs(Date.now()), 30000);
    return () => window.clearInterval(id);
  }, []);

  const phoenix = useMemo(() => getPhoenixNow(nowMs), [nowMs]);

  const isPreseasonWindow =
    phoenix.isoDate >= '2026-12-03' && phoenix.isoDate <= '2027-01-04';

  const nextGame: ScheduleGame | undefined = useMemo(() => {
    const dated = OFFICIAL_SCHEDULE.filter((g) => Boolean(g.startIso));
    const upcoming = dated.find((g) => {
      const startMs = new Date(g.startIso!).getTime();
      // Keep game visible as "Next Up" until 2 hours after tip-off
      return startMs + 2 * 60 * 60 * 1000 > nowMs;
    });
    return upcoming ?? OFFICIAL_SCHEDULE[OFFICIAL_SCHEDULE.length - 1];
  }, [nowMs]);

  const countdown = useMemo(() => {
    if (!nextGame?.startIso) return null;
    return getCountdownParts(nextGame.startIso, nowMs);
  }, [nextGame, nowMs]);

  const isGameDayToday = Boolean(nextGame && nextGame.isoDate === phoenix.isoDate);

  // Today's practice status (Mon/Tue/Thu/Fri vs. Wednesday vs. Holidays vs. Weekend)
  const practiceStatus = useMemo(() => {
    if (phoenix.isoDate === '2027-01-18') {
      return {
        tone: 'amber' as const,
        headline: 'MLK Jr. Day — No School & No Practice',
        detail: 'No games or after-school activities today. Regular practice resumes Tuesday.',
      };
    }
    if (phoenix.isoDate === '2027-02-15') {
      return {
        tone: 'amber' as const,
        headline: 'Presidents’ Day — No School & No Practice',
        detail: 'Campus closed today. Regular practice resumes Tuesday (3:00–3:55 PM).',
      };
    }
    if (phoenix.isoDate === '2027-01-04') {
      return {
        tone: 'navy' as const,
        headline: 'Mon, Jan 4 — First Day Back From Break (No Games)',
        detail:
          'Practice runs 3:00–3:55 PM. Activity Bus & prompt Parent Pick-Up at 4:00 PM sharp ahead of Opening Night.',
      };
    }
    if (phoenix.dow === 3) {
      return {
        tone: 'red' as const,
        headline: 'WEDNESDAY: NO Practice & NO Activity Bus',
        detail:
          'Early-release teacher training day. NO basketball practice, NO 4:00 PM bus, and NO after-school tutoring. Go straight home at dismissal.',
      };
    }
    if (phoenix.dow === 0 || phoenix.dow === 6) {
      return {
        tone: 'slate' as const,
        headline: 'Weekend — No School Practice Today',
        detail:
          'Regular practices run Mon, Tue, Thu & Fri (3:00–3:55 PM) with 4:00 PM Activity Bus & prompt Parent Pick-Up.',
      };
    }
    return {
      tone: 'navy' as const,
      headline: 'Practice Day: 3:00–3:55 PM · Pick-Up / Bus 4:00 PM Sharp',
      detail:
        'Dismissal 2:38 PM → Practice 3:00–3:55 PM → 4:00 PM Activity Bus departs sharply OR prompt 4:00 PM Parent Pick-Up.',
    };
  }, [phoenix]);

  const filteredGames = useMemo(() => {
    if (filter === 'all') return OFFICIAL_SCHEDULE;
    return OFFICIAL_SCHEDULE.filter((g) => g.filterGroup === filter);
  }, [filter]);

  const handleCopyAddress = async (id: string, address: string) => {
    const ok = await copyTextSafely(address);
    if (ok) {
      setCopiedId(id);
      window.setTimeout(() => {
        setCopiedId((prev) => (prev === id ? null : prev));
      }, 2200);
    }
  };

  return (
    <div className="space-y-6">
      {/* 1. PROGRAM HEADER CARD */}
      <section
        aria-label="Program Header"
        className="rounded-2xl bg-[#172554] text-white shadow-sm border border-[#1e3a8a] overflow-hidden"
      >
        <div className="p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <span className="inline-flex items-center gap-1.5 rounded-md bg-amber-500 px-2.5 py-1 text-xs font-extrabold uppercase tracking-wider text-slate-950">
              <Shield className="w-3.5 h-3.5" aria-hidden="true" />
              {PROGRAM_INFO.district}
            </span>
            <span className="text-xs font-semibold text-blue-200">
              {phoenix.friendlyDate} · Phoenix Time (MST)
            </span>
          </div>

          <h1 className="font-athletic text-2xl sm:text-3xl font-black tracking-tight text-white leading-tight">
            {PROGRAM_INFO.school}
          </h1>
          <p className="mt-1 text-base sm:text-lg font-bold text-amber-300">
            {PROGRAM_INFO.seasonTitle}
          </p>

          <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
            <div className="rounded-xl bg-white/10 border border-white/15 p-3.5 space-y-1.5">
              <p className="text-xs font-bold uppercase tracking-wider text-blue-200">
                Boys Head Coach
              </p>
              <p className="font-bold text-white text-base">
                {PROGRAM_INFO.headCoach}{' '}
                <span className="font-normal text-blue-100">({PROGRAM_INFO.coachTitle})</span>
              </p>
              <div className="flex flex-wrap gap-2 pt-1">
                <a
                  href={`sms:${PROGRAM_INFO.parentTextSms}`}
                  className="inline-flex items-center gap-1.5 min-h-[44px] px-3 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-sm transition-colors"
                >
                  <MessageSquare className="w-4 h-4 shrink-0" aria-hidden="true" />
                  Text: {PROGRAM_INFO.parentText}
                </a>
                <a
                  href={`mailto:${PROGRAM_INFO.coachEmail}`}
                  className="inline-flex items-center gap-1.5 min-h-[44px] px-3 py-2 rounded-lg bg-white/15 hover:bg-white/25 text-white font-semibold text-sm transition-colors"
                >
                  <Mail className="w-4 h-4 shrink-0" aria-hidden="true" />
                  {PROGRAM_INFO.coachEmail}
                </a>
              </div>
            </div>

            <div className="rounded-xl bg-white/10 border border-white/15 p-3.5 space-y-1.5">
              <p className="text-xs font-bold uppercase tracking-wider text-blue-200">
                Home Campus &amp; Girls Program
              </p>
              <p className="font-semibold text-white flex items-start gap-1.5">
                <MapPin className="w-4 h-4 text-amber-300 shrink-0 mt-0.5" aria-hidden="true" />
                <span>{PROGRAM_INFO.schoolAddress}</span>
              </p>
              <p className="text-sm text-blue-100">
                <strong className="text-white">Girls Coach:</strong> {PROGRAM_INFO.girlsCoach} (
                <a
                  href={`mailto:${PROGRAM_INFO.girlsCoachEmail}`}
                  className="underline decoration-amber-300 underline-offset-2 hover:text-amber-200"
                >
                  {PROGRAM_INFO.girlsCoachEmail}
                </a>
                )
              </p>
              <div className="pt-1 flex flex-wrap gap-2">
                <a
                  href={buildGoogleMapsUrl(PROGRAM_INFO.schoolAddress)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 min-h-[44px] px-3 py-2 rounded-lg bg-white/15 hover:bg-white/25 text-white font-semibold text-sm transition-colors"
                >
                  <ExternalLink className="w-4 h-4 shrink-0" aria-hidden="true" />
                  Monte Vista Gym Map
                </a>
                <button
                  type="button"
                  onClick={() => onJumpToTab('parents')}
                  className="inline-flex items-center gap-1.5 min-h-[44px] px-3 py-2 rounded-lg border border-amber-300/70 bg-amber-500/15 hover:bg-amber-500/25 text-amber-200 font-bold text-sm transition-colors"
                >
                  Español / Parent Rules
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. SMART "NEXT UP" & TODAY'S PRACTICE STATUS BANNER */}
      <section aria-label="Next Up and Practice Status" className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Next Game / Preseason Card */}
        <div className="lg:col-span-7 rounded-2xl bg-white border-2 border-[#1e3a8a] p-5 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
            <span className="inline-flex items-center gap-1.5 rounded-md bg-[#1e3a8a] text-white px-2.5 py-1 text-xs font-extrabold uppercase tracking-wider">
              <Calendar className="w-3.5 h-3.5" aria-hidden="true" />
              {isGameDayToday
                ? 'GAME DAY TODAY'
                : isPreseasonWindow
                  ? 'Preseason Window (Dec 3 – Jan 4)'
                  : 'Next Scheduled Game'}
            </span>
            {countdown && (
              <span className="tabular-nums text-xs font-extrabold uppercase tracking-wide text-[#1e3a8a] bg-blue-50 border border-blue-200 px-2.5 py-1 rounded-md">
                {countdown.days > 0
                  ? `${countdown.days}d ${countdown.hours}h until tip-off`
                  : `${countdown.hours}h ${countdown.mins}m until tip-off`}
              </span>
            )}
          </div>

          {isPreseasonWindow && (
            <p className="mb-3 rounded-lg bg-amber-50 border border-amber-300 px-3 py-2 text-sm text-slate-900">
              <strong className="text-amber-900">Preseason Focus:</strong> Building conditioning, 5-Color Platoon chemistry, and Room C105 weekly eligibility.{' '}
              <strong>Mon, Jan 4, 2027</strong> is our first day back from winter break (practice only — no games).
            </p>
          )}

          {nextGame && (
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-slate-600">
                {nextGame.gameOrder} · {nextGame.dateLabel}
              </p>
              <h2 className="font-athletic text-xl sm:text-2xl font-black text-slate-950 mt-0.5">
                {nextGame.matchup}
              </h2>
              <div className="mt-2.5 flex flex-wrap items-center gap-2 text-sm">
                <span className="inline-flex items-center gap-1.5 rounded-lg bg-amber-100 text-amber-950 border border-amber-300 px-2.5 py-1 font-extrabold">
                  <Clock className="w-4 h-4" aria-hidden="true" />
                  Boys Tip-Off: {nextGame.boysTipoff}
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-lg bg-slate-100 text-slate-900 border border-slate-300 px-2.5 py-1 font-bold">
                  <MapPin className="w-4 h-4 text-[#1e3a8a]" aria-hidden="true" />
                  {nextGame.venueBadge}
                </span>
              </div>
              <p className="mt-2 text-sm text-slate-700">
                {nextGame.gameSlotNote} · <strong>{nextGame.venueName}</strong> ({nextGame.address})
              </p>
              {nextGame.note && (
                <p className="mt-2 text-sm font-medium text-[#1e3a8a] bg-blue-50 border border-blue-200 rounded-lg px-3 py-2">
                  {nextGame.note}
                </p>
              )}
            </div>
          )}
        </div>

        {/* Today's Practice & Activity Bus Status Card */}
        <div
          className={`lg:col-span-5 rounded-2xl p-5 shadow-sm border-2 flex flex-col justify-between ${
            practiceStatus.tone === 'red'
              ? 'bg-red-50 border-red-600 text-slate-950'
              : practiceStatus.tone === 'amber'
                ? 'bg-amber-50 border-amber-500 text-slate-950'
                : practiceStatus.tone === 'navy'
                  ? 'bg-white border-slate-300 text-slate-950'
                  : 'bg-slate-100 border-slate-300 text-slate-950'
          }`}
        >
          <div>
            <div className="flex items-center gap-2 mb-2">
              {practiceStatus.tone === 'red' ? (
                <AlertTriangle className="w-5 h-5 text-red-700 shrink-0" aria-hidden="true" />
              ) : (
                <Bus className="w-5 h-5 text-[#1e3a8a] shrink-0" aria-hidden="true" />
              )}
              <span className="text-xs font-extrabold uppercase tracking-wider text-slate-700">
                Today’s Practice &amp; Bus Status
              </span>
            </div>
            <h2 className="font-athletic text-lg sm:text-xl font-black text-slate-950 leading-snug">
              {practiceStatus.headline}
            </h2>
            <p className="mt-2 text-sm text-slate-800">{practiceStatus.detail}</p>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-200/80 space-y-2 text-sm">
            <div className="flex items-start gap-2">
              <span className="font-extrabold text-[#1e3a8a] shrink-0">Mon/Tue/Thu/Fri:</span>
              <span className="text-slate-800">2:38 PM dismissal → 3:00–3:55 PM practice → 4:00 PM Bus / Pick-Up.</span>
            </div>
            <div className="flex items-start gap-2">
              <span className="font-extrabold text-red-700 shrink-0">Wednesdays:</span>
              <span className="text-slate-800">NO practice, NO 4:00 PM activity bus, NO after-school tutoring.</span>
            </div>
          </div>
        </div>
      </section>

      {/* 3. HOME-GYM ADVANTAGE CALLOUT */}
      <div className="rounded-xl bg-blue-50 border-l-4 border-[#1e3a8a] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <p className="font-extrabold text-[#172554] text-base">
            6 of 8 Regular-Season Games Are Played Inside Monte Vista’s Gym!
          </p>
          <p className="text-sm text-slate-800 mt-0.5">
            In addition to our 4 official home games, <strong>Machan (Tue, Jan 19)</strong> and{' '}
            <strong>Loma Linda (Mon, Feb 22)</strong> play at Monte Vista (MV is listed as the Visiting team on the scoreboard). We have only <strong>2 true road trips</strong> all regular season (Biltmore Prep 1/26 &amp; Excelencia @ TCA 1/28).
          </p>
        </div>
        <button
          type="button"
          onClick={() => onJumpToTab('players')}
          className="shrink-0 min-h-[44px] px-4 py-2 rounded-lg bg-[#1e3a8a] hover:bg-[#172554] text-white font-bold text-sm transition-colors"
        >
          Weekly Eligibility Form
        </button>
      </div>

      {/* 4. OFFICIAL 2026–27 SCHEDULE WITH FILTERS */}
      <section aria-label="Official 2026-27 Game Schedule" className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <h2 className="font-athletic text-2xl font-black text-[#172554]">
              2026–27 Official Boys Basketball Schedule
            </h2>
            <p className="text-sm text-slate-700">
              1st Game Tip-Off = <strong>4:30 PM</strong> · 2nd Game Tip-Off = <strong>5:30 PM</strong> · Tap any address for Google Maps.
            </p>
          </div>
        </div>

        {/* Filter Bar */}
        <div
          role="group"
          aria-label="Filter games by location or postseason"
          className="flex flex-wrap gap-2"
        >
          {(
            [
              { id: 'all', label: 'All Games (11)' },
              { id: 'mv', label: 'At Monte Vista Gym (6)' },
              { id: 'road', label: 'True Road Trips (2)' },
              { id: 'post', label: 'Postseason (3)' },
            ] as const
          ).map((btn) => {
            const active = filter === btn.id;
            return (
              <button
                key={btn.id}
                type="button"
                aria-pressed={active}
                onClick={() => setFilter(btn.id)}
                className={`min-h-[44px] px-4 py-2 rounded-lg text-sm font-bold border transition-colors ${
                  active
                    ? 'bg-[#172554] text-white border-[#172554] shadow-xs'
                    : 'bg-white text-slate-800 border-slate-300 hover:bg-slate-100'
                }`}
              >
                {btn.label}
              </button>
            );
          })}
        </div>

        {/* Game Cards List */}
        <div className="space-y-3">
          {filteredGames.map((game) => {
            const isHomeGym = game.filterGroup === 'mv';
            const isRoad = game.filterGroup === 'road';
            const isPost = game.filterGroup === 'post';
            const isNext = nextGame?.id === game.id;

            return (
              <React.Fragment key={game.id}>
                <article
                  className={`rounded-2xl bg-white border p-4 sm:p-5 shadow-xs transition-shadow ${
                    isNext
                      ? 'border-2 border-[#1e3a8a] ring-2 ring-blue-100'
                      : 'border-slate-200'
                  }`}
                >
                  <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                    <div className="space-y-1.5 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs font-extrabold uppercase tracking-wider text-slate-600">
                          {game.gameOrder}
                        </span>
                        <span
                          className={`inline-flex items-center gap-1 rounded-md px-2.5 py-0.5 text-xs font-extrabold uppercase tracking-wide ${
                            isHomeGym
                              ? 'bg-[#1e3a8a] text-white'
                              : isRoad
                                ? 'bg-amber-600 text-white'
                                : 'bg-slate-900 text-amber-300'
                          }`}
                        >
                          {isPost && <Trophy className="w-3.5 h-3.5" aria-hidden="true" />}
                          {game.venueBadge}
                        </span>
                        {isNext && (
                          <span className="rounded-md bg-emerald-100 text-emerald-900 border border-emerald-300 px-2 py-0.5 text-xs font-extrabold uppercase">
                            Next Up
                          </span>
                        )}
                      </div>

                      <h3 className="font-athletic text-lg sm:text-xl font-black text-slate-950 leading-snug">
                        {game.matchup}
                      </h3>

                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-slate-800">
                        <span className="font-bold text-[#172554] flex items-center gap-1.5">
                          <Calendar className="w-4 h-4 shrink-0" aria-hidden="true" />
                          {game.dateLabel}
                        </span>
                        <span className="font-extrabold text-amber-900 bg-amber-100 px-2 py-0.5 rounded">
                          Boys Tip-Off: {game.boysTipoff}
                        </span>
                        <span className="text-slate-700">{game.gameSlotNote}</span>
                      </div>

                      <p className="text-sm text-slate-700 pt-0.5">
                        <strong className="text-slate-900">{game.venueName}</strong> · {game.address}{' '}
                        <span className="text-slate-600">({game.scoreboardRole})</span>
                      </p>

                      {game.note && (
                        <p className="mt-1.5 text-sm font-medium text-[#172554] bg-blue-50 border border-blue-200 rounded-lg px-3 py-2">
                          {game.note}
                        </p>
                      )}
                    </div>

                    {/* Venue Action Buttons */}
                    <div className="flex flex-row md:flex-col gap-2 shrink-0">
                      <a
                        href={buildGoogleMapsUrl(game.address)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex-1 md:flex-none inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3.5 py-2 rounded-lg bg-[#1e3a8a] hover:bg-[#172554] text-white font-bold text-sm transition-colors"
                      >
                        <MapPin className="w-4 h-4 shrink-0" aria-hidden="true" />
                        Google Maps
                      </a>
                      <button
                        type="button"
                        onClick={() => handleCopyAddress(game.id, game.address)}
                        className="flex-1 md:flex-none inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3.5 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-900 border border-slate-300 font-semibold text-sm transition-colors"
                      >
                        {copiedId === game.id ? (
                          <>
                            <Check className="w-4 h-4 text-emerald-700 shrink-0" aria-hidden="true" />
                            Copied!
                          </>
                        ) : (
                          <>
                            <Copy className="w-4 h-4 shrink-0" aria-hidden="true" />
                            Copy Address
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </article>

                {/* Inline Calendar / Bye-Stretch Traffic Banner */}
                {filter === 'all' && game.afterBanner && (
                  <div className="rounded-xl bg-amber-50 border-2 border-amber-400 p-4 flex items-start gap-3">
                    <AlertTriangle
                      className="w-5 h-5 text-amber-800 shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <p className="text-sm font-semibold text-slate-900 leading-relaxed">
                      {game.afterBanner}
                    </p>
                  </div>
                )}
              </React.Fragment>
            );
          })}
        </div>
      </section>
    </div>
  );
};
