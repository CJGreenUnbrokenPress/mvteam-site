import { ParentLang } from './programData';

export type SquadKey = 'red' | 'blue' | 'orange' | 'green' | 'black';
export type OrangeLabelMode = 'orange' | 'yellow';
export type PlayerGrade = '' | '6th' | '7th' | '8th';
export type UnitRoleKey = '' | 'point' | 'wing' | 'rim' | 'anchor';

export interface TradingCardSlot {
  cardNumber: number; // 1..26
  cardCode: string; // '01'..'26'
  squad: SquadKey;
  squadCode: string; // 'R1'..'R5', 'B1'..'B5', 'O1'..'O5', 'G1'..'G5', 'BLK1'..'BLK6'
  filename: string; // Exact PNG filename (600x840, 5:7)
  assetPath: string; // Direct bundled asset path for immediate rendering
  displayName: string; // Privacy-safe first name or first name + last initial
  grade: PlayerGrade;
  unitRole: UnitRoleKey;
  shoutOut: string; // Optional positive Coach note shown on card back
  visible: boolean; // Instant 1-click FERPA / MediaConsent hide toggle
}

export interface TradingCardsRosterState {
  version: number;
  orangeLabelMode: OrangeLabelMode;
  requireFamilyPinForFaces: boolean;
  imageChunkCount?: number;
  updatedAt?: string;
  cards: TradingCardSlot[];
}

export type TradingCardImageMap = Record<string, string>; // key: '01'..'26' -> data:image/webp|jpeg;base64,...

export interface SquadVisualMeta {
  key: SquadKey;
  codePrefix: string;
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
        count: 5,
        labelEn: 'Red Squad',
        labelEs: 'Escuadrón Rojo',
        shortEn: 'Red',
        shortEs: 'Rojo',
        activeBtnClass: 'bg-red-600 text-white border-red-700 shadow-xs',
        badgeClass: 'bg-red-600 text-white',
        accentHex: '#dc2626',
        accentDarkHex: '#7f1d1d',
        rimClass: 'border-red-500/80',
      };
    case 'blue':
      return {
        key: 'blue',
        codePrefix: 'B',
        count: 5,
        labelEn: 'Blue Squad',
        labelEs: 'Escuadrón Azul',
        shortEn: 'Blue',
        shortEs: 'Azul',
        activeBtnClass: 'bg-blue-600 text-white border-blue-700 shadow-xs',
        badgeClass: 'bg-blue-600 text-white',
        accentHex: '#2563eb',
        accentDarkHex: '#1e3a8a',
        rimClass: 'border-blue-500/80',
      };
    case 'orange':
      if (orangeLabelMode === 'yellow') {
        return {
          key: 'orange',
          codePrefix: 'O',
          count: 5,
          labelEn: 'Yellow Squad',
          labelEs: 'Escuadrón Amarillo',
          shortEn: 'Yellow',
          shortEs: 'Amarillo',
          activeBtnClass: 'bg-yellow-400 text-slate-950 border-yellow-500 shadow-xs',
          badgeClass: 'bg-yellow-400 text-slate-950',
          accentHex: '#facc15',
          accentDarkHex: '#a16207',
          rimClass: 'border-yellow-400/90',
        };
      }
      return {
        key: 'orange',
        codePrefix: 'O',
        count: 5,
        labelEn: 'Orange Squad',
        labelEs: 'Escuadrón Naranja',
        shortEn: 'Orange',
        shortEs: 'Naranja',
        activeBtnClass: 'bg-orange-500 text-white border-orange-600 shadow-xs',
        badgeClass: 'bg-orange-500 text-white',
        accentHex: '#f97316',
        accentDarkHex: '#9a3412',
        rimClass: 'border-orange-500/85',
      };
    case 'green':
      return {
        key: 'green',
        codePrefix: 'G',
        count: 5,
        labelEn: 'Green Squad',
        labelEs: 'Escuadrón Verde',
        shortEn: 'Green',
        shortEs: 'Verde',
        activeBtnClass: 'bg-emerald-600 text-white border-emerald-700 shadow-xs',
        badgeClass: 'bg-emerald-600 text-white',
        accentHex: '#16a34a',
        accentDarkHex: '#14532d',
        rimClass: 'border-emerald-500/80',
      };
    case 'black':
      return {
        key: 'black',
        codePrefix: 'BLK',
        count: 6,
        labelEn: 'Black Squad',
        labelEs: 'Escuadrón Negro',
        shortEn: 'Black',
        shortEs: 'Negro',
        activeBtnClass: 'bg-slate-900 text-white border-slate-950 shadow-xs',
        badgeClass: 'bg-slate-900 text-white',
        accentHex: '#334155',
        accentDarkHex: '#0f172a',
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
};

