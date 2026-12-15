import { ParentLang, ScheduleTeam } from './programData';
import { BUNDLED_CARD_DATA_URLS, BUNDLED_POSTER_DATA_URLS } from './bundledCardDataUrls';

export type PlayerRoleKey = 'PG' | 'SG' | 'SF' | 'PF' | 'C' | 'OPS';
export type DivisionTierKey = 'roster' | 'reserve' | 'ops';
export type PlayerGrade = '' | '6th' | '7th' | '8th' | '7th/6th';

export interface TradingCardSlot {
  cardNumber: number; // Original photo/card ID (1..30 excluding deleted 28 & 31, or 32+ extra)
  cardCode: string; // '01'..'30'+ (Boys) or 'G01'..'G10'+ (Girls)
  team: ScheduleTeam;
  tier: DivisionTierKey;
  role: PlayerRoleKey;
  jerseyNumber: string; // 'TBD' by default until uniforms are issued
  filename: string;
  assetPath: string; // Direct bundled asset path for mvteam.win
  bundledDataUrl: string; // Self-contained compressed WebP data URL for Google Sites / school iPads
  displayName: string;
  grade: PlayerGrade;
  unitRoleEn?: string;
  unitRoleEs?: string;
  shoutOut: string;
  visible: boolean;
  isExtra?: boolean;
  isTemplatePlaceholder?: boolean; // Used for Girls template cards until names/photos are added
}

export interface TradingCardsRosterState {
  version: number;
  requireFamilyPinForFaces: boolean;
  imageChunkCount?: number;
  updatedAt?: string;
  cards: TradingCardSlot[];
}

export type TradingCardImageMap = Record<string, string>; // key: cardCode -> data:image/webp|jpeg;base64,...

export interface RoleVisualMeta {
  key: PlayerRoleKey;
  shortEn: string;
  shortEs: string;
  fullEn: string;
  fullEs: string;
  badgeLabelEn: string;
  badgeLabelEs: string;
  /** Primary & bright role hex colors (never display color names in UI!) */
  accentHex: string;
  accentBrightHex: string;
  accentDarkHex: string;
  /** Tailwind classes for active filter pill */
  activeBtnClass: string;
  /** Tailwind classes for Role badge */
  badgeClass: string;
  /** Soft light badge for light surfaces */
  softBadgeClass: string;
  /** Card outer rim class */
  rimClass: string;
  /** Glow shadow class */
  glowStyle: string;
}

export const ROLE_ORDER: PlayerRoleKey[] = ['PG', 'SG', 'SF', 'PF', 'C', 'OPS'];
export const TIER_ORDER: DivisionTierKey[] = ['roster', 'reserve', 'ops'];

