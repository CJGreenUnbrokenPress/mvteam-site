import { PlayerRoleKey, TradingCardImageMap, TradingCardSlot } from './tradingCardsData';

export interface CohesionPlayer {
  /** Exact canonical key sent to the Google Apps Script cohesion workbook */
  name: string;
  /** Official display spelling shown on screen to students & coaches */
  displayName: string;
  /** Position label sent in payload & shown on screen (no Roster/Reserve tier labels) */
  position: string;
  /** Spanish position label for bilingual parity */
  positionEs: string;
  /** Role key for consistent position badge accent styling */
  roleKey: Exclude<PlayerRoleKey, 'OPS'>;
}

export const TEAM_SURVEY_PASSCODE = 'DEVILS27';
export const COACH_VAULT_PIN = 'C105';

export const SURVEY_ROUND_OPTIONS = [
  'Round 1 (Winter 26-27)',
  'Mid-Season Pulse',
  'Playoff Push',
] as const;

export type SurveyRoundOption = (typeof SURVEY_ROUND_OPTIONS)[number];

/**
 * Exact 17 On-Court Squad players evaluated equally.
 * Notice: ZERO 01–17 numbering and ZERO Roster vs. Reserve tier labels are exposed in the survey.
 */
export const COHESION_SQUAD_17: readonly CohesionPlayer[] = [
  {
    name: 'Abdiel Mendoza',
    displayName: 'Abdiel Mendoza',
    position: 'Center (C)',
    positionEs: 'Pívot (C)',
    roleKey: 'C',
  },
  {
    name: 'Angel Frias',
    displayName: 'Angel Frias',
    position: 'Center (C)',
    positionEs: 'Pívot (C)',
    roleKey: 'C',
  },
  {
    name: 'Ariel Valdez Cardenas',
    displayName: 'Ariel Valdez Cardenas',
    position: 'Small Forward (SF)',
    positionEs: 'Alero (SF)',
    roleKey: 'SF',
  },
  {
    name: 'Bailey Larson',
    displayName: 'Bailey Larson',
    position: 'Small Forward (SF)',
    positionEs: 'Alero (SF)',
    roleKey: 'SF',
  },
  {
    name: 'Darren Nesbitt',
    displayName: 'Darren Nesbitt',
    position: 'Power Forward (PF)',
    positionEs: 'Ala-Pívot (PF)',
    roleKey: 'PF',
  },
  {
    name: 'Dominic Carrasco',
    displayName: 'Dominic Carrasco',
    position: 'Power Forward (PF)',
    positionEs: 'Ala-Pívot (PF)',
    roleKey: 'PF',
  },
  {
    name: 'Eddie Hernandez',
    displayName: 'Eddie Hernandez',
    position: 'Power Forward (PF)',
    positionEs: 'Ala-Pívot (PF)',
    roleKey: 'PF',
  },
  {
    name: 'Iker Dominguez',
    displayName: 'Iker Dominguez',
    position: 'Small Forward (SF)',
    positionEs: 'Alero (SF)',
    roleKey: 'SF',
  },
  {
    name: 'Irvin Cruz Bastidas',
    displayName: 'Irvin Cruz Bastidas',
    position: 'Power Forward (PF)',
    positionEs: 'Ala-Pívot (PF)',
    roleKey: 'PF',
  },
  {
    name: 'Jorge Barraza',
    displayName: 'Jorge Barraza',
    position: 'Point Guard (PG)',
    positionEs: 'Base (PG)',
    roleKey: 'PG',
  },
  {
    name: 'Kaden Williams',
    displayName: 'Kaiden Williams',
    position: 'Point Guard (PG)',
    positionEs: 'Base (PG)',
    roleKey: 'PG',
  },
  {
    name: 'Martin Barraza',
    displayName: 'Martin Barraza',
    position: 'Shooting Guard (SG)',
    positionEs: 'Escolta (SG)',
    roleKey: 'SG',
  },
  {
    name: 'Martin Tony Zepeda',
    displayName: 'Martin Tony Zepeda',
    position: 'Small Forward (SF)',
    positionEs: 'Alero (SF)',
    roleKey: 'SF',
  },
  {
    name: 'Michael Lowry',
    displayName: 'Michael Lowry',
    position: 'Point Guard (PG)',
    positionEs: 'Base (PG)',
    roleKey: 'PG',
  },
  {
    name: 'Roman Banda Sosa',
    displayName: 'Roman Banda Sosa',
    position: 'Shooting Guard (SG)',
    positionEs: 'Escolta (SG)',
    roleKey: 'SG',
  },
  {
    name: 'Troy Krumm',
    displayName: 'Troy Crum',
    position: 'Center (C)',
    positionEs: 'Pívot (C)',
    roleKey: 'C',
  },
  {
    name: 'Uriel Perez',
    displayName: 'Uriel Perez',
    position: 'Shooting Guard (SG)',
    positionEs: 'Escolta (SG)',
    roleKey: 'SG',
  },
] as const;

