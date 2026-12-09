import { ParentLang, ScheduleGame } from '../data/programData';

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
 * 8 regular-season games + Playoff Semifinals (Feb 23) + Championship (Feb 25).
 */
export function generateSeasonIcs(games: ScheduleGame[], lang: ParentLang = 'en'): string {
  const calendarGames = games.filter((g) => Boolean(g.startIso));
  const nowUtc = new Date()
    .toISOString()
    .replace(/[-:]/g, '')
    .replace(/\.\d{3}Z$/, 'Z');

  const lines: string[] = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Monte Vista Blue Devils//MV Team Win 2026-27//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'X-WR-CALNAME:MV Blue Devils Boys Basketball 2026-27',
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
    const summary =
      lang === 'es'
        ? `MV Blue Devils: ${g.matchupEs}`
        : `MV Blue Devils: ${g.matchup}`;
    const location = `${g.venueName}, ${g.address}`;

    const descParts =
      lang === 'es'
        ? [
            `${g.gameOrderEs} · Inicio Varonil: ${g.boysTipoff} (${g.gameSlotNoteEs})`,
            `Sede: ${g.venueName} — ${g.scoreboardRoleEs}`,
            g.noteEs ? `Nota: ${g.noteEs}` : '',
            'Recordatorios: Traer botella de agua marcada. Recogida familiar puntual al terminar el partido. Coach Mr. Cameron Green (Texto: 619-807-3603).',
          ]
        : [
            `${g.gameOrder} · Boys Tip-Off: ${g.boysTipoff} (${g.gameSlotNote})`,
            `Venue: ${g.venueName} — ${g.scoreboardRole}`,
            g.note ? `Note: ${g.note}` : '',
            'Reminders: Bring a labeled water bottle (no shared water). Please be prompt for post-game pick-up. Coach Mr. Cameron Green (Text: 619-807-3603).',
          ];

    const description = descParts.filter(Boolean).join('\n');

    lines.push(
      'BEGIN:VEVENT',
      `UID:mv-bluedevils-2026-27-${g.id}@mvteam.win`,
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

export function buildCopyableScheduleText(games: ScheduleGame[], lang: ParentLang): string {
  const calendarGames = games.filter((g) => Boolean(g.startIso));
  const header =
    lang === 'es'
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

export function downloadSeasonIcsFile(icsContent: string): boolean {
  try {
    const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'mv-blue-devils-2026-27-schedule.ics';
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
