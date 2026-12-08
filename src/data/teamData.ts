export type Lang = 'en' | 'es';

export type TabId =
  | 'bulletin'
  | 'board'
  | 'schedule'
  | 'eligibility'
  | 'drills'
  | 'home'
  | 'fuel'
  | 'contact';

export interface BilingualText {
  en: string;
  es: string;
}

export interface SquadColor {
  id: 'red' | 'yellow' | 'blue' | 'black' | 'green';
  name: BilingualText;
  unit: BilingualText;
  cssClass: string;
  hexBg: string;
  hexText: string;
}

export interface AnnouncementItem {
  id: string;
  category: 'schedule' | 'eligibility' | 'gear' | 'culture';
  date: BilingualText;
  title: BilingualText;
  body: BilingualText;
}

export interface WeeklyDayItem {
  dayKey: 'mon' | 'tue' | 'wed' | 'thu' | 'fri';
  day: BilingualText;
  time: BilingualText;
  focus: BilingualText;
  hasPractice: boolean;
}

export type GameFilterGroup = 'mv' | 'road' | 'post';

export interface GameScheduleItem {
  id: string;
  isoDate: string;
  /** Exact Phoenix (UTC-07:00 year-round) ISO start timestamp for live countdown hero */
  startIso?: string;
  gameCountLabel?: BilingualText;
  label: BilingualText;
  filterGroup: GameFilterGroup;
  date: BilingualText;
  matchup: BilingualText;
  tipoff: BilingualText;
  orderNote: BilingualText;
  venue: BilingualText;
  address: string;
  badgeNote?: BilingualText;
  afterNote?: BilingualText;
}

export type BoardPostType = 'message' | 'photo' | 'film';
export type BoardPillar = 'conditioning' | 'teamwork' | 'attitude' | 'logistics';

export interface BoardPostItem {
  id: string;
  type: BoardPostType;
  pillar: BoardPillar;
  date: BilingualText;
  author: BilingualText;
  title: BilingualText;
  body: BilingualText;
  /** Paste a Google Drive share link, direct .jpg/.png/.webp/.mp4 URL, or local /media/... path */
  mediaUrl?: string;
  /** Required collective-habit focus note for Game Film clips (zero individual stats) */
  filmStudyNote?: BilingualText;
  /** Optional caption shown under photos or in full-screen lightbox */
  photoCaption?: BilingualText;
  isLiveFeed?: boolean;
}

export interface GymDirectoryItem {
  id: string;
  name: BilingualText;
  hosts: BilingualText;
  address: string;
  gateAlert?: BilingualText;
}

export interface TeamWinMilestone {
  id: string;
  pillarKey: 'conditioning' | 'teamwork' | 'attitude';
  pillar: BilingualText;
  title: BilingualText;
  current: number;
  target: number;
  unit: BilingualText;
  note: BilingualText;
  barColorClass: string;
}

/* ============================================================================
   COACH MR. GREEN'S QUICK-EDIT CONFIGURATION (mvteam.win)
   Update announcements, 2026-27 game dates/scores, gym notes, or Team Wins
   milestones right here — everything on the site updates automatically.
   ============================================================================ */
