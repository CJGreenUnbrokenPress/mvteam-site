import { BUNDLED_MASCOT_DATA_URL } from './bundledCardDataUrls';

export type AudienceTabId =
  | 'today'
  | 'slides'
  | 'cards'
  | 'tools'
  | 'players'
  | 'parents'
  | 'coach-tools'
  | 'coach';
export type ParentLang = 'en' | 'es';
export type ScheduleFilter = 'all' | 'mv' | 'road' | 'post';
export type Game1DateOption = '2027-01-05' | '2027-01-07';
export type AnnouncementTone = 'info' | 'important' | 'urgent';
export type PhotoVisibility = 'public' | 'family';
export type AlbumLayout = 'photobook' | 'mosaic' | 'grid';
export type PhotoSize = 'normal' | 'hero' | 'wide';
export type PhotoFrameStyle = 'polaroid' | 'matte' | 'gold';
export type PhotoCropFocus = 'top' | 'center' | 'bottom';

export interface AlbumSettings {
  layout: AlbumLayout;
  title: string;
  subtitle: string;
}

export interface GameScore {
  mvScore: number;
  oppScore: number;
}

export interface LiveAnnouncement {
  id: string;
  textEn: string;
  textEs?: string;
  tone: AnnouncementTone;
  expiresIso?: string; // YYYY-MM-DD in America/Phoenix
  updatedAt?: string;
  fullScreenTakeover?: boolean;
}

export interface TeamPhoto {
  id: string;
  fileId: string;
  driveFileId: string;
  caption: string;
  captionEs?: string;
  date: string; // YYYY-MM-DD
  dateIso: string; // Alias kept for compatibility
  chapter: string;
  size: PhotoSize;
  frameStyle: PhotoFrameStyle;
  cropFocus: PhotoCropFocus;
  tier: PhotoVisibility;
  visibility: PhotoVisibility; // Alias kept for compatibility
  sortOrder: number;
  thumbnailUrl?: string;
  url?: string;
}

export interface TeamProgramSlice {
  announcement: LiveAnnouncement | null;
  scores: Record<string, GameScore>;
  publicPhotos: TeamPhoto[];
  albumSettings: AlbumSettings;
  sharedDriveFolderUrl?: string;
}

export interface PublicProgramState {
  announcement: LiveAnnouncement | null;
  game1Date: Game1DateOption;
  game1Confirmed: boolean;
  scores: Record<string, GameScore>;
  publicPhotos: TeamPhoto[];
  albumSettings: AlbumSettings;
  sharedDriveFolderUrl?: string;
  teams: {
    boys: TeamProgramSlice;
    girls: TeamProgramSlice;
  };
  updatedAt?: string;
}

export const PHOTO_CHAPTER_PRESETS = [
  'Practice',
  'Game Day',
  'Ops Crew',
  'Team Huddle',
] as const;

export type ScheduleTeam = 'boys' | 'girls';

export interface ScheduleGame {
  id: string;
  gameOrder: string;
  gameOrderEs: string;
  isoDate: string;
  /** Exact Phoenix MST (UTC-07:00 year-round) start ISO timestamp */
  startIso?: string;
  /** Duration in minutes for .ics export (default 60) */
  durationMins?: number;
  dateLabel: string;
  dateLabelEs: string;
  matchup: string;
  matchupEs: string;
  boysTipoff: string;
  gameSlotNote: string;
  gameSlotNoteEs: string;
  venueBadge: string;
  venueBadgeEs: string;
  venueName: string;
  address: string;
  filterGroup: 'mv' | 'road' | 'post';
  scoreboardRole: string;
  scoreboardRoleEs: string;
  note?: string;
  noteEs?: string;
  afterBannerTitle?: string;
  afterBannerTitleEs?: string;
  afterBannerTone?: 'amber' | 'sky';
  afterBanner?: string;
  afterBannerEs?: string;
  mvScore?: number;
  oppScore?: number;
  isGame1Pending?: boolean;
}

export interface VenueDirectoryEntry {
  id: string;
  name: string;
  roleEn: string;
  roleEs: string;
  address: string;
  gateTipEn?: string;
  gateTipEs?: string;
}

export interface TraditionalGameSystem {
  id: 'motion' | 'press-break' | 'blob' | 'transition';
  titleEn: string;
  titleEs: string;
  badgeEn: string;
  badgeEs: string;
  taglineEn: string;
  taglineEs: string;
  stepsEn: string[];
  stepsEs: string[];
  keyCueEn: string;
  keyCueEs: string;
}

export interface UnitPosition {
  num: string;
  roleKey: 'PG' | 'SG' | 'SF' | 'PF' | 'C';
  title: string;
  titleEs: string;
  offense: string;
  offenseEs: string;
  defense: string;
  defenseEs: string;
  zoneDefense: string;
  zoneDefenseEs: string;
  callout: string;
  calloutEs: string;
  courtX: number;
  courtY: number;
}

export interface PlayerCsdRule {
  num: number;
  title: string;
  titleEs: string;
  summary: string;
  summaryEs: string;
  girlsTitle?: string;
  girlsTitleEs?: string;
  girlsSummary?: string;
  girlsSummaryEs?: string;
}

export interface GirlsManagerRole {
  num: number;
  title: string;
  titleEs: string;
  leadDuty: string;
  leadDutyEs: string;
}

export interface BrigadeRole {
  num: number;
  title: string;
  titleEs: string;
  category: 'ops' | 'court' | 'analytics';
  leadDuty: string;
  leadDutyEs: string;
  crossoverDuty: string;
  crossoverDutyEs: string;
}

export interface CoachChecklistItem {
  id: string;
  label: string;
  detail: string;
}

/* ============================================================================
   GOOGLE APPS SCRIPT & LIVE CONFIG (PRE-WIRED PRODUCTION ENDPOINT)
   ============================================================================ */
export const DEFAULT_APPS_SCRIPT_URL =
  'https://script.google.com/macros/s/AKfycbyfr-wy9hYEbH1LpUuYm1PkC9vQr1wHnhjTTJ3cf7yB2XSXBWoQUWLZ27cttFpgtYvG/exec';

export const APPS_SCRIPT_CONFIG = {
  webAppUrl:
    (import.meta.env.VITE_APPS_SCRIPT_URL as string | undefined)?.trim() ||
    DEFAULT_APPS_SCRIPT_URL,
  defaultSharedDriveFolderUrl:
    (import.meta.env.VITE_SHARED_PHOTOS_FOLDER_URL as string | undefined)?.trim() || '',
  defaultGame1Date: '2027-01-05' as Game1DateOption,
  defaultGame1Confirmed: false,
};

export const DEFAULT_ALBUM_SETTINGS: AlbumSettings = {
  layout: 'photobook',
  title: 'Blue Devils Boys Team Photo Book',
  subtitle: '2026–27 Practice Highlights, Game-Day Moments & Blue Devils Ops Crew',
};

export const DEFAULT_GIRLS_ALBUM_SETTINGS: AlbumSettings = {
  layout: 'photobook',
  title: 'Blue Devils Girls Team Photo Book',
  subtitle: '2026–27 Practice Highlights, Game-Day Moments & Blue Devils Pride',
};

export const DEFAULT_BOYS_SLICE: TeamProgramSlice = {
  announcement: null,
  scores: {},
  publicPhotos: [],
  albumSettings: DEFAULT_ALBUM_SETTINGS,
  sharedDriveFolderUrl: APPS_SCRIPT_CONFIG.defaultSharedDriveFolderUrl,
};

export const DEFAULT_GIRLS_SLICE: TeamProgramSlice = {
  announcement: null,
  scores: {},
  publicPhotos: [],
  albumSettings: DEFAULT_GIRLS_ALBUM_SETTINGS,
  sharedDriveFolderUrl: APPS_SCRIPT_CONFIG.defaultSharedDriveFolderUrl,
};

export const DEFAULT_PUBLIC_STATE: PublicProgramState = {
  announcement: null,
  game1Date: APPS_SCRIPT_CONFIG.defaultGame1Date,
  game1Confirmed: APPS_SCRIPT_CONFIG.defaultGame1Confirmed,
  scores: {},
  publicPhotos: [],
  albumSettings: DEFAULT_ALBUM_SETTINGS,
  sharedDriveFolderUrl: APPS_SCRIPT_CONFIG.defaultSharedDriveFolderUrl,
  teams: {
    boys: DEFAULT_BOYS_SLICE,
    girls: DEFAULT_GIRLS_SLICE,
  },
};

export function updateTeamSlice(
  state: PublicProgramState,
  team: ScheduleTeam,
  updater: (slice: TeamProgramSlice) => TeamProgramSlice
): PublicProgramState {
  const prevSlice = state.teams?.[team] ?? (team === 'girls' ? DEFAULT_GIRLS_SLICE : DEFAULT_BOYS_SLICE);
  const nextSlice = updater(prevSlice);
  const nextTeams = {
    boys: team === 'boys' ? nextSlice : state.teams?.boys ?? DEFAULT_BOYS_SLICE,
    girls: team === 'girls' ? nextSlice : state.teams?.girls ?? DEFAULT_GIRLS_SLICE,
  };
  return {
    ...state,
    teams: nextTeams,
    announcement: nextTeams.boys.announcement,
    scores: nextTeams.boys.scores,
    publicPhotos: nextTeams.boys.publicPhotos,
    albumSettings: nextTeams.boys.albumSettings,
    sharedDriveFolderUrl: nextTeams.boys.sharedDriveFolderUrl ?? state.sharedDriveFolderUrl,
    updatedAt: new Date().toISOString(),
  };
}

/* ============================================================================
   MONTE VISTA ELEMENTARY SCHOOL BLUE DEVILS — 2026–27 PROGRAM DATA (mvteam.win)
   ============================================================================ */
export const PROGRAM_INFO = {
  domain: 'mvteam.win',
  mascotLogoUrl: BUNDLED_MASCOT_DATA_URL,
  school: 'Monte Vista Elementary School Blue Devils',
  schoolEs: 'Escuela Primaria Monte Vista Blue Devils',
  seasonTitle: '2026–27 Boys Basketball (Grades 6–8)',
  seasonTitleEs: 'Básquetbol Varonil 2026–27 (Grados 6–8)',
  girlsSeasonTitle: '2026–27 Girls Basketball (Grades 6–8)',
  girlsSeasonTitleEs: 'Básquetbol Femenil 2026–27 (Grados 6–8)',
  boysTaglineEn: 'Traditional 5-Position Basketball · Player Tools · Blue Devils Ops Crew',
  boysTaglineEs:
    'Básquetbol Tradicional de 5 Posiciones · Herramientas del Jugador · Equipo de Operaciones Blue Devils',
  girlsTaglineEn: 'Traditional 5-Position Basketball · Official 28.5" CSD Rules · Player Tools',
  girlsTaglineEs:
    'Básquetbol Tradicional de 5 Posiciones · Reglas Oficiales CSD 28.5" · Herramientas',
  district: 'Creighton School District',
  districtEs: 'Distrito Escolar Creighton',
  schoolAddress: '3501 E. Osborn Rd., Phoenix, AZ 85018',
  headCoach: 'Mr. Cameron Green',
  coCoach: 'Mr. Dhruv Nair',
  boysCoCoachesLabel: 'Mr. Cameron Green & Mr. Dhruv Nair',
  coachTitle: 'Co-Coach · Room C105 (7th & 8th Science)',
  coachTitleEs: 'Co-Entrenador · Salón C105 (Ciencias 7.º y 8.º)',
  coCoachTitle: 'Co-Coach · Boys Basketball',
  coCoachTitleEs: 'Co-Entrenador · Básquetbol Varonil',
  coachEmail: 'cjgreen@creightonschools.org',
  coCoachEmail: 'dnair@creightonschools.org',
  parentText: '619-807-3603',
  parentTextSms: '6198073603',
  girlsCoach: 'Ms. Savana Hoover',
  girlsCoachEmail: 'shoover@creightonschools.org',
  rulebookEdition: 'Creighton School District Athletics Rule Book (Revised August 2026)',
  rulebookEditionEs: 'Manual Oficial de Deportes CSD (Revisado Agosto 2026)',
};