export function getRoleMeta(role: PlayerRoleKey): RoleVisualMeta {
  switch (role) {
    case 'PG':
      return {
        key: 'PG',
        shortEn: 'PG',
        shortEs: 'PG',
        fullEn: 'Point Guard',
        fullEs: 'Base',
        badgeLabelEn: 'Point Guard (PG)',
        badgeLabelEs: 'Base (PG)',
        accentHex: '#D97706',
        accentBrightHex: '#F59E0B',
        accentDarkHex: '#78350F',
        activeBtnClass: 'bg-[#D97706] text-white border-[#B45309] shadow-xs',
        badgeClass: 'bg-[#F59E0B] text-slate-950 border border-[#D97706]',
        softBadgeClass: 'bg-amber-100 text-amber-950 border border-amber-400',
        rimClass: 'border-[#F59E0B]',
        glowStyle: '0 0 0 2px rgba(245, 158, 11, 0.32)',
      };
    case 'SG':
      return {
        key: 'SG',
        shortEn: 'SG',
        shortEs: 'SG',
        fullEn: 'Shooting Guard',
        fullEs: 'Escolta',
        badgeLabelEn: 'Shooting Guard (SG)',
        badgeLabelEs: 'Escolta (SG)',
        accentHex: '#2563EB',
        accentBrightHex: '#3B82F6',
        accentDarkHex: '#1E3A8A',
        activeBtnClass: 'bg-[#2563EB] text-white border-[#1D4ED8] shadow-xs',
        badgeClass: 'bg-[#2563EB] text-white border border-[#3B82F6]',
        softBadgeClass: 'bg-blue-100 text-blue-950 border border-blue-400',
        rimClass: 'border-[#3B82F6]',
        glowStyle: '0 0 0 2px rgba(59, 130, 246, 0.32)',
      };
    case 'SF':
      return {
        key: 'SF',
        shortEn: 'SF',
        shortEs: 'SF',
        fullEn: 'Small Forward',
        fullEs: 'Alero',
        badgeLabelEn: 'Small Forward (SF)',
        badgeLabelEs: 'Alero (SF)',
        accentHex: '#059669',
        accentBrightHex: '#10B981',
        accentDarkHex: '#064E3B',
        activeBtnClass: 'bg-[#059669] text-white border-[#047857] shadow-xs',
        badgeClass: 'bg-[#059669] text-white border border-[#10B981]',
        softBadgeClass: 'bg-emerald-100 text-emerald-950 border border-emerald-400',
        rimClass: 'border-[#10B981]',
        glowStyle: '0 0 0 2px rgba(16, 185, 129, 0.32)',
      };
    case 'PF':
      return {
        key: 'PF',
        shortEn: 'PF',
        shortEs: 'PF',
        fullEn: 'Power Forward',
        fullEs: 'Ala-Pívot',
        badgeLabelEn: 'Power Forward (PF)',
        badgeLabelEs: 'Ala-Pívot (PF)',
        accentHex: '#EA580C',
        accentBrightHex: '#F97316',
        accentDarkHex: '#7C2D12',
        activeBtnClass: 'bg-[#EA580C] text-white border-[#C2410C] shadow-xs',
        badgeClass: 'bg-[#EA580C] text-white border border-[#F97316]',
        softBadgeClass: 'bg-orange-100 text-orange-950 border border-orange-400',
        rimClass: 'border-[#F97316]',
        glowStyle: '0 0 0 2px rgba(249, 115, 22, 0.32)',
      };
    case 'C':
      return {
        key: 'C',
        shortEn: 'C',
        shortEs: 'C',
        fullEn: 'Center',
        fullEs: 'Pívot',
        badgeLabelEn: 'Center (C)',
        badgeLabelEs: 'Pívot (C)',
        accentHex: '#DC2626',
        accentBrightHex: '#EF4444',
        accentDarkHex: '#7F1D1D',
        activeBtnClass: 'bg-[#DC2626] text-white border-[#B91C1C] shadow-xs',
        badgeClass: 'bg-[#DC2626] text-white border border-[#EF4444]',
        softBadgeClass: 'bg-red-100 text-red-950 border border-red-400',
        rimClass: 'border-[#EF4444]',
        glowStyle: '0 0 0 2px rgba(239, 68, 68, 0.32)',
      };
    case 'OPS':
      return {
        key: 'OPS',
        shortEn: 'Ops',
        shortEs: 'Ops',
        fullEn: 'Ops',
        fullEs: 'Operaciones',
        badgeLabelEn: 'Ops',
        badgeLabelEs: 'Operaciones',
        accentHex: '#0D9488',
        accentBrightHex: '#14B8A6',
        accentDarkHex: '#134E4A',
        activeBtnClass: 'bg-[#0D9488] text-white border-[#0F766E] shadow-xs',
        badgeClass: 'bg-[#0D9488] text-white border border-[#14B8A6]',
        softBadgeClass: 'bg-teal-100 text-teal-950 border border-teal-400',
        rimClass: 'border-[#14B8A6]',
        glowStyle: '0 0 0 2px rgba(20, 184, 166, 0.32)',
      };
  }
}

export interface TierVisualMeta {
  key: DivisionTierKey;
  labelEn: string;
  labelEs: string;
  pluralEn: string;
  pluralEs: string;
  badgeClass: string;
  activeBtnClass: string;
}

export function getTierMeta(tier: DivisionTierKey): TierVisualMeta {
  switch (tier) {
    case 'roster':
      return {
        key: 'roster',
        labelEn: 'Roster Player',
        labelEs: 'Jugador del Plantel',
        pluralEn: 'Roster Players',
        pluralEs: 'Jugadores del Plantel',
        badgeClass: 'bg-[#172554] text-amber-300 border border-amber-400/70',
        activeBtnClass: 'bg-[#172554] text-amber-300 border-[#172554] shadow-xs',
      };
    case 'reserve':
      return {
        key: 'reserve',
        labelEn: 'Active Reserve',
        labelEs: 'Reserva Activa',
        pluralEn: 'Active Reserves',
        pluralEs: 'Reservas Activas',
        badgeClass: 'bg-slate-800 text-sky-200 border border-sky-400/70',
        activeBtnClass: 'bg-sky-700 text-white border-sky-800 shadow-xs',
      };
    case 'ops':
      return {
        key: 'ops',
        labelEn: 'Ops',
        labelEs: 'Operaciones',
        pluralEn: 'Ops',
        pluralEs: 'Operaciones',
        badgeClass: 'bg-teal-950 text-teal-200 border border-teal-400/70',
        activeBtnClass: 'bg-teal-700 text-white border-teal-800 shadow-xs',
      };
  }
}