export const TEAM_DATA = {
  /* OPTIONAL LIVE GOOGLE SHEET FEED (Coach Green Phone Posting Hook)
     Paste a published Google Apps Script / Sheet JSON endpoint URL below to
     prepend live Coach Messages, Drive Photos, and Game Film Clips automatically
     without rebuilding the site. Leave empty ('') to use BOARD_POSTS below. */
  LIVE_BOARD_JSON_URL: '',

  /* Pre-Loaded Team Board, Photos & Game Film Starter Posts (FERPA-Safe: Zero Full Names) */
  BOARD_POSTS: [
    {
      id: 'post-kickoff-msg',
      type: 'message',
      pillar: 'attitude',
      date: { en: 'Season Kickoff · Room C105', es: 'Inicio de Temporada · Salón C105' },
      author: { en: 'Coach Mr. Green', es: 'Entrenador Sr. Green' },
      title: {
        en: 'Welcome to mvteam.win — 40-Strong Blue Devils Standard!',
        es: '¡Bienvenidos a mvteam.win — Estándar Blue Devils 40 Fuertes!',
      },
      body: {
        en: 'Families, Players, and Support Crew: this is our official Team Board & Film hub for the 2026–27 Creighton District season. Every post here celebrates collective habits—2-minute full-sprint shifts, "One More" teamwork passes, loud defensive talk, and spotless benches. Zero individual stats, zero student full names, and 100% Coach-moderated.',
        es: 'Familias, Jugadores y Equipo de Apoyo: este es nuestro Tablero Oficial de Equipo y Video para la temporada 2026–27 del Distrito Creighton. Cada publicación celebra hábitos colectivos—turnos de 2 minutos a máxima velocidad, pases extra "Uno Más", comunicación defensiva fuerte y bancas impecables. Cero estadísticas individuales, cero nombres completos y 100% moderado por el Entrenador.',
      },
    },
    {
      id: 'post-gym-readiness',
      type: 'photo',
      pillar: 'logistics',
      date: { en: 'Practice & Gym Prep', es: 'Preparación de Gimnasio y Práctica' },
      author: { en: 'Pair 3 & Pair 9 Crew Check-In', es: 'Reporte Parejas 3 y 9' },
      title: {
        en: 'Monte Vista Gym Ready for 6 Home-Court Games + 5 Color Squads',
        es: 'Gimnasio Monte Vista Listo para 6 Juegos en Casa + 5 Escuadras de Color',
      },
      body: {
        en: 'Six of our eight regular-season games are right here at Monte Vista Gym (3501 E. Osborn Rd.). Players: pack your official Red, Yellow, Blue, Black, or Green Squad shirt and your own filled, labeled water bottle every Mon/Tue/Thu/Fri. Families: thank you for prompt 4:00 PM pick-up!',
        es: 'Seis de nuestros ocho juegos de temporada regular se juegan aquí en el Gimnasio Monte Vista (3501 E. Osborn Rd.). Jugadores: traigan su camiseta oficial Roja, Amarilla, Azul, Negra o Verde y su propia botella de agua llena y marcada cada lun/mar/jue/vie. Familias: ¡gracias por su recogida puntual a las 4:00 PM!',
      },
      mediaUrl: '',
      photoCaption: {
        en: 'Monte Vista Blue Devils — 5 Color Squads (Red, Yellow, Blue, Black, Green) & 10 Support Pairs Ready for Tip-Off.',
        es: 'Blue Devils Monte Vista — 5 Escuadras de Color (Roja, Amarilla, Azul, Negra, Verde) y 10 Parejas de Apoyo Listas.',
      },
    },
    {
      id: 'post-film-study-1',
      type: 'film',
      pillar: 'conditioning',
      date: { en: 'Pair 10 iPad Teaching Clip', es: 'Clip de Estudio iPad — Pareja 10' },
      author: { en: 'Pair 10 Film & Scorebook Crew', es: 'Pareja 10 — Video y Mesa' },
      title: {
        en: '5-Man Unit Film Study: 3.5-Second Sprint-Back & Compact 2-3 Zone Shell',
        es: 'Estudio de Video en Unidad de 5: Regreso en Sprint 3.5s y Zona Compacta 2-3',
      },
      body: {
        en: 'Sample Pair 10 iPad film study breakdown. When Coach Mr. Green pastes a Google Drive clip link into TEAM_DATA.BOARD_POSTS (or the live Google Sheet feed), the 16:9 Drive video player and Open in New Tab button appear automatically—zero YouTube required for school iPads!',
        es: 'Ejemplo de análisis en video de la Pareja 10. Cuando el Sr. Green pega un enlace de video de Google Drive en TEAM_DATA.BOARD_POSTS (o en la hoja en vivo), el reproductor 16:9 de Drive y el botón para abrir en pestaña nueva aparecen automáticamente—¡sin usar YouTube en los iPads escolares!',
      },
      mediaUrl: '',
      filmStudyNote: {
        en: 'Watch all 5 players sprint past the free-throw line before the ball crosses half-court, then lock into our compact 2-3 zone with high hands and loud talk—that team habit wins Tiebreaker #2 (Fewest Points Allowed).',
        es: 'Observa cómo los 5 jugadores cruzan corriendo la línea de tiro libre antes de que el balón pase media cancha y cierran nuestra zona compacta 2-3 con manos arriba y voz fuerte—ese hábito en equipo gana el Desempate #2 (Menos Puntos Permitidos).',
      },
    },
  ] as BoardPostItem[],

  programInfo: {
    domain: 'mvteam.win',
    schoolName: 'Monte Vista Elementary School',
    teamName: 'Blue Devils Boys Basketball',
    grades: '6th, 7th & 8th Grade',
    district: 'Creighton School District — Phoenix, AZ',
    coachName: 'Coach Mr. Green',
    coachRoom: 'Room C105',
    coachEmail: 'cgreen@creightonschools.org',
    parentTextCell: '619-807-3603',
    parentTextSms: '6198073603',
  },

  /* 5 Official Shirt / Squad Colors */
  squadColors: [
    {
      id: 'red',
      name: { en: 'Red Squad', es: 'Escuadra Roja' },
      unit: { en: '5-Man Shift Unit', es: 'Unidad de 5 Jugadores' },
      cssClass: 'squad-red',
      hexBg: '#dc2626',
      hexText: '#ffffff',
    },
    {
      id: 'yellow',
      name: { en: 'Yellow Squad', es: 'Escuadra Amarilla' },
      unit: { en: '5-Man Shift Unit', es: 'Unidad de 5 Jugadores' },
      cssClass: 'squad-yellow',
      hexBg: '#facc15',
      hexText: '#0f172a',
    },
    {
      id: 'blue',
      name: { en: 'Blue Squad', es: 'Escuadra Azul' },
      unit: { en: '5-Man Shift Unit', es: 'Unidad de 5 Jugadores' },
      cssClass: 'squad-blue',
      hexBg: '#2563eb',
      hexText: '#ffffff',
    },
    {
      id: 'black',
      name: { en: 'Black Squad', es: 'Escuadra Negra' },
      unit: { en: '5-Man Shift Unit', es: 'Unidad de 5 Jugadores' },
      cssClass: 'squad-black',
      hexBg: '#1e293b',
      hexText: '#ffffff',
    },
    {
      id: 'green',
      name: { en: 'Green Squad', es: 'Escuadra Verde' },
      unit: { en: '5-Man Shift Unit', es: 'Unidad de 5 Jugadores' },
      cssClass: 'squad-green',
      hexBg: '#16a34a',
      hexText: '#ffffff',
    },
  ] as SquadColor[],

  /* Bulletin Board Announcements (edit or add items here) */
  announcements: [
    {
      id: 'ann-schedule-live',
      category: 'schedule',
      date: { en: '2026–27 Official Slate', es: 'Calendario Oficial 2026–27' },
      title: {
        en: 'Official 2026–27 Creighton District Boys Basketball Schedule Posted!',
        es: '¡Calendario Oficial Varonil 2026–27 del Distrito Creighton Publicado!',
      },
      body: {
        en: 'Our 8-game regular season opens Tue, Jan 5, 2027* vs. Gateway (5:30 PM Boys Tip-Off at Monte Vista Gym). Six of our eight regular-season games are played right at Monte Vista, with only two away road trips: Tue, Jan 26 @ Biltmore Prep (4:30 PM) and Thu, Jan 28 @ The Creighton Academy vs. Excelencia (5:30 PM).',
        es: 'Nuestra temporada regular de 8 juegos abre el mar, 5 de ene de 2027* contra Gateway (5:30 PM en el Gimnasio Monte Vista). Seis de nuestros ocho juegos son en Monte Vista, con solo dos viajes fuera: mar, 26 de ene en Biltmore Prep (4:30 PM) y jue, 28 de ene en The Creighton Academy vs. Excelencia (5:30 PM).',
      },
    },
    {
      id: 'ann-daily-hours',
      category: 'schedule',
      date: { en: 'Daily Practice & Pick-Up', es: 'Práctica Diaria y Recogida' },
      title: {
        en: 'Mon / Tue / Thu / Fri Practice 3:00–3:55 PM · Prompt 4:00 PM Pick-Up & Bus',
        es: 'Práctica Lun / Mar / Jue / Vie 3:00–3:55 PM · Recogida y Camión Puntual 4:00 PM',
      },
      body: {
        en: 'School dismisses at 2:38 PM so players can change into their official Color Squad shirt, fill their own water bottle, and report by 2:55 PM. Practice runs 3:00–3:55 PM. The Activity Bus departs at 4:00 PM sharp AND Parent Pick-Up is at 4:00 PM—please be prompt at 4:00 PM. WEDNESDAYS: NO practice and NO 4:00 PM bus (student half-day for teacher training).',
        es: 'La salida escolar es a las 2:38 PM para cambiarse a su camiseta de Escuadra de Color, llenar su propia botella de agua y presentarse a las 2:55 PM. La práctica es de 3:00 a 3:55 PM. El camión escolar sale a las 4:00 PM en punto y la recogida familiar es a las 4:00 PM—por favor sean puntuales. MIÉRCOLES: NO hay práctica ni camión de las 4:00 PM (medio día por capacitación docente).',
      },
    },
    {
      id: 'ann-elig',
      category: 'eligibility',
      date: { en: 'Weekly Classroom Standard', es: 'Estándar Académico Semanal' },
      title: {
        en: 'Weekly Eligibility Forms Due to Room C105 (All Grades C or Above)',
        es: 'Hojas Semanales de Elegibilidad al Salón C105 (Todas C o Más)',
      },
      body: {
        en: 'Every player and support crew member must turn in a signed Weekly Academic & Behavior Eligibility Form to Coach Mr. Green in Room C105 showing a C or above in every class and satisfactory behavior. Print a clean 1-page copy anytime on the Eligibility tab.',
        es: 'Cada jugador e integrante de apoyo debe entregar al Entrenador Sr. Green en el Salón C105 su Hoja Semanal de Elegibilidad firmada mostrando C o más en cada clase y conducta satisfactoria. Imprime una copia limpia de 1 página en la pestaña Elegibilidad.',
      },
    },
    {
      id: 'ann-water-gear',
      category: 'gear',
      date: { en: 'Mandatory District Rule', es: 'Regla Obligatoria del Distrito' },
      title: {
        en: 'Bring Your Own Filled Water Bottle & Official Squad Shirt Every Day',
        es: 'Trae Tu Propia Botella de Agua Llena y Camiseta de Color Cada Día',
      },
      body: {
        en: 'Creighton District gyms do not provide shared water. Bring your own labeled, filled water bottle, gym shoes, and official Red, Yellow, Blue, Black, or Green Squad shirt every Mon/Tue/Thu/Fri. Leave every bench spotless after practices and games.',
        es: 'Los gimnasios del Distrito Creighton no dan agua compartida. Trae tu propia botella marcada y llena, tenis de cancha y camiseta oficial Roja, Amarilla, Azul, Negra o Verde cada lun/mar/jue/vie. Dejamos cada banca impecable al terminar.',
      },
    },
    {
      id: 'ann-culture',
      category: 'culture',
      date: { en: 'Team Wins Only — mvteam.win', es: 'Solo Victorias de Equipo — mvteam.win' },
      title: {
        en: '40-Strong Program: 5 Color Squads + 10 Support Pairs — Zero Ego',
        es: 'Programa de 40 Fuertes: 5 Escuadras de Color + 10 Parejas de Apoyo — Cero Ego',
      },
      body: {
        en: 'We track ZERO individual scoring stats and ZERO solo leaderboards. Every 2-minute 5-man shift, extra pass, sprint-back stop, and spotless bench builds our collective Team Wins and helps win Tiebreaker #2 (Fewest Points Allowed).',
        es: 'No llevamos estadísticas individuales ni tablas de anotadores. Cada turno de 2 minutos de 5 jugadores, pase extra, regreso en sprint y banca limpia suma a nuestras Victorias de Equipo y ayuda en el Desempate #2 (Menos Puntos Permitidos).',
      },
    },
  ] as AnnouncementItem[],

  /* Monday–Friday Practice & Transportation Matrix */
  weeklyPracticeAndBus: [
    {
      dayKey: 'mon',
      day: { en: 'Monday', es: 'Lunes' },
      time: {
        en: '2:38 PM Dismiss · 3:00–3:55 PM Practice · 4:00 PM Bus/Pick-Up',
        es: '2:38 PM Salida · 3:00–3:55 PM Práctica · 4:00 PM Camión/Recogida',
      },
      focus: {
        en: '2:55 PM setup, Round-Robin Stations A–D across all 5 Color Squads & 2-min shift rhythm. Prompt 4:00 PM pick-up.',
        es: '2:55 PM preparación, Estaciones A–D con las 5 Escuadras de Color y turnos de 2 min. Recogida puntual 4:00 PM.',
      },
      hasPractice: true,
    },
    {
      dayKey: 'tue',
      day: { en: 'Tuesday', es: 'Martes' },
      time: {
        en: '2:38 PM Dismiss · 3:00–3:55 PM Practice · 4:00 PM Bus/Pick-Up',
        es: '2:38 PM Salida · 3:00–3:55 PM Práctica · 4:00 PM Camión/Recogida',
      },
      focus: {
        en: '5-Out pass-and-cut spacing, 3-second box-outs & loud 2-3 zone talk (or Tuesday CSD Game Day!).',
        es: 'Espacio 5-Afuera pasa-y-corta, bloqueo de rebote de 3s y voz en zona 2-3 (¡o Día de Juego CSD!).',
      },
      hasPractice: true,
    },
    {
      dayKey: 'wed',
      day: { en: 'Wednesday', es: 'Miércoles' },
      time: {
        en: 'Student Half-Day · Regular Early Dismissal',
        es: 'Medio Día Escolar · Salida Temprana Regular',
      },
      focus: {
        en: 'NO PRACTICE & NO TRANSPORTATION — Student half-day for teacher training. No 4:00 PM bus. Try the 10-Min At-Home Lab!',
        es: 'NO HAY PRÁCTICA NI TRANSPORTE — Medio día por capacitación docente. Sin camión de las 4:00 PM. ¡Haz la rutina de 10 min en casa!',
      },
      hasPractice: false,
    },
    {
      dayKey: 'thu',
      day: { en: 'Thursday', es: 'Jueves' },
      time: {
        en: '2:38 PM Dismiss · 3:00–3:55 PM Practice · 4:00 PM Bus/Pick-Up',
        es: '2:38 PM Salida · 3:00–3:55 PM Práctica · 4:00 PM Camión/Recogida',
      },
      focus: {
        en: 'Full-sprint 2-min shift scrimmages, press-break execution & team defense stops (or Thursday CSD Game Day!).',
        es: 'Partidos con turnos de 2 min a máxima velocidad, salida contra presión y defensa grupal (¡o Día de Juego CSD!).',
      },
      hasPractice: true,
    },
    {
      dayKey: 'fri',
      day: { en: 'Friday', es: 'Viernes' },
      time: {
        en: '2:38 PM Dismiss · 3:00–3:55 PM Practice · 4:00 PM Bus/Pick-Up',
        es: '2:38 PM Salida · 3:00–3:55 PM Práctica · 4:00 PM Camión/Recogida',
      },
      focus: {
        en: 'Weekly Eligibility check-in (Room C105), Team Wins challenges & prompt 4:00 PM bus/parent pick-up.',
        es: 'Revisión de Elegibilidad (Salón C105), retos de Victorias de Equipo y recogida/camión puntual 4:00 PM.',
      },
      hasPractice: true,
    },
  ] as WeeklyDayItem[],

  /* Official 2026–27 Creighton School District Boys Basketball Schedule
     Phoenix Timezone (UTC-07:00 year-round) anchored on all 10 scheduled games.
     Boys Tip-Off Standard: 1st Game = 4:30 PM | 2nd Game = 5:30 PM */
  gameSchedule: [
    {
      id: 'g1',
      isoDate: '2027-01-05',
      startIso: '2027-01-05T17:30:00-07:00',
      gameCountLabel: { en: 'Game 1 of 8', es: 'Juego 1 de 8' },
      label: { en: 'Game 1', es: 'Juego 1' },
      filterGroup: 'mv',
      date: { en: 'Tue, Jan 5, 2027*', es: 'Mar, 5 de ene, 2027*' },
      matchup: { en: 'Gateway (GW) @ Monte Vista', es: 'Gateway (GW) en Monte Vista' },
      tipoff: { en: '5:30 PM', es: '5:30 PM' },
      orderNote: { en: '2nd Game (Girls 4:30 PM)', es: '2.º Juego (Femenil 4:30 PM)' },
      venue: { en: 'AT MONTE VISTA', es: 'EN MONTE VISTA' },
      address: '3501 E. Osborn Rd., Phoenix, AZ 85018',
      badgeNote: {
        en: 'Opening Night — Confirming 1/5 vs. 1/7 district matrix date.',
        es: 'Noche Inaugural — Confirmando fecha 1/5 vs. 1/7 de la matriz del distrito.',
      },
    },
    {
      id: 'g2',
      isoDate: '2027-01-12',
      startIso: '2027-01-12T16:30:00-07:00',
      gameCountLabel: { en: 'Game 2 of 8', es: 'Juego 2 de 8' },
      label: { en: 'Game 2', es: 'Juego 2' },
      filterGroup: 'mv',
      date: { en: 'Tue, Jan 12, 2027', es: 'Mar, 12 de ene, 2027' },
      matchup: {
        en: 'Larry C. Kennedy (LCK) @ Monte Vista',
        es: 'Larry C. Kennedy (LCK) en Monte Vista',
      },
      tipoff: { en: '4:30 PM', es: '4:30 PM' },
      orderNote: {
        en: '1st & Only Game (Boys Only — LCK has no girls team)',
        es: '1.er y Único Juego (Solo Varonil — LCK no tiene equipo femenil)',
      },
      venue: { en: 'AT MONTE VISTA', es: 'EN MONTE VISTA' },
      address: '3501 E. Osborn Rd., Phoenix, AZ 85018',
      afterNote: {
        en: 'No-Game Dates: Thu, Jan 14 (Parent-Teacher Conferences) · Mon, Jan 18 (No School / MLK Jr. Day).',
        es: 'Fechas Sin Juegos: Jue, 14 de ene (Conferencias de Padres y Maestros) · Lun, 18 de ene (No Hay Clases / Día de MLK Jr.).',
      },
    },
    {
      id: 'g3',
      isoDate: '2027-01-19',
      startIso: '2027-01-19T17:30:00-07:00',
      gameCountLabel: { en: 'Game 3 of 8', es: 'Juego 3 de 8' },
      label: { en: 'Game 3', es: 'Juego 3' },
      filterGroup: 'mv',
      date: { en: 'Tue, Jan 19, 2027', es: 'Mar, 19 de ene, 2027' },
      matchup: { en: 'Monte Vista @ Machan (MA)', es: 'Monte Vista vs. Machan (MA)' },
      tipoff: { en: '5:30 PM', es: '5:30 PM' },
      orderNote: { en: '2nd Game (Girls 4:30 PM)', es: '2.º Juego (Femenil 4:30 PM)' },
      venue: { en: 'PLAYED AT MONTE VISTA', es: 'SE JUEGA EN MONTE VISTA' },
      address: '3501 E. Osborn Rd., Phoenix, AZ 85018',
      badgeNote: {
        en: "Machan's home court is Monte Vista — no road trip needed!",
        es: 'La cancha local de Machan es Monte Vista — ¡sin viaje fuera!',
      },
    },
    {
      id: 'g4',
      isoDate: '2027-01-21',
      startIso: '2027-01-21T16:30:00-07:00',
      gameCountLabel: { en: 'Game 4 of 8', es: 'Juego 4 de 8' },
      label: { en: 'Game 4', es: 'Juego 4' },
      filterGroup: 'mv',
      date: { en: 'Thu, Jan 21, 2027', es: 'Jue, 21 de ene, 2027' },
      matchup: { en: 'Iron Mountain (IMA) @ Monte Vista', es: 'Iron Mountain (IMA) en Monte Vista' },
      tipoff: { en: '4:30 PM', es: '4:30 PM' },
      orderNote: { en: '1st Game (Girls 5:30 PM)', es: '1.er Juego (Femenil 5:30 PM)' },
      venue: { en: 'AT MONTE VISTA', es: 'EN MONTE VISTA' },
      address: '3501 E. Osborn Rd., Phoenix, AZ 85018',
    },
    {
      id: 'g5',
      isoDate: '2027-01-26',
      startIso: '2027-01-26T16:30:00-07:00',
      gameCountLabel: { en: 'Game 5 of 8', es: 'Juego 5 de 8' },
      label: { en: 'Game 5 (AWAY #1)', es: 'Juego 5 (VIAJE #1)' },
      filterGroup: 'road',
      date: { en: 'Tue, Jan 26, 2027', es: 'Mar, 26 de ene, 2027' },
      matchup: { en: 'Monte Vista @ Biltmore Prep (BPA)', es: 'Monte Vista en Biltmore Prep (BPA)' },
      tipoff: { en: '4:30 PM', es: '4:30 PM' },
      orderNote: { en: '1st Game (Girls 5:30 PM)', es: '1.er Juego (Femenil 5:30 PM)' },
      venue: { en: 'AWAY @ Biltmore Prep', es: 'VISITANTE en Biltmore Prep' },
      address: '4601 N. 34th St., Phoenix, AZ 85018',
      badgeNote: {
        en: 'Road Trip #1 — Support Pairs 3 & 10 pack portable scoreboard.',
        es: 'Viaje #1 — Parejas de Apoyo 3 y 10 empacan marcador portátil.',
      },
    },
    {
      id: 'g6',
      isoDate: '2027-01-28',
      startIso: '2027-01-28T17:30:00-07:00',
      gameCountLabel: { en: 'Game 6 of 8', es: 'Juego 6 de 8' },
      label: { en: 'Game 6 (AWAY #2)', es: 'Juego 6 (VIAJE #2)' },
      filterGroup: 'road',
      date: { en: 'Thu, Jan 28, 2027', es: 'Jue, 28 de ene, 2027' },
      matchup: { en: 'Monte Vista @ Excelencia (EX)', es: 'Monte Vista en Excelencia (EX)' },
      tipoff: { en: '5:30 PM', es: '5:30 PM' },
      orderNote: { en: '2nd Game (Girls 4:30 PM)', es: '2.º Juego (Femenil 4:30 PM)' },
      venue: { en: 'AWAY @ The Creighton Academy', es: 'VISITANTE en The Creighton Academy' },
      address: '2802 E. McDowell Rd., Phoenix, AZ 85008',
      badgeNote: {
        en: "Road Trip #2 — Excelencia's home gym is TCA. Pairs 3 & 10 pack portable scoreboard.",
        es: 'Viaje #2 — El gimnasio de Excelencia es TCA. Parejas 3 y 10 empacan marcador portátil.',
      },
      afterNote: {
        en: "Feb 1 – Feb 16 Practice Window: Regular M/Tu/Th/F 3:00–3:55 PM practices continue (No School / No Practice Mon, Feb 15 — Presidents' Day). Visiting teams play 4:30 PM games at Monte Vista on 2/1, 2/4, 2/9 & 2/16 — please be extra prompt with 4:00 PM pick-up!",
        es: 'Ventana de Prácticas (1 al 16 de feb): Continúan las prácticas lun/mar/jue/vie de 3:00 a 3:55 PM (No Hay Clases / Sin Práctica el lun, 15 de feb — Día de los Presidentes). Equipos visitantes juegan a las 4:30 PM en Monte Vista los días 2/1, 2/4, 2/9 y 2/16 — ¡se agradece máxima puntualidad a las 4:00 PM!',
      },
    },
    {
      id: 'g7',
      isoDate: '2027-02-18',
      startIso: '2027-02-18T17:30:00-07:00',
      gameCountLabel: { en: 'Game 7 of 8', es: 'Juego 7 de 8' },
      label: { en: 'Game 7', es: 'Juego 7' },
      filterGroup: 'mv',
      date: { en: 'Thu, Feb 18, 2027', es: 'Jue, 18 de feb, 2027' },
      matchup: {
        en: 'The Creighton Academy (TCA) @ Monte Vista',
        es: 'The Creighton Academy (TCA) en Monte Vista',
      },
      tipoff: { en: '5:30 PM', es: '5:30 PM' },
      orderNote: { en: '2nd Game (Girls 4:30 PM)', es: '2.º Juego (Femenil 4:30 PM)' },
      venue: { en: 'AT MONTE VISTA', es: 'EN MONTE VISTA' },
      address: '3501 E. Osborn Rd., Phoenix, AZ 85018',
    },
    {
      id: 'g8',
      isoDate: '2027-02-22',
      startIso: '2027-02-22T16:30:00-07:00',
      gameCountLabel: { en: 'Game 8 of 8', es: 'Juego 8 de 8' },
      label: { en: 'Game 8', es: 'Juego 8' },
      filterGroup: 'mv',
      date: { en: 'Mon, Feb 22, 2027', es: 'Lun, 22 de feb, 2027' },
      matchup: { en: 'Monte Vista @ Loma Linda (LL)', es: 'Monte Vista vs. Loma Linda (LL)' },
      tipoff: { en: '4:30 PM', es: '4:30 PM' },
      orderNote: { en: '1st Game (Girls 5:30 PM)', es: '1.er Juego (Femenil 5:30 PM)' },
      venue: { en: 'PLAYED AT MONTE VISTA', es: 'SE JUEGA EN MONTE VISTA' },
      address: '3501 E. Osborn Rd., Phoenix, AZ 85018',
      badgeNote: {
        en: 'Regular-Season Finale — Scheduled right at Monte Vista Gym!',
        es: 'Cierre de Temporada Regular — ¡Programado en el Gimnasio Monte Vista!',
      },
    },
    {
      id: 'p1',
      isoDate: '2027-02-23',
      startIso: '2027-02-23T16:30:00-07:00',
      gameCountLabel: { en: 'Postseason · Playoffs', es: 'Postemporada · Playoffs' },
      label: { en: 'Playoffs', es: 'Playoffs' },
      filterGroup: 'post',
      date: { en: 'Tue, Feb 23, 2027', es: 'Mar, 23 de feb, 2027' },
      matchup: {
        en: 'CSD League Playoffs — Top 4 (#1 vs #4 & #2 vs #3)',
        es: 'Playoffs de Liga CSD — Mejores 4 (#1 vs #4 y #2 vs #3)',
      },
      tipoff: { en: '4:30 / 5:30 PM', es: '4:30 / 5:30 PM' },
      orderNote: { en: 'Semifinal Round', es: 'Ronda Semifinal' },
      venue: { en: "Higher Seed's Gym", es: 'Gimnasio del Mejor Sembrado' },
      address: 'Creighton District Campus TBD',
    },
    {
      id: 'p2',
      isoDate: '2027-02-25',
      startIso: '2027-02-25T16:30:00-07:00',
      gameCountLabel: { en: 'Postseason · Championship', es: 'Postemporada · Campeonato' },
      label: { en: 'Championship', es: 'Campeonato' },
      filterGroup: 'post',
      date: { en: 'Thu, Feb 25, 2027', es: 'Jue, 25 de feb, 2027' },
      matchup: { en: 'CSD League Championship Game', es: 'Juego de Campeonato de Liga CSD' },
      tipoff: { en: '4:30 PM (TBD)', es: '4:30 PM (Por confirmar)' },
      orderNote: { en: 'Playoff Winners', es: 'Ganadores de Playoffs' },
      venue: { en: 'District Gym TBD', es: 'Gimnasio del Distrito TBD' },
      address: 'Creighton School District, Phoenix, AZ',
    },
    {
      id: 'p3',
      isoDate: '2027-03-01',
      label: { en: 'iDAC Tourney', es: 'Torneo iDAC' },
      filterGroup: 'post',
      date: { en: 'Dates TBD (2027)', es: 'Fechas por confirmar (2027)' },
      matchup: {
        en: "2-Day iDAC Boys' Basketball Tournament",
        es: 'Torneo Varonil iDAC de 2 Días',
      },
      tipoff: { en: 'TBD', es: 'Por anunciar' },
      orderNote: { en: 'District-Wide 2-Day Event', es: 'Evento de 2 Días' },
      venue: { en: '@ Carl Hayden High School', es: 'en Carl Hayden High School' },
      address: 'Carl Hayden High School, Phoenix, AZ',
    },
  ] as GameScheduleItem[],

  /* Creighton School District Gym Directory */
  gymDirectory: [
    {
      id: 'gym-mv',
      name: { en: 'Monte Vista Elementary', es: 'Escuela Primaria Monte Vista' },
      hosts: {
        en: 'Home of Monte Vista & Machan (6 of our 8 games!)',
        es: 'Sede de Monte Vista y Machan (¡6 de nuestros 8 juegos!)',
      },
      address: '3501 E. Osborn Rd., Phoenix, AZ 85018',
    },
    {
      id: 'gym-bpa',
      name: { en: 'Biltmore Preparatory Academy', es: 'Biltmore Preparatory Academy' },
      hosts: {
        en: 'Home of BPA & Loma Linda · Away Road Trip #1 (Tue, Jan 26)',
        es: 'Sede de BPA y Loma Linda · Viaje Fuera #1 (Mar, 26 de ene)',
      },
      address: '4601 N. 34th St., Phoenix, AZ 85018',
    },
    {
      id: 'gym-tca',
      name: { en: 'The Creighton Academy', es: 'The Creighton Academy' },
      hosts: {
        en: 'Home of TCA & Excelencia · Away Road Trip #2 (Thu, Jan 28)',
        es: 'Sede de TCA y Excelencia · Viaje Fuera #2 (Jue, 28 de ene)',
      },
      address: '2802 E. McDowell Rd., Phoenix, AZ 85008',
    },
    {
      id: 'gym-ima',
      name: { en: 'Iron Mountain Academy', es: 'Iron Mountain Academy' },
      hosts: {
        en: 'Home of IMA & Gateway · Possible Playoff Gym',
        es: 'Sede de IMA y Gateway · Posible Sede de Playoffs',
      },
      address: '2013 N. 36th St., Phoenix, AZ 85008',
      gateAlert: {
        en: 'Special Gate Entry: Enter the gate on 37th Street and walk west to reach the gym.',
        es: 'Entrada Especial: Entra por la puerta en 37th Street y camina hacia el oeste para llegar al gimnasio.',
      },
    },
  ] as GymDirectoryItem[],

  /* 40-Strong Collective Team Wins Meters (ZERO Individual Player Stats) */
  teamWinsMilestones: [
    {
      id: 'win-cond',
      pillarKey: 'conditioning',
      pillar: { en: 'Pillar 1 · Conditioning', es: 'Pilar 1 · Acondicionamiento' },
      title: {
        en: 'Full-Team Sprint-Back Stops (All 5 Color Squads)',
        es: 'Regresos en Sprint de Equipo Completo (5 Escuadras)',
      },
      current: 38,
      target: 50,
      unit: { en: 'clean 3.5s sprint-backs', es: 'regresos limpios en 3.5s' },
      note: {
        en: 'All 5 players on the floor sprint past half-court under 3.5 seconds after every shot or turnover.',
        es: 'Los 5 jugadores en cancha cruzan media cancha en menos de 3.5 segundos tras cada tiro o pérdida.',
      },
      barColorClass: 'bg-blue-600',
    },
    {
      id: 'win-team',
      pillarKey: 'teamwork',
      pillar: { en: 'Pillar 2 · Teamwork', es: 'Pilar 2 · Trabajo en Equipo' },
      title: {
        en: '"One More" Extra-Pass Team Baskets',
        es: 'Canastas en Equipo con Pase Extra "Uno Más"',
      },
      current: 42,
      target: 60,
      unit: { en: '3+ pass possessions', es: 'posesiones de 3+ pases' },
      note: {
        en: 'We move the basketball around the 5-Out perimeter and pass up a good shot for a great teammate shot.',
        es: 'Movemos el balón en 5-Afuera y cambiamos un buen tiro por un gran tiro de un compañero.',
      },
      barColorClass: 'bg-amber-500',
    },
    {
      id: 'win-att',
      pillarKey: 'attitude',
      pillar: { en: 'Pillar 3 · Positive Attitude', es: 'Pilar 3 · Actitud Positiva' },
      title: {
        en: 'Bench Composure, Loud Talk & Spotless Gym Sweeps',
        es: 'Compostura en Banca, Voz Fuerte y Bancas Impecables',
      },
      current: 24,
      target: 30,
      unit: { en: 'zero-complaint practices/games', es: 'prácticas/juegos sin quejas' },
      note: {
        en: 'Instant 5-man swap high-fives, zero ref complaints, and every bench left spotless before leaving any gym.',
        es: 'Choques de mano en cada cambio de 5, cero quejas al árbitro y cada banca limpia al salir.',
      },
      barColorClass: 'bg-emerald-600',
    },
  ] as TeamWinMilestone[],
};