export const BASE_SCHEDULE: ScheduleGame[] = [
  {
    id: 'g1',
    gameOrder: 'Game 1 of 8',
    gameOrderEs: 'Juego 1 de 8',
    isoDate: '2027-01-05',
    startIso: '2027-01-05T17:30:00-07:00',
    durationMins: 60,
    dateLabel: 'Tue, Jan 5, 2027*',
    dateLabelEs: 'Mar, 5 de ene de 2027*',
    matchup: 'Gateway (GW) @ Monte Vista',
    matchupEs: 'Gateway (GW) en Monte Vista',
    boysTipoff: '5:30 PM',
    gameSlotNote: '2nd game (Girls 4:30 PM)',
    gameSlotNoteEs: '2.º juego (Femenil 4:30 PM)',
    venueBadge: 'AT MONTE VISTA GYM',
    venueBadgeEs: 'LOCAL · GIMNASIO MONTE VISTA',
    venueName: 'Monte Vista Elementary Gym',
    address: '3501 E. Osborn Rd., Phoenix, AZ 85018',
    filterGroup: 'mv',
    scoreboardRole: 'Official MV Home Game',
    scoreboardRoleEs: 'Juego Oficial de Local MV',
    note: 'Opening Night — confirm final Jan 5 vs. Jan 7 date on district matrix.',
    noteEs: 'Noche Inaugural — confirmar fecha final del 5 vs. 7 de enero con el distrito.',
  },
  {
    id: 'g2',
    gameOrder: 'Game 2 of 8',
    gameOrderEs: 'Juego 2 de 8',
    isoDate: '2027-01-12',
    startIso: '2027-01-12T16:30:00-07:00',
    durationMins: 60,
    dateLabel: 'Tue, Jan 12, 2027',
    dateLabelEs: 'Mar, 12 de ene de 2027',
    matchup: 'Larry C. Kennedy (LCK) @ Monte Vista',
    matchupEs: 'Larry C. Kennedy (LCK) en Monte Vista',
    boysTipoff: '4:30 PM',
    gameSlotNote: 'Only game (LCK has no girls team)',
    gameSlotNoteEs: 'Único juego (LCK no tiene equipo femenil)',
    venueBadge: 'AT MONTE VISTA GYM',
    venueBadgeEs: 'LOCAL · GIMNASIO MONTE VISTA',
    venueName: 'Monte Vista Elementary Gym',
    address: '3501 E. Osborn Rd., Phoenix, AZ 85018',
    filterGroup: 'mv',
    scoreboardRole: 'Official MV Home Game',
    scoreboardRoleEs: 'Juego Oficial de Local MV',
    afterBanner:
      'Calendar Note: No games or practice Thu, Jan 14 (Parent-Teacher Conferences) or Mon, Jan 18 (MLK Jr. Day — No School).',
    afterBannerEs:
      'Aviso de Calendario: No hay juegos ni práctica el jue 14 de ene (Conferencias de Padres y Maestros) ni el lun 18 de ene (Día de MLK Jr. — No hay clases).',
  },
  {
    id: 'g3',
    gameOrder: 'Game 3 of 8',
    gameOrderEs: 'Juego 3 de 8',
    isoDate: '2027-01-19',
    startIso: '2027-01-19T17:30:00-07:00',
    durationMins: 60,
    dateLabel: 'Tue, Jan 19, 2027',
    dateLabelEs: 'Mar, 19 de ene de 2027',
    matchup: 'Monte Vista @ Machan (MA)',
    matchupEs: 'Monte Vista vs. Machan (MA)',
    boysTipoff: '5:30 PM',
    gameSlotNote: '2nd game (Girls 4:30 PM)',
    gameSlotNoteEs: '2.º juego (Femenil 4:30 PM)',
    venueBadge: 'PLAYED AT MONTE VISTA GYM',
    venueBadgeEs: 'SE JUEGA EN MONTE VISTA',
    venueName: 'Monte Vista Elementary Gym',
    address: '3501 E. Osborn Rd., Phoenix, AZ 85018',
    filterGroup: 'mv',
    scoreboardRole: 'MV is Visiting Team on Scoreboard',
    scoreboardRoleEs: 'MV figura como Visitante en el marcador',
    note: 'Machan uses Monte Vista as its home court — played right in MV’s gym!',
    noteEs: 'Machan usa Monte Vista como su cancha local — ¡se juega aquí en el gimnasio de MV!',
  },
  {
    id: 'g4',
    gameOrder: 'Game 4 of 8',
    gameOrderEs: 'Juego 4 de 8',
    isoDate: '2027-01-21',
    startIso: '2027-01-21T16:30:00-07:00',
    durationMins: 60,
    dateLabel: 'Thu, Jan 21, 2027',
    dateLabelEs: 'Jue, 21 de ene de 2027',
    matchup: 'Iron Mountain (IMA) @ Monte Vista',
    matchupEs: 'Iron Mountain (IMA) en Monte Vista',
    boysTipoff: '4:30 PM',
    gameSlotNote: '1st game (Girls 5:30 PM)',
    gameSlotNoteEs: '1.er juego (Femenil 5:30 PM)',
    venueBadge: 'AT MONTE VISTA GYM',
    venueBadgeEs: 'LOCAL · GIMNASIO MONTE VISTA',
    venueName: 'Monte Vista Elementary Gym',
    address: '3501 E. Osborn Rd., Phoenix, AZ 85018',
    filterGroup: 'mv',
    scoreboardRole: 'Official MV Home Game',
    scoreboardRoleEs: 'Juego Oficial de Local MV',
  },
  {
    id: 'g5',
    gameOrder: 'Game 5 of 8',
    gameOrderEs: 'Juego 5 de 8',
    isoDate: '2027-01-26',
    startIso: '2027-01-26T16:30:00-07:00',
    durationMins: 60,
    dateLabel: 'Tue, Jan 26, 2027',
    dateLabelEs: 'Mar, 26 de ene de 2027',
    matchup: 'Monte Vista @ Biltmore Prep (BPA)',
    matchupEs: 'Monte Vista en Biltmore Prep (BPA)',
    boysTipoff: '4:30 PM',
    gameSlotNote: '1st game (Girls 5:30 PM)',
    gameSlotNoteEs: '1.er juego (Femenil 5:30 PM)',
    venueBadge: 'AWAY ROAD TRIP #1',
    venueBadgeEs: 'VISITANTE · VIAJE #1',
    venueName: 'Biltmore Preparatory Academy',
    address: '4601 N. 34th St., Phoenix, AZ 85018',
    filterGroup: 'road',
    scoreboardRole: 'True Away Game',
    scoreboardRoleEs: 'Juego Fuera de Casa',
  },
  {
    id: 'g6',
    gameOrder: 'Game 6 of 8',
    gameOrderEs: 'Juego 6 de 8',
    isoDate: '2027-01-28',
    startIso: '2027-01-28T17:30:00-07:00',
    durationMins: 60,
    dateLabel: 'Thu, Jan 28, 2027',
    dateLabelEs: 'Jue, 28 de ene de 2027',
    matchup: 'Monte Vista @ Excelencia (EX)',
    matchupEs: 'Monte Vista vs. Excelencia (EX)',
    boysTipoff: '5:30 PM',
    gameSlotNote: '2nd game (Girls 4:30 PM)',
    gameSlotNoteEs: '2.º juego (Femenil 4:30 PM)',
    venueBadge: 'AWAY ROAD TRIP #2',
    venueBadgeEs: 'VISITANTE · VIAJE #2',
    venueName: 'The Creighton Academy',
    address: '2802 E. McDowell Rd., Phoenix, AZ 85008',
    filterGroup: 'road',
    scoreboardRole: 'True Away Game (Excelencia plays at TCA)',
    scoreboardRoleEs: 'Juego Fuera de Casa (Excelencia juega en TCA)',
    afterBanner:
      'Bye Stretch (Feb 1 – Feb 16, 2027): No MV games. Regular Mon/Tue/Thu/Fri 3:00–3:55 PM practices continue (Mon, Feb 15 Presidents’ Day — No School/No Practice). Campus Traffic Note: Other CSD schools play 4:30 PM games in MV’s gym on Mon 2/1, Thu 2/4, Tue 2/9, and Tue 2/16 — prompt 4:00 PM pick-up is essential!',
    afterBannerEs:
      'Pausa de Juegos (1 – 16 de feb de 2027): Sin partidos de MV. Las prácticas regulares Lun/Mar/Jue/Vie de 3:00–3:55 PM continúan (Lun 15 de feb Día de los Presidentes — No hay clases ni práctica). Aviso de Tráfico: Otras escuelas CSD juegan a las 4:30 PM en el gimnasio de MV los días 2/1, 2/4, 2/9 y 2/16 — ¡la recogida puntual a las 4:00 PM es indispensable!',
  },
  {
    id: 'g7',
    gameOrder: 'Game 7 of 8',
    gameOrderEs: 'Juego 7 de 8',
    isoDate: '2027-02-18',
    startIso: '2027-02-18T17:30:00-07:00',
    durationMins: 60,
    dateLabel: 'Thu, Feb 18, 2027',
    dateLabelEs: 'Jue, 18 de feb de 2027',
    matchup: 'The Creighton Academy (TCA) @ Monte Vista',
    matchupEs: 'The Creighton Academy (TCA) en Monte Vista',
    boysTipoff: '5:30 PM',
    gameSlotNote: '2nd game (Girls 4:30 PM)',
    gameSlotNoteEs: '2.º juego (Femenil 4:30 PM)',
    venueBadge: 'AT MONTE VISTA GYM',
    venueBadgeEs: 'LOCAL · GIMNASIO MONTE VISTA',
    venueName: 'Monte Vista Elementary Gym',
    address: '3501 E. Osborn Rd., Phoenix, AZ 85018',
    filterGroup: 'mv',
    scoreboardRole: 'Official MV Home Game',
    scoreboardRoleEs: 'Juego Oficial de Local MV',
  },
  {
    id: 'g8',
    gameOrder: 'Game 8 of 8',
    gameOrderEs: 'Juego 8 de 8',
    isoDate: '2027-02-22',
    startIso: '2027-02-22T16:30:00-07:00',
    durationMins: 60,
    dateLabel: 'Mon, Feb 22, 2027',
    dateLabelEs: 'Lun, 22 de feb de 2027',
    matchup: 'Monte Vista @ Loma Linda (LL)',
    matchupEs: 'Monte Vista vs. Loma Linda (LL)',
    boysTipoff: '4:30 PM',
    gameSlotNote: '1st game (Girls 5:30 PM)',
    gameSlotNoteEs: '1.er juego (Femenil 5:30 PM)',
    venueBadge: 'PLAYED AT MONTE VISTA GYM',
    venueBadgeEs: 'SE JUEGA EN MONTE VISTA',
    venueName: 'Monte Vista Elementary Gym',
    address: '3501 E. Osborn Rd., Phoenix, AZ 85018',
    filterGroup: 'mv',
    scoreboardRole: 'MV is Visiting Team on Scoreboard',
    scoreboardRoleEs: 'MV figura como Visitante en el marcador',
    note: 'Regular-Season Finale — played right inside Monte Vista’s gym!',
    noteEs: 'Cierre de Temporada Regular — ¡se juega aquí en el gimnasio de Monte Vista!',
  },
  {
    id: 'p1',
    gameOrder: 'Postseason',
    gameOrderEs: 'Postemporada',
    isoDate: '2027-02-23',
    startIso: '2027-02-23T16:30:00-07:00',
    durationMins: 60,
    dateLabel: 'Tue, Feb 23, 2027',
    dateLabelEs: 'Mar, 23 de feb de 2027',
    matchup: 'CSD Semifinal Playoffs (#1 vs #4 & #2 vs #3)',
    matchupEs: 'Semifinales Playoffs CSD (#1 vs #4 y #2 vs #3)',
    boysTipoff: '4:30 / 5:30 PM',
    gameSlotNote: 'Top 4 teams qualify',
    gameSlotNoteEs: 'Clasifican los 4 mejores equipos',
    venueBadge: 'POSTSEASON SEMIFINALS',
    venueBadgeEs: 'SEMIFINALES POSTEMPORADA',
    venueName: 'Higher Seed’s Campus',
    address: '3501 E. Osborn Rd., Phoenix, AZ 85018',
    filterGroup: 'post',
    scoreboardRole: 'Hosted by #1 and #2 Seeds',
    scoreboardRoleEs: 'Sede de los sembrados #1 y #2',
    note: 'Venue tip if a playoff is at Iron Mountain Academy (2013 N. 36th St., Phoenix, AZ 85008): enter through the 37th St. gate heading west.',
    noteEs: 'Aviso si un playoff es en Iron Mountain Academy (2013 N. 36th St., Phoenix, AZ 85008): entra por la puerta de 37th St. hacia el oeste.',
  },
  {
    id: 'p2',
    gameOrder: 'Postseason',
    gameOrderEs: 'Postemporada',
    isoDate: '2027-02-25',
    startIso: '2027-02-25T16:30:00-07:00',
    durationMins: 60,
    dateLabel: 'Thu, Feb 25, 2027',
    dateLabelEs: 'Jue, 25 de feb de 2027',
    matchup: 'CSD Boys Basketball Championship Game',
    matchupEs: 'Juego de Campeonato Varonil CSD',
    boysTipoff: '4:30 / 5:30 PM',
    gameSlotNote: 'Semifinal winners',
    gameSlotNoteEs: 'Ganadores de semifinales',
    venueBadge: 'CSD CHAMPIONSHIP',
    venueBadgeEs: 'CAMPEONATO CSD',
    venueName: 'CSD District Host Gym TBD',
    address: '3501 E. Osborn Rd., Phoenix, AZ 85018',
    filterGroup: 'post',
    scoreboardRole: 'District Championship',
    scoreboardRoleEs: 'Campeonato del Distrito',
  },
  {
    id: 'p3',
    gameOrder: 'Postseason',
    gameOrderEs: 'Postemporada',
    isoDate: '2027-03-01',
    dateLabel: '2027 Dates TBD',
    dateLabelEs: 'Fechas 2027 por confirmar',
    matchup: '2-Day iDAC Boys Tournament @ Carl Hayden HS',
    matchupEs: 'Torneo Varonil iDAC (2 Días) en Carl Hayden HS',
    boysTipoff: 'TBD',
    gameSlotNote: 'District-wide 2-day tournament',
    gameSlotNoteEs: 'Torneo distrital de 2 días',
    venueBadge: 'iDAC TOURNAMENT',
    venueBadgeEs: 'TORNEO iDAC',
    venueName: 'Carl Hayden Community High School',
    address: '3333 W. Roosevelt St., Phoenix, AZ 85009',
    filterGroup: 'post',
    scoreboardRole: 'End-of-Season Tournament',
    scoreboardRoleEs: 'Torneo de Cierre de Temporada',
  },
];