export function formatGradeLabel(grade: PlayerGrade, lang: ParentLang): string {
  if (!grade) return '';
  if (lang === 'es') {
    if (grade === '6th') return '6.º';
    if (grade === '7th') return '7.º';
    if (grade === '8th') return '8.º';
    if (grade === '7th/6th') return '7.º/6.º';
  }
  return grade;
}

/**
 * Exact photo asset map preserved by original Card Number (01–30, excluding deleted duplicates #28 & #31).
 * Upgraded to the official 2026–27 Monte Vista Blue Devils jersey & Ops polo portraits extracted from the official team posters.
 */
export const BUNDLED_CARD_ASSET_PATHS: Record<string, string> = {
  '01': './cards/mv_card_01_official.webp',
  '02': './cards/mv_card_02_official.webp',
  '03': './cards/mv_card_03_official.webp',
  '04': './cards/mv_card_04_official.webp',
  '05': './cards/mv_card_05_official.webp',
  '06': './cards/mv_card_06_official.webp',
  '07': './cards/mv_card_07_official.webp',
  '08': './cards/mv_card_08_official.webp',
  '09': './cards/mv_card_09_official.webp',
  '10': './cards/mv_card_10_official.webp',
  '11': './cards/mv_card_11_official.webp',
  '12': './cards/mv_card_12_official.webp',
  '13': './cards/mv_card_13_official.webp',
  '14': './cards/mv_card_14_official.webp',
  '15': './cards/mv_card_15_official.webp',
  '16': './cards/mv_card_16_official.webp',
  '17': './cards/mv_card_17_official.webp',
  '18': './cards/mv_card_18_official.webp',
  '19': './cards/mv_card_19_official.webp',
  '20': './cards/mv_card_20_official.webp',
  '21': './cards/mv_card_21_official.webp',
  '22': './cards/mv_card_22_official.webp',
  '23': './cards/mv_card_23_official.webp',
  '24': './cards/mv_card_24_official.webp',
  '25': './cards/mv_card_25_official.webp',
  '26': './cards/mv_card_26_official.webp',
  '27': './cards/mv_card_27_official.webp',
  '29': './cards/mv_card_29_official.webp',
  '30': './cards/mv_card_30_official.webp',
};

export interface OfficialRosterPoster {
  id: DivisionTierKey;
  titleEn: string;
  titleEs: string;
  subtitleEn: string;
  subtitleEs: string;
  count: number;
  badgeClass: string;
  borderClass: string;
  fullAssetPath: string;
  bundledDataUrl: string;
}

export const OFFICIAL_ROSTER_POSTERS: OfficialRosterPoster[] = [
  {
    id: 'roster',
    titleEn: 'Roster Players (12)',
    titleEs: 'Jugadores del Plantel (12)',
    subtitleEn: '12 Active Team Players · Positions Locked (PG · SG · SF · PF · C)',
    subtitleEs: '12 Jugadores Activos · Posiciones Definidas (PG · SG · SF · PF · C)',
    count: 12,
    badgeClass: 'bg-amber-400 text-slate-950',
    borderClass: 'border-amber-400',
    fullAssetPath: './posters/mv_boys_roster_players_2026_27.webp',
    bundledDataUrl: BUNDLED_POSTER_DATA_URLS.roster,
  },
  {
    id: 'reserve',
    titleEn: 'Active Reserves (5)',
    titleEs: 'Reservas Activas (5)',
    subtitleEn: 'Complete 5-Position Practice & Call-Up Unit',
    subtitleEs: 'Unidad Completa de 5 Posiciones de Práctica y Refuerzo',
    count: 5,
    badgeClass: 'bg-sky-400 text-slate-950',
    borderClass: 'border-sky-400',
    fullAssetPath: './posters/mv_boys_active_reserves_2026_27.webp',
    bundledDataUrl: BUNDLED_POSTER_DATA_URLS.reserve,
  },
  {
    id: 'ops',
    titleEn: 'Blue Devils Ops Crew (12)',
    titleEs: 'Equipo de Operaciones Blue Devils (12)',
    subtitleEn: 'Game-Day & Program Leadership · Stats, Scorebook, Clock, Video & Equipment',
    subtitleEs: 'Liderazgo de Partido y Programa · Estadísticas, Mesa, Reloj, Video y Equipo',
    count: 12,
    badgeClass: 'bg-teal-400 text-slate-950',
    borderClass: 'border-teal-400',
    fullAssetPath: './posters/mv_boys_ops_crew_2026_27.webp',
    bundledDataUrl: BUNDLED_POSTER_DATA_URLS.ops,
  },
];

interface OfficialBoysSeed {
  cardNumber: number;
  displayName: string;
  grade: PlayerGrade;
  tier: DivisionTierKey;
  role: PlayerRoleKey;
  unitRoleEn: string;
  unitRoleEs: string;
}

