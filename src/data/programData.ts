export type AudienceTabId = 'today' | 'parents' | 'players' | 'coach';
export type ParentLang = 'en' | 'es';
export type ScheduleFilter = 'all' | 'mv' | 'road' | 'post';

export interface ScheduleGame {
  id: string;
  gameOrder: string;
  isoDate: string;
  /** Exact Phoenix MST (UTC-07:00 year-round) start ISO timestamp */
  startIso?: string;
  dateLabel: string;
  matchup: string;
  boysTipoff: string;
  gameSlotNote: string;
  venueBadge: string;
  venueName: string;
  address: string;
  filterGroup: 'mv' | 'road' | 'post';
  scoreboardRole: string;
  note?: string;
  afterBanner?: string;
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

export interface ColorPlatoon {
  id: 'red' | 'yellow' | 'blue' | 'black' | 'green';
  name: string;
  cssClass: string;
  hex: string;
  focus: string;
}

export interface UnitPosition {
  num: string;
  title: string;
  offense: string;
  defense: string;
  callout: string;
}

export interface PlayerCsdRule {
  num: number;
  title: string;
  summary: string;
}

export interface BrigadeRole {
  num: number;
  title: string;
  category: 'ops' | 'court' | 'analytics';
  leadDuty: string;
  crossoverDuty: string;
}

export interface CoachChecklistItem {
  id: string;
  label: string;
  detail: string;
}

/* ============================================================================
   MONTE VISTA ELEMENTARY SCHOOL BLUE DEVILS — 2026–27 PROGRAM DATA (mvteam.win)
   ============================================================================ */
export const PROGRAM_INFO = {
  domain: 'mvteam.win',
  school: 'Monte Vista Elementary School Blue Devils',
  seasonTitle: '2026–27 Boys Basketball (Grades 6–8)',
  district: 'Creighton School District',
  schoolAddress: '3501 E. Osborn Rd., Phoenix, AZ 85018',
  headCoach: 'Mr. Cameron Green',
  coachTitle: '7th & 8th Science, Room C105',
  coachEmail: 'cgreen@creightonschools.org',
  parentText: '619-807-3603',
  parentTextSms: '6198073603',
  girlsCoach: 'Ms. Savana Hoover',
  girlsCoachEmail: 'shoover@creightonschools.org',
  rulebookEdition: 'Creighton School District Athletics Rule Book (Revised August 2026)',
};

export const OFFICIAL_SCHEDULE: ScheduleGame[] = [
  {
    id: 'g1',
    gameOrder: 'Game 1 of 8',
    isoDate: '2027-01-05',
    startIso: '2027-01-05T17:30:00-07:00',
    dateLabel: 'Tue, Jan 5, 2027*',
    matchup: 'Gateway (GW) @ Monte Vista',
    boysTipoff: '5:30 PM',
    gameSlotNote: '2nd game (Girls 4:30 PM)',
    venueBadge: 'AT MONTE VISTA GYM',
    venueName: 'Monte Vista Elementary Gym',
    address: '3501 E. Osborn Rd., Phoenix, AZ 85018',
    filterGroup: 'mv',
    scoreboardRole: 'Official MV Home Game',
    note: 'Verify 1/5 vs. 1/7 on final district matrix before Opening Night.',
  },
  {
    id: 'g2',
    gameOrder: 'Game 2 of 8',
    isoDate: '2027-01-12',
    startIso: '2027-01-12T16:30:00-07:00',
    dateLabel: 'Tue, Jan 12, 2027',
    matchup: 'Larry C. Kennedy (LCK) @ Monte Vista',
    boysTipoff: '4:30 PM',
    gameSlotNote: 'Only game (LCK has no girls team)',
    venueBadge: 'AT MONTE VISTA GYM',
    venueName: 'Monte Vista Elementary Gym',
    address: '3501 E. Osborn Rd., Phoenix, AZ 85018',
    filterGroup: 'mv',
    scoreboardRole: 'Official MV Home Game',
    afterBanner:
      'Calendar Note: No games Thu, Jan 14 (Parent-Teacher Conferences) or Mon, Jan 18 (MLK Jr. Day — No School).',
  },
  {
    id: 'g3',
    gameOrder: 'Game 3 of 8',
    isoDate: '2027-01-19',
    startIso: '2027-01-19T17:30:00-07:00',
    dateLabel: 'Tue, Jan 19, 2027',
    matchup: 'Monte Vista @ Machan (MA)',
    boysTipoff: '5:30 PM',
    gameSlotNote: '2nd game (Girls 4:30 PM)',
    venueBadge: 'PLAYED AT MONTE VISTA GYM',
    venueName: 'Monte Vista Elementary Gym',
    address: '3501 E. Osborn Rd., Phoenix, AZ 85018',
    filterGroup: 'mv',
    scoreboardRole: 'MV is Visiting Team on Scoreboard',
    note: 'Machan uses Monte Vista as its home court — played right in MV’s gym!',
  },
  {
    id: 'g4',
    gameOrder: 'Game 4 of 8',
    isoDate: '2027-01-21',
    startIso: '2027-01-21T16:30:00-07:00',
    dateLabel: 'Thu, Jan 21, 2027',
    matchup: 'Iron Mountain (IMA) @ Monte Vista',
    boysTipoff: '4:30 PM',
    gameSlotNote: '1st game (Girls 5:30 PM)',
    venueBadge: 'AT MONTE VISTA GYM',
    venueName: 'Monte Vista Elementary Gym',
    address: '3501 E. Osborn Rd., Phoenix, AZ 85018',
    filterGroup: 'mv',
    scoreboardRole: 'Official MV Home Game',
  },
  {
    id: 'g5',
    gameOrder: 'Game 5 of 8',
    isoDate: '2027-01-26',
    startIso: '2027-01-26T16:30:00-07:00',
    dateLabel: 'Tue, Jan 26, 2027',
    matchup: 'Monte Vista @ Biltmore Prep (BPA)',
    boysTipoff: '4:30 PM',
    gameSlotNote: '1st game (Girls 5:30 PM)',
    venueBadge: 'AWAY ROAD TRIP #1',
    venueName: 'Biltmore Preparatory Academy',
    address: '4601 N. 34th St., Phoenix, AZ 85018',
    filterGroup: 'road',
    scoreboardRole: 'True Away Game',
  },
  {
    id: 'g6',
    gameOrder: 'Game 6 of 8',
    isoDate: '2027-01-28',
    startIso: '2027-01-28T17:30:00-07:00',
    dateLabel: 'Thu, Jan 28, 2027',
    matchup: 'Monte Vista @ Excelencia (EX)',
    boysTipoff: '5:30 PM',
    gameSlotNote: '2nd game (Girls 4:30 PM)',
    venueBadge: 'AWAY ROAD TRIP #2',
    venueName: 'The Creighton Academy',
    address: '2802 E. McDowell Rd., Phoenix, AZ 85008',
    filterGroup: 'road',
    scoreboardRole: 'True Away Game (Excelencia plays at TCA)',
    afterBanner:
      'Bye Stretch (Feb 1 – Feb 16, 2027): No MV games. Regular Mon/Tue/Thu/Fri 3:00–3:55 PM practices continue (Mon, Feb 15 Presidents’ Day — No School/No Games). Campus Traffic Note: Other CSD schools play 4:30 PM games in MV’s gym on Mon 2/1, Thu 2/4, Tue 2/9, and Tue 2/16 — prompt 4:00 PM pick-up is essential!',
  },
  {
    id: 'g7',
    gameOrder: 'Game 7 of 8',
    isoDate: '2027-02-18',
    startIso: '2027-02-18T17:30:00-07:00',
    dateLabel: 'Thu, Feb 18, 2027',
    matchup: 'The Creighton Academy (TCA) @ Monte Vista',
    boysTipoff: '5:30 PM',
    gameSlotNote: '2nd game (Girls 4:30 PM)',
    venueBadge: 'AT MONTE VISTA GYM',
    venueName: 'Monte Vista Elementary Gym',
    address: '3501 E. Osborn Rd., Phoenix, AZ 85018',
    filterGroup: 'mv',
    scoreboardRole: 'Official MV Home Game',
  },
  {
    id: 'g8',
    gameOrder: 'Game 8 of 8',
    isoDate: '2027-02-22',
    startIso: '2027-02-22T16:30:00-07:00',
    dateLabel: 'Mon, Feb 22, 2027',
    matchup: 'Monte Vista @ Loma Linda (LL)',
    boysTipoff: '4:30 PM',
    gameSlotNote: '1st game (Girls 5:30 PM)',
    venueBadge: 'PLAYED AT MONTE VISTA GYM',
    venueName: 'Monte Vista Elementary Gym',
    address: '3501 E. Osborn Rd., Phoenix, AZ 85018',
    filterGroup: 'mv',
    scoreboardRole: 'MV is Visiting Team on Scoreboard',
    note: 'Regular-Season Finale — played right inside Monte Vista’s gym!',
  },
  {
    id: 'p1',
    gameOrder: 'Postseason',
    isoDate: '2027-02-23',
    startIso: '2027-02-23T16:30:00-07:00',
    dateLabel: 'Tue, Feb 23, 2027',
    matchup: 'CSD Semifinal Playoffs (#1 vs #4 & #2 vs #3)',
    boysTipoff: '4:30 / 5:30 PM',
    gameSlotNote: 'Top 4 teams qualify',
    venueBadge: 'POSTSEASON SEMIFINALS',
    venueName: 'Higher Seed’s Campus',
    address: '3501 E. Osborn Rd., Phoenix, AZ 85018',
    filterGroup: 'post',
    scoreboardRole: 'Hosted by #1 and #2 Seeds',
    note: 'Venue tip if a playoff is at Iron Mountain Academy (2013 N. 36th St., Phoenix, AZ 85008): enter through the 37th St. gate heading west.',
  },
  {
    id: 'p2',
    gameOrder: 'Postseason',
    isoDate: '2027-02-25',
    startIso: '2027-02-25T16:30:00-07:00',
    dateLabel: 'Thu, Feb 25, 2027',
    matchup: 'CSD Boys Basketball Championship Game',
    boysTipoff: '4:30 / 5:30 PM',
    gameSlotNote: 'Semifinal winners',
    venueBadge: 'CSD CHAMPIONSHIP',
    venueName: 'CSD District Host Gym TBD',
    address: '3501 E. Osborn Rd., Phoenix, AZ 85018',
    filterGroup: 'post',
    scoreboardRole: 'District Championship',
  },
  {
    id: 'p3',
    gameOrder: 'Postseason',
    isoDate: '2027-03-01',
    dateLabel: '2027 Dates TBD',
    matchup: '2-Day iDAC Boys Tournament @ Carl Hayden HS',
    boysTipoff: 'TBD',
    gameSlotNote: 'District-wide 2-day tournament',
    venueBadge: 'iDAC TOURNAMENT',
    venueName: 'Carl Hayden Community High School',
    address: '3333 W. Roosevelt St., Phoenix, AZ 85009',
    filterGroup: 'post',
    scoreboardRole: 'End-of-Season Tournament',
  },
];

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

export const COLOR_PLATOONS: ColorPlatoon[] = [
  {
    id: 'red',
    name: 'Red Squad',
    cssClass: 'squad-red',
    hex: '#dc2626',
    focus: '5-Man Full-Sprint Unit · 2-Minute Shift Cycle',
  },
  {
    id: 'yellow',
    name: 'Yellow Squad',
    cssClass: 'squad-yellow',
    hex: '#facc15',
    focus: '5-Man Full-Sprint Unit · 2-Minute Shift Cycle',
  },
  {
    id: 'blue',
    name: 'Blue Squad',
    cssClass: 'squad-blue',
    hex: '#2563eb',
    focus: '5-Man Full-Sprint Unit · 2-Minute Shift Cycle',
  },
  {
    id: 'black',
    name: 'Black Squad',
    cssClass: 'squad-black',
    hex: '#1e293b',
    focus: '5-Man Full-Sprint Unit · 2-Minute Shift Cycle',
  },
  {
    id: 'green',
    name: 'Green Squad',
    cssClass: 'squad-green',
    hex: '#16a34a',
    focus: '5-Man Full-Sprint Unit · 2-Minute Shift Cycle',
  },
];

export const UNIT_POSITIONS: UnitPosition[] = [
  {
    num: '#1',
    title: 'Point / Press-Breaker',
    offense: 'Pushes pace with eyes up, passes ahead to wings, and cuts hard to open floor spacing.',
    defense: 'Top of pressure/zone; contains the ball and directs drives toward the sideline.',
    callout: '"EYES UP! BALL!"',
  },
  {
    num: '#2',
    title: 'Left Wing Spacer',
    offense: 'Holds wide 3-point spacing, catches in triple-threat, attacks gaps, or fires the extra pass.',
    defense: 'Denies high-post entries and closes out on wing shooters with high hands.',
    callout: '"WING! ONE MORE!"',
  },
  {
    num: '#3',
    title: 'Right Wing Spacer',
    offense: 'Mirrors the left wing, fills behind every basket cut, and stays an open outlet target.',
    defense: 'Protects weak-side corner, bumps cutters, and locks in 3-second box-outs.',
    callout: '"HELP SIDE! BOX OUT!"',
  },
  {
    num: '#4',
    title: 'Slasher / Rim Attacker',
    offense: 'Attacks paint lanes off the catch, finishes off two feet, or kicks out to open shooters.',
    defense: 'Patrols baseline & short corner; helps on rim drives and crashes weak-side boards.',
    callout: '"BASELINE! SHOT UP!"',
  },
  {
    num: '#5',
    title: 'Anchor / Rebound Chief',
    offense: 'Sets solid stationary screens, rim-runs hard in transition, and battles for second-chance boards.',
    defense: 'Vocal defensive quarterback in the middle; calls every cutter and secures two-hand rebounds.',
    callout: '"MIDDLE LOCKED! OUTLET!"',
  },
];

export const PLAYER_CSD_RULES: PlayerCsdRule[] = [
  {
    num: 1,
    title: '1 Assigned MV Jersey Per Player (No Swapping!)',
    summary:
      'CSD sets no max roster cap (4-player minimum on court to avoid forfeit), but every player must wear their own uniquely numbered Monte Vista uniform. Duplicate numbers and sharing or swapping jerseys during a game are strictly banned (Home team wears vests if jersey colors clash).',
  },
  {
    num: 2,
    title: 'Report Early to the Score Table (6:20, 4:20, 2:20)',
    summary:
      'Because the 8-minute clock keeps running, the next 5-man unit queues at the score table 20–30 seconds early, checks in with the scorekeeper, and waits for a dead-ball whistle + referee wave before stepping on the court.',
  },
  {
    num: 3,
    title: '10-Point Full-Court Press Cap',
    summary:
      'Zone and person-to-person defense are legal all game, and full-court pressing is green-lit until we lead by 10+ points—at +10, drop immediately to half-court defense.',
  },
  {
    num: 4,
    title: 'Rim-Contact Free Throws',
    summary:
      'Rebounders cannot enter the lane until the shot touches the rim (not on the shooter’s release!). A free throw that misses the rim completely is an immediate dead ball.',
  },
  {
    num: 5,
    title: '5th-Foul Quarter Bonus & Conduct',
    summary:
      'No 1-and-1; 2 bonus shots begin on the 5th team foul each quarter (resets quarterly; common fouls 1–4 inbound nearest spot; 3-second key limit). Intentional foul = 2 shots + ball (made baskets count); Flagrant foul = 2 shots + ball + ejection + automatic 1-game suspension.',
  },
];

export const COURT_BRIGADE_ROLES: BrigadeRole[] = [
  {
    num: 1,
    title: 'Court Quartermaster',
    category: 'ops',
    leadDuty: 'Equipment, 29.5" regulation boys game balls, contrasting vests/pinnies, and gym gear readiness.',
    crossoverDuty: 'Supports Hydration Chief and Bench Marshall with game-day transport and 3:55 PM pack-up.',
  },
  {
    num: 2,
    title: 'Hydration Chief',
    category: 'ops',
    leadDuty: 'Water bottle station logistics (labeled personal bottles) and rapid hydration during every 2-min break.',
    crossoverDuty: 'Leads mandatory post-game bench sweep so zero bottles or trash are left behind.',
  },
  {
    num: 3,
    title: 'Fuel & Nutrition Planner',
    category: 'ops',
    leadDuty: 'Shares game-day pre/post-game fuel tips and Phoenix dry-air hydration reminders with all 5 squads.',
    crossoverDuty: 'Checks in on 2:38 PM snack readiness before 4:30 PM / 5:30 PM game tip-offs.',
  },
  {
    num: 4,
    title: 'Practice Expediter',
    category: 'court',
    leadDuty: 'Runs the 3:00–3:55 PM drill clock and crisp transition whistles so every minute maximizes reps.',
    crossoverDuty: 'Announces 3:55 PM wrap-up for prompt 4:00 PM Activity Bus and parent pick-up.',
  },
  {
    num: 5,
    title: 'Drill & Rebound Specialist',
    category: 'court',
    leadDuty: 'Powers high-rep shooting, passing, and press-break stations with crisp rebound-and-pass feeds.',
    crossoverDuty: 'Steps in as inbounder or cone lead during full-court 5-man platoon scrimmages.',
  },
  {
    num: 6,
    title: 'Fundamentals Charter',
    category: 'analytics',
    leadDuty: 'Tracks team turnovers, 3-second box-outs, and rim-contact free-throw discipline (team totals only).',
    crossoverDuty: 'Monitors 5-foul quarterly bonus threshold and reports team habits to Coach Green.',
  },
  {
    num: 7,
    title: 'Paint & Hustle Auditor',
    category: 'analytics',
    leadDuty: 'Charts team rebounds, loose-ball dives, sprint-backs, and 3-second paint discipline.',
    crossoverDuty: 'Tracks Opponent Points Allowed to support our CSD Tiebreaker #2 team defense goal.',
  },
  {
    num: 8,
    title: 'Spacing & Pass Mapper',
    category: 'analytics',
    leadDuty: 'Maps floor balance, 5-Out perimeter spacing, and "One More" extra-pass possessions.',
    crossoverDuty: 'Assists Drill & Rebound Specialists during half-court spacing stations.',
  },
  {
    num: 9,
    title: 'Bench & Sub Marshall',
    category: 'court',
    leadDuty: 'Queues the next 5-man Color Squad 20–30s early (6:20, 4:20, 2:20) for score-table check-in.',
    crossoverDuty: 'Verifies unique jersey numbers with scorebook before tip-off (zero duplicates/swapping).',
  },
  {
    num: 10,
    title: 'Culture, Film & Hype Lead',
    category: 'ops',
    leadDuty: 'Drives bench energy, instant 5-man swap high-fives, sportsmanship, and team huddle highlights.',
    crossoverDuty: 'Captures team spacing film clips (FERPA-safe) and welcomes visiting teams/refs.',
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
   BILINGUAL PARENTS & FAMILIES CONTENT (English & Natural Arizona/Mexican Spanish)
   ============================================================================ */
export const PARENTS_COPY = {
  en: {
    pageTitle: 'Parents & Families Hub',
    pageSub: 'Daily pick-up times, official August 2026 CSD rules, gym directions, and direct Coach contact.',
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
    check4: 'Use the Parent Text Line (619-807-3603) or email cgreen@creightonschools.org ahead of time for any family schedule or ride updates.',
    venuesTitle: 'Creighton District Gym Maps & Addresses',
    venuesSub: 'One-tap Google Maps navigation or copy address for all 2026–27 venues.',
    openMaps: 'Google Maps',
    copyAddr: 'Copy Address',
    copiedAddr: 'Copied!',
    contactTitle: 'Quick Parent Contact — Coach Mr. Cameron Green',
    contactSub: 'Room C105 (7th & 8th Science) · Parent Text Line: 619-807-3603 · cgreen@creightonschools.org',
    textCoachBtn: 'Text Coach Green (619-807-3603)',
    emailCoachBtn: 'Email Coach Green',
  },
  es: {
    pageTitle: 'Centro para Padres y Familias',
    pageSub: 'Horarios diarios de recogida, reglas oficiales CSD (agosto 2026), mapas de gimnasios y contacto con el entrenador.',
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
    check4: 'Usa la línea de texto para padres (619-807-3603) o el correo cgreen@creightonschools.org con anticipación para avisos de horario o transporte.',
    venuesTitle: 'Mapas y Direcciones de Gimnasios del Distrito Creighton',
    venuesSub: 'Abre Google Maps con un toque o copia la dirección para todas las sedes 2026–27.',
    openMaps: 'Google Maps',
    copyAddr: 'Copiar Dirección',
    copiedAddr: '¡Copiada!',
    contactTitle: 'Contacto Rápido para Padres — Entrenador Sr. Cameron Green',
    contactSub: 'Salón C105 (Ciencias 7.º y 8.º) · Texto Padres: 619-807-3603 · cgreen@creightonschools.org',
    textCoachBtn: 'Enviar Texto al Sr. Green (619-807-3603)',
    emailCoachBtn: 'Enviar Correo al Sr. Green',
  },
} as const;