/**
 * Single source-of-truth resolver combining BASE_SCHEDULE with Game 1 date lock
 * and live recorded scores.
 */
export function buildResolvedSchedule(
  game1Date: Game1DateOption,
  game1Confirmed: boolean,
  scores: Record<string, GameScore>
): ScheduleGame[] {
  return BASE_SCHEDULE.map((g) => {
    const score = scores[g.id];
    const baseWithScore: ScheduleGame = {
      ...g,
      mvScore: score?.mvScore,
      oppScore: score?.oppScore,
    };

    if (g.id !== 'g1') return baseWithScore;

    const isJan7 = game1Date === '2027-01-07';
    const star = game1Confirmed ? '' : '*';
    return {
      ...baseWithScore,
      isoDate: game1Date,
      startIso: `${game1Date}T17:30:00-07:00`,
      dateLabel: isJan7 ? `Thu, Jan 7, 2027${star}` : `Tue, Jan 5, 2027${star}`,
      dateLabelEs: isJan7 ? `Jue, 7 de ene de 2027${star}` : `Mar, 5 de ene de 2027${star}`,
      isGame1Pending: !game1Confirmed,
      note: game1Confirmed
        ? `Opening Night — Official date confirmed (${isJan7 ? 'Thu, Jan 7, 2027' : 'Tue, Jan 5, 2027'}).`
        : 'Date pending final AD confirmation: Jan 5 vs. Jan 7.',
      noteEs: game1Confirmed
        ? `Noche Inaugural — Fecha oficial confirmada (${isJan7 ? 'Jue, 7 de ene de 2027' : 'Mar, 5 de ene de 2027'}).`
        : 'Fecha pendiente de confirmación final del AD: 5 ene vs. 7 ene.',
    };
  });
}