/**
 * Official 29-Student Deduplicated Boys Roster
 * Duplicates #28 and #31 removed; every student keeps their exact verified Card Number photo (01–30).
 * Ordered cleanly by Tier (Roster Players 12 -> Active Reserves 5 -> Ops 12) and Unit/Position.
 */
const OFFICIAL_BOYS_ROSTER_SEED: OfficialBoysSeed[] = [
  // ROSTER PLAYERS (12)
  {
    cardNumber: 30,
    displayName: 'Troy Crum',
    grade: '8th',
    tier: 'roster',
    role: 'C',
    unitRoleEn: 'Unit 1 Center (#5)',
    unitRoleEs: 'Unidad 1 Pívot (#5)',
  },
  {
    cardNumber: 2,
    displayName: 'Angel Frias',
    grade: '8th',
    tier: 'roster',
    role: 'C',
    unitRoleEn: 'Unit 2 Center (#5)',
    unitRoleEs: 'Unidad 2 Pívot (#5)',
  },
  {
    cardNumber: 29,
    displayName: 'Dominic Carrasco',
    grade: '8th',
    tier: 'roster',
    role: 'PF',
    unitRoleEn: 'Unit 1 Power Forward (#4)',
    unitRoleEs: 'Unidad 1 Ala-Pívot (#4)',
  },
  {
    cardNumber: 12,
    displayName: 'Eddie Hernandez',
    grade: '8th',
    tier: 'roster',
    role: 'PF',
    unitRoleEn: 'Unit 2 Power Forward (#4)',
    unitRoleEs: 'Unidad 2 Ala-Pívot (#4)',
  },
  {
    cardNumber: 20,
    displayName: 'Irvin Cruz Bastidas',
    grade: '8th',
    tier: 'roster',
    role: 'PF',
    unitRoleEn: 'Flex Frontcourt (#4 / #5)',
    unitRoleEs: 'Delantero Versátil (#4 / #5)',
  },
  {
    cardNumber: 11,
    displayName: 'Bailey Larson',
    grade: '8th',
    tier: 'roster',
    role: 'SF',
    unitRoleEn: 'Unit 1 Small Forward (#3)',
    unitRoleEs: 'Unidad 1 Alero (#3)',
  },
  {
    cardNumber: 10,
    displayName: 'Iker Dominguez',
    grade: '8th',
    tier: 'roster',
    role: 'SF',
    unitRoleEn: 'Unit 2 Small Forward (#3)',
    unitRoleEs: 'Unidad 2 Alero (#3)',
  },
  {
    cardNumber: 17,
    displayName: 'Ariel Valdez Cardenas',
    grade: '7th',
    tier: 'roster',
    role: 'SF',
    unitRoleEn: 'Flex Perimeter Wing (#3 / #2)',
    unitRoleEs: 'Alero Versátil (#3 / #2)',
  },
  {
    cardNumber: 6,
    displayName: 'Uriel Perez',
    grade: '8th',
    tier: 'roster',
    role: 'SG',
    unitRoleEn: 'Unit 1 Shooting Guard (#2)',
    unitRoleEs: 'Unidad 1 Escolta (#2)',
  },
  {
    cardNumber: 7,
    displayName: 'Roman Banda Sosa',
    grade: '7th',
    tier: 'roster',
    role: 'SG',
    unitRoleEn: 'Unit 2 Shooting Guard (#2)',
    unitRoleEs: 'Unidad 2 Escolta (#2)',
  },
  {
    cardNumber: 3,
    displayName: 'Kaiden Williams',
    grade: '8th',
    tier: 'roster',
    role: 'PG',
    unitRoleEn: 'Unit 1 Point Guard (#1)',
    unitRoleEs: 'Unidad 1 Base (#1)',
  },
  {
    cardNumber: 25,
    displayName: 'Michael Lowry',
    grade: '6th',
    tier: 'roster',
    role: 'PG',
    unitRoleEn: 'Unit 2 Point Guard (#1)',
    unitRoleEs: 'Unidad 2 Base (#1)',
  },

  // ACTIVE RESERVES (5)
  {
    cardNumber: 1,
    displayName: 'Abdiel Mendoza',
    grade: '8th',
    tier: 'reserve',
    role: 'C',
    unitRoleEn: '#5 Interior Call-Up',
    unitRoleEs: 'Refuerzo Interior (#5)',
  },
  {
    cardNumber: 18,
    displayName: 'Darren Nesbitt',
    grade: '6th',
    tier: 'reserve',
    role: 'PF',
    unitRoleEn: '#4 Forward Call-Up',
    unitRoleEs: 'Refuerzo Ala-Pívot (#4)',
  },
  {
    cardNumber: 27,
    displayName: 'Martin Tony Zepeda',
    grade: '7th/6th',
    tier: 'reserve',
    role: 'SF',
    unitRoleEn: '#3 Wing Call-Up',
    unitRoleEs: 'Refuerzo Alero (#3)',
  },
  {
    cardNumber: 15,
    displayName: 'Martin Barraza',
    grade: '6th',
    tier: 'reserve',
    role: 'SG',
    unitRoleEn: '#2 Wing Call-Up',
    unitRoleEs: 'Refuerzo Escolta (#2)',
  },
  {
    cardNumber: 19,
    displayName: 'Jorge Barraza',
    grade: '6th',
    tier: 'reserve',
    role: 'PG',
    unitRoleEn: '#1 Guard Call-Up',
    unitRoleEs: 'Refuerzo Base (#1)',
  },

  // OPS (12)
  {
    cardNumber: 4,
    displayName: 'Kevin Brito',
    grade: '7th',
    tier: 'ops',
    role: 'OPS',
    unitRoleEn: 'Game-Day & Program Leadership',
    unitRoleEs: 'Liderazgo de Partido y Programa',
  },
  {
    cardNumber: 5,
    displayName: 'Ryan Marshall',
    grade: '7th',
    tier: 'ops',
    role: 'OPS',
    unitRoleEn: 'Game-Day & Program Leadership',
    unitRoleEs: 'Liderazgo de Partido y Programa',
  },
  {
    cardNumber: 8,
    displayName: 'Brandon Granados',
    grade: '7th',
    tier: 'ops',
    role: 'OPS',
    unitRoleEn: 'Game-Day & Program Leadership',
    unitRoleEs: 'Liderazgo de Partido y Programa',
  },
  {
    cardNumber: 9,
    displayName: 'Asher Finch Luna',
    grade: '6th',
    tier: 'ops',
    role: 'OPS',
    unitRoleEn: 'Game-Day & Program Leadership',
    unitRoleEs: 'Liderazgo de Partido y Programa',
  },
  {
    cardNumber: 13,
    displayName: 'Victor Castillo',
    grade: '7th',
    tier: 'ops',
    role: 'OPS',
    unitRoleEn: 'Game-Day & Program Leadership',
    unitRoleEs: 'Liderazgo de Partido y Programa',
  },
  {
    cardNumber: 14,
    displayName: 'Sebastian Ulloa',
    grade: '6th',
    tier: 'ops',
    role: 'OPS',
    unitRoleEn: 'Game-Day & Program Leadership',
    unitRoleEs: 'Liderazgo de Partido y Programa',
  },
  {
    cardNumber: 16,
    displayName: 'Richard Yazzi',
    grade: '6th',
    tier: 'ops',
    role: 'OPS',
    unitRoleEn: 'Game-Day & Program Leadership',
    unitRoleEs: 'Liderazgo de Partido y Programa',
  },
  {
    cardNumber: 21,
    displayName: 'Rodrigo Ulloa',
    grade: '8th',
    tier: 'ops',
    role: 'OPS',
    unitRoleEn: 'Game-Day & Program Leadership',
    unitRoleEs: 'Liderazgo de Partido y Programa',
  },
  {
    cardNumber: 22,
    displayName: 'Carlos Ramirez',
    grade: '8th',
    tier: 'ops',
    role: 'OPS',
    unitRoleEn: 'Game-Day & Program Leadership',
    unitRoleEs: 'Liderazgo de Partido y Programa',
  },
  {
    cardNumber: 23,
    displayName: 'Dylan Hernandez',
    grade: '7th',
    tier: 'ops',
    role: 'OPS',
    unitRoleEn: 'Game-Day & Program Leadership',
    unitRoleEs: 'Liderazgo de Partido y Programa',
  },
  {
    cardNumber: 24,
    displayName: 'Jacob Chatlin',
    grade: '7th/6th',
    tier: 'ops',
    role: 'OPS',
    unitRoleEn: 'Game-Day & Program Leadership',
    unitRoleEs: 'Liderazgo de Partido y Programa',
  },
  {
    cardNumber: 26,
    displayName: 'Brandon Santiago Gonzalez',
    grade: '7th/6th',
    tier: 'ops',
    role: 'OPS',
    unitRoleEn: 'Game-Day & Program Leadership',
    unitRoleEs: 'Liderazgo de Partido y Programa',
  },
];

