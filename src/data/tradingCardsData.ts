import { ParentLang } from './programData';
import { BUNDLED_CARD_DATA_URLS } from './bundledCardDataUrls';

export type SquadKey = 'red' | 'blue' | 'orange' | 'green' | 'black';
export type OrangeLabelMode = 'orange' | 'yellow';
export type PlayerGrade = '' | '6th' | '7th' | '8th';
export type UnitRoleKey = '' | 'point' | 'wing' | 'rim' | 'anchor';

export interface RawGroupFallbackCrop {
  sourceFilename: string;
  cx: number;
  cy: number;
  width: number;
}

export interface TradingCardSlot {
  cardNumber: number; // 1..31+ (supports Coach-added extra slots #32+)
  cardCode: string; // '01'..'31'+
  squad: SquadKey;
  squadCode: string; // 'R1'..'R6', 'B1'..'B6', 'O1'..'O5', 'G1'..'G7', 'BLK1'..'BLK7', etc.
  filename: string; // Exact PNG filename (600x840, 5:7)
  assetPath: string; // Direct bundled asset path for mvteam.win
  bundledDataUrl: string; // Self-contained compressed WebP data URL for Google Sites / school iPads
  displayName: string; // FERPA-safe First Name or First Name + Last Initial only
  grade: PlayerGrade;
  unitRole: UnitRoleKey;
  shoutOut: string; // Optional positive Coach note shown on card back
  visible: boolean; // Instant 1-click FERPA / MediaConsent hide toggle
  coachVerifyNote?: string; // Shown ONLY in PIN-locked Coach Mode (C105), never on public views
  rawGroupFallbackCrop?: RawGroupFallbackCrop; // Optional outdoor squad JPG fallback crop coordinates
  isExtra?: boolean; // True for Coach-added future player slots (#32+)
}

export interface TradingCardsRosterState {
  version: number;
  orangeLabelMode: OrangeLabelMode;
  requireFamilyPinForFaces: boolean;
  imageChunkCount?: number;
  updatedAt?: string;
  cards: TradingCardSlot[];
}

export type TradingCardImageMap = Record<string, string>; // key: '01'..'31'+ -> data:image/webp|jpeg;base64,...

export interface SquadVisualMeta {
  key: SquadKey;
  codePrefix: string;
  fileSlug: string;
  count: number;
  labelEn: string;
  labelEs: string;
  shortEn: string;
  shortEs: string;
  /** Tailwind classes for active filter button */
  activeBtnClass: string;
  /** Tailwind classes for compact badge */
  badgeClass: string;
  /** Hex accent used for card back accents & placeholder frame */
  accentHex: string;
  /** Hex secondary accent */
  accentDarkHex: string;
  /** Rim border color class */
  rimClass: string;
}