export const GIRLS_BASE_SCHEDULE: ScheduleGame[] = [
  {
    id: 'gg1',
    gameOrder: 'Game 1 of 7',
    gameOrderEs: 'Juego 1 de 7',
    isoDate: '2027-01-05',
    startIso: '2027-01-05T16:30:00-07:00',
    durationMins: 60,
    dateLabel: 'Tue, Jan 5, 2027*',
    dateLabelEs: 'Mar, 5 de ene de 2027*',
    matchup: 'Gateway (GW) @ Monte Vista',
    matchupEs: 'Gateway (GW) en Monte Vista',
    boysTipoff: '4:30 PM',
    gameSlotNote: '1st game (Boys follow at 5:30 PM)',
    gameSlotNoteEs: '1.er juego (Varonil sigue a las 5:30 PM)',
    venueBadge: 'AT MONTE VISTA GYM',
    venueBadgeEs: 'LOCAL · GIMNASIO MONTE VISTA',
    venueName: 'Monte Vista Elementary Gym',
    address: '3501 E. Osborn Rd., Phoenix, AZ 85018',
    filterGroup: 'mv',
    scoreboardRole: 'Official MV Home Game',
    scoreboardRoleEs: 'Juego Oficial de Local MV',
    note: 'Opening Night — confirm final Jan 5 vs. Jan 7 date on district matrix.',
    noteEs: 'Noche Inaugural — confirmar fecha final del 5 vs. 7 de enero con el distrito.',
    afterBannerTitle: 'Bye Notice — Tue, Jan 12, 2027 · NO GIRLS GAME (Girls Bye)',
    afterBannerTitleEs: 'Aviso de Descanso — Mar, 12 de Ene de 2027 · SIN JUEGO FEMENIL',
    afterBannerTone: 'sky',
    afterBanner:
      'No Girls Game on Tue, Jan 12 — Larry C. Kennedy (LCK) does not have a girls basketball team (MV Boys play LCK at 4:30 PM at Monte Vista Gym). Calendar Note: No games or practice Thu, Jan 14 (Parent-Teacher Conferences) or Mon, Jan 18 (MLK Jr. Day — No School).',
    afterBannerEs:
      'Sin Juego Femenil el mar, 12 de ene — Larry C. Kennedy (LCK) no tiene equipo de básquetbol femenil (MV Varonil juega contra LCK a las 4:30 PM en el Gimnasio Monte Vista). Aviso de Calendario: No hay juegos ni práctica el jue 14 de ene (Conferencias de Padres y Maestros) ni el lun 18 de ene (Día de MLK Jr. — No hay clases).',
  },
  {
    id: 'gg2',
    gameOrder: 'Game 2 of 7',
    gameOrderEs: 'Juego 2 de 7',
    isoDate: '2027-01-19',
    startIso: '2027-01-19T16:30:00-07:00',
    durationMins: 60,
    dateLabel: 'Tue, Jan 19, 2027',
    dateLabelEs: 'Mar, 19 de ene de 2027',
    matchup: 'Monte Vista @ Machan (MA)',
    matchupEs: 'Monte Vista vs. Machan (MA)',
    boysTipoff: '4:30 PM',
    gameSlotNote: '1st game (Boys follow at 5:30 PM)',
    gameSlotNoteEs: '1.er juego (Varonil sigue a las 5:30 PM)',
    venueBadge: 'PLAYED AT MONTE VISTA GYM',
    venueBadgeEs: 'SE JUEGA EN MONTE VISTA',
    venueName: 'Monte Vista Elementary Gym',
    address: '3501 E. Osborn Rd., Phoenix, AZ 85018',
    filterGroup: 'mv',
    scoreboardRole: 'MV is Visiting Team on Scoreboard',
    scoreboardRoleEs: 'MV figura como Visitante en el marcador',
    note: 'Machan uses Monte Vista as its home court — played right in MV’s gym!',
    noteEs: 'Machan usa Monte Vista como su cancha local — ¡se juega aquí en el gimnasio de MV!',
  },
  {
    id: 'gg3',
    gameOrder: 'Game 3 of 7',
    gameOrderEs: 'Juego 3 de 7',
    isoDate: '2027-01-21',
    startIso: '2027-01-21T17:30:00-07:00',
    durationMins: 60,
    dateLabel: 'Thu, Jan 21, 2027',
    dateLabelEs: 'Jue, 21 de ene de 2027',
    matchup: 'Iron Mountain (IMA) @ Monte Vista',
    matchupEs: 'Iron Mountain (IMA) en Monte Vista',
    boysTipoff: '5:30 PM',
    gameSlotNote: '2nd game (Boys play 1st at 4:30 PM)',
    gameSlotNoteEs: '2.º juego (Varonil juega 1.º a las 4:30 PM)',
    venueBadge: 'AT MONTE VISTA GYM',
    venueBadgeEs: 'LOCAL · GIMNASIO MONTE VISTA',
    venueName: 'Monte Vista Elementary Gym',
    address: '3501 E. Osborn Rd., Phoenix, AZ 85018',
    filterGroup: 'mv',
    scoreboardRole: 'Official MV Home Game',
    scoreboardRoleEs: 'Juego Oficial de Local MV',
  },
  {
    id: 'gg4',
    gameOrder: 'Game 4 of 7',
    gameOrderEs: 'Juego 4 de 7',
    isoDate: '2027-01-26',
    startIso: '2027-01-26T17:30:00-07:00',
    durationMins: 60,
    dateLabel: 'Tue, Jan 26, 2027',
    dateLabelEs: 'Mar, 26 de ene de 2027',
    matchup: 'Monte Vista @ Biltmore Prep (BPA)',
    matchupEs: 'Monte Vista en Biltmore Prep (BPA)',
    boysTipoff: '5:30 PM',
    gameSlotNote: '2nd game (Boys play 1st at 4:30 PM)',
    gameSlotNoteEs: '2.º juego (Varonil juega 1.º a las 4:30 PM)',
    venueBadge: 'AWAY @ BPA',
    venueBadgeEs: 'VISITANTE · EN BPA',
    venueName: 'Biltmore Preparatory Academy',
    address: '4601 N. 34th St., Phoenix, AZ 85018',
    filterGroup: 'road',
    scoreboardRole: 'True Away Game',
    scoreboardRoleEs: 'Juego Fuera de Casa',
  },
  {
    id: 'gg5',
    gameOrder: 'Game 5 of 7',
    gameOrderEs: 'Juego 5 de 7',
    isoDate: '2027-01-28',
    startIso: '2027-01-28T16:30:00-07:00',
    durationMins: 60,
    dateLabel: 'Thu, Jan 28, 2027',
    dateLabelEs: 'Jue, 28 de ene de 2027',
    matchup: 'Monte Vista @ Excelencia (EX)',
    matchupEs: 'Monte Vista vs. Excelencia (EX)',
    boysTipoff: '4:30 PM',
    gameSlotNote: '1st game (Boys follow at 5:30 PM)',
    gameSlotNoteEs: '1.er juego (Varonil sigue a las 5:30 PM)',
    venueBadge: 'AWAY @ TCA',
    venueBadgeEs: 'VISITANTE · EN TCA',
    venueName: 'The Creighton Academy',
    address: '2802 E. McDowell Rd., Phoenix, AZ 85008',
    filterGroup: 'road',
    scoreboardRole: 'True Away Game (Excelencia plays at TCA)',
    scoreboardRoleEs: 'Juego Fuera de Casa (Excelencia juega en TCA)',
    afterBanner:
      'Bye Stretch (Feb 1 – Feb 16, 2027): No MV games. Other CSD schools use MV’s gym on Mon 2/1, Thu 2/4, Tue 2/9, and Tue 2/16 (Mon, Feb 15 Presidents’ Day — No School / No Games). Prompt 4:00 PM pick-up is essential!',
    afterBannerEs:
      'Pausa de Juegos (1 – 16 de feb de 2027): Sin partidos de MV. Otras escuelas CSD usan el gimnasio de MV los días 2/1, 2/4, 2/9 y 2/16 (Lun 15 de feb Día de los Presidentes — No hay clases ni juegos). ¡La recogida puntual a las 4:00 PM es indispensable!',
  },
  {
    id: 'gg6',
    gameOrder: 'Game 6 of 7',
    gameOrderEs: 'Juego 6 de 7',
    isoDate: '2027-02-18',
    startIso: '2027-02-18T16:30:00-07:00',
    durationMins: 60,
    dateLabel: 'Thu, Feb 18, 2027',
    dateLabelEs: 'Jue, 18 de feb de 2027',
    matchup: 'The Creighton Academy (TCA) @ Monte Vista',
    matchupEs: 'The Creighton Academy (TCA) en Monte Vista',
    boysTipoff: '4:30 PM',
    gameSlotNote: '1st game (Boys follow at 5:30 PM)',
    gameSlotNoteEs: '1.er juego (Varonil sigue a las 5:30 PM)',
    venueBadge: 'AT MONTE VISTA GYM',
    venueBadgeEs: 'LOCAL · GIMNASIO MONTE VISTA',
    venueName: 'Monte Vista Elementary Gym',
    address: '3501 E. Osborn Rd., Phoenix, AZ 85018',
    filterGroup: 'mv',
    scoreboardRole: 'Official MV Home Game',
    scoreboardRoleEs: 'Juego Oficial de Local MV',
  },
  {
    id: 'gg7',
    gameOrder: 'Game 7 of 7',
    gameOrderEs: 'Juego 7 de 7',
    isoDate: '2027-02-22',
    startIso: '2027-02-22T17:30:00-07:00',
    durationMins: 60,
    dateLabel: 'Mon, Feb 22, 2027',
    dateLabelEs: 'Lun, 22 de feb de 2027',
    matchup: 'Monte Vista @ Loma Linda (LL)',
    matchupEs: 'Monte Vista vs. Loma Linda (LL)',
    boysTipoff: '5:30 PM',
    gameSlotNote: '2nd game (Boys play 1st at 4:30 PM)',
    gameSlotNoteEs: '2.º juego (Varonil juega 1.º a las 4:30 PM)',
    venueBadge: 'PLAYED AT MONTE VISTA GYM',
    venueBadgeEs: 'SE JUEGA EN MONTE VISTA',
    venueName: 'Monte Vista Elementary Gym',
    address: '3501 E. Osborn Rd., Phoenix, AZ 85018',
    filterGroup: 'mv',
    scoreboardRole: 'MV is Visiting Team on Scoreboard',
    scoreboardRoleEs: 'MV figura como Visitante en el marcador',
    note: 'Regular-Season Finale — played right inside Monte Vista’s gym!',
    noteEs: 'Cierre de Temporada Regular — ¡se juega aquí en el gimnasio de Monte Vista!',
  },
  {
    id: 'gp1',
    gameOrder: 'Postseason 1',
    gameOrderEs: 'Postemporada 1',
    isoDate: '2027-02-23',
    startIso: '2027-02-23T16:30:00-07:00',
    durationMins: 60,
    dateLabel: 'Tue, Feb 23, 2027',
    dateLabelEs: 'Mar, 23 de feb de 2027',
    matchup: 'CSD Girls Playoff Semifinals (#1 vs #4 & #2 vs #3)',
    matchupEs: 'Semifinales Playoffs Femenil CSD (#1 vs #4 y #2 vs #3)',
    boysTipoff: '4:30 / 5:30 PM',
    gameSlotNote: 'Top 4 teams qualify',
    gameSlotNoteEs: 'Clasifican los 4 mejores equipos',
    venueBadge: 'POSTSEASON SEMIFINALS',
    venueBadgeEs: 'SEMIFINALES POSTEMPORADA',
    venueName: 'Higher Seed’s Campus',
    address: '3501 E. Osborn Rd., Phoenix, AZ 85018',
    filterGroup: 'post',
    scoreboardRole: 'Hosted by #1 and #2 Seeds',
    scoreboardRoleEs: 'Sede de los sembrados #1 y #2',
    note: 'Venue tip if a playoff is at Iron Mountain Academy (2013 N. 36th St., Phoenix, AZ 85008): enter through the 37th St. gate heading west.',
    noteEs: 'Aviso si un playoff es en Iron Mountain Academy (2013 N. 36th St., Phoenix, AZ 85008): entra por la puerta de 37th St. hacia el oeste.',
  },
  {
    id: 'gp2',
    gameOrder: 'Postseason 2',
    gameOrderEs: 'Postemporada 2',
    isoDate: '2027-02-25',
    startIso: '2027-02-25T16:30:00-07:00',
    durationMins: 60,
    dateLabel: 'Thu, Feb 25, 2027',
    dateLabelEs: 'Jue, 25 de feb de 2027',
    matchup: 'CSD Girls Championship Game',
    matchupEs: 'Juego de Campeonato Femenil CSD',
    boysTipoff: '4:30 / 5:30 PM',
    gameSlotNote: 'Semifinal winners',
    gameSlotNoteEs: 'Ganadores de semifinales',
    venueBadge: 'CSD CHAMPIONSHIP',
    venueBadgeEs: 'CAMPEONATO CSD',
    venueName: 'CSD District Host Gym TBD',
    address: '3501 E. Osborn Rd., Phoenix, AZ 85018',
    filterGroup: 'post',
    scoreboardRole: 'District Championship',
    scoreboardRoleEs: 'Campeonato del Distrito',
  },
];

export function buildResolvedGirlsSchedule(
  game1Date: Game1DateOption,
  game1Confirmed: boolean,
  scores: Record<string, GameScore> = {}
): ScheduleGame[] {
  return GIRLS_BASE_SCHEDULE.map((g) => {
    const score = scores[g.id];
    const baseWithScore: ScheduleGame = {
      ...g,
      mvScore: score?.mvScore,
      oppScore: score?.oppScore,
    };
    if (g.id !== 'gg1') return baseWithScore;
    const isJan7 = game1Date === '2027-01-07';
    const star = game1Confirmed ? '' : '*';
    return {
      ...baseWithScore,
      isoDate: game1Date,
      startIso: `${game1Date}T16:30:00-07:00`,
      dateLabel: isJan7 ? `Thu, Jan 7, 2027${star}` : `Tue, Jan 5, 2027${star}`,
      dateLabelEs: isJan7 ? `Jue, 7 de ene de 2027${star}` : `Mar, 5 de ene de 2027${star}`,
      isGame1Pending: !game1Confirmed,
      note: game1Confirmed
        ? `Opening Night — Official date confirmed (${isJan7 ? 'Thu, Jan 7, 2027' : 'Tue, Jan 5, 2027'}).`
        : 'Date pending final AD confirmation: Jan 5 vs. Jan 7.',
      noteEs: game1Confirmed
        ? `Noche Inaugural — Fecha oficial confirmada (${isJan7 ? 'Jue, 7 de ene de 2027' : 'Mar, 5 de ene de 2027'}).`
        : 'Fecha pendiente de confirmación final del AD: 5 ene vs. 7 ene.',
    };
  });
}

export const OFFICIAL_SCHEDULE = BASE_SCHEDULE;

export const DISTRICT_VENUES: VenueDirectoryEntry[] = [
  {
    id: 'mv',
    name: 'Monte Vista Elementary Gym',
    roleEn: 'Hosts 6 of our 8 regular-season games (MV Home + Machan & Loma Linda)',
    roleEs: 'Sede de 6 de nuestros 8 juegos de temporada regular (Local MV + Machan y Loma Linda)',
    address: '3501 E. Osborn Rd., Phoenix, AZ 85018',
  },
  {
    id: 'bpa',
    name: 'Biltmore Preparatory Academy',
    roleEn: 'True Road Trip #1 — Tue, Jan 26, 2027 (Boys 4:30 PM)',
    roleEs: 'Viaje Fuera #1 — Mar, 26 de enero de 2027 (Varonil 4:30 PM)',
    address: '4601 N. 34th St., Phoenix, AZ 85018',
  },
  {
    id: 'tca',
    name: 'The Creighton Academy (TCA)',
    roleEn: 'True Road Trip #2 vs. Excelencia — Thu, Jan 28, 2027 (Boys 5:30 PM)',
    roleEs: 'Viaje Fuera #2 vs. Excelencia — Jue, 28 de enero de 2027 (Varonil 5:30 PM)',
    address: '2802 E. McDowell Rd., Phoenix, AZ 85008',
  },
  {
    id: 'ima',
    name: 'Iron Mountain Academy',
    roleEn: 'Potential Playoff Venue (Home of IMA & Gateway)',
    roleEs: 'Posible Sede de Playoffs (Casa de IMA y Gateway)',
    address: '2013 N. 36th St., Phoenix, AZ 85008',
    gateTipEn: 'Gate Entry Tip: Enter through the 37th St. gate heading west to reach the gym.',
    gateTipEs: 'Aviso de Entrada: Entra por la puerta de 37th St. caminando hacia el oeste para llegar al gimnasio.',
  },
  {
    id: 'chhs',
    name: 'Carl Hayden High School',
    roleEn: '2-Day iDAC Boys Tournament Venue (2027 Dates TBD)',
    roleEs: 'Sede del Torneo Varonil iDAC de 2 Días (Fechas 2027 por confirmar)',
    address: '3333 W. Roosevelt St., Phoenix, AZ 85009',
  },
];