export function createDefaultTradingCardSlots(): TradingCardSlot[] {
  return OFFICIAL_BOYS_ROSTER_SEED.map((seed) => {
    const cardCode = String(seed.cardNumber).padStart(2, '0');
    return {
      cardNumber: seed.cardNumber,
      cardCode,
      team: 'boys',
      tier: seed.tier,
      role: seed.role,
      jerseyNumber: 'TBD',
      filename: `mv_card_${cardCode}.png`,
      assetPath: BUNDLED_CARD_ASSET_PATHS[cardCode] || '',
      bundledDataUrl: BUNDLED_CARD_DATA_URLS[cardCode] || '',
      displayName: seed.displayName,
      grade: seed.grade,
      unitRoleEn: seed.unitRoleEn,
      unitRoleEs: seed.unitRoleEs,
      shoutOut: '',
      visible: true,
    };
  });
}

/**
 * Clean Girls Team 3-Tier Role-Colored Template Roster (ready for Coach Hoover to populate in seconds).
 */
const GIRLS_TEMPLATE_SEED: Array<{
  cardNumber: number;
  tier: DivisionTierKey;
  role: PlayerRoleKey;
  labelEn: string;
}> = [
  { cardNumber: 1, tier: 'roster', role: 'PG', labelEn: 'Point Guard Slot' },
  { cardNumber: 2, tier: 'roster', role: 'SG', labelEn: 'Shooting Guard Slot' },
  { cardNumber: 3, tier: 'roster', role: 'SF', labelEn: 'Small Forward Slot' },
  { cardNumber: 4, tier: 'roster', role: 'PF', labelEn: 'Power Forward Slot' },
  { cardNumber: 5, tier: 'roster', role: 'C', labelEn: 'Center Slot' },
  { cardNumber: 6, tier: 'reserve', role: 'PG', labelEn: 'Reserve Guard Slot' },
  { cardNumber: 7, tier: 'reserve', role: 'SF', labelEn: 'Reserve Forward Slot' },
  { cardNumber: 8, tier: 'reserve', role: 'C', labelEn: 'Reserve Post Slot' },
  { cardNumber: 9, tier: 'ops', role: 'OPS', labelEn: 'Scorebook & Clock Ops' },
  { cardNumber: 10, tier: 'ops', role: 'OPS', labelEn: 'Team Ops & Film Lead' },
];