export interface CultureAffirmation {
  id: string;
  titleEn: string;
  titleEs: string;
  bodyEn: string;
  bodyEs: string;
}

export const CULTURE_AFFIRMATIONS: readonly CultureAffirmation[] = [
  {
    id: 'clarity',
    titleEn: 'Clarity Is Kindness',
    titleEs: 'La Claridad Es Bondad',
    bodyEn: 'Honest, respectful feedback helps every teammate level up.',
    bodyEs: 'Comentarios honestos y respetuosos ayudan a cada compañero a subir de nivel.',
  },
  {
    id: 'truth',
    titleEn: 'Truth Builds Opportunities',
    titleEs: 'La Verdad Crea Oportunidades',
    bodyEn:
      'Your ratings help Coaches Green & Nair plan extra Position Mastery reps—never punishment.',
    bodyEs:
      'Tus respuestas ayudan a los Entrenadores Green y Nair a planear repeticiones extra por posición—nunca son castigo.',
  },
  {
    id: 'iron',
    titleEn: 'Iron Sharpens Iron',
    titleEs: 'El Hierro Afila al Hierro',
    bodyEn:
      'Rate all 17 teammates (including yourself!) honestly. Remember: 3 = Solid Blue Devil Standard.',
    bodyEs:
      'Evalúa a los 17 compañeros (¡incluyéndote a ti!) con honestidad. Recuerda: 3 = Estándar Sólido Blue Devil.',
  },
  {
    id: 'anonymous',
    titleEn: '100% Anonymous & Randomized',
    titleEs: '100% Anónimo y Aleatorio',
    bodyEn:
      'This survey never asks your name, and it shuffles player names in a unique random order every single time.',
    bodyEs:
      'Esta encuesta nunca pide tu nombre y revuelve el orden de los jugadores al azar en cada sesión.',
  },
];

export interface RatingScaleAnchor {
  score: 1 | 2 | 3 | 4 | 5;
  shortEn: string;
  shortEs: string;
  labelEn: string;
  labelEs: string;
}

export const RATING_SCALE_ANCHORS: readonly RatingScaleAnchor[] = [
  {
    score: 1,
    shortEn: 'Focus',
    shortEs: 'Enfoque',
    labelEn: '1 = Needs Major Focus',
    labelEs: '1 = Necesita Mucho Enfoque',
  },
  {
    score: 2,
    shortEn: 'Developing',
    shortEs: 'En Desarrollo',
    labelEn: '2 = Developing',
    labelEs: '2 = En Desarrollo',
  },
  {
    score: 3,
    shortEn: 'Standard',
    shortEs: 'Estándar',
    labelEn: '3 = Solid Blue Devil Standard',
    labelEs: '3 = Estándar Sólido Blue Devil',
  },
  {
    score: 4,
    shortEn: 'Strong',
    shortEs: 'Fuerte',
    labelEn: '4 = Strong Asset',
    labelEs: '4 = Gran Aporte',
  },
  {
    score: 5,
    shortEn: 'Leader',
    shortEs: 'Líder',
    labelEn: '5 = Championship Leader',
    labelEs: '5 = Líder de Campeonato',
  },
];

export type CohesionDimensionKey = 'attitude' | 'teamwork' | 'execution';

export interface CohesionDimensionMeta {
  key: CohesionDimensionKey;
  titleEn: string;
  titleEs: string;
  subtitleEn: string;
  subtitleEs: string;
}