export const UNIT_POSITIONS: UnitPosition[] = [
  {
    num: '1',
    roleKey: 'PG',
    title: 'Point Guard (PG)',
    titleEs: 'Base (PG)',
    offense:
      'Floor general: brings the ball up calmly vs. pressure, calls the set, gets teammates into spacing, and protects the rock (2:1 assist-to-turnover target).',
    offenseEs:
      'Líder en cancha: sube el balón con calma contra la presión, canta la jugada, organiza el espacio y cuida el balón (meta 2:1 asistencias/pérdidas).',
    defense:
      'Point-of-attack containment: stays chest-to-chest, keeps the ball handler out of the middle, and leads transition safety.',
    defenseEs:
      'Contención inicial: se mantiene pecho con pecho, niega el centro al driblador y lidera el balance defensivo.',
    zoneDefense:
      'Top-Left / Top-Right guard in 2-3 Zone: guards top of the key and wing three, slides with the pass, and sprints back on long rebounds.',
    zoneDefenseEs:
      'Guardia superior en Zona 2-3: cubre el tope de la llave y el ala, desliza con el pase y sale rápido al rebote largo.',
    callout: '"EYES UP! SET THE FLOOR!"',
    calloutEs: '"¡VISTA ARRIBA! ¡ACOMODEN LA CANCHA!"',
    courtX: 160,
    courtY: 168,
  },
  {
    num: '2',
    roleKey: 'SG',
    title: 'Shooting Guard (SG)',
    titleEs: 'Escolta (SG)',
    offense:
      'Perimeter spacer and secondary ball-handler: sprints to the wing/corner, shoots feet-set catch-and-shoot jumpers, and attacks closeouts.',
    offenseEs:
      'Tirador perimetral y segundo manejador: corre al ala/esquina, tira con pies listos al recibir y ataca los cierres defensivos.',
    defense:
      'Denies wing reversals, sprints out to shooters with high hands (chop feet on closeouts), and chases down long rebounds.',
    defenseEs:
      'Niega pases de inversión al ala, sale a puntear tiros con manos arriba (pasos cortos) y persigue rebotes largos.',
    zoneDefense:
      'Top guard opposite PG in 2-3 Zone: covers high-post flash when ball is on the opposite wing and closes out to the ball-side wing.',
    zoneDefenseEs:
      'Guardia superior opuesto al PG en Zona 2-3: tapa el poste alto cuando el balón está en el ala contraria y cierra al ala del balón.',
    callout: '"WING READY! ONE MORE!"',
    calloutEs: '"¡ALA LISTA! ¡UNO MÁS!"',
    courtX: 54,
    courtY: 122,
  },
  {
    num: '3',
    roleKey: 'SF',
    title: 'Small Forward (SF)',
    titleEs: 'Alero (SF)',
    offense:
      'Versatile slasher & connector: makes backdoor cuts, crashes the offensive glass from the weak side, and fills open wing or corner spots.',
    offenseEs:
      'Atacante versátil y conector: hace cortes por puerta trasera, ataca el rebote ofensivo desde el lado débil y llena espacios en ala o esquina.',
    defense:
      'Guards versatile wings, jumps to the ball in help-side position ("ball-you-man"), and locks down weak-side box-outs.',
    defenseEs:
      'Marca alas versátiles, salta al lado de ayuda ("balón-tú-marca") y asegura bloqueos de rebote en el lado débil.',
    zoneDefense:
      'Bottom Wing of 2-3 Zone: protects the short corner & baseline three, bumps cutters entering the paint, and helps on low-post seals.',
    zoneDefenseEs:
      'Ala baja en Zona 2-3: protege la esquina corta y el triple de esquina, frena cortadores y ayuda en el poste bajo.',
    callout: '"HELP SIDE! CUTTER!"',
    calloutEs: '"¡AYUDA! ¡CORTADOR!"',
    courtX: 266,
    courtY: 122,
  },
  {
    num: '4',
    roleKey: 'PF',
    title: 'Power Forward (PF)',
    titleEs: 'Ala-Pívot (PF)',
    offense:
      'Physical interior-perimeter hybrid: sets solid stationary screens, flashes to the high post/elbow against zones, and finishes off two feet.',
    offenseEs:
      'Híbrido físico interior-perímetro: pone pantallas firmes sin moverse, corta al poste alto/codo contra zonas y define con dos pies.',
    defense:
      'Protects the weak-side block, rotates as primary rim-helper on drives, and wins tough contact box-outs.',
    defenseEs:
      'Protege el bloque del lado débil, rota como primera ayuda en penetraciones y gana bloqueos de rebote con contacto.',
    zoneDefense:
      'Bottom Forward of 2-3 Zone: guards baseline corner on ball side, drops immediately to front the low block when ball swings opposite.',
    zoneDefenseEs:
      'Delantero bajo en Zona 2-3: cubre la esquina del lado del balón y baja de inmediato a proteger el poste bajo cuando cambia el lado.',
    callout: '"SCREEN! BOX OUT!"',
    calloutEs: '"¡PANTALLA! ¡BLOQUEA REBOTE!"',
    courtX: 52,
    courtY: 50,
  },
  {
    num: '5',
    roleKey: 'C',
    title: 'Center (C)',
    titleEs: 'Pívot (C)',
    offense:
      'Paint anchor: establishes deep low-post seals, sets wide ball/away screens, rim-runs in transition, and secures put-back points.',
    offenseEs:
      'Ancla de la pintura: gana posición profunda en el poste bajo, pone pantallas amplias, corre al aro en transición y logra segundas oportunidades.',
    defense:
      'Defensive quarterback: calls out every screen and cutter loudly, contests vertically with straight arms ("wall up!"), and secures two-hand rebounds + quick outlet.',
    defenseEs:
      'Mariscal defensivo: avisa cada pantalla y corte con voz fuerte, defiende vertical con brazos rectos ("¡pared!") y asegura rebotes con dos manos + pase de salida.',
    zoneDefense:
      'Middle Anchor of 2-3 Zone: owns the paint, fronts/matches any post entry, directs all four teammates, and cleans every defensive board.',
    zoneDefenseEs:
      'Ancla central de Zona 2-3: dueño de la pintura, controla entradas al poste, dirige a sus 4 compañeros y limpia cada rebote defensivo.',
    callout: '"WALL UP! OUTLET!"',
    calloutEs: '"¡PARED VERTICAL! ¡SALIDA!"',
    courtX: 268,
    courtY: 50,
  },
];

export const TRADITIONAL_GAME_SYSTEMS: TraditionalGameSystem[] = [
  {
    id: 'motion',
    titleEn: 'Motion Offense Spacing (Pass & Cut / Screen Away)',
    titleEs: 'Ofensiva de Movimiento (Pasa y Corta / Pantalla al Lado Contrario)',
    badgeEn: 'Half-Court Offense',
    badgeEs: 'Ofensiva Media Cancha',
    taglineEn: '5 spots spaced 15+ feet apart — never stand still after passing.',
    taglineEs: '5 espacios separados por 4.5+ metros — nunca te quedes quieto tras pasar.',
    stepsEn: [
      'PG enters pass to SG or SF on the wing with crisp two-hand chest/bounce pass.',
      'Passer immediately executes a hard basket cut (front-cut or back-cut) looking for the give-and-go.',
      'Weak-side players set an away screen (PF/C screens for opposite wing) and fill every open perimeter spot.',
      'Read the defense: attack open driving lane off two feet, or kick to the open shooter ("One More!").',
    ],
    stepsEs: [
      'El Base (PG) pasa al Escolta (SG) o Alero (SF) en el ala con pase firme de pecho o picado.',
      'Quien pasa corta de inmediato hacia el aro buscando devolución (pasa y corta).',
      'El lado débil pone una pantalla sin balón (PF/C bloquea para el ala contraria) y rellena los espacios abiertos.',
      'Lee la defensa: ataca el carril libre frenando en dos pies, o saca pase al tirador libre ("¡Uno más!").',
    ],
    keyCueEn: 'Rule of Thumb: Pass → Cut → Fill. Zero standing or clustering!',
    keyCueEs: 'Regla clave: Pasa → Corta → Rellena. ¡Cero amontonamientos!',
  },
  {
    id: 'press-break',
    titleEn: 'Full-Court Press Break (1-4 & 2-1-2 Alignment)',
    titleEs: 'Rompe-Presión Cancha Completa (Formación 1-4 y 2-1-2)',
    badgeEn: 'Anti-Press System',
    badgeEs: 'Contra Presión',
    taglineEn: 'Beat traps with crisp passes to the middle — never dribble into corners.',
    taglineEs: 'Rompe trampas con pases firmes al centro — nunca botes hacia las esquinas.',
    stepsEn: [
      'C or PF inbounds immediately (gets feet behind baseline fast); PG & SG flash to free-throw line elbows (1-4 / 2-1-2).',
      'SF flashes to the middle of the floor ("Middle is King!") as the primary release valve.',
      'Catch, pivot to face the whole court, and pass ahead over the trap — avoid sideline dribbles.',
      'Once across half-court, immediately convert 3-on-2 / 2-on-1 or pull out to set Motion Offense.',
    ],
    stepsEs: [
      'C o PF saca rápido desde el fondo; PG y SG se muestran a los codos de tiros libres (1-4 / 2-1-2).',
      'SF corta al centro de la cancha ("¡El centro manda!") como válvula principal de pase.',
      'Recibe, pivotea mirando toda la cancha y pasa por encima de la trampa — evita botar contra la banda.',
      'Al cruzar media cancha, aprovecha ventaja 3 vs 2 / 2 vs 1 o frena para acomodar la ofensiva.',
    ],
    keyCueEn: 'Stay out of the "Coffin Corners" along the sidelines & keep your eyes up.',
    keyCueEs: 'Evita las esquinas trampa junto a la banda y mantén siempre la vista arriba.',
  },
  {
    id: 'blob',
    titleEn: 'Baseline Out-of-Bounds (BLOB Box Set)',
    titleEs: 'Saque de Línea de Fondo (Formación en Caja BLOB)',
    badgeEn: 'Special Situations',
    badgeEs: 'Situaciones Especiales',
    taglineEn: 'Clean 4-player box alignment for easy layups & safe entries inside 5 seconds.',
    taglineEs: 'Formación limpia en caja para bandejas fáciles y saques seguros en menos de 5 segundos.',
    stepsEn: [
      'Inbounder (SF or PG) slaps the ball to trigger movement; 4 teammates align on both low blocks and both elbows.',
      'Option 1 (Rim Layup): PF sets a cross-screen for C diving straight across the lane to the rim.',
      'Option 2 (Corner Shot): SG curls off PF’s screen to the ball-side short corner for an open jumper.',
      'Option 3 (Safety Valve): PG pops cleanly back above the 3-point arc so we never take a 5-second violation.',
    ],
    stepsEs: [
      'Quien saca (SF o PG) golpea el balón para activar el movimiento; 4 compañeros forman caja en bloques y codos.',
      'Opción 1 (Bandeja): PF pone pantalla cruzada para que C corte directo al aro.',
      'Opción 2 (Tiro en Esquina): SG rodea la pantalla de PF hacia la esquina del balón.',
      'Opción 3 (Seguridad): PG sale arriba del arco de 3 puntos para jamás perder por violación de 5 segundos.',
    ],
    keyCueEn: 'Strong screens, crisp target hands, and always protect the safety valve!',
    keyCueEs: '¡Pantallas firmes, manos pidiendo el balón y siempre cubrir la opción de seguridad!',
  },
  {
    id: 'transition',
    titleEn: 'Defensive Transition ("Protect the Paint & Stop Ball")',
    titleEs: 'Transición Defensiva ("Protege la Pintura y Detén el Balón")',
    badgeEn: 'Defense Wins CSD',
    badgeEs: 'La Defensa Gana en CSD',
    taglineEn: 'CSD Tiebreaker #2 is Fewest Points Allowed — zero uncontested layups!',
    taglineEs: 'El Desempate #2 de CSD es Menos Puntos Permitidos — ¡cero bandejas libres!',
    stepsEn: [
      'On every shot or turnover, the deepest guard (PG/SG) sprints immediately back as Safety to protect the rim.',
      'Nearest defender calls "BALL!" loudly and stops the ball-handler before they reach the 3-point line.',
      'Remaining 3 teammates sprint inside the paint first ("Shrink the Floor"), then match out to shooters.',
      'Remember the CSD +10 Lead Rule: at a 10+ point lead, drop straight into half-court defense immediately.',
    ],
    stepsEs: [
      'En cada tiro o pérdida, el guardia más retrasado (PG/SG) corre de inmediato como Seguridad al aro.',
      'El defensor más cercano grita "¡BALÓN!" y frena al manejador antes de llegar a la línea de 3 puntos.',
      'Los otros 3 compañeros corren primero a la pintura ("Cierra el Centro") y luego salen a sus marcas.',
      'Recuerda la regla CSD de +10: con ventaja de 10+ puntos, retrocede de inmediato a defensa de media cancha.',
    ],
    keyCueEn: 'Sprint back inside-out: Rim first → Ball second → Wings third!',
    keyCueEs: 'Regresa de adentro hacia afuera: ¡Primero el aro → Segundo el balón → Tercero las alas!',
  },
];