export function createDefaultGirlsTradingCardSlots(): TradingCardSlot[] {
  return GIRLS_TEMPLATE_SEED.map((seed) => {
    const cardCode = `G${String(seed.cardNumber).padStart(2, '0')}`;
    return {
      cardNumber: seed.cardNumber,
      cardCode,
      team: 'girls',
      tier: seed.tier,
      role: seed.role,
      jerseyNumber: 'TBD',
      filename: `mv_girls_card_${String(seed.cardNumber).padStart(2, '0')}.png`,
      assetPath: '',
      bundledDataUrl: '',
      displayName: '',
      grade: '',
      shoutOut: '',
      visible: true,
      isTemplatePlaceholder: true,
    };
  });
}

export function createExtraTradingCardSlot(
  existingCards: TradingCardSlot[],
  team: ScheduleTeam,
  tier: DivisionTierKey,
  role: PlayerRoleKey
): TradingCardSlot {
  const minBase = team === 'boys' ? 31 : 10;
  const maxCardNum = existingCards.reduce((max, c) => Math.max(max, c.cardNumber), minBase);
  const nextCardNumber = Math.min(99, maxCardNum + 1);
  const padded = String(nextCardNumber).padStart(2, '0');
  const cardCode = team === 'girls' ? `G${padded}` : padded;

  return {
    cardNumber: nextCardNumber,
    cardCode,
    team,
    tier,
    role: tier === 'ops' ? 'OPS' : role,
    jerseyNumber: 'TBD',
    filename: `mv_${team}_card_${padded}.png`,
    assetPath: '',
    bundledDataUrl: '',
    displayName: '',
    grade: '',
    shoutOut: '',
    visible: true,
    isExtra: true,
  };
}

export const DEFAULT_TRADING_CARDS_STATE: TradingCardsRosterState = {
  version: 2,
  requireFamilyPinForFaces: false,
  imageChunkCount: 0,
  cards: createDefaultTradingCardSlots(),
};

export const DEFAULT_GIRLS_TRADING_CARDS_STATE: TradingCardsRosterState = {
  version: 2,
  requireFamilyPinForFaces: false,
  imageChunkCount: 0,
  cards: createDefaultGirlsTradingCardSlots(),
};

/**
 * Matches uploaded image filenames such as `mv_card_01...png` or `03_kaiden.png` to a card number.
 */
export function matchFilenameToCardNumber(filename: string, maxCardNumber = 99): number | null {
  const clean = filename.trim();
  const exact = clean.match(/mv_(?:girls_)?card_(\d{1,2})/i);
  if (exact) {
    const num = Number.parseInt(exact[1], 10);
    if (num >= 1 && num <= maxCardNumber) return num;
  }
  const secondary = clean.match(/(?:^|[^0-9])(?:card[_-\s]?|^)(\d{1,2})(?:[^0-9]|$)/i);
  if (secondary) {
    const num = Number.parseInt(secondary[1], 10);
    if (num >= 1 && num <= maxCardNumber) return num;
  }
  return null;
}

