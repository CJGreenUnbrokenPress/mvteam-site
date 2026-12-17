import type { PlayerGrade, PlayerRoleKey, DivisionTierKey } from './tradingCardsData';

export const ROSTER_SCHEMA_VERSION = 'mv-2026-12-17-v17-promoted';
export const ROSTER_SCHEMA_STORAGE_KEY = 'mv_roster_schema_version';
export const JERSEY_OVERRIDES_STORAGE_KEY = 'mv_jersey_overrides_v21';
export const CARD_META_OVERRIDES_STORAGE_KEY = 'mv_card_meta_overrides_v21';

export const ROSTER_BUILD_STAMP_EN = 'Build v17.0 · 13 Official Roster · 4 Team Managers';
export const ROSTER_BUILD_STAMP_ES = 'Versión v17.0 · 13 Plantel Oficial · 4 Managers';

export const OPS_MANAGERS_POSTER_PATH = '/ops-managers-poster.jpg';
export const OPS_MANAGERS_POSTER_SRC = '/ops-managers-poster.jpg?v=ops4';
export const OPS_MANAGERS_POSTER_CAPTION_EN = 'Blue Devils Ops Crew · Official Team Managers (4)';
export const OPS_MANAGERS_POSTER_CAPTION_ES =
  'Equipo de Operaciones Blue Devils · Gerentes Oficiales (4)';

const LEGACY_OPS_POSTER_PATTERN =
  /ops\s*crew|operations|operaciones|team\s*managers?|gerentes\s*oficiales/i;

const LEGACY_RESERVES_POSTER_PATTERN =
  /active\s*reserves?|reservas\s*activas|mv_boys_active_reserves/i;

const LEGACY_OLD_ROSTER_POSTER_PATTERN =
  /12\s*active\s*players?|mv_boys_roster_players/i;

/**
 * Detects any legacy Google Sheet Photos poster row representing the Ops Crew / Team Managers
 * group poster so its image and caption are automatically replaced with `/ops-managers-poster.jpg?v=ops4`
 * without affecting individual portraits of committed managers.
 */
export function isLegacyOpsPosterRow(photo: {
  caption?: string;
  captionEs?: string;
  chapter?: string;
  size?: string;
  frameStyle?: string;
  url?: string;
  thumbnailUrl?: string;
}): boolean {
  const urlStr = `${photo.url || ''} ${photo.thumbnailUrl || ''}`.toLowerCase();
  if (urlStr.includes('ops-managers-poster.jpg') || urlStr.includes('ops_crew')) {
    return true;
  }
  const cap = `${photo.caption || ''} ${photo.captionEs || ''}`.trim();
  const chap = String(photo.chapter || '').trim();
  if (LEGACY_OPS_POSTER_PATTERN.test(cap)) {
    return true;
  }
  if (
    LEGACY_OPS_POSTER_PATTERN.test(chap) &&
    (photo.size === 'wide' ||
      photo.size === 'hero' ||
      photo.frameStyle === 'gold' ||
      /poster|group|squad|official|2026|2027/i.test(cap))
  ) {
    return true;
  }
  return false;
}

/**
 * Detects any legacy Active Reserves group poster or stale 12-player static roster poster
 * from Google Sheets so it is cleanly excluded from the live photo book.
 */
export function isLegacyReservesOrOldRosterPosterRow(photo: {
  caption?: string;
  captionEs?: string;
  chapter?: string;
  url?: string;
  thumbnailUrl?: string;
}): boolean {
  const combined = `${photo.caption || ''} ${photo.captionEs || ''} ${photo.chapter || ''} ${photo.url || ''} ${photo.thumbnailUrl || ''}`;
  return (
    LEGACY_RESERVES_POSTER_PATTERN.test(combined) ||
    LEGACY_OLD_ROSTER_POSTER_PATTERN.test(combined)
  );
}

export function isOfficialOpsManagersPoster(photo: {
  url?: string;
  thumbnailUrl?: string;
  id?: string;
}): boolean {
  const src = `${photo.url || ''} ${photo.thumbnailUrl || ''}`.toLowerCase();
  return photo.id === 'official-ops-managers-4-poster' || src.includes('ops-managers-poster.jpg');
}

/**
 * Defensive runtime blocklist of removed former program members (including photo caption variants)
 * so they can never resurface from Google Sheets, Drive captions, or cached browser state.
 */