export const PLAYER_CSD_RULES: PlayerCsdRule[] = [
  {
    num: 1,
    title: '1 Assigned MV Jersey & Official Game Ball (29.5" Boys / 28.5" Girls)',
    titleEs: '1 Uniforme MV Asignado y Balón Oficial (29.5" Varonil / 28.5" Femenil)',
    summary:
      'CSD requires a 4-player minimum on court to avoid forfeit, and every player must wear their own uniquely numbered Monte Vista jersey (zero duplicate numbers or swapping jerseys; Home team wears vests if jersey colors clash). Boys use official 29.5" regulation balls; Girls use 28.5".',
    summaryEs:
      'CSD requiere mínimo 4 jugadores en cancha para no perder por forfeit, y cada jugador debe usar su propia camiseta numerada de Monte Vista (cero números repetidos ni intercambios; el equipo local usa chalecos si chocan colores). Varonil usa balón 29.5"; Femenil usa 28.5".',
    girlsTitle: '1 Assigned MV Jersey & Official 28.5" Girls Game Ball',
    girlsTitleEs: '1 Uniforme MV Asignado y Balón Oficial Femenil 28.5"',
    girlsSummary:
      'Girls games use the official 28.5" women’s basketball verified by referees before tip-off. Every player must wear her own uniquely numbered Monte Vista jersey (4-player minimum on court; zero duplicate numbers or swapping jerseys; Home team wears vests if colors clash).',
    girlsSummaryEs:
      'Los juegos femeniles usan el balón oficial de 28.5" verificado por los árbitros antes del inicio. Cada jugadora debe usar su propia camiseta numerada de Monte Vista (mínimo 4 en cancha; cero números repetidos ni intercambios; el equipo local usa chalecos si los colores chocan).',
  },
  {
    num: 2,
    title: 'Check In Early at the Score Table (Running Clock)',
    titleEs: 'Repórtate Temprano en la Mesa de Anotación (Reloj Corrido)',
    summary:
      'Because each 8-minute quarter runs continuously (stopping only on timeouts, injuries, and the final 2:00 of Q4 if within 10 points), substitutes must check in at the score table early and wait for a dead-ball whistle + referee wave before stepping on the court.',
    summaryEs:
      'Como cada cuarto de 8 minutos es de reloj corrido (solo se detiene en tiempos fuera, lesiones y últimos 2:00 del 4.º cuarto si la diferencia es ≤10), los cambios deben reportarse temprano en la mesa y esperar el silbatazo + señal del árbitro antes de entrar.',
    girlsTitle: 'Check In Early at the Score Table (Running Clock)',
    girlsTitleEs: 'Regístrate Temprano en la Mesa (Reloj Corrido)',
    girlsSummary:
      'Because each 8-minute quarter runs continuously, substitutes must kneel/check in at the score table early and wait for a dead-ball whistle plus the referee’s wave before entering the floor.',
    girlsSummaryEs:
      'Como cada cuarto de 8 minutos es de reloj corrido, las jugadoras de cambio deben reportarse temprano en la mesa de anotación y esperar el silbatazo de bola muerta más la señal del árbitro antes de entrar.',
  },
  {
    num: 3,
    title: '10-Point Full-Court Press Cap',
    titleEs: 'Límite de Presión Cancha Completa (+10 Puntos)',
    summary:
      'Zone and person-to-person defense are legal all game, and full-court pressing is green-lit until we lead by 10+ points—at +10, drop immediately to half-court defense.',
    summaryEs:
      'La defensa de zona y personal son legales todo el partido, y la presión en toda la cancha está permitida hasta tener 10+ puntos de ventaja—al llegar a +10, retrocedemos de inmediato a media cancha.',
  },
  {
    num: 4,
    title: 'Rim-Contact Free Throws',
    titleEs: 'Tiros Libres al Contacto con el Aro',
    summary:
      'Rebounders cannot enter the lane until the shot touches the rim (not on the shooter’s release!). A free throw that misses the rim completely is an immediate dead ball.',
    summaryEs:
      'Las y los reboteadores no pueden entrar a la zona pintada hasta que el balón toque el aro (¡no cuando el tirador suelta el balón!). Un tiro libre que no toca el aro es bola muerta inmediata.',
  },
  {
    num: 5,
    title: '5th-Foul Quarter Bonus & Conduct',
    titleEs: 'Bono a la 5.ª Falta del Cuarto y Conducta',
    summary:
      'No 1-and-1; 2 bonus shots begin on the 5th team foul each quarter (resets quarterly; common fouls 1–4 inbound nearest spot; 3-second key limit). Intentional foul = 2 shots + ball (made baskets count); Flagrant foul = 2 shots + ball + ejection + automatic 1-game suspension.',
    summaryEs:
      'No hay 1-y-1; los 2 tiros de bono empiezan en la 5.ª falta de equipo por cuarto (se reinicia cada cuarto; faltas comunes 1–4 sacan en el punto más cercano; límite de 3 segundos en la llave). Falta intencional = 2 tiros + balón; Falta flagrante = 2 tiros + balón + expulsión + 1 juego de suspensión.',
  },
];

export const GIRLS_MANAGER_ROLES: GirlsManagerRole[] = [
  {
    num: 1,
    title: 'Game Ball & Equipment Lead (28.5")',
    titleEs: 'Líder de Balón Oficial (28.5") y Equipo',
    leadDuty: 'Confirms official 28.5" girls regulation basketballs, warm-up rack, and home contrasting vests are court-ready before tip-off.',
    leadDutyEs: 'Confirma que los balones oficiales femeniles de 28.5", el carrito de calentamiento y los chalecos de local estén listos antes del inicio.',
  },
  {
    num: 2,
    title: 'Scorebook & Clock Table Partner',
    titleEs: 'Apoyo de Mesa: Anotación y Reloj',
    leadDuty: 'Double-checks unique jersey numbers in the official book, tracks quarterly 5-foul bonus marks, and monitors running-clock stoppages in the final 2:00 of Q4.',
    leadDutyEs: 'Verifica números únicos de camiseta en el libro oficial, lleva el conteo de 5 faltas por cuarto y apoya en los últimos 2:00 del 4.º cuarto.',
  },
  {
    num: 3,
    title: 'Bench Hydration & Sweep Captain',
    titleEs: 'Capitana de Hidratación y Limpieza de Banca',
    leadDuty: 'Keeps personal labeled water bottles organized at timeouts and leads the post-game bench and bleacher cleanup sweep.',
    leadDutyEs: 'Mantiene organizadas las botellas de agua marcadas en tiempos fuera y lidera la limpieza de banca y gradas al terminar el juego.',
  },
  {
    num: 4,
    title: 'Substitution & Timeout Spotter',
    titleEs: 'Coordinadora de Cambios y Tiempos Fuera',
    leadDuty: 'Helps players check in early at the score table during running-clock play and tracks our 2 full timeouts per half + three 20-second timeouts.',
    leadDutyEs: 'Ayuda a las jugadoras a reportarse temprano en la mesa con reloj corrido y lleva el conteo de 2 tiempos completos por mitad + tres de 20 segundos.',
  },
  {
    num: 5,
    title: 'Defense & Rebound Hustle Charter',
    titleEs: 'Registro de Defensa y Rebotes',
    leadDuty: 'Charts team rebounds, box-outs, steals, and Opponent Points Allowed to support CSD Playoff Tiebreaker #2.',
    leadDutyEs: 'Registra rebotes de equipo, bloqueos, robos y Puntos Permitidos para apoyar el Desempate #2 de Playoffs CSD.',
  },
  {
    num: 6,
    title: 'Sportsmanship & Visiting Team Host',
    titleEs: 'Anfitriona de Deportividad y Equipo Visitante',
    leadDuty: 'Welcomes visiting CSD squads and referees at Monte Vista Gym, directs teams to benches, and sets positive Blue Devils sideline energy.',
    leadDutyEs: 'Recibe a los equipos visitantes y árbitros en el Gimnasio Monte Vista, indica las bancas y promueve la energía positiva Blue Devils.',
  },
];