/**
 * Builds the pre-wired 26-card roster matching the exact 5:7 (600x840) PNG filenames.
 */
export function createDefaultTradingCardSlots(): TradingCardSlot[] {
  const slots: TradingCardSlot[] = [];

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
        displayName: '',
        grade: '',
        unitRole: '',
        shoutOut: '',
        visible: true,
      });
      cardNum += 1;
    }
  }

  return slots;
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
 * to a card number 1..26.
 */
export function matchFilenameToCardNumber(filename: string): number | null {
  const clean = filename.trim();
  // Primary exact pattern: mv_card_XX
  const exact = clean.match(/mv_card_(\d{1,2})/i);
  if (exact) {
    const num = Number.parseInt(exact[1], 10);
    if (num >= 1 && num <= 26) return num;
  }
  // Secondary pattern: card_XX or card-XX or leading XX_
  const secondary = clean.match(/(?:^|[^0-9])(?:card[_-\s]?|^)(\d{1,2})(?:[^0-9]|$)/i);
  if (secondary) {
    const num = Number.parseInt(secondary[1], 10);
    if (num >= 1 && num <= 26) return num;
  }
  return null;
}

/**
 * Parses lines like:
 *   01 Abdiel
 *   02 Marcus M.
 *   3 - Jaylen
 *   R1: Abdiel
 *   BLK6: Mateo
 */
export function parseBulkNamePaste(
  rawText: string,
  slots: TradingCardSlot[]
): Array<{ cardNumber: number; name: string }> {
  const bySquadCode = new Map<string, number>();
  for (const slot of slots) {
    bySquadCode.set(slot.squadCode.toUpperCase(), slot.cardNumber);
  }

  const results: Array<{ cardNumber: number; name: string }> = [];
  const lines = rawText.split(/\r?\n/);

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) continue;

    // Match squad code prefix e.g. "R1 Abdiel" or "BLK6: Mateo"
    const squadMatch = line.match(/^(BLK[1-6]|[RBOG][1-5])\s*[:\-–,\s]\s*(.+)$/i);
    if (squadMatch) {
      const cardNum = bySquadCode.get(squadMatch[1].toUpperCase());
      const name = squadMatch[2].trim();
      if (cardNum && name) {
        results.push({ cardNumber: cardNum, name });
        continue;
      }
    }

    // Match numeric prefix e.g. "01 Abdiel", "#02 - Marcus", "3: Jaylen M."
    const numMatch = line.match(/^#?(\d{1,2})\s*[:\-–.,)\s]\s*(.+)$/);
    if (numMatch) {
      const cardNum = Number.parseInt(numMatch[1], 10);
      const name = numMatch[2].trim();
      if (cardNum >= 1 && cardNum <= 26 && name) {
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
    searchPlaceholder: 'Search name, card #01–#26, code (R1, BLK6), or grade...',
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
    girlsBannerNote:
      'Viewing the 2026–27 Boys 5-Color Platoon 26-card collector set (Cards #01–#26). Switch squads or flip any card to see team pillars.',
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
    searchPlaceholder: 'Buscar nombre, tarjeta #01–#26, código (R1, BLK6) o grado...',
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
    girlsBannerNote:
      'Viendo la colección varonil 2026–27 de 26 tarjetas (Escuadrones de 5 colores, #01–#26). Filtra o voltea cualquier tarjeta para ver los pilares del equipo.',
    closeLightbox: 'Cerrar visor',
    prevCard: 'Tarjeta anterior',
    nextCard: 'Siguiente tarjeta',
    lightboxHint: 'Desliza o usa las flechas · Tecla F para voltear · Esc para cerrar',
  },
} as const;