export const PURGED_STUDENT_PATTERNS: readonly string[] = [
  // Removed players (4) + photo album caption variants
  'bailey larson',
  'baily 8th',
  'bailey 8th',
  'kaden williams',
  'kaiden williams',
  'kaiden 8th',
  'kaden 8th',
  'dominic carrasco',
  'dominic 8th',
  'eddie hernandez',
  'eddy 8th',
  'eddie 8th',
  // Former Ops students (8) + photo album caption variants
  'kevin brito',
  'kevin 6th',
  'ryan marshall',
  'ryan 6th',
  'brandon granados',
  'brandon 7th',
  'asher finch',
  'asher 6th',
  'sebastian ulloa',
  'sebastien ulloa',
  'sebastien 6th',
  'sebastian 6th',
  'rodrigo ulloa',
  'rodrigo 8th',
  'jacob chatlin',
  'jacob 7th',
  'brandon santiago',
  'brandon 6th',
];

/** Backwards-compatible export alias */
export const PURGED_QUITTERS_PATTERNS: readonly string[] = PURGED_STUDENT_PATTERNS;

export const PURGED_CARD_IDS = new Set<string>([
  // Removed players (#03, #11, #12, #29)
  '3',
  '03',
  '#03',
  '11',
  '#11',
  '12',
  '#12',
  '29',
  '#29',
  // Former Ops cards
  '4',
  '04',
  '#04',
  '5',
  '05',
  '#05',
  '8',
  '08',
  '#08',
  '9',
  '09',
  '#09',
  '14',
  '#14',
  '21',
  '#21',
  '24',
  '#24',
  '26',
  '#26',
  '28',
  '#28',
  '31',
  '#31',
]);