export const COURT_BRIGADE_ROLES: BrigadeRole[] = [
  {
    num: 1,
    title: 'Scorebook & Clock Operator',
    titleEs: 'Operador de Libro Oficial y Reloj',
    category: 'analytics',
    leadDuty: 'Tracks quarter clock, 5th-foul quarterly bonus marks, timeouts, and final 2:00 stop-clock rules with calm accuracy.',
    leadDutyEs: 'Lleva el reloj por cuarto, el bono de 5 faltas, tiempos fuera y las reglas de los últimos 2:00 con precisión.',
    crossoverDuty: 'Verifies unique jersey numbers with referees and opposing book before tip-off.',
    crossoverDutyEs: 'Verifica números únicos de camiseta con árbitros y la mesa visitante antes del inicio.',
  },
  {
    num: 2,
    title: 'Live Stat Tracker (PTS/REB/AST/STL/BLK/TO)',
    titleEs: 'Estadísticas en Vivo (PTS/REB/AST/ROB/TAP/PER)',
    category: 'analytics',
    leadDuty: 'Charts team rebounds, assists, steals, blocks, turnovers, and Opponent Points Allowed for CSD Tiebreaker #2.',
    leadDutyEs: 'Registra rebotes, asistencias, robos, tapones, pérdidas y Puntos Permitidos para el Desempate #2 CSD.',
    crossoverDuty: 'Delivers halftime hustle highlights to Coach Green & Coach Nair.',
    crossoverDutyEs: 'Entrega resumen de esfuerzo al medio tiempo a los entrenadores Green y Nair.',
  },
  {
    num: 3,
    title: 'Game Film & Framing Operator',
    titleEs: 'Operador de Video y Encuadre',
    category: 'ops',
    leadDuty: 'Captures steady horizontal wide-angle court film showing all 5 players, half-court spacing, and press-break reads.',
    leadDutyEs: 'Graba video horizontal estable y amplio mostrando a los 5 jugadores, espaciado y rompe-presión.',
    crossoverDuty: 'Keeps tripod/iPad charged and captures FERPA-safe team huddle moments.',
    crossoverDutyEs: 'Mantiene el iPad/trípode cargado y captura momentos seguros (FERPA) del equipo.',
  },
  {
    num: 4,
    title: 'Court Equipment Quartermaster',
    titleEs: 'Encargado de Balones y Equipo de Cancha',
    category: 'ops',
    leadDuty: 'Manages 29.5" regulation boys game balls, warm-up ball rack, cones, contrasting vests, and gym gear readiness.',
    leadDutyEs: 'Administra los balones oficiales 29.5", carrito, conos, chalecos y equipo listo antes del inicio.',
    crossoverDuty: 'Leads crisp 3:55 PM equipment pack-up so every athlete makes the 4:00 PM bus/pick-up.',
    crossoverDutyEs: 'Coordina recoger todo a las 3:55 PM para la salida puntual de las 4:00 PM.',
  },
  {
    num: 5,
    title: 'Hydration & Bench Sweep Chief',
    titleEs: 'Jefe de Hidratación y Limpieza de Banca',
    category: 'ops',
    leadDuty: 'Organizes labeled personal water bottles for instant timeout access and keeps towels/bench area safe and dry.',
    leadDutyEs: 'Organiza botellas personales marcadas para tiempos fuera y mantiene la banca seca y segura.',
    crossoverDuty: 'Leads mandatory post-game bench & bleacher cleanup sweep representing Blue Devils pride.',
    crossoverDutyEs: 'Lidera la limpieza obligatoria de banca y gradas al terminar cada partido.',
  },
  {
    num: 6,
    title: 'Practice Clock & Drill Expediter',
    titleEs: 'Cronómetro y Coordinador de Ejercicios',
    category: 'court',
    leadDuty: 'Runs the 3:00–3:55 PM station timer, rebounds during shooting drills, and passes crisp feeds to keep reps high.',
    leadDutyEs: 'Lleva el cronómetro de estaciones (3:00–3:55 PM), rebotea en tiros y da pases precisos.',
    crossoverDuty: 'Helps reset scrimmage cones and announces the 3:55 PM wrap-up cue.',
    crossoverDutyEs: 'Acomoda conos de práctica y anuncia el cierre a las 3:55 PM.',
  },
  {
    num: 7,
    title: 'Bench Leadership & Timeout Huddle Lead',
    titleEs: 'Líder de Banca y Energía en Tiempos Fuera',
    category: 'court',
    leadDuty: 'Arranges timeout chairs, greets subbing players with high-fives, tracks team fouls aloud, and keeps bench energy loud and positive.',
    leadDutyEs: 'Acomoda sillas de tiempo fuera, recibe cambios con choque de manos y mantiene energía positiva en banca.',
    crossoverDuty: 'Welcomes visiting teams & referees at Monte Vista Gym with first-class sportsmanship.',
    crossoverDutyEs: 'Recibe a equipos visitantes y árbitros en Monte Vista con deportividad ejemplar.',
  },
];

export const COACH_HOSTING_CHECKLIST: CoachChecklistItem[] = [
  {
    id: 'gatekeepers',
    label: 'Preseason gatekeepers verified on file',
    detail: 'Concussion training (CDC Heads Up / Vector) + signed CSD MTBI Acknowledgement + family rules posted.',
  },
  {
    id: 'attendance',
    label: 'Afternoon attendance & health-office check completed before 3:00 PM',
    detail: 'Half-day attendance verified for every player; zero sick-sent-home students dressed.',
  },
  {
    id: 'rulebook',
    label: 'Printed copy of CSD Athletics Rule Book placed at the score table',
    detail: 'Mandatory for Home team (Revised August 2026 edition).',
  },
  {
    id: 'gameball',
    label: 'Men’s official 29.5" regulation game ball placed at table',
    detail: 'Swap out 28.5" girls’ ball after 4:30 PM girls games — referees must verify before tip-off.',
  },
  {
    id: 'tablegear',
    label: 'Scoreboard, clock, arrow, vests & scorebook pre-filled',
    detail: 'All unique player jersey numbers entered (NFHS 0–5 digits preferred; zero duplicates or swapping).',
  },
];

/* ============================================================================
   GLOBAL SHELL, NAV, SCHEDULE & FOOTER BILINGUAL COPY
   ============================================================================ */
export const SHELL_COPY = {
  en: {
    brandSub: 'mvteam.win · Boys Basketball (6–8)',
    skipToContent: 'Skip to main content',
    tabs: {
      today: { label: 'Today & Schedule', short: 'Schedule' },
      slides: { label: 'Parent Slides', short: 'Slides' },
      cards: { label: 'Player Cards', short: 'Cards' },
      tools: { label: 'Player Tools', short: 'Tools' },
      players: { label: 'Playbook & Ops', short: 'Playbook' },
      parents: { label: 'Parent Form', short: 'Form' },
      'coach-tools': { label: 'Coach Tools', short: 'Slips' },
      coach: { label: 'Coach Toolkit', short: 'Coach' },
    },
    footerPrintEligibility: 'Print Eligibility Form',
    footerPrintFamilyRules: 'Print Family Rules Guide',
    footerPrintIntake: 'Print Parent Intake Form',
    today: {
      phoenixTime: 'Phoenix Time (MST)',
      boysHeadCoach: 'Boys Co-Coaches',
      homeCampusGirls: 'Home Campus & Girls Program',
      girlsCoachLabel: 'Girls Coach:',
      textBtn: 'Text',
      mvGymMap: 'Monte Vista Gym Map',
      parentRulesBtn: 'Parent Intake / Rules',
      gameDayBadge: 'GAME DAY TODAY',
      preseasonBadge: 'Preseason Window (Dec 3 – Jan 4)',
      nextGameBadge: 'Next Scheduled Game',
      untilTipoff: 'until tip-off',
      preseasonFocusTitle: 'Preseason Focus:',
      preseasonFocusBody:
        'Building conditioning, traditional 5-position basketball spacing, Ops Crew game-day readiness, and Room C105 weekly eligibility. Mon, Jan 4, 2027 is our first day back from winter break (practice only — no games).',
      boysTipoffLabel: 'Boys Tip-Off:',
      todayStatusLabel: 'Today’s Practice & Bus Status',
      monFriShort: 'Mon/Tue/Thu/Fri:',
      monFriDetail: '2:38 PM dismissal → 3:00–3:55 PM practice → 4:00 PM Bus / Pick-Up.',
      wedShort: 'Wednesdays:',
      wedDetail: 'NO practice, NO 4:00 PM activity bus, NO after-school tutoring.',
      homeAdvTitle: '6 of 8 Regular-Season Games Are Played Inside Monte Vista’s Gym!',
      homeAdvBody:
        'In addition to our 4 official home games, Machan (Tue, Jan 19) and Loma Linda (Mon, Feb 22) play at Monte Vista (MV is listed as the Visiting team on the scoreboard). We have only 2 true road trips all regular season (Biltmore Prep 1/26 & Excelencia @ TCA 1/28).',
      weeklyEligBtn: 'Playbook & Eligibility',
      standingsTitle: '2026–27 Season Record & CSD Standings',
      overallRecord: 'Overall Record (W–L–T)',
      csdPoints: 'CSD League Points',
      csdPointsFormula: 'Win = 3 · Tie = 1 · Loss = 0',
      pointsAllowed: 'Points Allowed',
      perGame: 'per game',
      tiebreakerBadge: 'CSD Playoff Tiebreaker #2 · Defense Wins Tiebreakers',
      scheduleTitle: '2026–27 Official Boys Basketball Schedule',
      scheduleSub: '1st Game Tip-Off = 4:30 PM · 2nd Game Tip-Off = 5:30 PM · Tap any address for Google Maps.',
      addCalendarBtn: 'Add Schedule to Phone Calendar (.ics)',
      calendarFallbackLink: 'Iframe download blocked? Copy dates',
      filters: {
        all: 'All Games (11)',
        mv: 'At Monte Vista Gym (6)',
        road: 'True Road Trips (2)',
        post: 'Postseason (3)',
      },
      nextUpPill: 'Next Up',
      pendingGame1Pill: 'Date pending final AD confirmation: Jan 5 vs. Jan 7',
      googleMapsBtn: 'Google Maps',
      copyAddrBtn: 'Copy Address',
      copiedBtn: 'Copied!',
      finalLabel: 'Final',
      winLetter: 'W',
      lossLetter: 'L',
      tieLetter: 'T',
      highlightsTitle: 'Practice & Season Highlights',
      highlightsSub: 'FERPA-safe wide-angle court spacing, drill setups, and team moments hosted via Google Drive.',
      openFolderBtn: 'Open Shared Practice Photos Folder',
      unlockFamilyLabel: 'Family PIN Unlock',
      unlockFamilyPlaceholder: '4-digit PIN',
      unlockFamilyBtn: 'Unlock Team Photos',
      lockFamilyBtn: 'Hide Family Photos',
      familyUnlockedBadge: 'Family Photos Unlocked',
      publicEmpty:
        'No highlight photos posted yet — Co-Coaches Green & Nair can upload practice & game shots from Coach Toolkit.',
      liveAlertLabel: 'Live Team Alert',
      dismissAlert: 'Dismiss alert',
    },
  },
  es: {
    brandSub: 'mvteam.win · Básquetbol Varonil (6–8)',
    skipToContent: 'Ir al contenido principal',
    tabs: {
      today: { label: 'Hoy y Calendario', short: 'Juegos' },
      slides: { label: 'Presentación', short: 'Slides' },
      cards: { label: 'Tarjetas', short: 'Tarjetas' },
      tools: { label: 'Herramientas', short: 'Tools' },
      players: { label: 'Jugadas y Ops', short: 'Jugadas' },
      parents: { label: 'Formulario', short: 'Forma' },
      'coach-tools': { label: 'Herram. Coach', short: 'Boletas' },
      coach: { label: 'Panel del Coach', short: 'Coach' },
    },
    footerPrintEligibility: 'Imprimir Hoja de Elegibilidad',
    footerPrintFamilyRules: 'Imprimir Guía Familiar CSD',
    footerPrintIntake: 'Imprimir Formulario para Padres',
    today: {
      phoenixTime: 'Hora de Phoenix (MST)',
      boysHeadCoach: 'Co-Entrenadores Varonil',
      homeCampusGirls: 'Gimnasio Local y Equipo Femenil',
      girlsCoachLabel: 'Entrenadora Femenil:',
      textBtn: 'Texto',
      mvGymMap: 'Mapa del Gimnasio MV',
      parentRulesBtn: 'Formulario / Reglas',
      gameDayBadge: 'DÍA DE JUEGO HOY',
      preseasonBadge: 'Pretemporada (3 dic – 4 ene)',
      nextGameBadge: 'Próximo Juego Programado',
      untilTipoff: 'para el inicio',
      preseasonFocusTitle: 'Enfoque de Pretemporada:',
      preseasonFocusBody:
        'Acondicionamiento, básquetbol tradicional de 5 posiciones, preparación del Equipo de Operaciones y elegibilidad semanal del Salón C105. El lun 4 de ene de 2027 es el regreso de vacaciones (solo práctica, sin juegos).',
      boysTipoffLabel: 'Inicio Varonil:',
      todayStatusLabel: 'Estado de Práctica y Camión de Hoy',
      monFriShort: 'Lun/Mar/Jue/Vie:',
      monFriDetail: 'Salida 2:38 PM → Práctica 3:00–3:55 PM → Camión / Recogida 4:00 PM.',
      wedShort: 'Miércoles:',
      wedDetail: 'NO hay práctica, NO hay camión escolar de 4:00 PM y NO hay tutoría.',
      homeAdvTitle: '¡6 de los 8 Juegos de Temporada Regular Se Juegan en Monte Vista!',
      homeAdvBody:
        'Además de nuestros 4 juegos de local, Machan (mar 19 ene) y Loma Linda (lun 22 feb) se juegan aquí en el gimnasio de Monte Vista (MV figura como Visitante en el marcador). Solo hay 2 viajes fuera en toda la temporada (Biltmore Prep 26 ene y Excelencia en TCA 28 ene).',
      weeklyEligBtn: 'Jugadas y Elegibilidad',
      standingsTitle: 'Récord 2026–27 y Posiciones CSD',
      overallRecord: 'Récord General (G–P–E)',
      csdPoints: 'Puntos de Liga CSD',
      csdPointsFormula: 'Victoria = 3 · Empate = 1 · Derrota = 0',
      pointsAllowed: 'Puntos Permitidos',
      perGame: 'por juego',
      tiebreakerBadge: 'Desempate Playoffs CSD #2 · La Defensa Gana Desempates',
      scheduleTitle: 'Calendario Oficial Varonil 2026–27',
      scheduleSub: '1.er Juego = 4:30 PM · 2.º Juego = 5:30 PM · Toca cualquier dirección para abrir Google Maps.',
      addCalendarBtn: 'Agregar Calendario al Teléfono (.ics)',
      calendarFallbackLink: '¿Descarga bloqueada? Copiar fechas',
      filters: {
        all: 'Todos los Juegos (11)',
        mv: 'En Monte Vista (6)',
        road: 'Viajes Fuera (2)',
        post: 'Postemporada (3)',
      },
      nextUpPill: 'Siguiente',
      pendingGame1Pill: 'Fecha pendiente de confirmación AD: 5 ene vs. 7 ene',
      googleMapsBtn: 'Google Maps',
      copyAddrBtn: 'Copiar Dirección',
      copiedBtn: '¡Copiada!',
      finalLabel: 'Final',
      winLetter: 'G',
      lossLetter: 'P',
      tieLetter: 'E',
      highlightsTitle: 'Galería de Prácticas y Temporada',
      highlightsSub: 'Fotos seguras (FERPA) de cancha, ejercicios y marcadores alojadas en Google Drive.',
      openFolderBtn: 'Abrir Carpeta Compartida de Fotos',
      unlockFamilyLabel: 'PIN Familiar',
      unlockFamilyPlaceholder: 'PIN de 4 dígitos',
      unlockFamilyBtn: 'Desbloquear Fotos del Equipo',
      lockFamilyBtn: 'Ocultar Fotos Familiares',
      familyUnlockedBadge: 'Fotos Familiares Desbloqueadas',
      publicEmpty:
        'Aún no hay fotos publicadas — los Co-Entrenadores Green y Nair pueden subir fotos desde el Panel del Coach.',
      liveAlertLabel: 'Aviso en Vivo del Equipo',
      dismissAlert: 'Cerrar aviso',
    },
  },
} as const;

