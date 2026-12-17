import type { PlayerGrade, PlayerRoleKey, DivisionTierKey } from './tradingCardsData';

export const ROSTER_SCHEMA_VERSION = 'mv-2026-12-17-v13-unified-active-squad';
export const ROSTER_SCHEMA_STORAGE_KEY = 'mv_roster_schema_version';
export const JERSEY_OVERRIDES_STORAGE_KEY = 'mv_jersey_overrides_v21';
export const CARD_META_OVERRIDES_STORAGE_KEY = 'mv_card_meta_overrides_v21';

export const ROSTER_BUILD_STAMP_EN = 'Build v13.1 · 13 Official Active Players';
export const ROSTER_BUILD_STAMP_ES = 'Versión v13.1 · 13 Jugadores Activos Oficiales';

/**
 * Strict Active-Only Allowlist — ONE Unified 13-Player Active Basketball Squad (2026–2027).
 * Zero Operations / Team Managers, zero Reserves, and zero non-active student names anywhere.
 */
export const ACTIVE_SQUAD_13_CARD_IDS = new Set<string>([
  '1',
  '01',
  '#01',
  '2',
  '02',
  '#02',
  '7',
  '07',
  '#07',
  '13',
  '#13',
  '15',
  '#15',
  '16',
  '#16',
  '17',
  '#17',
  '18',
  '#18',
  '19',
  '#19',
  '22',
  '#22',
  '25',
  '#25',
  '27',
  '#27',
  '30',
  '#30',
]);

export const ACTIVE_SQUAD_13_PATTERNS = [
  'abdiel mendoza',
  'abdiel 8th',
  'angel frias',
  'angel 8th',
  'ariel valdez cardenas',
  'ariel valdez',
  'ariel 7th',
  'carlos ramirez',
  'carlos 8th',
  'darren nesbitt',
  'darren 6th',
  'jorge barraza',
  'jorge 6th',
  'george 6th',
  'martin barraza',
  'martin 6th',
  'martin tony zepeda',
  'martin tony',
  'michael lowry',
  'michael 6th',
  'richard yazzi',
  'richard 6th',
  'roman banda sosa',
  'roman sosa',
  'roman 7th',
  'troy krumm',
  'troy crum',
  'troy 8th',
  'victor castillo',
  'victor 7th',
] as const;

export const ACTIVE_CARD_IDS = ACTIVE_SQUAD_13_CARD_IDS;
export const ACTIVE_ALLOWED_PATTERNS = ACTIVE_SQUAD_13_PATTERNS;