export function getSquadMeta(
  squad: SquadKey,
  orangeLabelMode: OrangeLabelMode = 'orange'
): SquadVisualMeta {
  switch (squad) {
    case 'red':
      return {
        key: 'red',
        codePrefix: 'R',
        fileSlug: 'red_squad',
        count: 6,
        labelEn: 'Red Squad',
        labelEs: 'Escuadrón Rojo',
        shortEn: 'Red',
        shortEs: 'Rojo',
        activeBtnClass: 'bg-red-600 text-white border-red-700 shadow-xs',
        badgeClass: 'bg-red-600 text-white',
        accentHex: '#E11D48',
        accentDarkHex: '#881337',
        rimClass: 'border-red-500/80',
      };
    case 'blue':
      return {
        key: 'blue',
        codePrefix: 'B',
        fileSlug: 'blue_squad',
        count: 6,
        labelEn: 'Blue Squad',
        labelEs: 'Escuadrón Azul',
        shortEn: 'Blue',
        shortEs: 'Azul',
        activeBtnClass: 'bg-blue-600 text-white border-blue-700 shadow-xs',
        badgeClass: 'bg-blue-600 text-white',
        accentHex: '#2563EB',
        accentDarkHex: '#1E3A8A',
        rimClass: 'border-blue-500/80',
      };
    case 'orange':
      if (orangeLabelMode === 'yellow') {
        return {
          key: 'orange',
          codePrefix: 'O',
          fileSlug: 'orange_squad',
          count: 5,
          labelEn: 'Yellow Squad',
          labelEs: 'Escuadrón Amarillo',
          shortEn: 'Yellow',
          shortEs: 'Amarillo',
          activeBtnClass: 'bg-yellow-400 text-slate-950 border-yellow-500 shadow-xs',
          badgeClass: 'bg-yellow-400 text-slate-950',
          accentHex: '#FACC15',
          accentDarkHex: '#A16207',
          rimClass: 'border-yellow-400/90',
        };
      }
      return {
        key: 'orange',
        codePrefix: 'O',
        fileSlug: 'orange_squad',
        count: 5,
        labelEn: 'Orange Squad',
        labelEs: 'Escuadrón Naranja',
        shortEn: 'Orange',
        shortEs: 'Naranja',
        activeBtnClass: 'bg-orange-500 text-white border-orange-600 shadow-xs',
        badgeClass: 'bg-orange-500 text-white',
        accentHex: '#F97316',
        accentDarkHex: '#9A3412',
        rimClass: 'border-orange-500/85',
      };
    case 'green':
      return {
        key: 'green',
        codePrefix: 'G',
        fileSlug: 'green_squad',
        count: 7,
        labelEn: 'Green Squad',
        labelEs: 'Escuadrón Verde',
        shortEn: 'Green',
        shortEs: 'Verde',
        activeBtnClass: 'bg-emerald-600 text-white border-emerald-700 shadow-xs',
        badgeClass: 'bg-emerald-600 text-white',
        accentHex: '#16A34A',
        accentDarkHex: '#064E3B',
        rimClass: 'border-emerald-500/80',
      };
    case 'black':
      return {
        key: 'black',
        codePrefix: 'BLK',
        fileSlug: 'black_squad',
        count: 7,
        labelEn: 'Black Squad',
        labelEs: 'Escuadrón Negro',
        shortEn: 'Black',
        shortEs: 'Negro',
        activeBtnClass: 'bg-slate-900 text-white border-slate-950 shadow-xs',
        badgeClass: 'bg-slate-900 text-white',
        accentHex: '#1E293B',
        accentDarkHex: '#0F172A',
        rimClass: 'border-slate-600/80',
      };
  }
}

export const SQUAD_ORDER: SquadKey[] = ['red', 'blue', 'orange', 'green', 'black'];

export interface UnitRoleMeta {
  key: UnitRoleKey;
  shortEn: string;
  shortEs: string;
  fullEn: string;
  fullEs: string;
}

export const UNIT_ROLE_OPTIONS: UnitRoleMeta[] = [
  {
    key: '',
    shortEn: '—',
    shortEs: '—',
    fullEn: '— (Unassigned)',
    fullEs: '— (Sin asignar)',
  },
  {
    key: 'point',
    shortEn: 'Ball-Handler',
    shortEs: 'Base / Control',
    fullEn: 'Point / Press-Breaker',
    fullEs: 'Base / Rompe-Presión',
  },
  {
    key: 'wing',
    shortEn: 'Wing / Cutter',
    shortEs: 'Alero / Cortador',
    fullEn: 'Wing / Cutter',
    fullEs: 'Alero / Cortador',
  },
  {
    key: 'rim',
    shortEn: 'Rim Driver',
    shortEs: 'Penetrador',
    fullEn: 'Paint / Rim Driver',
    fullEs: 'Pintura / Penetrador',
  },
  {
    key: 'anchor',
    shortEn: 'Board Anchor',
    shortEs: 'Ancla / Rebotes',
    fullEn: 'Anchor / Board Chief',
    fullEs: 'Ancla / Jefe de Rebotes',
  },
];

export function getUnitRoleMeta(role: UnitRoleKey): UnitRoleMeta | null {
  if (!role) return null;
  return UNIT_ROLE_OPTIONS.find((r) => r.key === role) ?? null;
}