/* ============================================================================
   5 FUNCTIONAL UNIT ROLES (ZERO SCRIPTED PLAYS)
   ============================================================================ */
export interface UnitRoleItem {
  id: string;
  num: string;
  title: BilingualText;
  offense: BilingualText;
  defense: BilingualText;
  callout: BilingualText;
  impact: BilingualText;
}

export const UNIT_ROLES: UnitRoleItem[] = [
  {
    id: 'point',
    num: '1',
    title: { en: 'Point / Press-Breaker', es: 'Base / Rompe-Presión' },
    offense: {
      en: 'Calmly beats pressure with pass-ahead vision, triggers the first pass to either Wing, and immediately cuts or spaces to open a lane.',
      es: 'Supera la presión con calma pasando hacia adelante, inicia el primer pase a un Ala y corta o abre espacio al instante.',
    },
    defense: {
      en: 'Top-left of our compact 2-3 zone; funnels ball-handlers toward the sideline and jumps lazy cross-court passes.',
      es: 'Parte superior izquierda de nuestra zona 2-3; dirige al manejador a la banda y anticipa pases lentos.',
    },
    callout: { en: '"BALL! BALL! EYES UP!"', es: '"¡BALÓN! ¡BALÓN! ¡ARRIBA!"' },
    impact: {
      en: 'Eliminates panic turnovers so all 5 teammates touch the basketball every trip down the floor.',
      es: 'Elimina pérdidas por nervios para que los 5 compañeros toquen el balón en cada ofensiva.',
    },
  },
  {
    id: 'wing-a',
    num: '2',
    title: { en: 'Wing A (Left Attack)', es: 'Ala A (Ataque Izquierdo)' },
    offense: {
      en: 'Holds wide 3-point spacing on the left wing, catches ready in triple-threat, drives gaps, or swings the "One More" extra pass.',
      es: 'Mantiene espacio amplio en el ala izquierda, recibe lista en triple amenaza, ataca huecos o da el pase extra "Uno Más".',
    },
    defense: {
      en: 'Top-right of the 2-3 zone; shuts down high-post entry passes and sprints out to contest wing jumpers with high hands.',
      es: 'Parte superior derecha de la zona 2-3; bloquea pases al poste alto y sale con manos arriba a puntear tiros.',
    },
    callout: { en: '"WING! ONE MORE!"', es: '"¡ALA! ¡UNO MÁS!"' },
    impact: {
      en: 'Stretches the defense horizontally so driving lanes open wide for teammates.',
      es: 'Estira la defensa a lo ancho para abrir carriles limpios hacia la canasta.',
    },
  },
  {
    id: 'wing-b',
    num: '3',
    title: { en: 'Wing B (Right Attack)', es: 'Ala B (Ataque Derecho)' },
    offense: {
      en: 'Mirrors Wing A on the right side—fills behind every cut so the ball handler always has an easy, safe outlet pass.',
      es: 'Espejea al Ala A por la derecha—rellena tras cada corte para dar siempre un pase seguro de salida.',
    },
    defense: {
      en: 'Bottom-left wing of the 2-3 zone; protects the left corner, bumps baseline cutters, and seals for 3-second box-outs.',
      es: 'Esquina inferior izquierda de la zona 2-3; cuida la esquina, frena cortes de fondo y bloquea rebote 3 segundos.',
    },
    callout: { en: '"CORNER! BOX OUT!"', es: '"¡ESQUINA! ¡BLOQUEA!"' },
    impact: {
      en: 'Turns defensive rebounds into instant outlet passes and easy transition layups.',
      es: 'Convierte rebotes defensivos en salidas rápidas y coladas fáciles en transición.',
    },
  },
  {
    id: 'driver',
    num: '4',
    title: { en: 'Rim Driver (Slasher)', es: 'Penetrador al Aro' },
    offense: {
      en: 'Attacks paint gaps off the catch, finishes with two-foot jump stops off the glass, or kicks out to open corners when help collapses.',
      es: 'Ataca los huecos hacia la pintura, frena en dos pies para definir con tablero o descarga a las esquinas si cierran.',
    },
    defense: {
      en: 'Bottom-right of the 2-3 zone; patrols the right short corner, helps on baseline drives, and crashes every weak-side board.',
      es: 'Esquina inferior derecha de la zona 2-3; protege la línea de fondo, ayuda en penetraciones y asegura rebotes largos.',
    },
    callout: { en: '"HELP SIDE! SHOT UP!"', es: '"¡AYUDA! ¡TIRO ARRIBA!"' },
    impact: {
      en: 'Forces two defenders to collapse, creating wide-open shots for the whole unit.',
      es: 'Obliga a dos defensas a cerrar, dejando tiros completamente solos para todo el equipo.',
    },
  },
  {
    id: 'anchor',
    num: '5',
    title: { en: 'Anchor / Board Chief', es: 'Ancla / Jefe de Rebotes' },
    offense: {
      en: 'Sets solid stationary screens on the perimeter or rim-runs hard in transition for easy dump-off finishes and second-chance tip-ins.',
      es: 'Pone cortinas sólidas o corre al centro en transición para recibir pases cortos y ganar rebotes ofensivos.',
    },
    defense: {
      en: 'Middle of the 2-3 zone (the defensive quarterback!). Calls out every cutter, protects the rim vertically, and secures two-hand rebounds.',
      es: 'Centro de la zona 2-3 (¡el mariscal de la defensa!). Grita cada corte, protege el aro vertical y asegura rebotes a dos manos.',
    },
    callout: { en: '"MIDDLE LOCKED! OUTLET!"', es: '"¡CENTRO CERRADO! ¡SALIDA!"' },
    impact: {
      en: 'Holds opponents to one shot per trip—directly powering Tiebreaker #2 (Fewest Points Allowed).',
      es: 'Limita al rival a un solo tiro por posesión—impulsando directamente el Desempate #2 (Menos Puntos Permitidos).',
    },
  },
];

/* ============================================================================
   INTERACTIVE ROUND-ROBIN DRILL STATIONS (A, B, C, D) WITH SVG KEYFRAMES
   Half-court SVG coordinate space: viewBox="0 0 400 320" (Hoop at 200, 44)
   ============================================================================ */
export interface CourtPoint {
  x: number;
  y: number;
}

export interface DrillFrame {
  label: BilingualText;
  offense: [CourtPoint, CourtPoint, CourtPoint, CourtPoint, CourtPoint];
  defense: [CourtPoint, CourtPoint, CourtPoint];
  ball: CourtPoint;
}

export interface DrillStation {
  id: 'A' | 'B' | 'C' | 'D';
  name: BilingualText;
  pillar: BilingualText;
  duration: BilingualText;
  scoredBy: BilingualText;
  cues: BilingualText[];
  frames: DrillFrame[];
}