/* ============================================================================
   BILINGUAL PARENTS & FAMILIES CONTENT (English & Natural Arizona/Mexican Spanish)
   ============================================================================ */
export const PARENTS_COPY = {
  en: {
    pageTitle: 'Parents & Families Hub',
    pageSub: 'Parent intake & dismissal form, daily pick-up times, August 2026 CSD rules, gym maps, and direct Co-Coach contact.',
    printRulesBtn: 'Print 1-Page CSD Family Rules Guide',
    practiceHeading: 'Daily Practice & Prompt 4:00 PM Pick-Up Rules',
    regDaysTitle: 'Monday · Tuesday · Thursday · Friday',
    regDaysBody:
      'School dismissal at 2:38 PM → Practice runs 3:00–3:55 PM → 4:00 PM Activity Bus departs sharply OR prompt 4:00 PM Parent Pick-Up at Monte Vista.',
    wedTitle: 'Wednesdays: NO Practice, NO Activity Bus, NO After-School Tutoring',
    wedBody:
      'Wednesdays are early-release teacher training days. There is NO basketball practice, NO 4:00 PM activity bus, and NO after-school tutoring. All athletes go straight home at dismissal.',
    csdBriefingTitle: 'Official CSD Preseason Rules Briefing (Revised August 2026 Rule Book)',
    attTitle: 'Half-Day School Attendance & Sick Rule',
    attBody:
      'Students must attend school for at least a half day to practice or play that afternoon. Any athlete sent home sick is automatically ineligible for activities that day.',
    clockTitle: 'Game Clock, Overtime & Standings',
    clockBody:
      'Four 8-minute running quarters (5-minute halftime). Clock stops only for timeouts, injuries, and all dead balls in the last 2:00 of the 4th quarter if the score is within 10 points. 3-minute Overtime runs only if schedule time permits (otherwise regular-season games stand as a tie). Standings: Win = 3 pts, Tie = 1 pt, Loss = 0 pts (Tiebreakers: 1. Head-to-Head, 2. Fewest Points Allowed).',
    conductTitle: 'Spectator Conduct, Technicals & Parent Concern Policy',
    conductBody:
      'Coaches are responsible for player, family, and spectator conduct. Technical fouls = 1 shot; two technical fouls on a player or coach = automatic ejection + next-game suspension (repeat = league expulsion). Parents may never confront referees or score-table staff—in-game issues go Player → Coach → Official/Admin, and parent concerns must be filed through the Monte Vista school office.',
    checklistTitle: 'Game-Day Family Checklist',
    check1: 'Send a labeled, filled water bottle every day (players bring their own water; no shared water at venues).',
    check2: 'Help clean up bench and bleacher trash after every game to represent Blue Devils pride.',
    check3: 'Review and sign your student’s Weekly Room C105 Eligibility Form each week (C or above in all classes + satisfactory behavior).',
    check4: 'Use the Parent Text Line (619-807-3603) or email cjgreen@creightonschools.org / dnair@creightonschools.org ahead of time for any family schedule or ride updates.',
    venuesTitle: 'Creighton District Gym Maps & Addresses',
    venuesSub: 'One-tap Google Maps navigation or copy address for all 2026–27 venues.',
    openMaps: 'Google Maps',
    copyAddr: 'Copy Address',
    copiedAddr: 'Copied!',
    contactTitle: 'Quick Parent Contact — Boys Co-Coaches',
    contactSub:
      'Co-Coach Mr. Cameron Green (Room C105 · cjgreen@creightonschools.org · Text 619-807-3603) & Co-Coach Mr. Dhruv Nair (dnair@creightonschools.org)',
    textCoachBtn: 'Text Coach Green (619-807-3603)',
    emailCoachBtn: 'Email Mr. Green',
    emailCoCoachBtn: 'Email Mr. Nair',
  },
  es: {
    pageTitle: 'Centro para Padres y Familias',
    pageSub: 'Formulario de registro y salida, horarios de recogida, reglas oficiales CSD (agosto 2026), mapas y contacto directo.',
    printRulesBtn: 'Imprimir Guía Familiar CSD (1 Página)',
    practiceHeading: 'Práctica Diaria y Reglas de Recogida Puntual a las 4:00 PM',
    regDaysTitle: 'Lunes · Martes · Jueves · Viernes',
    regDaysBody:
      'Salida escolar a las 2:38 PM → Práctica de 3:00 a 3:55 PM → Camión escolar de actividades sale puntual a las 4:00 PM O recogida familiar puntual a las 4:00 PM en Monte Vista.',
    wedTitle: 'Miércoles: NO Hay Práctica, NO Hay Camión Escolar y NO Hay Tutoría',
    wedBody:
      'Los miércoles son de salida temprana por capacitación de maestros. NO hay práctica de básquetbol, NO hay camión de las 4:00 PM y NO hay tutoría después de clases. Todos los atletas regresan a casa a la hora de salida.',
    csdBriefingTitle: 'Resumen Oficial de Reglas CSD (Manual Revisado Agosto 2026)',
    attTitle: 'Regla de Asistencia de Medio Día y Enfermedad',
    attBody:
      'Los estudiantes deben asistir a la escuela al menos medio día para poder practicar o jugar esa tarde. Cualquier atleta enviado a casa por enfermedad queda automáticamente inelegible para actividades ese día.',
    clockTitle: 'Reloj de Juego, Tiempo Extra y Posiciones',
    clockBody:
      'Cuatro cuartos de 8 minutos de reloj corrido (5 minutos de medio tiempo). El reloj solo se detiene por tiempos fuera, lesiones y en todas las bolas muertas durante los últimos 2:00 del 4.º cuarto si la diferencia es de 10 puntos o menos. Se juega Tiempo Extra de 3 minutos solo si el horario lo permite (de lo contrario el juego regular termina en empate). Puntos: Victoria = 3 pts, Empate = 1 pt, Derrota = 0 pts (Desempates: 1. Enfrentamiento directo, 2. Menos puntos permitidos).',
    conductTitle: 'Conducta de Espectadores, Faltas Técnicas y Quejas de Padres',
    conductBody:
      'Los entrenadores son responsables de la conducta de jugadores, familias y espectadores. Falta técnica = 1 tiro; dos faltas técnicas a un jugador o entrenador = expulsión automática + suspensión del siguiente juego (reincidencia = expulsión de la liga). Los padres nunca deben confrontar a los árbitros ni al personal de la mesa—los asuntos en cancha siguen Jugador → Entrenador → Árbitro/Directivo, y las inquietudes de padres deben presentarse en la oficina escolar de Monte Vista.',
    checklistTitle: 'Lista Familiar para Día de Juego',
    check1: 'Envía una botella de agua llena y marcada todos los días (cada jugador trae su propia agua; no se proporciona agua compartida).',
    check2: 'Ayuda a recoger la basura de la banca y las gradas al terminar cada juego para representar con orgullo a los Blue Devils.',
    check3: 'Revisa y firma cada semana la Hoja de Elegibilidad del Salón C105 (C o superior en todas las clases y conducta satisfactoria).',
    check4: 'Usa la línea de texto para padres (619-807-3603) o escribe a cjgreen@creightonschools.org / dnair@creightonschools.org con anticipación para avisos de transporte.',
    venuesTitle: 'Mapas y Direcciones de Gimnasios del Distrito Creighton',
    venuesSub: 'Abre Google Maps con un toque o copia la dirección para todas las sedes 2026–27.',
    openMaps: 'Google Maps',
    copyAddr: 'Copiar Dirección',
    copiedAddr: '¡Copiada!',
    contactTitle: 'Contacto Rápido para Padres — Co-Entrenadores Varonil',
    contactSub:
      'Co-Entrenador Sr. Cameron Green (Salón C105 · cjgreen@creightonschools.org · Texto 619-807-3603) y Co-Entrenador Sr. Dhruv Nair (dnair@creightonschools.org)',
    textCoachBtn: 'Enviar Texto al Sr. Green (619-807-3603)',
    emailCoachBtn: 'Correo al Sr. Green',
    emailCoCoachBtn: 'Correo al Sr. Nair',
  },
} as const;