export function formatGradeLabel(grade: PlayerGrade, lang: ParentLang): string {
  if (!grade) return '';
  if (lang === 'es') {
    if (grade === '6th') return '6.º';
    if (grade === '7th') return '7.º';
    if (grade === '8th') return '8.º';
  }
  return grade;
}

export const BUNDLED_CARD_ASSET_PATHS: Record<string, string> = {
  '01': './assets/aistudio/mv_card_01_red_squad_player_1_0ea19bb5.png',
  '02': './assets/aistudio/mv_card_02_red_squad_player_2_a2ea9261.png',
  '03': './assets/aistudio/mv_card_03_red_squad_player_3_83df2db6.png',
  '04': './assets/aistudio/mv_card_04_red_squad_player_4_82869b7d.png',
  '05': './assets/aistudio/mv_card_05_red_squad_player_5_1ed47545.png',
  '06': './assets/aistudio/mv_card_06_blue_squad_player_1_9e34ee65.png',
  '07': './assets/aistudio/mv_card_07_blue_squad_player_2_419c0700.png',
  '08': './assets/aistudio/mv_card_08_blue_squad_player_3_d2f6420d.png',
  '09': './assets/aistudio/mv_card_09_blue_squad_player_4_f9eaadc6.png',
  '10': './assets/aistudio/mv_card_10_blue_squad_player_5_8167f5ce.png',
  '11': './assets/aistudio/mv_card_11_orange_squad_player_1_d7736537.png',
  '12': './assets/aistudio/mv_card_12_orange_squad_player_2_1f737a25.png',
  '13': './assets/aistudio/mv_card_13_orange_squad_player_3_409fc906.png',
  '14': './assets/aistudio/mv_card_14_orange_squad_player_4_0d9a45aa.png',
  '15': './assets/aistudio/mv_card_15_orange_squad_player_5_73a20ce7.png',
  '16': './assets/aistudio/mv_card_16_green_squad_player_1_4b78ffb6.png',
  '17': './assets/aistudio/mv_card_17_green_squad_player_2_37ad3362.png',
  '18': './assets/aistudio/mv_card_18_green_squad_player_3_132f4503.png',
  '19': './assets/aistudio/mv_card_19_green_squad_player_4_366d0c77.png',
  '20': './assets/aistudio/mv_card_20_green_squad_player_5_bac13668.png',
  '21': './assets/aistudio/mv_card_21_black_squad_player_1_b48b3a52.png',
  '22': './assets/aistudio/mv_card_22_black_squad_player_2_4203e859.png',
  '23': './assets/aistudio/mv_card_23_black_squad_player_3_7cff7b63.png',
  '24': './assets/aistudio/mv_card_24_black_squad_player_4_fa5dfb2b.png',
  '25': './assets/aistudio/mv_card_25_black_squad_player_5_0136a225.png',
  '26': './assets/aistudio/mv_card_26_black_squad_player_6_8ab07e43.png',
  '27': './cards/mv_card_27_green_squad_player_6.png',
  '28': './cards/mv_card_28_green_squad_player_7.png',
  '29': './cards/mv_card_29_blue_squad_player_6.png',
  '30': './cards/mv_card_30_red_squad_player_6.png',
  '31': './cards/mv_card_31_black_squad_player_7.png',
};

/**
 * Builds the pre-wired 31-card roster (#01–#26 original set intact + #27–#31 new/verify slots)
 * matching the exact 5:7 (600x840) PNG filenames.
 */