export function normalizeCardCode(cardId?: string | number): string {
  if (cardId === undefined || cardId === null) return '';
  const cleaned = String(cardId).trim().replace(/^#/, '').toUpperCase();
  if (/^\d+$/.test(cleaned)) {
    return cleaned.padStart(2, '0');
  }
  return cleaned;
}

export function isPurgedStudent(nameOrCaption?: string, cardId?: string | number): boolean {
  if (cardId !== undefined && cardId !== null) {
    const raw = String(cardId).trim();
    const normCode = normalizeCardCode(cardId);
    if (PURGED_CARD_IDS.has(raw) || PURGED_CARD_IDS.has(normCode)) {
      return true;
    }
  }
  const norm = String(nameOrCaption || '').trim().toLowerCase().replace(/\s+/g, ' ');
  if (!norm) return false;
  return PURGED_STUDENT_PATTERNS.some((pattern) => norm.includes(pattern));
}

export interface MasterProgramMember {
  cardNumber: number;
  cardCode: string;
  /** Primary display name shown across UI, trading cards, and eligibility slips */
  name: string;
  /** Canonical name used by legacy Google Sheet formulas */
  sheetName: string;
  grade: PlayerGrade;
  tier: DivisionTierKey;
  role: PlayerRoleKey;
  divisionLabel: 'Official Team Roster' | 'Active Reserve' | 'Team Manager / Ops';
  unitRoleEn: string;
  unitRoleEs: string;
}

/**
 * SINGLE SOURCE OF TRUTH — EXACTLY 17 ACTIVE PROGRAM MEMBERS (2026–2027)
 *  - 13 Official Team Roster Players (all former reserves promoted to Official Roster)
 *  - 4 Committed Team Managers / Blue Devils Ops Crew
 */
export const MASTER_PROGRAM_17: readonly MasterProgramMember[] = [
  // ==========================================================================
  // 13 OFFICIAL TEAM ROSTER PLAYERS
  // ==========================================================================
  {
    cardNumber: 30,
    cardCode: '30',
    name: 'Troy Krumm',
    sheetName: 'Troy Krumm',
    grade: '8th',
    tier: 'roster',
    role: 'C',
    divisionLabel: 'Official Team Roster',
    unitRoleEn: 'Unit 1 Center (#5)',
    unitRoleEs: 'Unidad 1 Pívot (#5)',
  },
  {
    cardNumber: 2,
    cardCode: '02',
    name: 'Angel Frias',
    sheetName: 'Angel Frias',
    grade: '8th',
    tier: 'roster',
    role: 'C',
    divisionLabel: 'Official Team Roster',
    unitRoleEn: 'Unit 2 Center (#5)',
    unitRoleEs: 'Unidad 2 Pívot (#5)',
  },
  {
    cardNumber: 1,
    cardCode: '01',
    name: 'Abdiel Mendoza',
    sheetName: 'Abdiel Mendoza',
    grade: '8th',
    tier: 'roster',
    role: 'C',
    divisionLabel: 'Official Team Roster',
    unitRoleEn: 'Flex Rotation · Center (#5)',
    unitRoleEs: 'Rotación Versátil · Pívot (#5)',
  },
  {
    cardNumber: 20,
    cardCode: '20',
    name: 'Irvin Cruz Bastidas',
    sheetName: 'Irvin Cruz Bastidas',
    grade: '8th',
    tier: 'roster',
    role: 'PF',
    divisionLabel: 'Official Team Roster',
    unitRoleEn: 'Unit 1 Power Forward (#4)',
    unitRoleEs: 'Unidad 1 Ala-Pívot (#4)',
  },
  {
    cardNumber: 18,
    cardCode: '18',
    name: 'Darren Nesbitt',
    sheetName: 'Darren Nesbitt',
    grade: '6th',
    tier: 'roster',
    role: 'PF',
    divisionLabel: 'Official Team Roster',
    unitRoleEn: 'Unit 2 Power Forward (#4)',
    unitRoleEs: 'Unidad 2 Ala-Pívot (#4)',
  },
  {
    cardNumber: 10,
    cardCode: '10',
    name: 'Iker Dominguez',
    sheetName: 'Iker Dominguez',
    grade: '8th',
    tier: 'roster',
    role: 'SF',
    divisionLabel: 'Official Team Roster',
    unitRoleEn: 'Unit 1 Small Forward (#3)',
    unitRoleEs: 'Unidad 1 Alero (#3)',
  },
  {
    cardNumber: 17,
    cardCode: '17',
    name: 'Ariel Valdez Cardenas',
    sheetName: 'Ariel Valdez Cardenas',
    grade: '7th',
    tier: 'roster',
    role: 'SF',
    divisionLabel: 'Official Team Roster',
    unitRoleEn: 'Unit 2 Small Forward (#3)',
    unitRoleEs: 'Unidad 2 Alero (#3)',
  },
  {
    cardNumber: 27,
    cardCode: '27',
    name: 'Martin Tony Zepeda',
    sheetName: 'Martin Tony Zepeda',
    grade: '7th/6th',
    tier: 'roster',
    role: 'SF',
    divisionLabel: 'Official Team Roster',
    unitRoleEn: 'Flex Rotation · Small Forward (#3)',
    unitRoleEs: 'Rotación Versátil · Alero (#3)',
  },
  {
    cardNumber: 6,
    cardCode: '06',
    name: 'Uriel Perez',
    sheetName: 'Uriel Perez',
    grade: '8th',
    tier: 'roster',
    role: 'SG',
    divisionLabel: 'Official Team Roster',
    unitRoleEn: 'Unit 1 Shooting Guard (#2)',
    unitRoleEs: 'Unidad 1 Escolta (#2)',
  },
  {
    cardNumber: 7,
    cardCode: '07',
    name: 'Roman Banda Sosa',
    sheetName: 'Roman Banda Sosa',
    grade: '7th',
    tier: 'roster',
    role: 'SG',
    divisionLabel: 'Official Team Roster',
    unitRoleEn: 'Unit 2 Shooting Guard (#2)',
    unitRoleEs: 'Unidad 2 Escolta (#2)',
  },
  {
    cardNumber: 15,
    cardCode: '15',
    name: 'Martin Barraza',
    sheetName: 'Martin Barraza',
    grade: '6th',
    tier: 'roster',
    role: 'SG',
    divisionLabel: 'Official Team Roster',
    unitRoleEn: 'Flex Rotation · Shooting Guard (#2)',
    unitRoleEs: 'Rotación Versátil · Escolta (#2)',
  },
  {
    cardNumber: 25,
    cardCode: '25',
    name: 'Michael Lowry',
    sheetName: 'Michael Lowry',
    grade: '6th',
    tier: 'roster',
    role: 'PG',
    divisionLabel: 'Official Team Roster',
    unitRoleEn: 'Unit 1 Point Guard (#1)',
    unitRoleEs: 'Unidad 1 Base (#1)',
  },
  {
    cardNumber: 19,
    cardCode: '19',
    name: 'Jorge Barraza',
    sheetName: 'Jorge Barraza',
    grade: '6th',
    tier: 'roster',
    role: 'PG',
    divisionLabel: 'Official Team Roster',
    unitRoleEn: 'Unit 2 Point Guard (#1)',
    unitRoleEs: 'Unidad 2 Base (#1)',
  },

  // ==========================================================================
  // 4 COMMITTED TEAM MANAGERS / BLUE DEVILS OPS CREW (ONLY THESE 4!)
  // ==========================================================================
  {
    cardNumber: 22,
    cardCode: '22',
    name: 'Carlos Ramirez',
    sheetName: 'Carlos Ramirez',
    grade: '8th',
    tier: 'ops',
    role: 'OPS',
    divisionLabel: 'Team Manager / Ops',
    unitRoleEn: 'Official Team Manager · Blue Devils Ops',
    unitRoleEs: 'Manager Oficial · Blue Devils Ops',
  },
  {
    cardNumber: 23,
    cardCode: '23',
    name: 'Dylan Hernandez',
    sheetName: 'Dylan Hernandez',
    grade: '7th',
    tier: 'ops',
    role: 'OPS',
    divisionLabel: 'Team Manager / Ops',
    unitRoleEn: 'Official Team Manager · Blue Devils Ops',
    unitRoleEs: 'Manager Oficial · Blue Devils Ops',
  },
  {
    cardNumber: 16,
    cardCode: '16',
    name: 'Richard Yazzi',
    sheetName: 'Richard Yazzi',
    grade: '6th',
    tier: 'ops',
    role: 'OPS',
    divisionLabel: 'Team Manager / Ops',
    unitRoleEn: 'Official Team Manager · Blue Devils Ops',
    unitRoleEs: 'Manager Oficial · Blue Devils Ops',
  },
  {
    cardNumber: 13,
    cardCode: '13',
    name: 'Victor Castillo',
    sheetName: 'Victor Castillo',
    grade: '7th',
    tier: 'ops',
    role: 'OPS',
    divisionLabel: 'Team Manager / Ops',
    unitRoleEn: 'Official Team Manager · Blue Devils Ops',
    unitRoleEs: 'Manager Oficial · Blue Devils Ops',
  },
];

/** Backwards-compatible export alias pointing to the 17 active members */
export const MASTER_PROGRAM_21: readonly MasterProgramMember[] = MASTER_PROGRAM_17;

export const MASTER_ROSTER_13: readonly MasterProgramMember[] = MASTER_PROGRAM_17.filter(
  (m) => m.tier === 'roster'
);
/** Backwards-compatible alias pointing to the 13 active Official Roster players */
export const MASTER_ROSTER_12: readonly MasterProgramMember[] = MASTER_ROSTER_13;

export const MASTER_RESERVES_5: readonly MasterProgramMember[] = [];

export const MASTER_ON_COURT_13: readonly MasterProgramMember[] = MASTER_ROSTER_13;
/** Backwards-compatible alias pointing to the 13 active on-court players */
export const MASTER_ON_COURT_17: readonly MasterProgramMember[] = MASTER_ROSTER_13;

export const MASTER_TEAM_MANAGERS_4: readonly MasterProgramMember[] = MASTER_PROGRAM_17.filter(
  (m) => m.tier === 'ops'
);

export const COMMITTED_CARD_CODE_SET = new Set<string>(MASTER_PROGRAM_17.map((m) => m.cardCode));

function canonicalizeNameForLookup(name: string): string {
  const clean = name.trim().toLowerCase().replace(/\s+/g, ' ');
  if (clean === 'troy krumm' || clean === 'troy krum' || clean === 'troy crum') return 'troy krumm';
  return clean;
}

const COMMITTED_NAME_MAP = new Map<string, MasterProgramMember>();
for (const member of MASTER_PROGRAM_17) {
  COMMITTED_NAME_MAP.set(canonicalizeNameForLookup(member.name), member);
  COMMITTED_NAME_MAP.set(canonicalizeNameForLookup(member.sheetName), member);
}

/**
 * Defensive runtime allowlist + blocklist check.
 * Returns true ONLY if the student is NOT purged AND matches one of the 17 active members.
 */
export function isCommittedMember(nameOrCaption?: string, cardId?: string | number): boolean {
  if (isPurgedStudent(nameOrCaption, cardId)) return false;

  const normCode = normalizeCardCode(cardId);
  if (normCode) {
    if (!COMMITTED_CARD_CODE_SET.has(normCode)) return false;
  }

  const rawName = String(nameOrCaption || '').trim();
  if (rawName) {
    return COMMITTED_NAME_MAP.has(canonicalizeNameForLookup(rawName));
  }

  return Boolean(normCode && COMMITTED_CARD_CODE_SET.has(normCode));
}

export function findCommittedMember(
  nameOrCaption?: string,
  cardId?: string | number
): MasterProgramMember | undefined {
  if (isPurgedStudent(nameOrCaption, cardId)) return undefined;
  const normCode = normalizeCardCode(cardId);
  if (normCode) {
    const byCode = MASTER_PROGRAM_17.find((m) => m.cardCode === normCode);
    if (byCode) return byCode;
  }
  const rawName = String(nameOrCaption || '').trim();
  if (rawName) {
    return COMMITTED_NAME_MAP.get(canonicalizeNameForLookup(rawName));
  }
  return undefined;
}

// ============================================================================
// JERSEY OVERRIDES MAP (ONLY { [studentName]: jerseyNumber }, NEVER FULL ROSTER)
// ============================================================================

export function loadJerseyOverrides(): Record<string, string> {
  try {
    const raw = window.localStorage.getItem(JERSEY_OVERRIDES_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return {};
    const clean: Record<string, string> = {};
    for (const [name, jersey] of Object.entries(parsed as Record<string, unknown>)) {
      if (typeof jersey !== 'string') continue;
      const member = findCommittedMember(name);
      if (!member) continue;
      const val = jersey.trim().toUpperCase();
      if (val && val !== 'TBD') {
        clean[member.name] = val;
      }
    }
    return clean;
  } catch {
    return {};
  }
}

export function saveJerseyOverrides(map: Record<string, string>): void {
  try {
    const clean: Record<string, string> = {};
    for (const [name, jersey] of Object.entries(map)) {
      const member = findCommittedMember(name);
      if (!member) continue;
      const val = String(jersey || '').trim().toUpperCase();
      if (val && val !== 'TBD') {
        clean[member.name] = val;
      }
    }
    window.localStorage.setItem(JERSEY_OVERRIDES_STORAGE_KEY, JSON.stringify(clean));
  } catch {
    // Ignore storage quota / iframe restrictions
  }
}

export interface CommittedCardMetaOverrides {
  requireFamilyPinForFaces?: boolean;
  shoutOuts?: Record<string, string>;
  hiddenCardCodes?: string[];
}

export function loadCommittedCardMetaOverrides(): CommittedCardMetaOverrides {
  try {
    const raw = window.localStorage.getItem(CARD_META_OVERRIDES_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return {};
    const r = parsed as Record<string, unknown>;
    const shoutOuts: Record<string, string> = {};
    if (r.shoutOuts && typeof r.shoutOuts === 'object') {
      for (const [code, note] of Object.entries(r.shoutOuts as Record<string, unknown>)) {
        const norm = normalizeCardCode(code);
        if (COMMITTED_CARD_CODE_SET.has(norm) && typeof note === 'string' && note.trim()) {
          shoutOuts[norm] = note.trim();
        }
      }
    }
    const hiddenCardCodes = Array.isArray(r.hiddenCardCodes)
      ? r.hiddenCardCodes
          .map((c) => normalizeCardCode(String(c)))
          .filter((c) => COMMITTED_CARD_CODE_SET.has(c))
      : [];
    return {
      requireFamilyPinForFaces: Boolean(r.requireFamilyPinForFaces),
      shoutOuts,
      hiddenCardCodes,
    };
  } catch {
    return {};
  }
}

export function saveCommittedCardMetaOverrides(meta: CommittedCardMetaOverrides): void {
  try {
    window.localStorage.setItem(CARD_META_OVERRIDES_STORAGE_KEY, JSON.stringify(meta));
  } catch {
    // Ignore storage errors
  }
}

/**
 * AUTO-BUST STALE BROWSER `localStorage` CACHE ON APP LOAD
 * Runs synchronously before React state hydration.
 * - Preserves webhook URLs, language preference, workout checks, and jersey overrides.
 * - Immediately deletes ANY cached roster/player/card/photo array keys from old versions.
 */
export function bustStaleRosterLocalStorage(): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;

    const currentVersion = window.localStorage.getItem(ROSTER_SCHEMA_STORAGE_KEY);
    if (currentVersion === ROSTER_SCHEMA_VERSION) {
      return;
    }

    const keys = Object.keys(window.localStorage);
    const harvestedJerseys: Record<string, string> = { ...loadJerseyOverrides() };

    // 1. Harvest valid jersey number overrides for the 17 active students before wiping
    for (const key of keys) {
      const lowerKey = key.toLowerCase();
      if (
        lowerKey.includes('trading_cards_roster') ||
        lowerKey.includes('roster') ||
        lowerKey.includes('cards')
      ) {
        const raw = window.localStorage.getItem(key);
        if (!raw) continue;
        try {
          const parsed = JSON.parse(raw) as { cards?: unknown[] } | unknown[];
          const list = Array.isArray(parsed)
            ? parsed
            : parsed && typeof parsed === 'object' && Array.isArray(parsed.cards)
              ? parsed.cards
              : [];
          for (const item of list) {
            if (!item || typeof item !== 'object') continue;
            const rec = item as Record<string, unknown>;
            const name = typeof rec.displayName === 'string' ? rec.displayName : '';
            const code =
              typeof rec.cardCode === 'string'
                ? rec.cardCode
                : typeof rec.cardNumber === 'number'
                  ? String(rec.cardNumber)
                  : '';
            const jersey =
              typeof rec.jerseyNumber === 'string' ? rec.jerseyNumber.trim().toUpperCase() : '';
            if (!jersey || jersey === 'TBD') continue;
            const member = findCommittedMember(name, code);
            if (member && !harvestedJerseys[member.name]) {
              harvestedJerseys[member.name] = jersey;
            }
          }
        } catch {
          // Ignore non-JSON keys
        }
      }
    }

    // 2. Delete ALL stale roster, player, card, and cached public/family photo keys
    //    while preserving webhook URLs, jersey overrides, language, and non-roster prefs.
    for (const key of keys) {
      const lowerKey = key.toLowerCase();
      if (
        key === JERSEY_OVERRIDES_STORAGE_KEY ||
        key === CARD_META_OVERRIDES_STORAGE_KEY ||
        key === ROSTER_SCHEMA_STORAGE_KEY ||
        lowerKey.includes('webhook') ||
        lowerKey.includes('apps_script_url') ||
        lowerKey === 'mv_parent_lang'
      ) {
        continue;
      }

      const shouldPurge =
        lowerKey.includes('roster') ||
        lowerKey.includes('trading_cards') ||
        lowerKey.includes('player_card') ||
        lowerKey.includes('mv_cards') ||
        lowerKey.includes('mv_public_state') ||
        lowerKey.includes('mv_family_photos') ||
        lowerKey.includes('mv_break_workout_boys_03') ||
        lowerKey.includes('mv_break_workout_boys_11') ||
        lowerKey.includes('mv_break_workout_boys_12') ||
        lowerKey.includes('mv_break_workout_boys_29');

      if (shouldPurge) {
        window.localStorage.removeItem(key);
      }
    }

    // 3. Also scrub any purged students out of cached local parent sign-off receipts
    try {
      const rawAcks = window.localStorage.getItem('mv_parent_slide_acks_v2');
      if (rawAcks) {
        const parsedAcks = JSON.parse(rawAcks);
        if (Array.isArray(parsedAcks)) {
          const cleanAcks = parsedAcks.filter(
            (r) =>
              r &&
              typeof r === 'object' &&
              !isPurgedStudent(String((r as { studentName?: unknown }).studentName || ''))
          );
          window.localStorage.setItem('mv_parent_slide_acks_v2', JSON.stringify(cleanAcks));
        }
      }
      const rawLatest = window.localStorage.getItem('mv_parent_ack_latest_v2');
      if (rawLatest) {
        const latest = JSON.parse(rawLatest) as { studentName?: string } | null;
        if (latest && isPurgedStudent(latest.studentName)) {
          window.localStorage.removeItem('mv_parent_ack_latest_v2');
        }
      }
    } catch {
      // Ignore receipt scrub errors
    }

    // 4. Persist harvested jersey overrides & stamp the active schema version
    if (Object.keys(harvestedJerseys).length > 0) {
      saveJerseyOverrides(harvestedJerseys);
    }
    window.localStorage.setItem(ROSTER_SCHEMA_STORAGE_KEY, ROSTER_SCHEMA_VERSION);
  } catch {
    // Ignore restricted iframe storage environments
  }
}