/**
 * Cleans student display names while stripping accidental emails or phone numbers.
 */
export function sanitizeCardDisplayName(rawName: string): string {
  return rawName
    .replace(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi, '')
    .replace(/(\+?1[\s.-]?)?(\(?\d{3}\)?[\s.-]?\d{3}[\s.-]?\d{4}|\d{7,})/g, '')
    .replace(/[^\p{L}\s'.-]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 40);
}

/**
 * Strips phone numbers or email addresses from optional card-back Coach shout-outs.
 */
export function sanitizeFerpaShoutOut(rawText: string): string {
  return rawText
    .replace(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi, '')
    .replace(/(\+?1[\s.-]?)?(\(?\d{3}\)?[\s.-]?\d{3}[\s.-]?\d{4}|\d{7,})/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 180);
}

export function sanitizeJerseyNumber(raw: string): string {
  const clean = raw.trim().toUpperCase().replace(/[^0-9A-Z]/g, '').slice(0, 4);
  return clean || 'TBD';
}

export function parseBulkNamePaste(
  rawText: string,
  slots: TradingCardSlot[]
): Array<{ cardNumber: number; name: string }> {
  const validCardNumbers = new Set<number>(slots.map((s) => s.cardNumber));
  const results: Array<{ cardNumber: number; name: string }> = [];
  const lines = rawText.split(/\r?\n/);

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) continue;
    const numMatch = line.match(/^#?G?(\d{1,2})\s*[:\-–.,)\s]\s*(.+)$/i);
    if (numMatch) {
      const cardNum = Number.parseInt(numMatch[1], 10);
      const name = sanitizeCardDisplayName(numMatch[2]);
      if (validCardNumbers.has(cardNum) && name) {
        results.push({ cardNumber: cardNum, name });
      }
    }
  }
  return results;
}

export const TRADING_CARDS_COPY = {
  en: {
    pageTitle: '2026–27 Boys Roster & Player Cards',
    girlsPageTitle: '2026–27 Girls Roster & Player Cards',
    pageSubtitle:
      'Traditional 5-Position Basketball · Roster Players, Active Reserves & Blue Devils Ops Crew · Role-colored cards.',
    girlsPageSubtitle:
      '2026–27 Girls Basketball · Roster Players, Active Reserves & Ops Crew · Role-colored templates ready for tip-off.',
    girlsComingSoonTitle: '2026–27 Girls Roster & Jersey Numbers Coming Soon',
    girlsComingSoonBody:
      'Coach Savana Hoover can add student names, grades, jersey numbers, and portraits anytime from Coach Card Setup (PIN: MVG27). Tap any role card below to open its Position Playbook, Nutrition Sheet, and Break Workout!',
    coachSetupBtn: 'Coach Card Setup',
    searchPlaceholder: 'Search player name, role (PG, SG, SF, PF, C, Ops), tier, or grade...',
    allTiersFilter: 'All Program',
    allRolesFilter: 'All Roles',
    tierFilterLabel: 'Division Tier',
    roleFilterLabel: 'Position / Role',
    showingCount: (shown: number, total: number) => `Showing ${shown} of ${total} cards`,
    flipBtn: 'Flip',
    frontBtn: 'Front',
    openToolsBtn: 'My Player Tools',
    openLightboxLabel: 'View full card',
    cardLabel: 'Card',
    cardOfTotal: (idx: number, total: number) => `Card ${idx} of ${total}`,
    jerseyLabel: 'Jersey',
    pillarsHeading: 'Blue Devils 3 Non-Negotiable Pillars',
    pillarsItems: ['1. Conditioning', '2. Teamwork', '3. Positive Attitude'],
    pillarsTagline: 'Traditional 5-Position Basketball · Defense Wins CSD',
    coachShoutOutLabel: 'Coach Note',
    defaultShoutOut:
      'Competes with discipline, executes team spacing, and brings Blue Devils energy every day.',
    defaultOpsShoutOut:
      'Powers game-day execution, scorebook accuracy, film framing, and championship bench leadership.',
    gradeLabel: 'Grade',
    roleLabel: 'Role',
    tierLabel: 'Tier',
    placeholderSubtitle: '2026–27 Girls Program',
    placeholderAwaiting: 'Roster Slot Ready',
    noMatchesTitle: 'No player cards match that filter',
    noMatchesBody: 'Try another tier or role filter, or clear your search to see every Blue Devils card.',
    clearFiltersBtn: 'Clear Filters',
    pinGateTitle: 'Family PIN Required to View Player Portraits',
    pinGateSubtitle:
      'Coaches enabled Family PIN privacy protection for portraits. Enter the 4-digit Family PIN to reveal photos.',
    pinGatePlaceholder: 'Family PIN (e.g. 2027)',
    pinGateUnlockBtn: 'Unlock Cards',
    pinGateLockBtn: 'Re-Lock Portraits',
    pinGateUnlockedText: 'Family portraits unlocked for this session.',
    pinGateError: 'Incorrect PIN. Check your parent handout or contact Co-Coaches Green & Nair.',
    pinHiddenFaceLabel: 'Family PIN Protected',
    closeLightbox: 'Close viewer',
    prevCard: 'Previous card',
    nextCard: 'Next card',
    lightboxHint: 'Swipe or use arrow keys · Press F to flip · Esc to close',
  },
  es: {
    pageTitle: 'Plantel y Tarjetas Varonil 2026–27',
    girlsPageTitle: 'Plantel y Tarjetas Femenil 2026–27',
    pageSubtitle:
      'Básquetbol Tradicional de 5 Posiciones · Plantel, Reservas Activas y Equipo de Operaciones · Tarjetas por posición.',
    girlsPageSubtitle:
      'Básquetbol Femenil 2026–27 · Plantel, Reservas Activas y Operaciones · Plantillas por posición listas para la temporada.',
    girlsComingSoonTitle: 'Plantel Femenil y Números de Camiseta 2026–27 Próximamente',
    girlsComingSoonBody:
      'La Entrenadora Savana Hoover puede agregar nombres, grados, números y fotos en cualquier momento desde Configurar Tarjetas (PIN: MVG27). ¡Toca cualquier tarjeta para abrir su Guía de Posición, Nutrición y Entrenamiento!',
    coachSetupBtn: 'Configurar Tarjetas',
    searchPlaceholder: 'Buscar nombre, posición (PG, SG, SF, PF, C, Ops), nivel o grado...',
    allTiersFilter: 'Todo el Programa',
    allRolesFilter: 'Todas las Posiciones',
    tierFilterLabel: 'Nivel de Equipo',
    roleFilterLabel: 'Posición / Rol',
    showingCount: (shown: number, total: number) => `Mostrando ${shown} de ${total} tarjetas`,
    flipBtn: 'Voltear',
    frontBtn: 'Frente',
    openToolsBtn: 'Mis Herramientas',
    openLightboxLabel: 'Ver tarjeta completa',
    cardLabel: 'Tarjeta',
    cardOfTotal: (idx: number, total: number) => `Tarjeta ${idx} de ${total}`,
    jerseyLabel: 'Camiseta',
    pillarsHeading: 'Los 3 Pilares No Negociables de Blue Devils',
    pillarsItems: ['1. Acondicionamiento', '2. Trabajo en Equipo', '3. Actitud Positiva'],
    pillarsTagline: 'Básquetbol de 5 Posiciones · La Defensa Gana en CSD',
    coachShoutOutLabel: 'Nota del Coach',
    defaultShoutOut:
      'Compite con disciplina, ejecuta el espaciado del equipo y trae energía Blue Devils cada día.',
    defaultOpsShoutOut:
      'Impulsa la operación del partido, precisión en el libro, video y liderazgo en la banca.',
    gradeLabel: 'Grado',
    roleLabel: 'Posición',
    tierLabel: 'Nivel',
    placeholderSubtitle: 'Programa Femenil 2026–27',
    placeholderAwaiting: 'Espacio Listo',
    noMatchesTitle: 'Ninguna tarjeta coincide con ese filtro',
    noMatchesBody: 'Prueba otro nivel o posición, o borra tu búsqueda para ver todas las tarjetas.',
    clearFiltersBtn: 'Borrar Filtros',
    pinGateTitle: 'PIN Familiar Requerido para Ver Retratos',
    pinGateSubtitle:
      'Los entrenadores activaron la privacidad con PIN Familiar para las fotos. Ingresa el PIN de 4 dígitos para revelarlas.',
    pinGatePlaceholder: 'PIN Familiar (ej. 2027)',
    pinGateUnlockBtn: 'Desbloquear Tarjetas',
    pinGateLockBtn: 'Ocultar Retratos',
    pinGateUnlockedText: 'Retratos familiares desbloqueados para esta sesión.',
    pinGateError: 'PIN incorrecto. Revisa tu guía para padres o contacta a los Co-Entrenadores Green y Nair.',
    pinHiddenFaceLabel: 'Protegido con PIN Familiar',
    closeLightbox: 'Cerrar visor',
    prevCard: 'Tarjeta anterior',
    nextCard: 'Siguiente tarjeta',
    lightboxHint: 'Desliza o usa las flechas · Tecla F para voltear · Esc para cerrar',
  },
} as const;