export function createDefaultTradingCardSlots(): TradingCardSlot[] {
  const slots: TradingCardSlot[] = [];

  // Original 26 slots (#01–#26) preserved in exact order so existing saved names/photos never shift
  const groups: Array<{ squad: SquadKey; prefix: string; fileSlug: string; count: number }> = [
    { squad: 'red', prefix: 'R', fileSlug: 'red_squad', count: 5 },
    { squad: 'blue', prefix: 'B', fileSlug: 'blue_squad', count: 5 },
    { squad: 'orange', prefix: 'O', fileSlug: 'orange_squad', count: 5 },
    { squad: 'green', prefix: 'G', fileSlug: 'green_squad', count: 5 },
    { squad: 'black', prefix: 'BLK', fileSlug: 'black_squad', count: 6 },
  ];

  let cardNum = 1;
  for (const grp of groups) {
    for (let i = 1; i <= grp.count; i += 1) {
      const cardCode = String(cardNum).padStart(2, '0');
      const filename = `mv_card_${cardCode}_${grp.fileSlug}_player_${i}.png`;
      slots.push({
        cardNumber: cardNum,
        cardCode,
        squad: grp.squad,
        squadCode: `${grp.prefix}${i}`,
        filename,
        assetPath: BUNDLED_CARD_ASSET_PATHS[cardCode] || `./cards/${filename}`,
        bundledDataUrl: BUNDLED_CARD_DATA_URLS[cardCode] || '',
        displayName: '',
        grade: '',
        unitRole: '',
        shoutOut: '',
        visible: true,
      });
      cardNum += 1;
    }
  }

  // Appended 5 new / verify slots (#27–#31) from the latest outdoor practice photos
  const appendedSlots: Array<{
    cardNumber: number;
    squad: SquadKey;
    squadCode: string;
    filename: string;
    coachVerifyNote?: string;
    rawGroupFallbackCrop?: RawGroupFallbackCrop;
  }> = [
    {
      cardNumber: 27,
      squad: 'green',
      squadCode: 'G6',
      filename: 'mv_card_27_green_squad_player_6.png',
      rawGroupFallbackCrop: {
        sourceFilename: '05EBB08D',
        cx: 0.145,
        cy: 0.43,
        width: 0.24,
      },
    },
    {
      cardNumber: 28,
      squad: 'green',
      squadCode: 'G7',
      filename: 'mv_card_28_green_squad_player_7.png',
      coachVerifyNote: 'Verify in person (sun flare)',
      rawGroupFallbackCrop: {
        sourceFilename: '05EBB08D',
        cx: 0.725,
        cy: 0.46,
        width: 0.24,
      },
    },
    {
      cardNumber: 29,
      squad: 'blue',
      squadCode: 'B6',
      filename: 'mv_card_29_blue_squad_player_6.png',
      rawGroupFallbackCrop: {
        sourceFilename: '6A7A9E0C',
        cx: 0.14,
        cy: 0.45,
        width: 0.24,
      },
    },
    {
      cardNumber: 30,
      squad: 'red',
      squadCode: 'R6',
      filename: 'mv_card_30_red_squad_player_6.png',
      rawGroupFallbackCrop: {
        sourceFilename: '49F5BBA8',
        cx: 0.26,
        cy: 0.46,
        width: 0.24,
      },
    },
    {
      cardNumber: 31,
      squad: 'black',
      squadCode: 'BLK7',
      filename: 'mv_card_31_black_squad_player_7.png',
      coachVerifyNote: 'Verify vs. Card #15 (sun flare)',
      rawGroupFallbackCrop: {
        sourceFilename: '133271F3',
        cx: 0.87,
        cy: 0.44,
        width: 0.24,
      },
    },
  ];

  for (const extra of appendedSlots) {
    const cardCode = String(extra.cardNumber).padStart(2, '0');
    slots.push({
      cardNumber: extra.cardNumber,
      cardCode,
      squad: extra.squad,
      squadCode: extra.squadCode,
      filename: extra.filename,
      assetPath: BUNDLED_CARD_ASSET_PATHS[cardCode] || `./cards/${extra.filename}`,
      bundledDataUrl: BUNDLED_CARD_DATA_URLS[cardCode] || '',
      displayName: '',
      grade: '',
      unitRole: '',
      shoutOut: '',
      visible: true,
      coachVerifyNote: extra.coachVerifyNote,
      rawGroupFallbackCrop: extra.rawGroupFallbackCrop,
    });
  }

  return slots;
}