export const DRILL_STATIONS: DrillStation[] = [
  {
    id: 'A',
    name: { en: 'Station A: 5-Out Pass, Cut & Fill', es: 'Estación A: 5-Afuera Pasa, Corta y Rellena' },
    pillar: { en: 'Teamwork ("Score More Points" Together)', es: 'Trabajo en Equipo ("Anotar Más Puntos")' },
    duration: { en: '8-Min Rotation · All 5 Color Squads', es: 'Rotación 8 Min · Las 5 Escuadras' },
    scoredBy: {
      en: '+1 Team Point for every basket scored after 3+ passes & a sharp basket cut (zero hero-ball dribbles).',
      es: '+1 Punto de Equipo por cada canasta tras 3+ pases y un corte fuerte al aro (cero juego egoísta).',
    },
    cues: [
      { en: 'Pass to a wing, sprint hard to the rim with hands ready, then fill the open corner.', es: 'Pasa al ala, corre fuerte al aro con manos listas y rellena la esquina libre.' },
      { en: 'Every other teammate rotates one spot up toward the ball immediately.', es: 'Cada compañero sube un espacio hacia el balón al instante.' },
      { en: 'Look for the "One More" extra pass when help defenders step in.', es: 'Busca el pase extra "Uno Más" cuando cierre la ayuda defensiva.' },
    ],
    frames: [
      {
        label: { en: '1. Wide 5-Out Spacing (All 5 outside the arc)', es: '1. Espacio amplio 5-Afuera (los 5 fuera del arco)' },
        offense: [{ x: 200, y: 265 }, { x: 85, y: 185 }, { x: 315, y: 185 }, { x: 45, y: 78 }, { x: 355, y: 78 }],
        defense: [{ x: 200, y: 180 }, { x: 145, y: 120 }, { x: 255, y: 120 }],
        ball: { x: 200, y: 252 },
      },
      {
        label: { en: '2. Pass to Right Wing + Hard Basket Cut by #1', es: '2. Pase al Ala Derecha + Corte Fuerte de #1' },
        offense: [{ x: 215, y: 120 }, { x: 115, y: 235 }, { x: 315, y: 185 }, { x: 55, y: 125 }, { x: 355, y: 78 }],
        defense: [{ x: 255, y: 165 }, { x: 175, y: 115 }, { x: 260, y: 105 }],
        ball: { x: 304, y: 178 },
      },
      {
        label: { en: '3. #1 Clears Left · #3 Drives & Draws Help', es: '3. #1 Sale a Izquierda · #3 Penetra y Atrae Ayuda' },
        offense: [{ x: 50, y: 80 }, { x: 195, y: 260 }, { x: 248, y: 125 }, { x: 85, y: 185 }, { x: 355, y: 78 }],
        defense: [{ x: 235, y: 145 }, { x: 215, y: 100 }, { x: 285, y: 95 }],
        ball: { x: 242, y: 118 },
      },
      {
        label: { en: '4. "One More" Kick-Out to Open Corner #5 for Team Score!', es: '4. Pase Extra "Uno Más" a Esquina Libre #5 para Anotar' },
        offense: [{ x: 50, y: 80 }, { x: 195, y: 260 }, { x: 248, y: 125 }, { x: 85, y: 185 }, { x: 342, y: 74 }],
        defense: [{ x: 235, y: 145 }, { x: 225, y: 98 }, { x: 305, y: 86 }],
        ball: { x: 332, y: 70 },
      },
    ],
  },
  {
    id: 'B',
    name: { en: 'Station B: Compact 2-3 Zone & 3s Box-Out', es: 'Estación B: Zona Compacta 2-3 y Bloqueo 3s' },
    pillar: { en: 'Team Defense (Tiebreaker #2 Standard)', es: 'Defensa de Equipo (Estándar Desempate #2)' },
    duration: { en: '8-Min Rotation · All 5 Color Squads', es: 'Rotación 8 Min · Las 5 Escuadras' },
    scoredBy: {
      en: '+2 Team Points for 3 consecutive loud defensive stops with 5-player box-outs and zero second-chance points.',
      es: '+2 Puntos de Equipo por 3 paradas seguidas con voz fuerte, 5 bloqueos de rebote y cero segundas oportunidades.',
    },
    cues: [
      { en: 'Move on the air of the pass—all 5 shift together as one connected rope.', es: 'Muévanse mientras viaja el pase—los 5 se deslizan unidos como cuerda.' },
      { en: 'Anchor (#5) yells "SHOT!" so all 5 find a body and hold a 3-second box-out.', es: 'El Ancla (#5) grita "¡TIRO!" para que los 5 hagan contacto y bloqueen 3 segundos.' },
      { en: 'Secure the rebound with two hands, chin it, and fire the outlet pass.', es: 'Asegura el rebote a dos manos al pecho y da el pase rápido de salida.' },
    ],
    frames: [
      {
        label: { en: '1. Ball Top of Key — Compact 2-3 Shell Ready', es: '1. Balón Arriba — Zona Compacta 2-3 Lista' },
        offense: [{ x: 155, y: 185 }, { x: 245, y: 185 }, { x: 105, y: 105 }, { x: 295, y: 105 }, { x: 200, y: 95 }],
        defense: [{ x: 200, y: 265 }, { x: 80, y: 195 }, { x: 320, y: 195 }],
        ball: { x: 200, y: 255 },
      },
      {
        label: { en: '2. Pass Left — All 5 Shift Left on Ball Flight', es: '2. Pase a Izquierda — Los 5 Deslizan al Vuelo' },
        offense: [{ x: 108, y: 182 }, { x: 195, y: 168 }, { x: 78, y: 105 }, { x: 242, y: 105 }, { x: 168, y: 92 }],
        defense: [{ x: 200, y: 265 }, { x: 80, y: 195 }, { x: 320, y: 195 }],
        ball: { x: 92, y: 192 },
      },
      {
        label: { en: '3. Ball Swings Right — Zone Bumps & Protects Paint', es: '3. Cambio a Derecha — Zona Cierra la Pintura' },
        offense: [{ x: 205, y: 168 }, { x: 292, y: 182 }, { x: 158, y: 105 }, { x: 322, y: 105 }, { x: 232, y: 92 }],
        defense: [{ x: 200, y: 265 }, { x: 80, y: 195 }, { x: 320, y: 195 }],
        ball: { x: 308, y: 192 },
      },
      {
        label: { en: '4. "SHOT!" — 3-Second Box-Out + Clean Outlet Pass', es: '4. "¡TIRO!" — Bloqueo de 3s + Pase Rápido de Salida' },
        offense: [{ x: 170, y: 150 }, { x: 250, y: 150 }, { x: 130, y: 112 }, { x: 270, y: 112 }, { x: 200, y: 78 }],
        defense: [{ x: 195, y: 168 }, { x: 115, y: 132 }, { x: 285, y: 132 }],
        ball: { x: 200, y: 68 },
      },
    ],
  },
  {
    id: 'C',
    name: { en: 'Station C: Full-Sprint Press Break & Finish', es: 'Estación C: Salida Contra Presión y Definición' },
    pillar: { en: 'Conditioning (2-Minute Full-Sprint Standard)', es: 'Acondicionamiento (Estándar Turno de 2 Min)' },
    duration: { en: '8-Min Rotation · All 5 Color Squads', es: 'Rotación 8 Min · Las 5 Escuadras' },
    scoredBy: {
      en: '+1 Team Point for breaking pressure in under 6 seconds with zero sideline traps and a two-foot layup finish.',
      es: '+1 Punto de Equipo por romper la presión en menos de 6 segundos sin quedar atrapados y definir en dos pies.',
    },
    cues: [
      { en: 'Never dribble into the corner trap—pass to the Middle Flash (#5) or opposite wing.', es: 'Nunca botes hacia la trampa de esquina—pasa al Centro (#5) o al ala contraria.' },
      { en: 'Keep eyes up the floor; the ball moves faster by pass than by dribble.', es: 'Vista arriba siempre; el balón viaja más rápido por pase que por bote.' },
      { en: 'Sprint wide lanes to finish 3-on-2 with an easy layup off the backboard.', es: 'Corre los carriles abiertos para terminar 3-contra-2 con colada limpia al tablero.' },
    ],
    frames: [
      {
        label: { en: '1. Inbound vs. Pressure — Middle Flash Opens', es: '1. Saque vs. Presión — El Centro Se Abre' },
        offense: [{ x: 120, y: 278 }, { x: 280, y: 278 }, { x: 75, y: 195 }, { x: 325, y: 195 }, { x: 200, y: 210 }],
        defense: [{ x: 135, y: 245 }, { x: 255, y: 245 }, { x: 200, y: 155 }],
        ball: { x: 120, y: 272 },
      },
      {
        label: { en: '2. Crisp Pass to Middle (#5) Breaks the Trap', es: '2. Pase Firme al Centro (#5) Rompe la Trampa' },
        offense: [{ x: 120, y: 235 }, { x: 295, y: 215 }, { x: 75, y: 145 }, { x: 325, y: 145 }, { x: 200, y: 195 }],
        defense: [{ x: 165, y: 215 }, { x: 245, y: 215 }, { x: 200, y: 135 }],
        ball: { x: 200, y: 185 },
      },
      {
        label: { en: '3. Hit Wide Wing (#3) Sprinting Ahead of Defense', es: '3. Pase al Ala Abierta (#3) Corriendo en Ventaja' },
        offense: [{ x: 165, y: 185 }, { x: 285, y: 145 }, { x: 95, y: 105 }, { x: 305, y: 105 }, { x: 200, y: 140 }],
        defense: [{ x: 185, y: 175 }, { x: 235, y: 165 }, { x: 190, y: 98 }],
        ball: { x: 104, y: 100 },
      },
      {
        label: { en: '4. Two-Foot Rim Finish or Dump-Off for Team Bucket!', es: '4. Freno en Dos Pies y Definición o Pase Corto al Aro' },
        offense: [{ x: 185, y: 155 }, { x: 270, y: 110 }, { x: 155, y: 74 }, { x: 245, y: 74 }, { x: 200, y: 105 }],
        defense: [{ x: 195, y: 140 }, { x: 235, y: 125 }, { x: 190, y: 78 }],
        ball: { x: 235, y: 66 },
      },
    ],
  },
  {
    id: 'D',
    name: { en: 'Station D: 2-Min Shift Swap & Bench Energy', es: 'Estación D: Cambio de Turno 2 Min y Energía' },
    pillar: { en: 'Positive Attitude + Rapid 5-Man Conditioning', es: 'Actitud Positiva + Acondicionamiento 5x5' },
    duration: { en: '8-Min Rotation · 5-Color Cycle', es: 'Rotación 8 Min · Ciclo de 5 Colores' },
    scoredBy: {
      en: '+1 Team Point for every 1:30 ready-kneel + 2:00 dead-ball 5-man swap completed in under 5 seconds with loud high-fives.',
      es: '+1 Punto de Equipo por cada relevo listo al 1:30 y cambio completo de 5 jugadores en menos de 5 segundos con choques de mano.',
    },
    cues: [
      { en: 'At 1:30, Pair 1 calls the next Color Squad (Red → Yellow → Blue → Black → Green) to kneel at the table.', es: 'Al 1:30, la Pareja 1 llama a la siguiente Escuadra (Roja → Amarilla → Azul → Negra → Verde) a la mesa.' },
      { en: 'First dead ball at 2:00: outgoing 5 sprint off, give high-fives, and grab water immediately.', es: 'Primera bola muerta al 2:00: salen los 5 corriendo, chocan manos y toman agua de inmediato.' },
      { en: 'Incoming 5 sprint straight into 2-3 defense or 5-Out offense with zero confusion.', es: 'Los 5 que entran corren directo a su puesto en zona 2-3 u ofensiva 5-Afuera sin dudas.' },
    ],
    frames: [
      {
        label: { en: '1. 1:30 Warning — Next Color Squad Kneels Ready', es: '1. Aviso 1:30 — Siguiente Escuadra Lista en Mesa' },
        offense: [{ x: 195, y: 240 }, { x: 95, y: 175 }, { x: 305, y: 175 }, { x: 65, y: 95 }, { x: 335, y: 95 }],
        defense: [{ x: 200, y: 155 }, { x: 150, y: 105 }, { x: 250, y: 105 }],
        ball: { x: 195, y: 230 },
      },
      {
        label: { en: '2. 2:00 Dead-Ball Whistle — Instant 5-Man Sprint Swap', es: '2. Silbato 2:00 Bola Muerta — Cambio Rápido de los 5' },
        offense: [{ x: 115, y: 255 }, { x: 95, y: 225 }, { x: 85, y: 195 }, { x: 75, y: 165 }, { x: 65, y: 135 }],
        defense: [{ x: 200, y: 150 }, { x: 155, y: 110 }, { x: 245, y: 110 }],
        ball: { x: 200, y: 44 },
      },
      {
        label: { en: '3. Fresh Squad Locks Into 2-3 Zone Under 4 Seconds', es: '3. Escuadra Fresca Forma Zona 2-3 en Menos de 4s' },
        offense: [{ x: 155, y: 185 }, { x: 245, y: 185 }, { x: 105, y: 105 }, { x: 295, y: 105 }, { x: 200, y: 95 }],
        defense: [{ x: 200, y: 265 }, { x: 90, y: 205 }, { x: 310, y: 205 }],
        ball: { x: 200, y: 255 },
      },
      {
        label: { en: '4. Fresh Legs Sprint-Back & Force Turnover!', es: '4. ¡Piernas Frescas Corren al 100% y Roban el Balón!' },
        offense: [{ x: 145, y: 220 }, { x: 265, y: 205 }, { x: 110, y: 135 }, { x: 290, y: 135 }, { x: 200, y: 120 }],
        defense: [{ x: 205, y: 255 }, { x: 100, y: 205 }, { x: 300, y: 205 }],
        ball: { x: 150, y: 212 },
      },
    ],
  },
];

/* ============================================================================
   10 TWO-PERSON SUPPORT MANAGER & ASSISTANT PAIRS (FERPA-SAFE — NO NAMES)
   ============================================================================ */
export interface SupportPair {
  num: number;
  category: 'ops' | 'court' | 'culture';
  title: BilingualText;
  prioA: BilingualText;
  prioB: BilingualText;
  prioC: BilingualText;
}

export const SUPPORT_PAIRS: SupportPair[] = [
  {
    num: 1,
    category: 'ops',
    title: { en: 'Pair 1 — Sub & 2-Minute Shift Marshalls', es: 'Pareja 1 — Control de Cambios y Turnos de 2 Min' },
    prioA: {
      en: 'Track the 2-minute shift clock, give the 1:30 kneeling warning, and cue the next Color Squad (Red → Yellow → Blue → Black → Green) at the scorer’s table.',
      es: 'Llevar el reloj de turnos de 2 minutos, dar aviso al 1:30 y alistar a la siguiente Escuadra de Color en la mesa.',
    },
    prioB: {
      en: 'Back up Pair 10 at the scorer’s table during timeouts and check foul/possession arrows.',
      es: 'Respaldar a la Pareja 10 en la mesa durante tiempos fuera y verificar la flecha de posesión.',
    },
    prioC: {
      en: 'Float between Stations A–D calling out clean 8-minute station rotation whistles.',
      es: 'Apoyar entre Estaciones A–D anunciando las rotaciones limpias de 8 minutos.',
    },
  },
  {
    num: 2,
    category: 'court',
    title: { en: 'Pair 2 — Station Timers & Whistle Crew', es: 'Pareja 2 — Cronómetros y Ritmo de Estaciones' },
    prioA: {
      en: 'Run the 55-minute practice timeline (3:00–3:55 PM) so every warm-up, drill block, and water break starts on the exact minute.',
      es: 'Llevar el horario exacto de 55 minutos (3:00–3:55 PM) para iniciar cada bloque e hidratación a tiempo.',
    },
    prioB: {
      en: 'Step in for Pair 1 as backup 2-minute shift timers during full-court scrimmages.',
      es: 'Cubrir a la Pareja 1 como cronometristas de relevo de 2 minutos en partidos.',
    },
    prioC: {
      en: 'Announce "3:55 PM Pack-Up" so all players clear the court in time for the 4:00 PM sharp bus & parent pick-up.',
      es: 'Anunciar "3:55 PM Recoger" para que todos salgan puntuales al camión y recogida de las 4:00 PM.',
    },
  },
  {
    num: 3,
    category: 'ops',
    title: { en: 'Pair 3 — Court Quartermasters & Portable Scoreboard Crew', es: 'Pareja 3 — Intendentes de Cancha y Marcador Portátil' },
    prioA: {
      en: 'Set up balls, cones, and pinnies by 2:55 PM; pack, transport, and set up our portable scoreboard (with Pair 10) for Away Road Trips (1/26 @ BPA & 1/28 @ TCA).',
      es: 'Acomodar balones y conos a las 2:55 PM; empacar y montar nuestro marcador portátil (con Pareja 10) en Viajes Fuera (1/26 en BPA y 1/28 en TCA).',
    },
    prioB: {
      en: 'Verify game-ball inflation, spare squad shirts, and post-game spotless bench sweep at home and away venues.',
      es: 'Revisar presión de balones, camisetas extra y barrido de banca impecable en casa y visitante.',
    },
    prioC: {
      en: 'Return all equipment cleanly to Room C105 / gym cart by 3:58 PM every practice day.',
      es: 'Guardar todo el equipo ordenado en el Salón C105 / carrito del gimnasio antes de las 3:58 PM.',
    },
  },
  {
    num: 4,
    category: 'culture',
    title: { en: 'Pair 4 — Phoenix Hydration & Bench Sweep Crew', es: 'Pareja 4 — Hidratación en Phoenix y Banca Impecable' },
    prioA: {
      en: 'Organize the team water bottle rack (every student brings their own filled bottle!) and hand bottles fast during 2-minute swaps.',
      es: 'Organizar la zona de botellas personales (¡cada alumno trae su botella llena!) y pasarlas rápido en los cambios.',
    },
    prioB: {
      en: 'Lead the mandatory post-game spotless bench check—zero bottles, zero tape, zero trash left behind.',
      es: 'Dirigir la revisión obligatoria de banca impecable al final—cero botellas, cinta o basura.',
    },
    prioC: {
      en: 'Check in with outgoing Color Squads to confirm every player drinks water before re-entering.',
      es: 'Confirmar que cada escuadra saliente tome agua antes de volver a entrar a cancha.',
    },
  },
  {
    num: 5,
    category: 'court',
    title: { en: 'Pair 5 — Station A & B Rebound / Pass Assistants', es: 'Pareja 5 — Asistentes de Rebote y Pase (Estaciones A y B)' },
    prioA: {
      en: 'Keep Station A (5-Out) and Station B (2-3 Zone) moving at game pace by chasing loose balls and tracking team 3-pass scores.',
      es: 'Mantener el ritmo de Estación A (5-Afuera) y Estación B (Zona 2-3) recuperando balones y contando pases.',
    },
    prioB: {
      en: 'Serve as designated inbound passers during Station C press-break reps.',
      es: 'Servir como pasadores de saque durante las repeticiones de Estación C.',
    },
    prioC: {
      en: 'Report collective Station A & B Team Wins points to Coach Green at 3:50 PM.',
      es: 'Reportar al Sr. Green los puntos colectivos de Estaciones A y B a las 3:50 PM.',
    },
  },
  {
    num: 6,
    category: 'court',
    title: { en: 'Pair 6 — Station C & D Press / Cone Ops', es: 'Pareja 6 — Operadores de Presión y Conos (Estaciones C y D)' },
    prioA: {
      en: 'Place lane cones, enforce the 6-second press-break clock, and record clean 5-man swap times in Station D.',
      es: 'Colocar conos de carril, medir los 6 segundos contra presión y cronometrar cambios de 5 en Estación D.',
    },
    prioB: {
      en: 'Assist Pair 3 with quick cone teardown and floor dry-mopping for safe footing.',
      es: 'Ayudar a la Pareja 3 a recoger conos rápido y secar cualquier mancha en la duela.',
    },
    prioC: {
      en: 'Jump into open rebound/pass spots whenever any drill station needs extra ball flow.',
      es: 'Cubrir puestos de pase o rebote cuando cualquier estación necesite más ritmo.',
    },
  },
  {
    num: 7,
    category: 'culture',
    title: { en: 'Pair 7 — Sprint-Back & Team-Defense Trackers', es: 'Pareja 7 — Contadores de Regreso en Sprint y Defensa Grupal' },
    prioA: {
      en: 'Count whole-team 3.5-second sprint-backs and 3-second box-outs (ZERO individual stats—squad & team totals only!).',
      es: 'Contar regresos en sprint de 3.5s y bloqueos de rebote de 3s en equipo (¡CERO estadísticas individuales!).',
    },
    prioB: {
      en: 'Track total opponent points allowed per half to celebrate our Tiebreaker #2 Team Defense goal.',
      es: 'Registrar puntos totales permitidos al rival por mitad para celebrar la meta de Defensa de Equipo.',
    },
    prioC: {
      en: 'Share collective Team Wins milestone updates with Coach Green after every Friday practice.',
      es: 'Compartir avances de Victorias Colectivas con el Sr. Green cada viernes al terminar práctica.',
    },
  },
  {
    num: 8,
    category: 'culture',
    title: { en: 'Pair 8 — Positive Attitude & Bench Captains', es: 'Pareja 8 — Capitanes de Actitud Positiva y Banca' },
    prioA: {
      en: 'Lead instant standing high-fives during every 5-man swap and keep bench energy loud, encouraging, and zero-complaint.',
      es: 'Liderar choques de mano de pie en cada cambio de 5 y mantener la banca positiva, fuerte y sin quejas.',
    },
    prioB: {
      en: 'Remind teammates of "Next Play!" composure immediately after any mistake or tough whistle.',
      es: 'Recordar la compostura de "¡Siguiente Jugada!" al instante tras cualquier error o falta.',
    },
    prioC: {
      en: 'Welcome visiting teams and referees politely at Monte Vista Gym to represent Blue Devils pride.',
      es: 'Dar la bienvenida con respeto a equipos visitantes y árbitros en Monte Vista.',
    },
  },
  {
    num: 9,
    category: 'ops',
    title: { en: 'Pair 9 — Check-In, Bus & Pick-Up Marshalls', es: 'Pareja 9 — Asistencia, Camión Escolar y Recogida 4:00 PM' },
    prioA: {
      en: 'Check in all 5 Color Squads and Support Pairs by 2:55 PM and confirm every student knows their 4:00 PM Activity Bus or Parent Pick-Up plan.',
      es: 'Tomar asistencia a las 2:55 PM y confirmar que cada alumno sepa si toma el camión de las 4:00 PM o lo recogen sus padres.',
    },
    prioB: {
      en: 'Walk Activity Bus riders out promptly at 3:56 PM so nobody ever misses the 4:00 PM sharp bus departure.',
      es: 'Acompañar puntualmente a las 3:56 PM a los alumnos del camión escolar para salir a las 4:00 PM en punto.',
    },
    prioC: {
      en: 'Remind teammates on Tuesday afternoons that Wednesday has NO practice and NO 4:00 PM bus.',
      es: 'Recordar cada martes que el miércoles NO hay práctica ni camión escolar de las 4:00 PM.',
    },
  },
  {
    num: 10,
    category: 'ops',
    title: { en: 'Pair 10 — Film, Scorebook & Away Scoreboard Crew', es: 'Pareja 10 — Video, Mesa y Marcador en Viajes Fuera' },
    prioA: {
      en: 'Run the team scorebook (team score & fouls only—no individual scoring sheets) and team spacing film; pack & operate our portable scoreboard with Pair 3 for Road Trips (1/26 @ BPA & 1/28 @ TCA).',
      es: 'Llevar marcador y faltas de equipo (sin hojas individuales de puntos) y video de espaciado; empacar y operar el marcador portátil con Pareja 3 en Viajes Fuera (1/26 en BPA y 1/28 en TCA).',
    },
    prioB: {
      en: 'Verify final game score and opponent points allowed with referees after the final buzzer.',
      es: 'Confirmar marcador final y puntos permitidos con los árbitros al sonar el silbato final.',
    },
    prioC: {
      en: 'Help Pair 4 complete the final spotless bench sweep before loading the bus or heading to parent pick-up.',
      es: 'Ayudar a la Pareja 4 en la revisión final de banca impecable antes de salir del gimnasio.',
    },
  },
];

