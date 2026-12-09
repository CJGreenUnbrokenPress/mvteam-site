import { ParentLang, ScheduleGame, ScheduleTeam } from '../data/programData';

function escapeIcsText(text: string): string {
  return text
    .replace(/\\/g, '\\\\')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,')
    .replace(/\r?\n/g, '\\n');
}

/**
 * Convert an America/Phoenix ISO string like '2027-01-05T17:30:00-07:00'
 * into RFC 5545 local wall-clock format '20270105T173000' + end time (+60 min).
 */
function parsePhoenixWindow(startIso: string, durationMins = 60): { dtStart: string; dtEnd: string } {
  const m = startIso.match(/^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2}):(\d{2})/);
  if (!m) {
    return { dtStart: '20270105T173000', dtEnd: '20270105T183000' };
  }
  const year = Number(m[1]);
  const month = Number(m[2]);
  const day = Number(m[3]);
  const hour = Number(m[4]);
  const min = Number(m[5]);

  const pad = (n: number) => String(n).padStart(2, '0');
  const dtStart = `${year}${pad(month)}${pad(day)}T${pad(hour)}${pad(min)}00`;

  const endDate = new Date(Date.UTC(year, month - 1, day, hour, min + durationMins, 0));
  const dtEnd = `${endDate.getUTCFullYear()}${pad(endDate.getUTCMonth() + 1)}${pad(
    endDate.getUTCDate()
  )}T${pad(endDate.getUTCHours())}${pad(endDate.getUTCMinutes())}00`;

  return { dtStart, dtEnd };
}

/**
 * Generate a standards-compliant RFC 5545 .ics calendar file containing all
 * dated regular-season games + Playoff Semifinals (Feb 23) + Championship (Feb 25)
 * for either Monte Vista Boys or Girls Basketball.
 */
export function generateSeasonIcs(
  games: ScheduleGame[],
  lang: ParentLang = 'en',
  team: ScheduleTeam = 'boys'
): string {
  const isGirls = team === 'girls';
  const calendarGames = games.filter((g) => Boolean(g.startIso));
  const nowUtc = new Date()
    .toISOString()
    .replace(/[-:]/g, '')
    .replace(/\.\d{3}Z$/, 'Z');

  const calName = isGirls
    ? 'MV Blue Devils Girls Basketball 2026-27'
    : 'MV Blue Devils Boys Basketball 2026-27';

  const lines: string[] = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Monte Vista Blue Devils//MV Team Win 2026-27//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    `X-WR-CALNAME:${calName}`,
    'X-WR-TIMEZONE:America/Phoenix',
    'BEGIN:VTIMEZONE',
    'TZID:America/Phoenix',
    'X-LIC-LOCATION:America/Phoenix',
    'BEGIN:STANDARD',
    'TZOFFSETFROM:-0700',
    'TZOFFSETTO:-0700',
    'TZNAME:MST',
    'DTSTART:19700101T000000',
    'END:STANDARD',
    'END:VTIMEZONE',
  ];

  for (const g of calendarGames) {
    const { dtStart, dtEnd } = parsePhoenixWindow(g.startIso!, g.durationMins ?? 60);
    const prefix = isGirls
      ? lang === 'es'
        ? 'MV Blue Devils Femenil'
        : 'MV Blue Devils Girls'
      : lang === 'es'
        ? 'MV Blue Devils Varonil'
        : 'MV Blue Devils Boys';
    const summary = lang === 'es' ? `${prefix}: ${g.matchupEs}` : `${prefix}: ${g.matchup}`;
    const location = `${g.venueName}, ${g.address}`;

    const tipLabelEs = isGirls ? 'Inicio Femenil' : 'Inicio Varonil';
    const tipLabelEn = isGirls ? 'Girls Tip-Off' : 'Boys Tip-Off';
    const coachReminderEs = isGirls
      ? 'Recordatorios: Traer botella de agua marcada. Recogida familiar puntual al terminar el partido. Entrenadora Ms. Savana Hoover (shoover@creightonschools.org).'
      : 'Recordatorios: Traer botella de agua marcada. Recogida familiar puntual al terminar el partido. Coach Mr. Cameron Green (Texto: 619-807-3603).';
    const coachReminderEn = isGirls
      ? 'Reminders: Bring a labeled water bottle (no shared water). Please be prompt for post-game pick-up. Girls Head Coach Ms. Savana Hoover (shoover@creightonschools.org).'
      : 'Reminders: Bring a labeled water bottle (no shared water). Please be prompt for post-game pick-up. Coach Mr. Cameron Green (Text: 619-807-3603).';

    const descParts =
      lang === 'es'
        ? [
            `${g.gameOrderEs} · ${tipLabelEs}: ${g.boysTipoff} (${g.gameSlotNoteEs})`,
            `Sede: ${g.venueName} — ${g.scoreboardRoleEs}`,
            g.noteEs ? `Nota: ${g.noteEs}` : '',
            coachReminderEs,
          ]
        : [
            `${g.gameOrder} · ${tipLabelEn}: ${g.boysTipoff} (${g.gameSlotNote})`,
            `Venue: ${g.venueName} — ${g.scoreboardRole}`,
            g.note ? `Note: ${g.note}` : '',
            coachReminderEn,
          ];

    const description = descParts.filter(Boolean).join('\n');

    lines.push(
      'BEGIN:VEVENT',
      `UID:mv-bluedevils-${team}-2026-27-${g.id}@mvteam.win`,
      `DTSTAMP:${nowUtc}`,
      `DTSTART;TZID=America/Phoenix:${dtStart}`,
      `DTEND;TZID=America/Phoenix:${dtEnd}`,
      `SUMMARY:${escapeIcsText(summary)}`,
      `LOCATION:${escapeIcsText(location)}`,
      `DESCRIPTION:${escapeIcsText(description)}`,
      'END:VEVENT'
    );
  }

  lines.push('END:VCALENDAR');
  return lines.join('\r\n') + '\r\n';
}