/**
 * Creates a brand-new extra player card slot (#32, #33, ...) in Coach Mode (C105)
 * with auto-incremented card number and squad player code.
 */
export function createExtraTradingCardSlot(
  existingCards: TradingCardSlot[],
  squad: SquadKey
): TradingCardSlot {
  const maxCardNum = existingCards.reduce((max, c) => Math.max(max, c.cardNumber), 31);
  const nextCardNumber = Math.min(99, maxCardNum + 1);
  const cardCode = String(nextCardNumber).padStart(2, '0');
  const meta = getSquadMeta(squad);

  const existingInSquad = existingCards.filter((c) => c.squad === squad);
  let maxSquadIndex = existingInSquad.length;
  for (const c of existingInSquad) {
    const m = c.squadCode.match(/(\d+)$/);
    if (m) {
      const idx = Number.parseInt(m[1], 10);
      if (Number.isFinite(idx) && idx > maxSquadIndex) {
        maxSquadIndex = idx;
      }
    }
  }
  const nextSquadIndex = maxSquadIndex + 1;
  const squadCode = `${meta.codePrefix}${nextSquadIndex}`;
  const filename = `mv_card_${cardCode}_${meta.fileSlug}_player_${nextSquadIndex}.png`;

  return {
    cardNumber: nextCardNumber,
    cardCode,
    squad,
    squadCode,
    filename,
    assetPath: `./cards/${filename}`,
    bundledDataUrl: '',
    displayName: '',
    grade: '',
    unitRole: '',
    shoutOut: '',
    visible: true,
    isExtra: true,
  };
}

export const DEFAULT_TRADING_CARDS_STATE: TradingCardsRosterState = {
  version: 1,
  orangeLabelMode: 'orange',
  requireFamilyPinForFaces: false,
  imageChunkCount: 0,
  cards: createDefaultTradingCardSlots(),
};

/**
 * Matches uploaded PNG filenames such as `mv_card_01_red_squad_player_1.png`
 * or `mv_card_27_green_squad_player_6.png` to a card number 1..maxCardNumber.
 */
export function matchFilenameToCardNumber(filename: string, maxCardNumber = 99): number | null {
  const clean = filename.trim();
  // Primary exact pattern: mv_card_XX
  const exact = clean.match(/mv_card_(\d{1,2})/i);
  if (exact) {
    const num = Number.parseInt(exact[1], 10);
    if (num >= 1 && num <= maxCardNumber) return num;
  }
  // Secondary pattern: card_XX or card-XX or leading XX_
  const secondary = clean.match(/(?:^|[^0-9])(?:card[_-\s]?|^)(\d{1,2})(?:[^0-9]|$)/i);
  if (secondary) {
    const num = Number.parseInt(secondary[1], 10);
    if (num >= 1 && num <= maxCardNumber) return num;
  }
  return null;
}

/**
 * FERPA Student Privacy Guard:
 * Enforces First Name ONLY or First Name + Last Initial (e.g. "Abdiel" or "Abdiel M.").
 * Automatically strips full last names, phone numbers, and email addresses so student PII
 * can never appear on public trading cards.
 */