export function normalizeCardCode(cardId?: string | number): string {
  if (cardId === undefined || cardId === null) return '';
  const cleaned = String(cardId).trim().replace(/^#/, '').toUpperCase();
  if (/^\d+$/.test(cleaned)) {
    return cleaned.padStart(2, '0');
  }
  return cleaned;
}

/**
 * Primary Active-Only Allowlist Gate (Unified 13-Player Active Basketball Squad).
 * Returns true ONLY when the cardId and/or name strictly match one of our 13 active players.
 */
export function isActiveSquadPlayer(nameOrCaption?: string, cardId?: string | number): boolean {
  const norm = String(nameOrCaption || '')
    .trim()
    .toLowerCase()
    .replace(/\s+/g, ' ');
  const rawId = cardId !== undefined && cardId !== null ? String(cardId).trim() : '';
  const normCode = normalizeCardCode(cardId);

  if (rawId !== '') {
    if (ACTIVE_SQUAD_13_CARD_IDS.has(rawId) || ACTIVE_SQUAD_13_CARD_IDS.has(normCode)) {
      if (!norm) return true;
    } else {
      return false;
    }
  }

  if (!norm) return false;
  return ACTIVE_SQUAD_13_PATTERNS.some((p) => norm === p || norm.includes(p));
}

export function isActiveProgramMember(nameOrCaption?: string, cardId?: string | number): boolean {
  return isActiveSquadPlayer(nameOrCaption, cardId);
}

const STATIC_GROUP_POSTER_PATTERN =
  /ops\s*crew|operations|operaciones|team\s*managers?|gerentes\s*oficiales|active\s*reserves?|reservas\s*activas|active\s*players?|roster\s*poster|official\s*team\s*poster|mv_boys_|ops-managers-poster|v=ops4/i;

const GENERIC_EVENT_PHOTO_PATTERN =
  /practice|game|gym|court|tip-?off|warm-?up|huddle|drill|tournament|playoff|scrimmage|highlight|basketball|blue\s*devils|monte\s*vista|creighton|championship|season|bench|layup|defense|offense|shootaround|rebound|fast\s*break|win|victory|scoreboard|entrenamiento|partido|gimnasio|cancha/i;

/**
 * Detects any static group poster row coming from Google Sheets (including legacy Ops Crew /
 * Active Reserves posters) so only our live unified 13-player roster poster is rendered.
 */
export function isStaticGroupPosterRow(photo: {
  caption?: string;
  captionEs?: string;
  chapter?: string;
  url?: string;
  thumbnailUrl?: string;
}): boolean {
  const combined = `${photo.caption || ''} ${photo.captionEs || ''} ${photo.chapter || ''} ${photo.url || ''} ${photo.thumbnailUrl || ''}`;
  return STATIC_GROUP_POSTER_PATTERN.test(combined);
}

/**
 * Strict active-only allowlist filter for Boys Google Sheet Photos rows:
 *  - Rejects all legacy static group posters (Ops Crew, Active Reserves, old composites)
 *  - Allows individual portraits/polaroids ONLY when they strictly match our 13 active players
 *  - Allows generic gym/practice/game highlight photos
 */
export function isAllowedBoysPhotoRow(photo: {
  caption?: string;
  captionEs?: string;
  chapter?: string;
  url?: string;
  thumbnailUrl?: string;
}): boolean {
  if (isStaticGroupPosterRow(photo)) return false;

  const caption = String(photo.caption || '').trim();
  const captionEs = String(photo.captionEs || '').trim();
  const chapter = String(photo.chapter || '').trim();
  const combinedCaption = `${caption} ${captionEs}`.trim();

  // Any card-numbered caption (#XX) must strictly match an active card ID
  const cardMatch = combinedCaption.match(/#(\d{1,2})\b/);
  if (cardMatch && !ACTIVE_SQUAD_13_CARD_IDS.has(cardMatch[1])) {
    return false;
  }

  // Always allow photos tagged with one of our 13 active squad players
  if (isActiveSquadPlayer(caption) || (captionEs && isActiveSquadPlayer(captionEs))) {
    return true;
  }

  if (cardMatch) {
    return ACTIVE_SQUAD_13_CARD_IDS.has(cardMatch[1]);
  }

  // Any grade-tagged polaroid that did not match our 13 active players is rejected
  if (/\b(6th|7th|8th|grade|grado)\b/i.test(combinedCaption)) {
    return false;
  }

  // Portrait/Roster/Card chapters must strictly match an active player
  if (/roster|player|manager|ops|portrait|polaroid|card|plantel|tarjeta/i.test(chapter)) {
    return false;
  }

  // Generic basketball/practice/game highlight captions are allowed
  if (!combinedCaption || GENERIC_EVENT_PHOTO_PATTERN.test(combinedCaption)) {
    return true;
  }

  // Unrecognized 1-3 word personal-name captions are rejected by default under strict allowlist
  const wordCount = caption.split(/\s+/).filter(Boolean).length;
  if (wordCount >= 1 && wordCount <= 3) {
    return false;
  }

  return true;
}

export interface MasterProgramMember {
  cardNumber: number;
  cardCode: string;
  /** Primary display name shown across UI, trading cards, and eligibility slips */
  name: string;
  /** Canonical name used by Google Sheet lookups */
  sheetName: string;
  grade: PlayerGrade;
  tier: DivisionTierKey;
  role: PlayerRoleKey;
  divisionLabel: 'Official Team Roster' | 'Active Reserve' | 'Team Manager / Ops';
  unitRoleEn: string;
  unitRoleEs: string;
}

/**
 * SINGLE AUTHORITATIVE ACTIVE ROSTER — ONE UNIFIED 13-PLAYER ACTIVE SQUAD (2026–2027)
 *  - Every member is a full on-court Official Team Roster player (PG · SG · SF · PF · C)
 *  - Zero Operations / Team Managers or Reserves tiers
 */
export const MASTER_PROGRAM_13: readonly MasterProgramMember[] = [
  // ==========================================================================
  // CENTERS (3)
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
    unitRoleEn: 'Flex Center / Power Forward (C/PF)',
    unitRoleEs: 'Pívot / Ala-Pívot Versátil (C/PF)',
  },
  // ==========================================================================
  // POWER FORWARDS (2)
  // ==========================================================================
  {
    cardNumber: 18,
    cardCode: '18',
    name: 'Darren Nesbitt',
    sheetName: 'Darren Nesbitt',
    grade: '6th',
    tier: 'roster',
    role: 'PF',
    divisionLabel: 'Official Team Roster',
    unitRoleEn: 'Unit 1 Power Forward (#4)',
    unitRoleEs: 'Unidad 1 Ala-Pívot (#4)',
  },
  {
    cardNumber: 22,
    cardCode: '22',
    name: 'Carlos Ramirez',
    sheetName: 'Carlos Ramirez',
    grade: '8th',
    tier: 'roster',
    role: 'PF',
    divisionLabel: 'Official Team Roster',
    unitRoleEn: 'Unit 2 Power Forward (#4)',
    unitRoleEs: 'Unidad 2 Ala-Pívot (#4)',
  },
  // ==========================================================================
  // SMALL FORWARDS (3)
  // ==========================================================================
  {
    cardNumber: 17,
    cardCode: '17',
    name: 'Ariel Valdez Cardenas',
    sheetName: 'Ariel Valdez Cardenas',
    grade: '7th',
    tier: 'roster',
    role: 'SF',
    divisionLabel: 'Official Team Roster',
    unitRoleEn: 'Unit 1 Small Forward (#3)',
    unitRoleEs: 'Unidad 1 Alero (#3)',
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
    unitRoleEn: 'Unit 2 Small Forward (#3)',
    unitRoleEs: 'Unidad 2 Alero (#3)',
  },
  {
    cardNumber: 13,
    cardCode: '13',
    name: 'Victor Castillo',
    sheetName: 'Victor Castillo',
    grade: '7th',
    tier: 'roster',
    role: 'SF',
    divisionLabel: 'Official Team Roster',
    unitRoleEn: 'Flex Rotation Small Forward (#3)',
    unitRoleEs: 'Alero de Rotación (#3)',
  },
  // ==========================================================================
  // SHOOTING GUARDS (3)
  // ==========================================================================
  {
    cardNumber: 7,
    cardCode: '07',
    name: 'Roman Banda Sosa',
    sheetName: 'Roman Banda Sosa',
    grade: '7th',
    tier: 'roster',
    role: 'SG',
    divisionLabel: 'Official Team Roster',
    unitRoleEn: 'Unit 1 Shooting Guard (#2)',
    unitRoleEs: 'Unidad 1 Escolta (#2)',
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
    unitRoleEn: 'Unit 2 Shooting Guard (#2)',
    unitRoleEs: 'Unidad 2 Escolta (#2)',
  },
  {
    cardNumber: 16,
    cardCode: '16',
    name: 'Richard Yazzi',
    sheetName: 'Richard Yazzi',
    grade: '6th',
    tier: 'roster',
    role: 'SG',
    divisionLabel: 'Official Team Roster',
    unitRoleEn: 'Flex Rotation Shooting Guard (#2)',
    unitRoleEs: 'Escolta de Rotación (#2)',
  },
  // ==========================================================================
  // POINT GUARDS (2)
  // ==========================================================================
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
];

export const MASTER_ROSTER_13: readonly MasterProgramMember[] = MASTER_PROGRAM_13;
export const MASTER_ON_COURT_13: readonly MasterProgramMember[] = MASTER_PROGRAM_13;

/** Clean compatibility aliases pointing strictly to the unified 13-player active squad */
export const MASTER_PROGRAM_17: readonly MasterProgramMember[] = MASTER_PROGRAM_13;
export const MASTER_PROGRAM_21: readonly MasterProgramMember[] = MASTER_PROGRAM_13;
export const MASTER_ROSTER_10: readonly MasterProgramMember[] = MASTER_PROGRAM_13;
export const MASTER_ROSTER_12: readonly MasterProgramMember[] = MASTER_PROGRAM_13;
export const MASTER_RESERVES_5: readonly MasterProgramMember[] = [];
export const MASTER_ON_COURT_10: readonly MasterProgramMember[] = MASTER_PROGRAM_13;
export const MASTER_ON_COURT_17: readonly MasterProgramMember[] = MASTER_PROGRAM_13;
export const MASTER_TEAM_MANAGERS_3: readonly MasterProgramMember[] = [];
export const MASTER_TEAM_MANAGERS_4: readonly MasterProgramMember[] = [];

export const COMMITTED_CARD_CODE_SET = new Set<string>(MASTER_PROGRAM_13.map((m) => m.cardCode));

function canonicalizeNameForLookup(name: string): string {
  const clean = name.trim().toLowerCase().replace(/\s+/g, ' ');
  if (clean === 'troy krumm' || clean === 'troy krum' || clean === 'troy crum') return 'troy krumm';
  if (clean === 'roman sosa') return 'roman banda sosa';
  return clean;
}

const ACTIVE_MEMBER_NAME_MAP = new Map<string, MasterProgramMember>();
for (const member of MASTER_PROGRAM_13) {
  ACTIVE_MEMBER_NAME_MAP.set(canonicalizeNameForLookup(member.name), member);
  ACTIVE_MEMBER_NAME_MAP.set(canonicalizeNameForLookup(member.sheetName), member);
}

export function isCommittedMember(nameOrCaption?: string, cardId?: string | number): boolean {
  return isActiveProgramMember(nameOrCaption, cardId);
}

export function findCommittedMember(
  nameOrCaption?: string,
  cardId?: string | number
): MasterProgramMember | undefined {
  const normCode = normalizeCardCode(cardId);
  if (normCode) {
    const byCode = MASTER_PROGRAM_13.find((m) => m.cardCode === normCode);
    if (byCode) {
      if (!nameOrCaption || !String(nameOrCaption).trim()) return byCode;
      if (isActiveProgramMember(nameOrCaption, normCode)) return byCode;
      return undefined;
    }
    return undefined;
  }
  const rawName = String(nameOrCaption || '').trim();
  if (rawName) {
    const exact = ACTIVE_MEMBER_NAME_MAP.get(canonicalizeNameForLookup(rawName));
    if (exact) return exact;
    const lower = rawName.toLowerCase();
    return MASTER_PROGRAM_13.find((m) => lower.includes(m.name.toLowerCase()));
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
 * - Preserves webhook URLs, language preference, active workout checks, and active jersey overrides.
 * - Immediately deletes stale cached roster/player/card/photo keys and scrubs non-active records.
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

    // 1. Harvest valid jersey number overrides strictly for the 13 active members before wiping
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

    // 2. Delete stale cached roster, player, card, photo, and non-active workout keys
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

      const boysWorkoutMatch = lowerKey.match(/^mv_break_workout_boys_(\d{1,2})$/);
      const isNonActiveWorkout = Boolean(
        boysWorkoutMatch && !ACTIVE_CARD_IDS.has(boysWorkoutMatch[1])
      );

      const shouldClear =
        lowerKey.includes('roster') ||
        lowerKey.includes('trading_cards') ||
        lowerKey.includes('player_card') ||
        lowerKey.includes('mv_cards') ||
        lowerKey.includes('mv_public_state') ||
        lowerKey.includes('mv_family_photos') ||
        isNonActiveWorkout;

      if (shouldClear) {
        window.localStorage.removeItem(key);
      }
    }

    // 3. Keep only active-allowlist student receipts in cached local parent sign-offs
    try {
      const rawAcks = window.localStorage.getItem('mv_parent_slide_acks_v2');
      if (rawAcks) {
        const parsedAcks = JSON.parse(rawAcks);
        if (Array.isArray(parsedAcks)) {
          const cleanAcks = parsedAcks.filter(
            (r) =>
              r &&
              typeof r === 'object' &&
              isActiveProgramMember(String((r as { studentName?: unknown }).studentName || ''))
          );
          window.localStorage.setItem('mv_parent_slide_acks_v2', JSON.stringify(cleanAcks));
        }
      }
      const rawLatest = window.localStorage.getItem('mv_parent_ack_latest_v2');
      if (rawLatest) {
        const latest = JSON.parse(rawLatest) as { studentName?: string } | null;
        if (latest && !isActiveProgramMember(latest.studentName)) {
          window.localStorage.removeItem('mv_parent_ack_latest_v2');
        }
      }
    } catch {
      // Ignore receipt scrub errors
    }

    // 4. Persist harvested active jersey overrides & stamp v13 schema version
    if (Object.keys(harvestedJerseys).length > 0) {
      saveJerseyOverrides(harvestedJerseys);
    }
    window.localStorage.setItem(ROSTER_SCHEMA_STORAGE_KEY, ROSTER_SCHEMA_VERSION);
  } catch {
    // Ignore restricted iframe storage environments
  }
}