/* ============================================================================
   10-MINUTE AT-HOME SKILL LAB (NO HOOP NEEDED)
   ============================================================================ */
export interface HomeDrillBlock {
  id: string;
  durationSec: number;
  title: BilingualText;
  standardCue: BilingualText;
  quietCue: BilingualText;
  isFinisher?: boolean;
}

export const HOME_DRILLS: HomeDrillBlock[] = [
  {
    id: 'hd1',
    durationSec: 120,
    title: { en: '1. Ball Slaps, Finger Taps & Around-the-World', es: '1. Golpes de Balón, Yemas y Vueltas al Cuerpo' },
    standardCue: {
      en: 'Strong fingertips, eyes up looking at the wall—30s around the head, 30s waist, 30s knees, 30s figure-8.',
      es: 'Yemas firmes y vista al frente—30s cabeza, 30s cintura, 30s rodillas, 30s figura-8.',
    },
    quietCue: {
      en: 'Zero bouncing needed! Keep the ball tight in your hands with quick, silent figure-8 wraps.',
      es: '¡Cero bote! Mantén el balón firme en las manos con giros rápidos y silenciosos en figura-8.',
    },
  },
  {
    id: 'hd2',
    durationSec: 120,
    title: { en: '2. Low Pound Dribble + Eyes-Up Crossovers', es: '2. Bote Bajo Fuerte + Cambios Vista Arriba' },
    standardCue: {
      en: 'Stay in athletic stance: 40s right-hand pound, 40s left-hand pound, 40s low quick crossovers below knee height.',
      es: 'Postura atlética baja: 40s mano derecha, 40s mano izquierda, 40s cambios rápidos debajo de la rodilla.',
    },
    quietCue: {
      en: 'Apartment Quiet Option: Air-dribble / shadow ball-handling wraps + quick triple-threat jab steps (zero floor bounce).',
      es: 'Opción Silenciosa Depto: Giros rápidos sin botar + fintas explosivas de triple amenaza (cero ruido en el piso).',
    },
  },
  {
    id: 'hd3',
    durationSec: 120,
    title: { en: '3. Form Shooting Lying Down / Wall Target', es: '3. Mecánica de Tiro Acostado o Contra Pared' },
    standardCue: {
      en: 'Shoot straight up with elbow under ball, snap wrist cleanly ("hand in the cookie jar") so the ball spins straight back to your palm.',
      es: 'Tira recto hacia arriba con codo alineado y quiebre de muñeca limpio para que el balón regrese con giro a tu palma.',
    },
    quietCue: {
      en: 'Silent & ideal indoors: Lie on your back on carpet or a bed and complete 30 straight-spin wrist snaps.',
      es: 'Totalmente silencioso: Acostado boca arriba en tapete o cama, completa 30 tiros rectos con buen giro.',
    },
  },
  {
    id: 'hd4',
    durationSec: 120,
    title: { en: '4. 2-3 Zone Defensive Slides & 3-Second Box-Outs', es: '4. Desplazamientos Zona 2-3 y Bloqueos 3s' },
    standardCue: {
      en: 'Stay low without crossing feet: 2 slides left, 2 slides right, yell "SHOT!", pivot cleanly and hold a strong 3-second box-out.',
      es: 'Mantente bajo sin cruzar pies: 2 pasos izquierda, 2 derecha, grita "¡TIRO!", pivotea y sostén bloqueo 3 segundos.',
    },
    quietCue: {
      en: 'Soft socks/barefoot slides on carpet or rug; whisper-call "Shot!" and hold deep athletic balance.',
      es: 'Desplazamientos suaves en calcetines sobre tapete; enfócate en el pivote silencioso y equilibrio bajo.',
    },
  },
  {
    id: 'hd5',
    durationSec: 120,
    title: { en: '5. 2-Minute Shift Finisher (30s Work / 15s Recover)', es: '5. Remate de Turno 2 Min (30s Trabajo / 15s Recuperación)' },
    standardCue: {
      en: 'Simulate a full Blue Devils 2-minute shift! Alternate 30 seconds of fast feet / high-knees with 15 seconds of deep recovery breaths.',
      es: '¡Simula un turno completo de 2 minutos Blue Devils! Alterna 30s de pies rápidos con 15s de respiración profunda.',
    },
    quietCue: {
      en: 'Quiet Apartment Finisher: 30s low wall-sit or rapid shadow footwork on toes + 15s slow nasal recovery breaths.',
      es: 'Opción Silenciosa: 30s sentadilla isométrica en pared o puntas rápidas silenciosas + 15s respiración profunda.',
    },
    isFinisher: true,
  },
];

/* ============================================================================
   PHOENIX GAME-DAY FUEL & HYDRATION GUIDE
   ============================================================================ */
export interface FuelStage {
  id: string;
  step: BilingualText;
  name: BilingualText;
  water: BilingualText;
  food: BilingualText;
  tip: BilingualText;
}

export const FUEL_TIMELINE: FuelStage[] = [
  {
    id: 'night',
    step: { en: 'Step 1 · Night Before', es: 'Paso 1 · Noche Anterior' },
    name: { en: 'Load Water & Complex Carbs', es: 'Carga de Agua y Carbohidratos Buenos' },
    water: { en: '2 full glasses with dinner + 1 before bed', es: '2 vasos grandes en la cena + 1 antes de dormir' },
    food: {
      en: 'Rice & beans, pasta with chicken/meat sauce, tortillas with lean protein, or baked potato + veggies, plus 8–9 hours of sleep.',
      es: 'Arroz y frijoles, pasta con pollo o carne, tortillas con proteína magra o papa al horno con verduras, y 8–9 horas de sueño.',
    },
    tip: {
      en: 'Set out your official Color Squad shirt and fill your labeled water bottle tonight so you never rush in the morning.',
      es: 'Deja lista tu camiseta de Escuadra de Color y tu botella marcada esta noche para salir sin prisas.',
    },
  },
  {
    id: 'school',
    step: { en: 'Step 2 · School Day', es: 'Paso 2 · Durante la Escuela' },
    name: { en: 'Steady Sipping All Day in Phoenix Dry Air', es: 'Hidratación Constante en el Aire Seco de Phoenix' },
    water: { en: 'Finish 2 full bottle refills before 2:38 PM dismissal', es: 'Termina 2 recargas completas antes de las 2:38 PM' },
    food: {
      en: 'Real breakfast (eggs, oatmeal, or peanut butter toast + fruit) and full school lunch—never skip lunch before a 4:30 or 5:30 PM tip-off.',
      es: 'Desayuno real (huevos, avena o pan con crema de cacahuate + fruta) y almuerzo completo—nunca te saltes la comida antes de jugar.',
    },
    tip: {
      en: 'Wait until you feel thirsty in Phoenix and you are already behind! Sip water between every class period.',
      es: 'Si esperas a sentir sed en Phoenix ya vas tarde. Toma sorbos de agua entre cada clase.',
    },
  },
  {
    id: 'pregame',
    step: { en: 'Step 3 · Pre-Game (2:40–3:45 PM)', es: 'Paso 3 · Antes del Juego (2:40–3:45 PM)' },
    name: { en: 'Light, Fast-Digesting Shift Fuel', es: 'Energía Ligera y Rápida Antes del Salto' },
    water: { en: 'Refill bottle at 2:38 PM dismissal; steady sips only', es: 'Rellena tu botella a las 2:38 PM; sorbos tranquilos' },
    food: {
      en: 'Banana or orange slices, turkey or PB&J sandwich, pretzels, granola bar, or apple slices 60–90 minutes before tip-off.',
      es: 'Plátano o gajos de naranja, sándwich de pavo o PB&J, pretzels, barra de granola o manzana 60–90 min antes de jugar.',
    },
    tip: {
      en: 'Skip Takis, hot chips, energy drinks, soda, and heavy fast food—they trigger 3rd-quarter stomach cramps and heavy legs.',
      es: 'Evita Takis, papas picantes, bebidas energéticas, sodas y comida rápida grasosa—causan calambres y piernas pesadas.',
    },
  },
  {
    id: 'halftime',
    step: { en: 'Step 4 · Halftime & 2-Min Swaps', es: 'Paso 4 · Medio Tiempo y Cambios de 2 Min' },
    name: { en: 'Quick Sip + Breathe Deep', es: 'Sorbos Rápidos y Respiración Profunda' },
    water: { en: '3–4 big sips from YOUR OWN bottle every bench swap', es: '3–4 sorbos de TU PROPIA botella en cada cambio' },
    food: {
      en: 'Orange slices, half a banana, or a small handful of pretzels if playing the 5:30 PM second game.',
      es: 'Gajos de naranja, medio plátano o un puñito de pretzels si te toca el segundo juego a las 5:30 PM.',
    },
    tip: {
      en: 'Remember the mandatory CSD rule: no shared water at district gyms. Keep your own labeled bottle with Pair 4.',
      es: 'Recuerda la regla del distrito: no hay agua compartida en gimnasios. Mantén tu botella marcada con la Pareja 4.',
    },
  },
  {
    id: 'postgame',
    step: { en: 'Step 5 · Post-Game Recovery', es: 'Paso 5 · Recuperación Después del Juego' },
    name: { en: 'Refuel Within 45 Minutes', es: 'Recarga en los Primeros 45 Minutos' },
    water: { en: '1 full bottle of water + low-fat chocolate milk', es: '1 botella llena de agua + leche con chocolate baja en grasa' },
    food: {
      en: 'Chocolate milk or yogurt + balanced family dinner (protein + rice/pasta/tortillas + fruit or veggies) to rebuild legs for tomorrow.',
      es: 'Leche con chocolate o yogur + cena familiar balanceada (proteína + arroz/pasta/tortillas + fruta o verdura) para recuperar piernas.',
    },
    tip: {
      en: 'Before leaving the gym, finish the spotless bench sweep with your Color Squad and thank your ride!',
      es: 'Antes de salir del gimnasio, deja la banca impecable con tu Escuadra de Color y agradece a quien te lleva.',
    },
  },
];

export const GREEN_LIGHT_FOODS: BilingualText[] = [
  { en: 'Cold water all day in your own labeled bottle (4 refills target)', es: 'Agua fría todo el día en tu botella marcada (meta: 4 recargas)' },
  { en: 'Fresh fruit: bananas, orange slices, apples, grapes', es: 'Fruta fresca: plátanos, naranja en gajos, manzanas, uvas' },
  { en: 'Turkey sandwich or classic PB&J on whole wheat bread', es: 'Sándwich de pavo o PB&J (crema de cacahuate y mermelada)' },
  { en: 'Pretzels, salted crackers, or light trail mix (sodium helps prevent Phoenix cramps)', es: 'Pretzels o galletas saladas ligeras (el sodio evita calambres en Phoenix)' },
  { en: 'Low-fat chocolate milk or string cheese after games for muscle recovery', es: 'Leche con chocolate baja en grasa o queso después del juego para recuperación' },
];

export const RED_LIGHT_TRAPS: BilingualText[] = [
  { en: 'Takis, Hot Cheetos & spicy/greasy chips before tip-off (stomach burn & cramps)', es: 'Takis, Hot Cheetos y papas picantes antes de jugar (acidez y calambres)' },
  { en: 'Energy drinks (Prime Energy, Monster, Red Bull) — dangerous heart spike & crash', es: 'Bebidas energéticas (Monster, Red Bull, etc.) — picos riesgosos y bajón fuerte' },
  { en: 'Soda & sugary juice punches before games (dehydration + 2nd-half fatigue)', es: 'Sodas y jugos con mucha azúcar antes del juego (deshidratación y fatiga)' },
  { en: 'Heavy fast food (burgers, fries, greasy pizza) right before 4:30 / 5:30 PM games', es: 'Comida rápida pesada (hamburguesas, papas fritas, pizza grasosa) antes de jugar' },
  { en: 'Skipping lunch or forgetting your own water bottle at home', es: 'Saltarte el almuerzo u olvidar tu propia botella de agua en casa' },
];