export function formatFerpaSafeDisplayName(rawName: string): string {
  const cleaned = rawName
    .replace(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi, '')
    .replace(/(\+?1[\s.-]?)?(\(?\d{3}\)?[\s.-]?\d{3}[\s.-]?\d{4}|\d{7,})/g, '')
    .replace(/[^\p{L}\s'.-]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  if (!cleaned) return '';
  const parts = cleaned.split(' ').filter(Boolean);
  if (parts.length === 0) return '';

  const firstName = parts[0].replace(/\.+$/, '');
  if (parts.length === 1) return firstName.slice(0, 28);

  const lastToken = parts[parts.length - 1].replace(/[^A-Za-zÀ-ÿ]/g, '');
  if (!lastToken) return firstName.slice(0, 28);

  const lastInitial = lastToken.charAt(0).toUpperCase();
  return `${firstName.slice(0, 24)} ${lastInitial}.`;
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

/**
 * Parses lines like:
 *   01 Abdiel
 *   27 Mateo M.
 *   R6: Carlos
 *   BLK7: Diego
 * Automatically formats each matched name to FERPA-safe First Name or First Name + Last Initial.
 */
export function parseBulkNamePaste(
  rawText: string,
  slots: TradingCardSlot[]
): Array<{ cardNumber: number; name: string }> {
  const bySquadCode = new Map<string, number>();
  const validCardNumbers = new Set<number>();
  for (const slot of slots) {
    bySquadCode.set(slot.squadCode.toUpperCase(), slot.cardNumber);
    validCardNumbers.add(slot.cardNumber);
  }

  const results: Array<{ cardNumber: number; name: string }> = [];
  const lines = rawText.split(/\r?\n/);

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) continue;

    // Match squad code prefix e.g. "R6 Abdiel", "G7: Mateo", "BLK7: Diego"
    const squadMatch = line.match(/^(BLK\d{1,2}|[RBOG]\d{1,2})\s*[:\-–,\s]\s*(.+)$/i);
    if (squadMatch) {
      const cardNum = bySquadCode.get(squadMatch[1].toUpperCase());
      const name = formatFerpaSafeDisplayName(squadMatch[2]);
      if (cardNum && name) {
        results.push({ cardNumber: cardNum, name });
        continue;
      }
    }

    // Match numeric prefix e.g. "01 Abdiel", "#27 - Marcus", "31: Jaylen M."
    const numMatch = line.match(/^#?(\d{1,2})\s*[:\-–.,)\s]\s*(.+)$/);
    if (numMatch) {
      const cardNum = Number.parseInt(numMatch[1], 10);
      const name = formatFerpaSafeDisplayName(numMatch[2]);
      if (validCardNumbers.has(cardNum) && name) {
        results.push({ cardNumber: cardNum, name });
      }
    }
  }

  return results;
}

export const TRADING_CARDS_COPY = {
  en: {
    pageTitle: '2026–27 Blue Devils Collector Cards',
    pageSubtitle:
      'Five balanced color squads · Rapid 2-minute shifts · Team wins over solo stats.',
    coachSetupBtn: 'Coach Card Setup',
    searchPlaceholder: (maxCardCode: string) =>
      `Search name, card #01–#${maxCardCode}, code (R6, G6, BLK7), or grade...`,
    allFilter: 'All',
    showingCount: (shown: number, total: number) => `Showing ${shown} of ${total} cards`,
    flipBtn: 'Flip Card',
    frontBtn: 'Front',
    openLightboxLabel: 'View full card',
    cardLabel: 'Card',
    cardOfTotal: (idx: number, total: number) => `Card ${idx} of ${total}`,
    unnamedPrefix: 'Card',
    pillarsHeading: 'Blue Devils 3 Non-Negotiable Pillars',
    pillarsItems: ['1. Conditioning', '2. Teamwork', '3. Positive Attitude'],
    pillarsTagline: 'Everyone Plays · Zero Solo Ego Stats',
    coachShoutOutLabel: 'Coach Shout-Out',
    defaultShoutOut:
      'Competes with high energy every 2-minute shift and puts team defense first.',
    gradeLabel: 'Grade',
    roleLabel: 'Unit Role',
    squadLabel: 'Squad',
    placeholderSubtitle: '2026–27 Official Series',
    placeholderAwaiting: 'Collector Portrait Ready',
    noMatchesTitle: 'No player cards match that filter',
    noMatchesBody: 'Try another squad color or clear your search to see all Blue Devils cards.',
    clearFiltersBtn: 'Clear Filters',
    pinGateTitle: 'Family PIN Required to View Player Portraits',
    pinGateSubtitle:
      'Coach Green enabled Family PIN privacy protection for card photos. Enter the 4-digit Family PIN to reveal player portraits.',
    pinGatePlaceholder: 'Family PIN (e.g. 2027)',
    pinGateUnlockBtn: 'Unlock Cards',
    pinGateLockBtn: 'Re-Lock Portraits',
    pinGateUnlockedText: 'Family portraits unlocked for this session.',
    pinGateError: 'Incorrect PIN. Check your parent handout or ask Coach Green in Room C105.',
    pinHiddenFaceLabel: 'Family PIN Protected',
    girlsBannerNote: (total: number, maxCardCode: string) =>
      `Viewing the 2026–27 Boys 5-Color Platoon ${total}-card collector set (Cards #01–#${maxCardCode}). Switch squads or flip any card to see team pillars.`,
    closeLightbox: 'Close viewer',
    prevCard: 'Previous card',
    nextCard: 'Next card',
    lightboxHint: 'Swipe or use arrow keys · Press F to flip · Esc to close',
  },
  es: {
    pageTitle: 'Tarjetas Oficiales Blue Devils 2026–27',
    pageSubtitle:
      'Cinco escuadrones equilibrados · Turnos intensos de 2 minutos · Victorias en equipo antes que estadísticas individuales.',
    coachSetupBtn: 'Configurar Tarjetas',
    searchPlaceholder: (maxCardCode: string) =>
      `Buscar nombre, tarjeta #01–#${maxCardCode}, código (R6, G6, BLK7) o grado...`,
    allFilter: 'Todas',
    showingCount: (shown: number, total: number) => `Mostrando ${shown} de ${total} tarjetas`,
    flipBtn: 'Voltear',
    frontBtn: 'Frente',
    openLightboxLabel: 'Ver tarjeta completa',
    cardLabel: 'Tarjeta',
    cardOfTotal: (idx: number, total: number) => `Tarjeta ${idx} de ${total}`,
    unnamedPrefix: 'Tarjeta',
    pillarsHeading: 'Los 3 Pilares No Negociables de Blue Devils',
    pillarsItems: ['1. Acondicionamiento', '2. Trabajo en Equipo', '3. Actitud Positiva'],
    pillarsTagline: 'Todos Juegan · Cero Estadísticas de Ego Individual',
    coachShoutOutLabel: 'Reconocimiento del Coach',
    defaultShoutOut:
      'Compite con máxima energía en cada turno de 2 minutos y pone primero la defensa del equipo.',
    gradeLabel: 'Grado',
    roleLabel: 'Rol en Cancha',
    squadLabel: 'Escuadrón',
    placeholderSubtitle: 'Serie Oficial 2026–27',
    placeholderAwaiting: 'Retrato de Colección Listo',
    noMatchesTitle: 'Ninguna tarjeta coincide con ese filtro',
    noMatchesBody:
      'Prueba otro color de escuadrón o borra tu búsqueda para ver todas las tarjetas.',
    clearFiltersBtn: 'Borrar Filtros',
    pinGateTitle: 'PIN Familiar Requerido para Ver Retratos',
    pinGateSubtitle:
      'El Coach Green activó la privacidad con PIN Familiar para las fotos. Ingresa el PIN Familiar de 4 dígitos para revelar las tarjetas.',
    pinGatePlaceholder: 'PIN Familiar (ej. 2027)',
    pinGateUnlockBtn: 'Desbloquear Tarjetas',
    pinGateLockBtn: 'Ocultar Retratos',
    pinGateUnlockedText: 'Retratos familiares desbloqueados para esta sesión.',
    pinGateError: 'PIN incorrecto. Revisa tu guía para padres o pregunta al Coach Green en C105.',
    pinHiddenFaceLabel: 'Protegido con PIN Familiar',
    girlsBannerNote: (total: number, maxCardCode: string) =>
      `Viendo la colección varonil 2026–27 de ${total} tarjetas (Escuadrones de 5 colores, #01–#${maxCardCode}). Filtra o voltea cualquier tarjeta para ver los pilares del equipo.`,
    closeLightbox: 'Cerrar visor',
    prevCard: 'Tarjeta anterior',
    nextCard: 'Siguiente tarjeta',
    lightboxHint: 'Desliza o usa las flechas · Tecla F para voltear · Esc para cerrar',
  },
} as const;