export function buildCopyableScheduleText(
  games: ScheduleGame[],
  lang: ParentLang,
  team: ScheduleTeam = 'boys'
): string {
  const isGirls = team === 'girls';
  const calendarGames = games.filter((g) => Boolean(g.startIso));
  const header = isGirls
    ? lang === 'es'
      ? 'MONTE VISTA BLUE DEVILS — CALENDARIO FEMENIL 2026–27 (mvteam.win)'
      : 'MONTE VISTA BLUE DEVILS — 2026–27 GIRLS BASKETBALL SCHEDULE (mvteam.win)'
    : lang === 'es'
      ? 'MONTE VISTA BLUE DEVILS — CALENDARIO VARONIL 2026–27 (mvteam.win)'
      : 'MONTE VISTA BLUE DEVILS — 2026–27 BOYS BASKETBALL SCHEDULE (mvteam.win)';

  const rows = calendarGames.map((g) => {
    const date = lang === 'es' ? g.dateLabelEs : g.dateLabel;
    const matchup = lang === 'es' ? g.matchupEs : g.matchup;
    const slot = lang === 'es' ? g.gameSlotNoteEs : g.gameSlotNote;
    return `• ${date} | ${g.boysTipoff} | ${matchup} (${slot}) — ${g.venueName}, ${g.address}`;
  });
  return [header, '', ...rows].join('\n');
}

export function isRunningInsideIframe(): boolean {
  try {
    return window.self !== window.top;
  } catch {
    return true;
  }
}

export function downloadSeasonIcsFile(
  icsContent: string,
  team: ScheduleTeam = 'boys'
): boolean {
  try {
    const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download =
      team === 'girls'
        ? 'mv-girls-basketball-2026-27.ics'
        : 'mv-boys-basketball-2026-27.ics';
    a.rel = 'noopener';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.setTimeout(() => URL.revokeObjectURL(url), 4000);
    return true;
  } catch {
    return false;
  }
}