/* ============================================================================
   CONTACT COACH GREEN — EXACTLY 3 OFFICIAL TOPICS
   ============================================================================ */
export interface SelectOption {
  id: string;
  en: string;
  es: string;
}

export const CONTACT_TOPICS: SelectOption[] = [
  { id: 'family', en: 'Family Schedule / Ride Note', es: 'Horario Familiar / Nota de Transporte' },
  { id: 'question', en: 'Parent Question', es: 'Pregunta de Padres' },
  { id: 'crew', en: 'Support Crew Check-In', es: 'Reporte de Equipo de Apoyo' },
];

export const CONTACT_UNITS: SelectOption[] = [
  { id: 'red', en: 'Red Squad (5-Man Unit)', es: 'Escuadra Roja (Unidad de 5)' },
  { id: 'yellow', en: 'Yellow Squad (5-Man Unit)', es: 'Escuadra Amarilla (Unidad de 5)' },
  { id: 'blue', en: 'Blue Squad (5-Man Unit)', es: 'Escuadra Azul (Unidad de 5)' },
  { id: 'black', en: 'Black Squad (5-Man Unit)', es: 'Escuadra Negra (Unidad de 5)' },
  { id: 'green', en: 'Green Squad (5-Man Unit)', es: 'Escuadra Verde (Unidad de 5)' },
  { id: 'crew', en: 'Support Manager Pair (Pairs 1–10)', es: 'Pareja de Apoyo (Parejas 1–10)' },
];

export const CONTACT_DAYS: SelectOption[] = [
  { id: 'today', en: 'Today', es: 'Hoy' },
  { id: 'mon', en: 'Monday Practice / Game', es: 'Lunes (Práctica / Juego)' },
  { id: 'tue', en: 'Tuesday Practice / Game', es: 'Martes (Práctica / Juego)' },
  { id: 'thu', en: 'Thursday Practice / Game', es: 'Jueves (Práctica / Juego)' },
  { id: 'fri', en: 'Friday Practice / Eligibility', es: 'Viernes (Práctica / Elegibilidad)' },
];

export const FAMILY_PLEDGE: BilingualText[] = [
  {
    en: 'Cheer loudly for ALL 5 Color Squads and all 10 Support Pairs—celebrate hustle, extra passes, and teamwork over individual points.',
    es: 'Animar con entusiasmo a las 5 Escuadras de Color y las 10 Parejas de Apoyo—celebrando el esfuerzo y los pases extra más que puntos individuales.',
  },
  {
    en: 'Respect officials, opposing players, visiting schools, and coaches at every Creighton District gym (zero sideline arguing).',
    es: 'Respetar a los árbitros, equipos rivales, escuelas y entrenadores en cada gimnasio del Distrito Creighton (cero discusiones desde la grada).',
  },
  {
    en: 'Let Coach Mr. Green handle court coaching and 2-minute rotations so students hear one clear, positive voice on the floor.',
    es: 'Permitir que el Entrenador Sr. Green dirija la cancha y las rotaciones de 2 minutos para que los alumnos escuchen una sola voz clara.',
  },
  {
    en: 'Support prompt 4:00 PM pick-up on Mon/Tue/Thu/Fri, remember Wednesdays have no practice/no bus, and review weekly eligibility sheets together.',
    es: 'Apoyar la recogida puntual a las 4:00 PM (lun/mar/jue/vie), recordar que los miércoles no hay práctica ni camión, y revisar juntos la hoja semanal de elegibilidad.',
  },
];

/* ============================================================================
   BILINGUAL UI STRINGS (English & Natural Arizona/Mexican Spanish)
   ============================================================================ */