export const COHESION_DIMENSIONS: readonly CohesionDimensionMeta[] = [
  {
    key: 'attitude',
    titleEn: 'Attitude & Effort',
    titleEs: 'Actitud y Esfuerzo',
    subtitleEn: 'Coachable · Hustle',
    subtitleEs: 'Disposición · Entrega total',
  },
  {
    key: 'teamwork',
    titleEn: 'Teamwork & Trust',
    titleEs: 'Trabajo en Equipo y Confianza',
    subtitleEn: 'Unselfish · Uplifts Teammates',
    subtitleEs: 'Compañerismo · Levanta al equipo',
  },
  {
    key: 'execution',
    titleEn: 'Court Execution',
    titleEs: 'Ejecución en Cancha',
    subtitleEn: 'Role IQ · Defense & Box-Out',
    subtitleEs: 'Rol de posición · Defensa y rebote',
  },
];

export interface FeedforwardQuickChip {
  id: string;
  en: string;
  es: string;
  kind: 'strength' | 'growth';
}

export const FEEDFORWARD_QUICK_CHIPS: readonly FeedforwardQuickChip[] = [
  { id: 'hustle', en: 'Great hustle', es: 'Gran esfuerzo', kind: 'strength' },
  { id: 'comm', en: 'Good communicator', es: 'Buen comunicador', kind: 'strength' },
  { id: 'energy', en: 'Uplifts teammates', es: 'Anima a sus compañeros', kind: 'strength' },
  { id: 'conf', en: 'Keep confidence high', es: 'Mantén la confianza alta', kind: 'growth' },
  {
    id: 'wallup',
    en: 'Wall up without fouling',
    es: 'Defiende vertical sin hacer falta',
    kind: 'growth',
  },
  {
    id: 'helpdef',
    en: 'Be louder on help defense',
    es: 'Habla más fuerte en ayuda defensiva',
    kind: 'growth',
  },
];

/**
 * Unbiased Fisher–Yates shuffle using crypto.getRandomValues when available.
 * Guarantees every teammate has an equal 1/17 chance of appearing in any slot,
 * eliminating alphabetical or end-of-list survey fatigue.
 */
export function fisherYatesShuffle<T>(items: readonly T[]): T[] {
  const arr = items.slice();
  const hasCrypto =
    typeof window !== 'undefined' &&
    typeof window.crypto !== 'undefined' &&
    typeof window.crypto.getRandomValues === 'function';

  for (let i = arr.length - 1; i > 0; i -= 1) {
    let j: number;
    if (hasCrypto) {
      const buf = new Uint32Array(1);
      window.crypto.getRandomValues(buf);
      j = buf[0] % (i + 1);
    } else {
      j = Math.floor(Math.random() * (i + 1));
    }
    const tmp = arr[i];
    arr[i] = arr[j];
    arr[j] = tmp;
  }
  return arr;
}

/**
 * Normalizes player names and bridges official spelling aliases
 * (Kaden <-> Kaiden, Troy Krumm <-> Troy Crum) so photos and Google Sheet records always align.
 */
export function canonicalizeCohesionPlayerName(rawName: string): string {
  const cleaned = rawName.trim().toLowerCase().replace(/\s+/g, ' ');
  if (!cleaned) return '';
  if (cleaned === 'kaiden williams' || cleaned === 'kaden williams') {
    return 'Kaden Williams';
  }
  if (cleaned === 'troy crum' || cleaned === 'troy krumm' || cleaned === 'troy krum') {
    return 'Troy Krumm';
  }
  const found = COHESION_SQUAD_17.find(
    (p) =>
      p.name.toLowerCase() === cleaned ||
      p.displayName.toLowerCase() === cleaned
  );
  return found ? found.name : rawName.trim();
}

export function getCohesionPlayerByName(rawName: string): CohesionPlayer | undefined {
  const canonical = canonicalizeCohesionPlayerName(rawName);
  return COHESION_SQUAD_17.find((p) => p.name.toLowerCase() === canonical.toLowerCase());
}

/**
 * Looks up a player's existing trading card photo thumbnail (uploaded override -> bundled WebP -> assetPath).
 */
export function resolveSurveyPlayerPhoto(
  player: CohesionPlayer,
  slots: readonly TradingCardSlot[],
  customImages: TradingCardImageMap
): string {
  const targetNames = new Set([
    player.name.toLowerCase(),
    player.displayName.toLowerCase(),
  ]);
  const slot = slots.find((s) => {
    const slotCanon = canonicalizeCohesionPlayerName(s.displayName).toLowerCase();
    return (
      targetNames.has(s.displayName.trim().toLowerCase()) ||
      targetNames.has(slotCanon)
    );
  });
  if (!slot) return '';
  return customImages[slot.cardCode] || slot.bundledDataUrl || slot.assetPath || '';
}

export function getPlayerInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'BD';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}