export const UI: Record<Lang, Record<string, string>> = {
  en: {
    brandTitle: 'MV Team Win',
    brandSub: 'Monte Vista Blue Devils Boys Basketball',
    tabBulletin: 'Bulletin',
    tabBoard: 'Board & Film',
    tabSchedule: 'Schedule',
    tabEligibility: 'Eligibility',
    tabDrills: 'Drill Lab',
    tabHome: 'At-Home Lab',
    tabFuel: 'Fuel Guide',
    tabContact: 'Contact',
    mobBulletin: 'Home',
    mobBoard: 'Film',
    mobSchedule: 'Sched',
    mobEligibility: 'Elig',
    mobDrills: 'Drills',
    mobHome: 'HomeLab',
    mobFuel: 'Fuel',
    mobContact: 'Text',

    /* Next Game Countdown Hero (Phoenix UTC-07:00) */
    cdKicker: 'LIVE VARSITY SCOREBOARD · PHOENIX TIME (MST / UTC-7)',
    cdDays: 'DAYS',
    cdHours: 'HOURS',
    cdMins: 'MINS',
    cdSecs: 'SECS',
    cdBadgeHome: 'AT MONTE VISTA',
    cdBadgeAway: 'AWAY ROAD TRIP',
    cdBadgePost: 'POSTSEASON',
    cdCopyAddr: 'Copy Gym Address',
    cdCopiedAddr: 'Gym Address Copied!',
    cdWaterPill: 'Pack Filled Water Bottle',
    cdLiveTitle: 'GAME IN PROGRESS — GO BLUE DEVILS!',
    cdLiveSub: '2-Minute Shifts • Conditioning • Teamwork • Positive Attitude',
    cdSeasonDoneTitle: '2026–27 Season Complete — Proud of All 40 Blue Devils!',
    cdSeasonDoneSub:
      'Thank you to all 5 Color Squads, 10 Support Manager Pairs, teachers, and families for an unforgettable Blue Devils season.',

    /* Board & Film Tab */
    boardTitle: 'Team Board, Photos & Game Film',
    boardSub:
      'Coach-moderated messages, team photos, and Pair 10 iPad teaching clips. FERPA-safe (zero student full names) and Team Wins only.',
    boardShareBtn: 'Share a Photo or Clip With Coach',
    boardCatAll: 'All Posts',
    boardCatMsg: 'Coach Messages',
    boardCatPhoto: 'Team Photos',
    boardCatFilm: 'Game Film',
    boardPillarAll: 'All Pillars',
    pillarConditioning: 'Conditioning',
    pillarTeamwork: 'Teamwork',
    pillarAttitude: 'Positive Attitude',
    pillarLogistics: 'Logistics',
    boardFilmNoteTitle: '5-Man Unit Film Study Note',
    boardOpenClip: 'Open Clip in New Tab',
    boardTapZoom: 'Tap photo to view full screen',
    boardPhotoFallback: 'Blue Devils Team Board Photo Slot — Coach Green can paste a Google Drive photo link in TEAM_DATA or the Live Sheet.',
    boardFilmFallback: 'Pair 10 iPad Teaching Clip Slot — Paste a Google Drive video link or .mp4 URL in TEAM_DATA to embed 16:9 film here.',
    boardEmpty: 'No posts match those filters right now. Try selecting All Posts or All Pillars.',
    boardLiveLoaded: 'Live Google Sheet feed connected',
    shareModalTitle: 'Share a Photo or Clip With Coach Green',
    shareModalSub:
      'All public posts on mvteam.win are Coach-moderated for student privacy (FERPA). Paste your Google Drive share link and a short caption without student full names.',
    shareTypeLbl: '1. What are you sharing?',
    shareTypePhoto: 'Team Photo (Google Drive Link)',
    shareTypeFilm: 'Game Film Clip (Pair 10 / Drive Link)',
    sharePillarLbl: '2. Blue Devils Pillar Tag',
    shareUrlLbl: '3. Google Drive Link',
    shareUrlPh: 'https://drive.google.com/file/d/...',
    shareCaptionLbl: '4. Short FERPA-Safe Caption (Zero Full Names)',
    shareCaptionPh: 'Example: Blue Squad 5-man swap hustle before tip-off at Monte Vista Gym!',
    shareTextBtn: 'Text Link to Coach Green (619-807-3603)',
    shareEmailBtn: 'Email Link to Coach Green',
    shareCopyBtn: 'Copy Submission',
    shareCopiedMsg: 'Copied!',
    closeLabel: 'Close',

    /* Practice / Bus / Wednesday Alert */
    busRegularTitle: 'Mon · Tue · Thu · Fri — Practice 3:00–3:55 PM · 4:00 PM Sharp Bus & Pick-Up',
    busRegularText:
      'School dismisses at 2:38 PM (players change, fill their own water bottle & report by 2:55 PM). Practice runs 3:00–3:55 PM. Activity Bus departs at 4:00 PM sharp AND Parent Pick-Up is at 4:00 PM.',
    promptPickupLine: 'Courteous Family Reminder: Please be prompt in picking up students at 4:00 PM sharp.',
    busWedTitle: 'WEDNESDAYS: NO PRACTICE & NO TRANSPORTATION',
    busWedText:
      'Wednesday is a student half-day for teacher training. There is NO basketball practice and NO 4:00 PM bus on Wednesdays. Students go home at regular Wednesday early dismissal.',

    /* 3 Mandatory CSD Game-Day Rules */
    csdRulesTitle: '3 Mandatory Creighton District Game-Day Rules',
    csdRulesSub: 'Every player, Color Squad, and Support Manager Pair follows these standards at Monte Vista and on road trips.',
    csdRule1Title: '1. Bring Your Own Water Bottle',
    csdRule1Body:
      'Every player and support crew member must bring their own filled, labeled water bottle—no shared water is provided at district gyms.',
    csdRule2Title: '2. Clean Every Bench After Games',
    csdRule2Body:
      'Color Squads and Support Crew sweep the entire bench area spotless after every practice and game—zero bottles, zero tape, zero trash.',
    csdRule3Title: '3. Portable Scoreboard Crew Duty',
    csdRule3Body:
      'Support Pairs 3 & 10 pack and set up our portable scoreboard for both Away Road Trips: Tue, Jan 26 @ Biltmore Prep and Thu, Jan 28 @ The Creighton Academy.',

    /* Bulletin */
    heroKicker: 'mvteam.win · Monte Vista Elementary School · Phoenix, AZ',
    heroTitle: 'Monte Vista Blue Devils Boys Basketball',
    heroWelcome:
      'Welcome from Coach Mr. Green (Room C105 | cgreen@creightonschools.org | Parent Text: 619-807-3603). 6th, 7th & 8th grade boys competing as one united 40-Strong program—zero individual stats, zero solo leaderboards, and Team Wins only.',
    heroBtnElig: 'Print Eligibility Form',
    heroBtnSched: '2026–27 Schedule',
    heroBtnContact: 'Text Coach Green',
    nextGameKicker: 'Next Upcoming Game · 2026–27 Creighton District',
    nextGameTipoff: 'Boys Tip-Off:',
    nextGameBtn: 'Full Schedule & Gyms',
    squadsTitle: 'Our 5 Official Blue Devils Shirt & Squad Colors',
    squadsSub: 'All 5 Color Squads rotate cleanly through 2-minute full-sprint shifts and Round-Robin drill stations.',
    pillarsTitle: 'Three Non-Negotiable Blue Devils Pillars',
    p1Num: '01 · Conditioning',
    p1Title: 'Full-Sprint 2-Minute Shifts',
    p1Desc: 'Because all 5 players swap every 2 minutes, nobody saves legs. Sprint back on defense and recover on the bench.',
    p2Num: '02 · Teamwork',
    p2Title: '"Score More Points" Together',
    p2Desc: 'No solo hero ball. Move the ball in 5-Out flow and always make the "One More" extra pass for the best team shot.',
    p3Num: '03 · Positive Attitude',
    p3Title: 'Loud Voices, Spotless Benches',
    p3Desc: 'Next-play composure, instant 5-man swap high-fives, zero ref complaints, and total respect for everyone in the gym.',
    bulletinTitle: 'Team & Parent Bulletin Board',
    bulletinSub: 'Filter official updates from Coach Mr. Green (Room C105).',
    filterAll: 'All Updates',
    filterSchedule: 'Schedule & Bus',
    filterEligibility: 'Eligibility',
    filterGear: 'Water & Gear',
    filterCulture: 'Culture',
    winsTitle: '40-Strong Collective Team Wins Meters',
    winsSub: 'Whole-program milestones only—ZERO individual scoring stats or student names (FERPA-safe).',
    winsAll: 'All Pillars',
    winsOf: 'of',

    /* Schedule */
    schedFlowTitle: 'Daily After-School Flow (Mon · Tue · Thu · Fri)',
    flow1Time: '2:38 PM — School Dismissal',
    flow1Desc: 'Change into official squad shirt, fill your own water bottle, and report to the court by 2:55 PM.',
    flow2Time: '3:00 PM – 3:55 PM — Practice',
    flow2Desc: '55 high-tempo minutes: Stations A–D across all 5 Color Squads and rapid 2-minute shift scrimmages.',
    flow3Time: '4:00 PM Sharp — Bus & Pick-Up',
    flow3Desc: 'Activity Bus departs at 4:00 PM AND Parent Pick-Up is at 4:00 PM. Please be prompt in picking up students at 4:00 PM.',
    schedWeekTitle: 'Weekly Practice & Transportation Matrix (Mon–Fri)',
    busYesLabel: 'Practice 3:00–3:55 PM · 4:00 PM Bus & Pick-Up',
    busNoLabel: 'NO PRACTICE & NO TRANSPORTATION',
    schedGamesTitle: 'Official 2026–27 Boys Basketball Schedule',
    schedGamesSub: '8-Game Regular Season + Postseason · Boys Tip-Off: 1st Game = 4:30 PM | 2nd Game = 5:30 PM',
    gamesFilterAll: 'All',
    gamesFilterMv: 'At Monte Vista (6)',
    gamesFilterRoad: 'Away Road Trips (2)',
    gamesFilterPost: 'Postseason',
    colGame: 'Game',
    colDate: 'Date',
    colMatchup: 'Matchup',
    colTipoff: 'Boys Tip-Off',
    colVenue: 'Venue & Address',
    siteMv: 'At Monte Vista',
    siteRoad: 'Road Trip',
    sitePost: 'Postseason',
    gymDirTitle: 'Creighton District Gym Directory',
    gymDirSub: 'One-tap address copy for GPS directions. Check the special 37th Street gate entry alert for Iron Mountain.',
    btnCopyAddr: 'Copy Address',
    btnCopiedAddr: 'Address Copied!',
    playoffTitle: 'CSD League Standings & Team-Defense Tiebreaker',
    playoffSub: 'Team defense directly decides Top-4 playoff seeding—zero individual stat chasing.',
    playoffWin: 'Win = 3 pts',
    playoffTie: 'Tie = 1 pt',
    playoffLoss: 'Loss = 0 pts',
    playoffTbTitle: 'Tiebreaker #2 = Fewest Points Allowed (Team Defense)',
    playoffTbBody:
      'Top 4 teams qualify for the Tue, Feb 23 CSD League Playoffs (#1 vs #4 & #2 vs #3 at higher seed’s gym). Fresh-legs 2-minute shifts, 3.5-second sprint-backs, compact 2-3 zone talk, and 3-second box-outs win Tiebreaker #2 together.',

    /* Eligibility */
    eligTitle: 'Weekly Academic & Behavior Eligibility',
    eligSub: 'Student-athletes lead in the classroom first. Weekly signed forms are due to Coach Mr. Green in Room C105.',
    eligPrintBtn: 'Print Weekly Eligibility Form',
    eligPolicyTitle: 'Two-Step Weekly Eligibility Policy',
    eligStdLabel: 'Weekly Standard — Room C105',
    eligStdTitle: 'C or Above in All Classes + Satisfactory Behavior',
    eligStdBody:
      'Every week, students submit this signed form to Room C105 showing a C or above in every class, missing-work status, and satisfactory behavior.',
    eligStep1Label: 'Step 1 — Any Grade Below C or Behavior Issue',
    eligStep1Title: '1-Week Non-Playing Probation',
    eligStep1Body:
      'The student remains on the team during that 1-week window to fix missing work or behavior, but is NOT eligible to play in games.',
    eligStep2Label: 'Step 2 — Unresolved After 1 Week',
    eligStep2Title: 'No Longer Eligible to Participate on the Team',
    eligStep2Body:
      'If any grade below a C or behavioral issue remains unresolved after the 1-week probation period, the student is no longer eligible to participate on the team.',
    eligPreviewHeading: '1-Page Printable US Letter Eligibility Form',
    eligPreviewSub: 'Tap "Print Weekly Eligibility Form" above—navigation hides automatically for a clean single-page black-and-white sheet.',
    sheetTitle: 'Monte Vista Blue Devils Weekly Academic & Behavior Eligibility Form',
    sheetSub: 'Grades 6–8 Boys Basketball · mvteam.win · Coach Mr. Green (Room C105 | cgreen@creightonschools.org | Text: 619-807-3603)',
    sheetStudent: 'Student Name:',
    sheetGrade: 'Grade ( 6  /  7  /  8 ):',
    sheetSquad: 'Squad Color (Red / Yellow / Blue / Black / Green) or Crew Pair:',
    sheetWeek: 'Week Of:',
    shCol1: 'Period / Class',
    shCol2: 'Grade (Circle)',
    shCol3: 'Missing Work',
    shCol4: 'Behavior (Circle)',
    shCol5: 'Teacher Signature & Date',
    shGradeOpts: 'A   B   C   D   F',
    shMissOpts: 'Y  /  N',
    shBehOpts: 'S   /   N   /   U',
    sheetPolicyNote:
      'POLICY: All classes must be C or above with Satisfactory (S) behavior. Step 1: Any grade below C or behavior issue = 1-Week Probation (remains on team to fix work/behavior; NOT eligible to play in games). Step 2: Unresolved after 1 week = No longer eligible to participate on the team.',
    sheetStudentSig: 'Student Signature & Date:',
    sheetParentSig: 'Parent / Guardian Signature & Phone:',
    sheetCoachBox:
      'Coach Mr. Green Room C105 Clearance:    [  ] Cleared to Play     [  ] 1-Week Probation (No Games)     [  ] Ineligible',
    eligTextTitle: 'Optional Parent Text Confirmation (619-807-3603)',
    eligTextSub: 'FERPA-safe quick text letting Coach Green know you reviewed and signed your student’s weekly sheet.',
    eligTextStudentLbl: 'Student First Name + Last Initial (FERPA-Safe)',
    eligTextBtn: 'Text Coach Green (619-807-3603)',

    /* Drill Lab */
    shiftTitle: '2-Minute Squad Shifts & 5 Functional Unit Roles',
    shiftSub: 'Zero scripted plays. All 5 Color Squads play fast, spaced basketball and rotate fresh legs every 120 seconds.',
    shift1Time: '0:00 — Fresh 5 On Floor',
    shift1Text: 'All 5 players sprint at 100% intensity—no saving energy.',
    shift2Time: '1:30 — Scorer’s Table Warning',
    shift2Text: 'Pair 1 cues the next Color Squad (Red → Yellow → Blue → Black → Green) to kneel ready at the table.',
    shift3Time: '2:00 — Dead-Ball 5-Man Swap',
    shift3Text: 'All 5 swap cleanly at the first dead ball with loud high-fives and instant hydration.',
    rolesHint: 'Tap any of the 5 Functional Unit Roles to inspect Offense, Defense, and Voice Callouts:',
    roleOffense: 'Offense (5-Out Flow)',
    roleDefense: 'Defense (Compact 2-3 Zone)',
    roleCallout: 'Voice Callout',
    roleImpact: 'How It Helps All 5 Win Together',
    courtTitle: 'Interactive Animated Half-Court (Stations A–D)',
    courtSub: 'Select Station A, B, C, or D and tap Play to animate 5-player spacing, cuts, and zone shifts.',
    btnPlay: 'Play Animation',
    btnPause: 'Pause Animation',
    btnStep: 'Next Step',
    scoredByLabel: 'Squad Manager Scoring Standard:',
    keyCuesLabel: 'Key Coaching Cues:',
    legendOff: 'Blue Devils Unit (1–5)',
    legendDef: 'Opposition (X)',
    legendBall: 'Ball',
    pairsTitle: '10 Two-Person Support Pairs Explorer',
    pairsSub: 'FERPA-safe (Pairs 1–10, zero student names). Includes Priority A Primary Post, Priority B Crossover Backup, and Priority C Float.',
    pairsSearchPh: 'Search Pair 1–10, scoreboard, water, bus, bench...',
    pairsAll: 'All 10 Pairs',
    pairsOps: 'Game Ops',
    pairsCourt: 'Court & Drills',
    pairsCulture: 'Culture & Bench',
    prioA: 'Priority A — Primary Post',
    prioB: 'Priority B — Crossover Backup',
    prioC: 'Priority C — Round-Robin Float',

    /* At-Home Lab */
    homeTitle: '10-Minute At-Home Skill Lab (No Hoop Needed)',
    homeSub: 'Built for apartments, living rooms, patios, or driveways—perfect for Wednesdays (no practice) and weekends.',
    timerStart: 'Start Timer',
    timerPause: 'Pause',
    timerReset: 'Reset',
    timerPrev: 'Previous',
    timerNext: 'Next Drill',
    soundOn: 'Whistle Beep: On',
    soundOff: 'Whistle Beep: Off',
    quietOn: 'Apartment Quiet Mode: On',
    quietOff: 'Apartment Quiet Mode: Off',
    finisherWork: 'WORK — 30s FAST FEET!',
    finisherRecover: 'RECOVER — 15s DEEP BREATHS',
    homeSessionsLbl: 'Sessions completed on this device:',
    homeDoneBanner: '10-Minute Session Complete! Grab a big glass of water and bring that energy to your Color Squad.',

    /* Fuel Guide */
    fuelTitle: 'Phoenix Game-Day Fuel & Hydration Guide',
    fuelSub: 'Dry desert air drains fluids before you feel thirsty. Follow all 5 stages to prevent 3rd-quarter leg cramps.',
    waterTitle: 'Daily 4-Bottle Phoenix Hydration Check-In',
    waterSub: 'Tap each school-day refill checkpoint (saved privately on your device).',
    b1: '1. Morning Wake-Up',
    b2: '2. Lunch Period',
    b3: '3. 2:38 PM Dismissal',
    b4: '4. 3:00 PM Practice / Game',
    greenTitle: 'Green Light Fuel (Power Your 2-Min Shifts)',
    redTitle: 'Red Light Traps (Skip Before Tip-Off)',
    fuelWaterLbl: 'Hydration Target:',
    fuelTipLbl: 'Phoenix Tip:',

    /* Contact */
    contactTitle: 'Contact Coach Green',
    contactBannerTitle: 'Mr. Green • Room C105 • Text: 619-807-3603 • Email: cgreen@creightonschools.org',
    contactBannerSub:
      'Build a quick, FERPA-safe check-in message below. Texting 619-807-3603 is the fastest way for family schedule/ride notes or parent questions.',
    ferpaTitle: 'FERPA Privacy Reminder',
    ferpaBody: 'Use Student First Name + Last Initial only (e.g., "Mateo R."). Never enter full last names or student IDs.',
    lblTopic: '1. Topic',
    lblStudent: '2. Student First Name + Last Initial',
    phStudent: 'Example: Mateo R.',
    lblUnit: '3. Color Squad or Support Pair',
    lblDay: '4. Practice / Game Day',
    lblNotes: '5. Short Details (Optional)',
    phNotes: 'Example: Picking up promptly at 4:00 PM today, or family schedule update for Thursday.',
    previewTitle: 'Ready-to-Send Message Preview',
    btnSms: 'Send Text to Coach Green (619-807-3603)',
    btnCopy: 'Copy Message',
    btnCopied: 'Copied Message & Number!',
    btnEmail: 'Email Draft',
    btnPrintSlip: 'Print Room C105 Slip',
    btnSaveDevice: 'Save to Device Log',
    savedLogTitle: 'Saved Privately on This Device',
    savedLogClear: 'Clear',
    savedLogEmpty: 'No notes saved yet. Nothing is sent to any external server.',
    pledgeTitle: 'Blue Devils Positive Sideline Family Pledge',
    pledgeSub: 'How families and fans help Monte Vista win with pride on and off the scoreboard at mvteam.win.',
    footerLeft: 'mvteam.win · Monte Vista Elementary School · Phoenix, AZ · Coach Mr. Green (Room C105 · cgreen@creightonschools.org · Text: 619-807-3603)',
    footerRight: '5 Color Squads & 10 Support Pairs · Privacy-First (FERPA) · ContentKeeper-Safe',
  },

  es: {
    brandTitle: 'MV Team Win',
    brandSub: 'Básquetbol Varonil Blue Devils Monte Vista',
    tabBulletin: 'Boletín',
    tabBoard: 'Tablero y Video',
    tabSchedule: 'Calendario',
    tabEligibility: 'Elegibilidad',
    tabDrills: 'Ejercicios',
    tabHome: 'En Casa',
    tabFuel: 'Nutrición',
    tabContact: 'Contacto',
    mobBulletin: 'Inicio',
    mobBoard: 'Video',
    mobSchedule: 'Juego',
    mobEligibility: 'Eleg.',
    mobDrills: 'Cancha',
    mobHome: 'Casa',
    mobFuel: 'Agua',
    mobContact: 'Texto',

    /* Next Game Countdown Hero (Phoenix UTC-07:00) */
    cdKicker: 'MARCADOR EN VIVO · HORA DE PHOENIX (MST / UTC-7)',
    cdDays: 'DÍAS',
    cdHours: 'HORAS',
    cdMins: 'MIN',
    cdSecs: 'SEG',
    cdBadgeHome: 'EN MONTE VISTA',
    cdBadgeAway: 'VIAJE FUERA',
    cdBadgePost: 'POSTEMPORADA',
    cdCopyAddr: 'Copiar Dirección del Gimnasio',
    cdCopiedAddr: '¡Dirección Copiada!',
    cdWaterPill: 'Trae Tu Botella de Agua Llena',
    cdLiveTitle: '¡JUEGO EN CURSO — VAMOS BLUE DEVILS!',
    cdLiveSub: 'Turnos de 2 Minutos • Acondicionamiento • Trabajo en Equipo • Actitud Positiva',
    cdSeasonDoneTitle: 'Temporada 2026–27 Completada — ¡Orgullosos de los 40 Blue Devils!',
    cdSeasonDoneSub:
      'Gracias a las 5 Escuadras de Color, 10 Parejas de Apoyo, maestros y familias por una temporada inolvidable.',

    /* Board & Film Tab */
    boardTitle: 'Tablero del Equipo, Fotos y Video de Juego',
    boardSub:
      'Mensajes moderados por el Entrenador, fotos del equipo y clips educativos de iPad de la Pareja 10. Seguro FERPA (sin nombres completos) y solo Victorias de Equipo.',
    boardShareBtn: 'Compartir Foto o Video con el Sr. Green',
    boardCatAll: 'Todo',
    boardCatMsg: 'Mensajes',
    boardCatPhoto: 'Fotos',
    boardCatFilm: 'Video de Juego',
    boardPillarAll: 'Todos los Pilares',
    pillarConditioning: 'Acondicionamiento',
    pillarTeamwork: 'Trabajo en Equipo',
    pillarAttitude: 'Actitud Positiva',
    pillarLogistics: 'Logística',
    boardFilmNoteTitle: 'Nota de Estudio en Video (Unidad de 5)',
    boardOpenClip: 'Abrir Video en Pestaña Nueva',
    boardTapZoom: 'Toca la foto para ver en pantalla completa',
    boardPhotoFallback: 'Espacio de Foto del Tablero Blue Devils — El Sr. Green puede pegar un enlace de foto de Google Drive en TEAM_DATA o en la Hoja en Vivo.',
    boardFilmFallback: 'Espacio de Clip de Estudio Pareja 10 — Pega un enlace de video de Google Drive o archivo .mp4 en TEAM_DATA para reproducirlo aquí en 16:9.',
    boardEmpty: 'No hay publicaciones con esos filtros. Prueba seleccionando Todo o Todos los Pilares.',
    boardLiveLoaded: 'Hoja de Google en vivo conectada',
    shareModalTitle: 'Compartir Foto o Clip con el Entrenador Sr. Green',
    shareModalSub:
      'Todas las publicaciones en mvteam.win son revisadas primero por el Entrenador para proteger la privacidad (FERPA). Pega el enlace de Google Drive y una breve descripción sin apellidos completos.',
    shareTypeLbl: '1. ¿Qué deseas compartir?',
    shareTypePhoto: 'Foto del Equipo (Enlace de Google Drive)',
    shareTypeFilm: 'Clip de Video de Juego (Pareja 10 / Drive)',
    sharePillarLbl: '2. Pilar Blue Devils',
    shareUrlLbl: '3. Enlace de Google Drive',
    shareUrlPh: 'https://drive.google.com/file/d/...',
    shareCaptionLbl: '4. Descripción Breve Segura (FERPA — Sin Nombres Completos)',
    shareCaptionPh: 'Ejemplo: ¡Escuadra Azul entrando con toda la energía en el Gimnasio Monte Vista!',
    shareTextBtn: 'Enviar Enlace por Texto al Sr. Green (619-807-3603)',
    shareEmailBtn: 'Enviar Enlace por Correo al Sr. Green',
    shareCopyBtn: 'Copiar Envío',
    shareCopiedMsg: '¡Copiado!',
    closeLabel: 'Cerrar',

    /* Practice / Bus / Wednesday Alert */
    busRegularTitle: 'Lun · Mar · Jue · Vie — Práctica 3:00–3:55 PM · Camión y Recogida Puntual 4:00 PM',
    busRegularText:
      'La escuela sale a las 2:38 PM (jugadores se cambian, llenan su propia botella de agua y se presentan a las 2:55 PM). Práctica de 3:00 a 3:55 PM. El camión escolar sale a las 4:00 PM en punto y la recogida de padres es a las 4:00 PM.',
    promptPickupLine: 'Recordatorio amable a familias: Por favor sean puntuales al recoger a los estudiantes a las 4:00 PM en punto.',
    busWedTitle: 'MIÉRCOLES: NO HAY PRÁCTICA NI TRANSPORTE',
    busWedText:
      'El miércoles es medio día escolar por capacitación de maestros. NO hay práctica de básquetbol ni camión escolar de las 4:00 PM los miércoles. Los alumnos salen a casa en su salida temprana regular.',

    /* 3 Mandatory CSD Game-Day Rules */
    csdRulesTitle: '3 Reglas Obligatorias de Día de Juego (Distrito Creighton)',
    csdRulesSub: 'Cada jugador, Escuadra de Color y Pareja de Apoyo cumple estos estándares en Monte Vista y de visitante.',
    csdRule1Title: '1. Trae Tu Propia Botella de Agua',
    csdRule1Body:
      'Cada jugador e integrante de apoyo debe traer su propia botella llena y marcada—no se da agua compartida en los gimnasios del distrito.',
    csdRule2Title: '2. Limpia Cada Banca al Terminar',
    csdRule2Body:
      'Las Escuadras de Color y el Equipo de Apoyo dejan la banca completamente limpia tras cada práctica y juego—cero botellas, cinta o basura.',
    csdRule3Title: '3. Marcador Portátil en Viajes Fuera',
    csdRule3Body:
      'Las Parejas 3 y 10 empacan y montan nuestro marcador portátil para ambos Viajes Fuera: mar 26 de ene en Biltmore Prep y jue 28 de ene en The Creighton Academy.',

    /* Bulletin */
    heroKicker: 'mvteam.win · Escuela Primaria Monte Vista · Phoenix, AZ',
    heroTitle: 'Básquetbol Varonil Blue Devils Monte Vista',
    heroWelcome:
      'Bienvenida del Entrenador Sr. Green (Salón C105 | cgreen@creightonschools.org | Texto Padres: 619-807-3603). Alumnos de 6.º, 7.º y 8.º grado compitiendo como un solo programa unido de 40 Fuertes—cero estadísticas individuales, cero tablas solitarias y solo Victorias de Equipo.',
    heroBtnElig: 'Imprimir Elegibilidad',
    heroBtnSched: 'Calendario 2026–27',
    heroBtnContact: 'Texto al Sr. Green',
    nextGameKicker: 'Próximo Juego Programado · Distrito Creighton 2026–27',
    nextGameTipoff: 'Inicio Varonil:',
    nextGameBtn: 'Calendario y Gimnasios',
    squadsTitle: 'Nuestras 5 Escuadras Oficiales de Color Blue Devils',
    squadsSub: 'Las 5 Escuadras de Color rotan con fluidez en turnos de 2 minutos a máxima velocidad y estaciones de práctica.',
    pillarsTitle: 'Los Tres Pilares No Negociables de los Blue Devils',
    p1Num: '01 · Acondicionamiento',
    p1Title: 'Turnos de 2 Minutos a Máxima Velocidad',
    p1Desc: 'Como cambiamos a los 5 jugadores cada 2 minutos, nadie guarda piernas. Regresa en sprint y recupérate en la banca.',
    p2Num: '02 · Trabajo en Equipo',
    p2Title: '"Anotar Más Puntos" Juntos',
    p2Desc: 'Sin juego egoísta. Mueve el balón en flujo 5-Afuera y da siempre el pase extra "Uno Más" para el mejor tiro grupal.',
    p3Num: '03 · Actitud Positiva',
    p3Title: 'Voz Fuerte y Bancas Impecables',
    p3Desc: 'Compostura en la siguiente jugada, choques de mano en cada cambio de 5, cero quejas al árbitro y respeto total.',
    bulletinTitle: 'Tablero de Avisos para Equipo y Familias',
    bulletinSub: 'Filtra los avisos oficiales del Entrenador Sr. Green (Salón C105).',
    filterAll: 'Todos',
    filterSchedule: 'Horario y Camión',
    filterEligibility: 'Elegibilidad',
    filterGear: 'Agua y Camisetas',
    filterCulture: 'Cultura',
    winsTitle: 'Medidores de Victorias Colectivas (40 Fuertes)',
    winsSub: 'Solo metas de todo el programa—CERO estadísticas individuales ni nombres de estudiantes (FERPA).',
    winsAll: 'Todos los Pilares',
    winsOf: 'de',

    /* Schedule */
    schedFlowTitle: 'Flujo Diario Después de Clases (Lun · Mar · Jue · Vie)',
    flow1Time: '2:38 PM — Salida Escolar',
    flow1Desc: 'Cámbiate a tu camiseta de color oficial, llena tu propia botella de agua y preséntate a la cancha a las 2:55 PM.',
    flow2Time: '3:00 PM – 3:55 PM — Práctica',
    flow2Desc: '55 minutos a ritmo alto: Estaciones A–D con las 5 Escuadras de Color y partidos con turnos de 2 minutos.',
    flow3Time: '4:00 PM Puntual — Camión y Recogida',
    flow3Desc: 'El camión escolar sale a las 4:00 PM y los padres recogen a las 4:00 PM. Por favor sean puntuales a las 4:00 PM.',
    schedWeekTitle: 'Matriz Semanal de Práctica y Transporte (Lun–Vie)',
    busYesLabel: 'Práctica 3:00–3:55 PM · Camión y Recogida 4:00 PM',
    busNoLabel: 'NO HAY PRÁCTICA NI TRANSPORTE',
    schedGamesTitle: 'Calendario Oficial Varonil 2026–27',
    schedGamesSub: '8 Juegos de Temporada Regular + Postemporada · Inicio Varonil: 1.er Juego = 4:30 PM | 2.º Juego = 5:30 PM',
    gamesFilterAll: 'Todos',
    gamesFilterMv: 'En Monte Vista (6)',
    gamesFilterRoad: 'Viajes Fuera (2)',
    gamesFilterPost: 'Postemporada',
    colGame: 'Juego',
    colDate: 'Fecha',
    colMatchup: 'Partido',
    colTipoff: 'Inicio Varonil',
    colVenue: 'Sede y Dirección',
    siteMv: 'En Monte Vista',
    siteRoad: 'Viaje Fuera',
    sitePost: 'Postemporada',
    gymDirTitle: 'Directorio de Gimnasios del Distrito Creighton',
    gymDirSub: 'Copia cualquier dirección con un toque para tu GPS. Revisa el aviso especial de entrada por 37th Street en Iron Mountain.',
    btnCopyAddr: 'Copiar Dirección',
    btnCopiedAddr: '¡Dirección Copiada!',
    playoffTitle: 'Clasificación de Liga CSD y Desempate por Defensa de Equipo',
    playoffSub: 'La defensa en equipo define los Mejores 4 en playoffs—cero estadísticas individuales.',
    playoffWin: 'Victoria = 3 pts',
    playoffTie: 'Empate = 1 pt',
    playoffLoss: 'Derrota = 0 pts',
    playoffTbTitle: 'Desempate #2 = Menos Puntos Permitidos (Defensa de Equipo)',
    playoffTbBody:
      'Los mejores 4 equipos califican a los Playoffs CSD el mar, 23 de feb (#1 vs #4 y #2 vs #3 en cancha del mejor sembrado). Turnos frescos de 2 minutos, regresos en sprint en 3.5s, zona 2-3 y bloqueos de rebote ganan el Desempate #2 juntos.',

    /* Eligibility */
    eligTitle: 'Elegibilidad Semanal Académica y de Conducta',
    eligSub: 'Los estudiantes-atletas destacan primero en el salón. Las hojas firmadas se entregan cada semana al Sr. Green en el Salón C105.',
    eligPrintBtn: 'Imprimir Hoja Semanal de Elegibilidad',
    eligPolicyTitle: 'Política de Elegibilidad Semanal en Dos Pasos',
    eligStdLabel: 'Estándar Semanal — Salón C105',
    eligStdTitle: 'C o Superior en Todas las Clases + Conducta Satisfactoria',
    eligStdBody:
      'Cada semana el estudiante entrega esta hoja firmada en el Salón C105 mostrando C o más en cada materia, tareas pendientes y conducta satisfactoria.',
    eligStep1Label: 'Paso 1 — Cualquier Calificación Menor a C o Problema de Conducta',
    eligStep1Title: '1 Semana de Prueba Sin Jugar',
    eligStep1Body:
      'El estudiante sigue en el equipo durante esa semana para entregar trabajos faltantes o mejorar su conducta, pero NO es elegible para jugar partidos.',
    eligStep2Label: 'Paso 2 — Sin Resolver Después de 1 Semana',
    eligStep2Title: 'Deja de Ser Elegible para Participar en el Equipo',
    eligStep2Body:
      'Si la calificación menor a C o el problema de conducta sigue sin resolverse tras esa semana de prueba, el estudiante ya no es elegible para participar en el equipo.',
    eligPreviewHeading: 'Hoja Imprimible de Elegibilidad (1 Página Tamaño Carta)',
    eligPreviewSub: 'Toca "Imprimir Hoja Semanal de Elegibilidad" arriba—el menú se oculta solo para imprimir una hoja limpia en blanco y negro.',
    sheetTitle: 'Monte Vista Blue Devils — Hoja Semanal de Elegibilidad Académica y Conducta',
    sheetSub: 'Básquetbol Varonil Grados 6–8 · mvteam.win · Entrenador Sr. Green (Salón C105 | cgreen@creightonschools.org | Texto: 619-807-3603)',
    sheetStudent: 'Nombre del Estudiante:',
    sheetGrade: 'Grado ( 6  /  7  /  8 ):',
    sheetSquad: 'Color de Camiseta (Roja / Amarilla / Azul / Negra / Verde) o Pareja:',
    sheetWeek: 'Semana del:',
    shCol1: 'Periodo / Materia',
    shCol2: 'Calif. (Encerrar)',
    shCol3: '¿Tareas Falt.?',
    shCol4: 'Conducta (Encerrar)',
    shCol5: 'Firma del Maestro y Fecha',
    shGradeOpts: 'A   B   C   D   F',
    shMissOpts: 'S  /  N',
    shBehOpts: 'S   /   N   /   I',
    sheetPolicyNote:
      'POLÍTICA: Todas las clases deben ser C o superior con conducta Satisfactoria (S). Paso 1: Cualquier nota menor a C o problema de conducta = 1 Semana de Prueba (sigue en el equipo para ponerse al corriente; NO puede jugar partidos). Paso 2: Sin resolver tras 1 semana = Ya no es elegible para participar en el equipo.',
    sheetStudentSig: 'Firma del Estudiante y Fecha:',
    sheetParentSig: 'Firma del Padre / Tutor y Teléfono:',
    sheetCoachBox:
      'Vo.Bo. Entrenador Sr. Green Salón C105:    [  ] Aprobado para Jugar     [  ] 1 Semana de Prueba (No Juega)     [  ] No Elegible',
    eligTextTitle: 'Confirmación Opcional por Texto de Padres (619-807-3603)',
    eligTextSub: 'Texto rápido seguro (FERPA) para avisar al Sr. Green que revisaron y firmaron la hoja semanal.',
    eligTextStudentLbl: 'Primer Nombre + Inicial del Apellido (Seguro FERPA)',
    eligTextBtn: 'Enviar Texto al Sr. Green (619-807-3603)',

    /* Drill Lab */
    shiftTitle: 'Turnos de 2 Minutos y 5 Roles Funcionales de Unidad',
    shiftSub: 'Cero jugadas rígidas. Las 5 Escuadras de Color juegan con espacio y rotan piernas frescas cada 120 segundos.',
    shift1Time: '0:00 — 5 Jugadores Frescos en Cancha',
    shift1Text: 'Los 5 corren al 100% de intensidad—sin guardar energía.',
    shift2Time: '1:30 — Aviso en la Mesa de Anotación',
    shift2Text: 'La Pareja 1 llama a la siguiente Escuadra de Color (Roja → Amarilla → Azul → Negra → Verde) a la mesa.',
    shift3Time: '2:00 — Cambio de los 5 en Bola Muerta',
    shift3Text: 'Cambian los 5 en la primera bola muerta con choques de mano fuertes e hidratación inmediata.',
    rolesHint: 'Toca cualquiera de los 5 Roles Funcionales para ver Ofensiva, Defensiva y Grito de Comunicación:',
    roleOffense: 'Ofensiva (Flujo 5-Afuera)',
    roleDefense: 'Defensiva (Zona Compacta 2-3)',
    roleCallout: 'Grito de Comunicación',
    roleImpact: 'Cómo Ayuda a que los 5 Ganen Juntos',
    courtTitle: 'Media Cancha Animada Interactiva (Estaciones A–D)',
    courtSub: 'Elige Estación A, B, C o D y presiona Animar para ver el movimiento de los 5 jugadores.',
    btnPlay: 'Animar',
    btnPause: 'Pausar',
    btnStep: 'Siguiente Paso',
    scoredByLabel: 'Estándar de Puntuación de Managers:',
    keyCuesLabel: 'Puntos Clave del Entrenador:',
    legendOff: 'Unidad Blue Devils (1–5)',
    legendDef: 'Oposición (X)',
    legendBall: 'Balón',
    pairsTitle: 'Explorador de 10 Parejas de Apoyo',
    pairsSub: 'Seguro FERPA (Parejas 1–10, sin nombres de alumnos). Muestra Prioridad A Principal, Prioridad B Respaldo y Prioridad C Apoyo.',
    pairsSearchPh: 'Buscar Pareja 1–10, marcador, agua, camión, banca...',
    pairsAll: 'Las 10 Parejas',
    pairsOps: 'Operación',
    pairsCourt: 'Cancha y Drills',
    pairsCulture: 'Cultura y Banca',
    prioA: 'Prioridad A — Puesto Principal',
    prioB: 'Prioridad B — Respaldo Cruzado',
    prioC: 'Prioridad C — Apoyo en Rotación',

    /* At-Home Lab */
    homeTitle: 'Rutina de 10 Minutos en Casa (Sin Necesidad de Canasta)',
    homeSub: 'Hecha para departamento, sala, patio o cochera—ideal para los miércoles (sin práctica) y fines de semana.',
    timerStart: 'Iniciar Reloj',
    timerPause: 'Pausar',
    timerReset: 'Reiniciar',
    timerPrev: 'Anterior',
    timerNext: 'Siguiente',
    soundOn: 'Silbato Sonoro: Sí',
    soundOff: 'Silbato Sonoro: No',
    quietOn: 'Modo Silencioso (Depto): Sí',
    quietOff: 'Modo Silencioso (Depto): No',
    finisherWork: '¡TRABAJO — 30s PIES RÁPIDOS!',
    finisherRecover: 'RECUPERA — 15s RESPIRACIÓN PROFUNDA',
    homeSessionsLbl: 'Rutinas completadas en este dispositivo:',
    homeDoneBanner: '¡Rutina de 10 Minutos Completada! Toma un buen vaso de agua y lleva esa energía a tu Escuadra de Color.',

    /* Fuel Guide */
    fuelTitle: 'Guía de Nutrición e Hidratación en Phoenix',
    fuelSub: 'El aire seco del desierto deshidrata antes de sentir sed. Sigue los 5 pasos para evitar calambres en el 3.er cuarto.',
    waterTitle: 'Control Diario de 4 Botellas de Agua en Phoenix',
    waterSub: 'Marca cada recarga durante el día escolar (se guarda solo en tu dispositivo).',
    b1: '1. Al Despertar',
    b2: '2. Hora del Almuerzo',
    b3: '3. Salida 2:38 PM',
    b4: '4. Práctica 3:00 PM / Juego',
    greenTitle: 'Luz Verde: Combustible para Turnos de 2 Min',
    redTitle: 'Luz Roja: Trampas Antes de Jugar (Evitar)',
    fuelWaterLbl: 'Meta de Agua:',
    fuelTipLbl: 'Consejo en Phoenix:',

    /* Contact */
    contactTitle: 'Contactar al Entrenador Sr. Green',
    contactBannerTitle: 'Sr. Green • Salón C105 • Texto: 619-807-3603 • Correo: cgreen@creightonschools.org',
    contactBannerSub:
      'Redacta abajo un mensaje rápido y seguro (FERPA). Enviar texto al 619-807-3603 es la forma más rápida para horarios familiares, transporte o preguntas.',
    ferpaTitle: 'Recordatorio de Privacidad FERPA',
    ferpaBody: 'Usa solo primer nombre + inicial del apellido (ej. "Mateo R."). Nunca escribas apellidos completos ni matrículas.',
    lblTopic: '1. Tema',
    lblStudent: '2. Primer Nombre + Inicial del Apellido',
    phStudent: 'Ejemplo: Mateo R.',
    lblUnit: '3. Escuadra de Color o Pareja de Apoyo',
    lblDay: '4. Día de Práctica o Juego',
    lblNotes: '5. Detalles Breves (Opcional)',
    phNotes: 'Ejemplo: Pasamos puntualmente a las 4:00 PM hoy, o aviso de transporte familiar para el jueves.',
    previewTitle: 'Vista Previa del Mensaje Listo',
    btnSms: 'Enviar Texto al Sr. Green (619-807-3603)',
    btnCopy: 'Copiar Mensaje',
    btnCopied: '¡Mensaje y Número Copiados!',
    btnEmail: 'Abrir Correo',
    btnPrintSlip: 'Imprimir Pase Salón C105',
    btnSaveDevice: 'Guardar en Este Dispositivo',
    savedLogTitle: 'Guardado en Privado en Este Dispositivo',
    savedLogClear: 'Borrar',
    savedLogEmpty: 'Aún no hay notas guardadas. Nada se envía a servidores externos.',
    pledgeTitle: 'Compromiso Familiar de Grada Positiva Blue Devils',
    pledgeSub: 'Cómo las familias y aficionados ayudan a que Monte Vista gane con orgullo dentro y fuera de la cancha en mvteam.win.',
    footerLeft: 'mvteam.win · Escuela Primaria Monte Vista · Phoenix, AZ · Entrenador Sr. Green (Salón C105 · cgreen@creightonschools.org · Texto: 619-807-3603)',
    footerRight: '5 Escuadras de Color y 10 Parejas de Apoyo · Privacidad FERPA · Seguro para Filtro Escolar',
  },
};
