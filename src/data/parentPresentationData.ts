import { ParentLang } from './programData';

export type PresentationSlideKind =
  | 'cover'
  | 'bullets'
  | 'mission'
  | 'values'
  | 'quote'
  | 'qr-portal'
  | 'fees'
  | 'physicals'
  | 'conduct'
  | 'three-practice'
  | 'academics'
  | 'fanatic'
  | 'schedule'
  | 'practice'
  | 'contacts'
  | 'closing';

export interface BilingualText {
  en: string;
  es: string;
}

export interface FanaticRow {
  letter: string;
  wordEn: string;
  wordEs: string;
}

export interface ContactPerson {
  name: string;
  role: BilingualText;
  email: string;
  roomOrDetail?: BilingualText;
}

export interface PresentationSlide {
  number: number;
  kind: PresentationSlideKind;
  kicker: BilingualText;
  title: BilingualText;
  subtitle?: BilingualText;
  bullets?: BilingualText[];
  quotes?: BilingualText[];
  quoteAuthor?: string;
  highlightNote?: BilingualText;
  url?: string;
  actionLabel?: BilingualText;
  secondaryNote?: BilingualText;
  fanaticRows?: FanaticRow[];
  contacts?: ContactPerson[];
}

export type SignOffDivision = 'Official Team Roster' | 'Active Reserve' | 'Blue Devils Ops Crew';

export interface SignOffRosterStudent {
  name: string; // Exact character-for-character match with Google Sheet RosterChecklist
  grade: string;
  division: SignOffDivision;
  tierKey: 'roster' | 'reserve' | 'ops';
}

/**
 * Exact 29 full names sorted alphabetically matching the deployed Google Sheet
 * RosterChecklist tab character-for-character so submissions auto-flip to SIGNED.
 */
export const SIGNOFF_ROSTER_29: SignOffRosterStudent[] = [
  { name: 'Abdiel Mendoza', grade: '8th Grade', division: 'Active Reserve', tierKey: 'reserve' },
  { name: 'Angel Frias', grade: '8th Grade', division: 'Official Team Roster', tierKey: 'roster' },
  { name: 'Ariel Valdez Cardenas', grade: '7th Grade', division: 'Official Team Roster', tierKey: 'roster' },
  { name: 'Asher Finch Luna', grade: '6th Grade', division: 'Blue Devils Ops Crew', tierKey: 'ops' },
  { name: 'Bailey Larson', grade: '8th Grade', division: 'Official Team Roster', tierKey: 'roster' },
  { name: 'Brandon Granados', grade: '7th Grade', division: 'Blue Devils Ops Crew', tierKey: 'ops' },
  { name: 'Brandon Santiago Gonzalez', grade: '7th/6th Grade', division: 'Blue Devils Ops Crew', tierKey: 'ops' },
  { name: 'Carlos Ramirez', grade: '8th Grade', division: 'Blue Devils Ops Crew', tierKey: 'ops' },
  { name: 'Darren Nesbitt', grade: '6th Grade', division: 'Active Reserve', tierKey: 'reserve' },
  { name: 'Dominic Carrasco', grade: '8th Grade', division: 'Official Team Roster', tierKey: 'roster' },
  { name: 'Dylan Hernandez', grade: '7th Grade', division: 'Blue Devils Ops Crew', tierKey: 'ops' },
  { name: 'Eddie Hernandez', grade: '8th Grade', division: 'Official Team Roster', tierKey: 'roster' },
  { name: 'Iker Dominguez', grade: '8th Grade', division: 'Official Team Roster', tierKey: 'roster' },
  { name: 'Irvin Cruz Bastidas', grade: '8th Grade', division: 'Official Team Roster', tierKey: 'roster' },
  { name: 'Jacob Chatlin', grade: '7th/6th Grade', division: 'Blue Devils Ops Crew', tierKey: 'ops' },
  { name: 'Jorge Barraza', grade: '6th Grade', division: 'Active Reserve', tierKey: 'reserve' },
  { name: 'Kaden Williams', grade: '8th Grade', division: 'Official Team Roster', tierKey: 'roster' },
  { name: 'Kevin Brito', grade: '7th Grade', division: 'Blue Devils Ops Crew', tierKey: 'ops' },
  { name: 'Martin Barraza', grade: '6th Grade', division: 'Active Reserve', tierKey: 'reserve' },
  { name: 'Martin Tony Zepeda', grade: '7th/6th Grade', division: 'Active Reserve', tierKey: 'reserve' },
  { name: 'Michael Lowry', grade: '6th Grade', division: 'Official Team Roster', tierKey: 'roster' },
  { name: 'Richard Yazzi', grade: '6th Grade', division: 'Blue Devils Ops Crew', tierKey: 'ops' },
  { name: 'Rodrigo Ulloa', grade: '8th Grade', division: 'Blue Devils Ops Crew', tierKey: 'ops' },
  { name: 'Roman Banda Sosa', grade: '7th Grade', division: 'Official Team Roster', tierKey: 'roster' },
  { name: 'Ryan Marshall', grade: '7th Grade', division: 'Blue Devils Ops Crew', tierKey: 'ops' },
  { name: 'Sebastian Ulloa', grade: '6th Grade', division: 'Blue Devils Ops Crew', tierKey: 'ops' },
  { name: 'Troy Krumm', grade: '8th Grade', division: 'Official Team Roster', tierKey: 'roster' },
  { name: 'Uriel Perez', grade: '8th Grade', division: 'Official Team Roster', tierKey: 'roster' },
  { name: 'Victor Castillo', grade: '7th Grade', division: 'Blue Devils Ops Crew', tierKey: 'ops' },
];

export const AKTIVATE_URL = 'https://www.registermyathlete.com/';
export const GAME_DAY_CONCERN_URL = 'https://forms.gle/pyE3MgcANKeMc74D9';

export const PRESENTATION_SLIDES: PresentationSlide[] = [
  {
    number: 1,
    kind: 'cover',
    kicker: {
      en: 'Monte Vista School · Creighton School District',
      es: 'Escuela Monte Vista · Distrito Escolar de Creighton',
    },
    title: {
      en: 'Winter Season Sports: Monte Vista 2026–2027',
      es: 'Deportes de Temporada de Invierno: Monte Vista 2026–2027',
    },
    subtitle: {
      en: 'Required Creighton School District Winter Sports Parent Orientation',
      es: 'Orientación Obligatoria para Padres de Deportes de Invierno del Distrito Escolar de Creighton',
    },
    highlightNote: {
      en: 'Monte Vista Blue Devils Boys Basketball · Grades 6–8 · Co-Coaches Mr. Cameron Green (Room C105) & Mr. Dhruv Nair',
      es: 'Básquetbol Varonil Monte Vista Blue Devils · Grados 6–8 · Co-Entrenadores Sr. Cameron Green (Salón C105) y Sr. Dhruv Nair',
    },
  },
  {
    number: 2,
    kind: 'bullets',
    kicker: {
      en: 'Orientation Overview',
      es: 'Resumen de la Orientación',
    },
    title: {
      en: 'Coaching Objective',
      es: 'Objetivo de la Orientación',
    },
    subtitle: {
      en: 'Objective is to understand:',
      es: 'El objetivo es comprender:',
    },
    bullets: [
      {
        en: 'Updates for Student Athletics',
        es: 'Actualizaciones para los Deportes Estudiantiles',
      },
      {
        en: 'Fee Structure ($25 Tax-Credit Fee)',
        es: 'Estructura de Cuotas (Cuota de $25 con Crédito Fiscal)',
      },
      {
        en: '2026–2027 Sports Physical',
        es: 'Examen Físico Deportivo 2026–2027',
      },
      {
        en: 'Concussion Training',
        es: 'Capacitación sobre Conmociones Cerebrales',
      },
      {
        en: 'Forms (Aktivate)',
        es: 'Formularios Atléticos (Aktivate)',
      },
      {
        en: 'Practice & Game Schedule',
        es: 'Horario de Prácticas y Juegos',
      },
    ],
  },
  {
    number: 3,
    kind: 'mission',
    kicker: {
      en: 'District Purpose',
      es: 'Propósito del Distrito',
    },
    title: {
      en: 'Creighton School District Athletics Mission',
      es: 'Misión de Deportes del Distrito Escolar de Creighton',
    },
    quotes: [
      {
        en: '“The mission of the Creighton School District Athletic program is to work together to provide a caring, personal learning experience that teaches each child to think, create, and lead.”',
        es: '“La misión del programa atlético del Distrito Escolar de Creighton es trabajar juntos para brindar una experiencia de aprendizaje cálida y personal que enseñe a cada estudiante a pensar, crear y liderar.”',
      },
      {
        en: '“Creighton School District Athletics is a competitive league that fosters leadership, skill building, social development, and sportsmanship.”',
        es: '“Los Deportes del Distrito Escolar de Creighton forman una liga competitiva que fomenta el liderazgo, el desarrollo de habilidades, el crecimiento social y el espíritu deportivo.”',
      },
    ],
  },
  {
    number: 4,
    kind: 'values',
    kicker: {
      en: 'Beyond the Scoreboard',
      es: 'Más Allá del Marcador',
    },
    title: {
      en: 'Why Sports? Lifetime Values Taught & Reinforced',
      es: '¿Por Qué Deportes? Valores para Toda la Vida',
    },
    bullets: [
      { en: 'Builds Character', es: 'Forma el Carácter' },
      { en: 'Sportsmanship', es: 'Espíritu Deportivo' },
      { en: 'Teamwork', es: 'Trabajo en Equipo' },
      { en: 'Hard Work', es: 'Trabajo Duro y Disciplina' },
      { en: 'Encouragement', es: 'Apoyo y Ánimo Mutuo' },
      { en: 'Love of Athletics', es: 'Amor por el Deporte' },
      { en: 'Foundation for Exercise', es: 'Base para el Ejercicio' },
      { en: 'Academic Incentive', es: 'Incentivo Académico' },
    ],
  },
  {
    number: 5,
    kind: 'quote',
    kicker: {
      en: 'Leadership Commitment',
      es: 'Compromiso de Liderazgo',
    },
    title: {
      en: 'Exemplary Role Models',
      es: 'Modelos Ejemplares a Seguir',
    },
    quotes: [
      {
        en: '“Character counts. Our coaches must be exemplary role models, on the court and off.”',
        es: '“El carácter importa. Nuestros entrenadores deben ser modelos ejemplares, dentro y fuera de la cancha.”',
      },
    ],
    quoteAuthor: 'Nancy Zimpher',
    secondaryNote: {
      en: 'Every practice, huddle, bench reaction, and post-game handshake reflects Monte Vista Blue Devils pride.',
      es: 'Cada práctica, reunión en cancha, reacción en la banca y saludo final refleja el orgullo de Monte Vista Blue Devils.',
    },
  },
  {
    number: 6,
    kind: 'qr-portal',
    kicker: {
      en: 'Required Online Registration',
      es: 'Registro En Línea Obligatorio',
    },
    title: {
      en: 'Aktivate (Register My Athlete) Official Portal',
      es: 'Portal Oficial de Aktivate (Register My Athlete)',
    },
    subtitle: {
      en: 'Athletic clearance forms and sports physical uploads are completed on Aktivate.',
      es: 'Los formularios de autorización atlética y los exámenes físicos deportivos se completan y suben en Aktivate.',
    },
    url: AKTIVATE_URL,
    actionLabel: {
      en: 'Open Aktivate Portal ↗',
      es: 'Abrir Portal de Aktivate ↗',
    },
    secondaryNote: {
      en: 'Scan the QR code with your phone camera or tap the button directly to open Register My Athlete.',
      es: 'Escanea el código QR con tu teléfono o toca el botón directamente para abrir Aktivate.',
    },
  },
  {
    number: 7,
    kind: 'fees',
    kicker: {
      en: 'Tax-Credit Fee Structure',
      es: 'Cuota de Actividad y Crédito Fiscal',
    },
    title: {
      en: 'Sports Activity Fees',
      es: 'Cuotas de Actividad Deportiva',
    },
    bullets: [
      {
        en: 'The activity fee for sports is $25 (with a $50 individual cap and a $200 family cap).',
        es: 'La cuota de actividad deportiva es de $25 (con un tope individual de $50 y un tope familiar de $200).',
      },
      {
        en: 'Fees are collected via the Arizona Tax Credit Form, and the Monte Vista Office Manager collects payment in the front office.',
        es: 'Las cuotas se recaudan mediante el Formulario de Crédito Fiscal de Arizona, y la Gerente de Oficina de Monte Vista recibe el pago en la oficina principal.',
      },
      {
        en: 'Sports Activity fees are tax deductible.',
        es: 'Las cuotas de actividad deportiva son deducibles de impuestos.',
      },
      {
        en: 'The sports fee is required of all athletes. If the fee is a financial burden, please contact Assistant Principal Mrs. Arroyo (karroyo@creightonschools.org).',
        es: 'La cuota deportiva es obligatoria para todos los atletas. Si representa una dificultad económica, comuníquese con la Subdirectora Sra. Arroyo (karroyo@creightonschools.org).',
      },
    ],
    highlightNote: {
      en: 'Confidential assistance contact: karroyo@creightonschools.org',
      es: 'Contacto para apoyo confidencial: karroyo@creightonschools.org',
    },
  },
  {
    number: 8,
    kind: 'physicals',
    kicker: {
      en: 'Medical Clearance Required',
      es: 'Autorización Médica Obligatoria',
    },
    title: {
      en: '2026–2027 Sports Physicals',
      es: 'Exámenes Físicos Deportivos 2026–2027',
    },
    bullets: [
      {
        en: 'Sports physicals for the 2026–2027 school year are required before participating in any sport.',
        es: 'Los exámenes físicos deportivos para el ciclo escolar 2026–2027 son obligatorios antes de participar en cualquier deporte.',
      },
      {
        en: 'Yearly physicals ensure players are cleared by a medical professional to participate safely.',
        es: 'Los exámenes físicos anuales aseguran que un profesional médico autorice la participación segura del jugador.',
      },
      {
        en: 'Sports physicals must be uploaded to Aktivate (registermyathlete.com).',
        es: 'Los exámenes físicos deportivos deben subirse a Aktivate (registermyathlete.com).',
      },
    ],
    url: AKTIVATE_URL,
    actionLabel: {
      en: 'Upload Physical on Aktivate ↗',
      es: 'Subir Examen Físico en Aktivate ↗',
    },
  },
  {
    number: 9,
    kind: 'conduct',
    kicker: {
      en: 'Blue Devils Standards',
      es: 'Estándares Blue Devils',
    },
    title: {
      en: 'Student Code of Conduct',
      es: 'Código de Conducta del Estudiante',
    },
    bullets: [
      {
        en: 'Proper conduct & good sportsmanship',
        es: 'Conducta adecuada y buen espíritu deportivo',
      },
      {
        en: 'Gracious in victory and defeat',
        es: 'Respetuoso tanto en la victoria como en la derrota',
      },
      {
        en: 'Cooperate with ALL school personnel',
        es: 'Cooperar con TODO el personal escolar',
      },
      {
        en: 'Athletes do NOT question the referees',
        es: 'Los atletas NO cuestionan a los árbitros',
      },
      {
        en: 'Report on time for practices & games',
        es: 'Llegar puntualmente a prácticas y juegos',
      },
      {
        en: 'Only the coach can authorize students to leave with their parents',
        es: 'Únicamente el entrenador puede autorizar que los estudiantes se retiren con sus padres',
      },
      {
        en: 'Remain academically eligible',
        es: 'Mantenerse académicamente elegible',
      },
      {
        en: 'Take care of school uniform',
        es: 'Cuidar el uniforme escolar',
      },
    ],
  },
  {
    number: 10,
    kind: 'three-practice',
    kicker: {
      en: 'Attendance Accountability',
      es: 'Responsabilidad de Asistencia',
    },
    title: {
      en: 'Student Code of Conduct (cont.): The 3-Practice Rule',
      es: 'Código de Conducta (cont.): La Regla de las 3 Prácticas',
    },
    bullets: [
      {
        en: 'Players have a total of 3 unexcused practices they are allowed to miss before dismissal from the team.',
        es: 'Los jugadores tienen un total de 3 prácticas sin justificar permitidas antes de ser dados de baja del equipo.',
      },
      {
        en: 'Prior communication of appointments, funerals, family emergencies, or illness are exempt from this rule.',
        es: 'La comunicación previa de citas, funerales, emergencias familiares o enfermedad está exenta de esta regla.',
      },
    ],
    highlightNote: {
      en: 'Key Rule: Communicate BEFORE practice starts so excused absences are documented.',
      es: 'Regla Clave: Avise ANTES de que inicie la práctica para registrar ausencias justificadas.',
    },
  },
  {
    number: 11,
    kind: 'academics',
    kicker: {
      en: 'Student First, Athlete Second',
      es: 'Primero Estudiante, Después Atleta',
    },
    title: {
      en: 'Academic Expectations & Grade Checks',
      es: 'Expectativas Académicas y Revisiones de Calificaciones',
    },
    bullets: [
      {
        en: 'Procedure: Weekly Grade & Behavior Checks are due every Thursday at practice (maintain C / 70%+ and respectful citizenship).',
        es: 'Procedimiento: Las Revisiones Semanales de Calificaciones y Conducta se entregan cada jueves en la práctica (mantener C / 70%+ y buena conducta).',
      },
      {
        en: 'Players must stay on top of classwork consistently—not scramble the week of games in order to play.',
        es: 'Los jugadores deben mantenerse al día con sus tareas todas las semanas, no apresurarse solo la semana de juegos para poder jugar.',
      },
    ],
    highlightNote: {
      en: 'Zero-Exception Classroom Rule: If any teacher marks a student ineligible for academics or behavior, the student will not play.',
      es: 'Regla Sin Excepciones: Si cualquier maestro marca al alumno como no elegible por calificaciones o conducta, el alumno no jugará.',
    },
  },
  {
    number: 12,
    kind: 'fanatic',
    kicker: {
      en: 'Families & Stands Standard',
      es: 'Estándar para Familias y Gradas',
    },
    title: {
      en: 'Spectator Code: Be a “FANATIC”',
      es: 'Código de Espectadores: Sé un “FANATIC”',
    },
    fanaticRows: [
      { letter: 'F', wordEn: 'Focus on the positive', wordEs: 'Enfócate en lo positivo (Focus)' },
      { letter: 'A', wordEn: 'Accept the outcome', wordEs: 'Acepta el resultado (Accept)' },
      { letter: 'N', wordEn: 'Never be disrespectful', wordEs: 'Nunca faltes al respeto (Never)' },
      { letter: 'A', wordEn: 'Applaud great effort', wordEs: 'Aplaude el gran esfuerzo (Applaud)' },
      { letter: 'T', wordEn: 'Trust coaches & officials', wordEs: 'Confía en entrenadores y árbitros (Trust)' },
      { letter: 'I', wordEn: 'Inspire greatness', wordEs: 'Inspira grandeza (Inspire)' },
      { letter: 'C', wordEn: 'Cheer for everyone', wordEs: 'Anima a todos por igual (Cheer)' },
    ],
  },
  {
    number: 13,
    kind: 'schedule',
    kicker: {
      en: '2026–2027 District Matchups',
      es: 'Calendario Distrital 2026–2027',
    },
    title: {
      en: 'Winter Season Game Schedule Overview',
      es: 'Resumen del Calendario de Juegos de Invierno',
    },
    bullets: [
      {
        en: 'Games are held up to twice a week on Monday, Tuesday, or Thursday.',
        es: 'Los juegos se realizan hasta dos veces por semana en lunes, martes o jueves.',
      },
      {
        en: 'Venues include Monte Vista, Iron Mountain, TCA, & Biltmore (see the mvteam.win Schedule tab for exact dates).',
        es: 'Las sedes incluyen Monte Vista, Iron Mountain, TCA y Biltmore (vea la pestaña Calendario en mvteam.win para fechas exactas).',
      },
      {
        en: 'Boys & Girls alternate who starts first; game tip-offs begin at 4:15 PM / 4:30 PM.',
        es: 'Los equipos Varonil y Femenil alternan quién inicia primero; los juegos comienzan a las 4:15 PM / 4:30 PM.',
      },
    ],
  },
  {
    number: 14,
    kind: 'practice',
    kicker: {
      en: 'Weekly Practice Routine',
      es: 'Rutina Semanal de Prácticas',
    },
    title: {
      en: 'Practice Schedule & Requirements',
      es: 'Horario de Prácticas y Requisitos',
    },
    bullets: [
      {
        en: 'Standard practices run 4 times a week: Monday, Tuesday, Thursday, and Friday from 3:00 PM – 4:00 PM (check the mvteam.win weekly alert banner for half-day schedule adjustments).',
        es: 'Las prácticas regulares son 4 veces por semana: lunes, martes, jueves y viernes de 3:00 PM a 4:00 PM (revise el aviso semanal en mvteam.win para ajustes por medios días).',
      },
      {
        en: 'Missing 3 unexcused practices may lead to removal from the team.',
        es: 'Faltar a 3 prácticas sin justificar puede resultar en la baja del equipo.',
      },
      {
        en: 'Players/parents are required to communicate with Coach Green or Coach Nair in advance if they cannot make a practice or game.',
        es: 'Jugadores y padres deben comunicarse con anticipación con el Entrenador Green o el Entrenador Nair si no pueden asistir a una práctica o juego.',
      },
    ],
    highlightNote: {
      en: 'Wednesdays: NO practice, NO 4:00 PM activity bus, and NO after-school tutoring.',
      es: 'Miércoles: NO hay práctica, NO hay camión escolar de 4:00 PM y NO hay tutoría.',
    },
  },
  {
    number: 15,
    kind: 'qr-portal',
    kicker: {
      en: 'District Feedback Channel',
      es: 'Canal de Retroalimentación del Distrito',
    },
    title: {
      en: 'District Game Day Concern Form',
      es: 'Formulario de Inquietudes del Día de Juego (Distrito)',
    },
    subtitle: {
      en: 'Official Creighton School District Game Day Concern Form.',
      es: 'Formulario oficial de inquietudes del día de juego del Distrito Escolar de Creighton.',
    },
    url: GAME_DAY_CONCERN_URL,
    actionLabel: {
      en: 'Open Game Day Concern Form ↗',
      es: 'Abrir Formulario de Día de Juego ↗',
    },
    secondaryNote: {
      en: 'Scan the QR code or tap the button directly to submit game-day feedback to the district.',
      es: 'Escanea el código QR o toca el botón directamente para enviar comentarios del día de juego al distrito.',
    },
  },
  {
    number: 16,
    kind: 'contacts',
    kicker: {
      en: 'Direct School & Coaching Directory',
      es: 'Directorio Escolar y de Entrenadores',
    },
    title: {
      en: 'District & Monte Vista Athletic Contacts',
      es: 'Contactos Atléticos del Distrito y Monte Vista',
    },
    contacts: [
      {
        name: 'Mrs. Arroyo',
        role: { en: 'Assistant Principal', es: 'Subdirectora Escolar' },
        email: 'karroyo@creightonschools.org',
        roomOrDetail: {
          en: 'Confidential $25 fee waiver & school administration',
          es: 'Apoyo confidencial para cuota de $25 y administración',
        },
      },
      {
        name: 'Mr. Cameron Green',
        role: { en: 'Boys Basketball Co-Coach · Room C105', es: 'Co-Entrenador Básquetbol Varonil · Salón C105' },
        email: 'cjgreen@creightonschools.org',
        roomOrDetail: {
          en: 'Eligibility slips, schedule & parent clearance',
          es: 'Boletas de elegibilidad, calendario y autorización',
        },
      },
      {
        name: 'Mr. Dhruv Nair',
        role: { en: 'Boys Basketball Co-Coach', es: 'Co-Entrenador Básquetbol Varonil' },
        email: 'dnair@creightonschools.org',
        roomOrDetail: {
          en: 'Practice attendance & team communication',
          es: 'Asistencia a prácticas y comunicación del equipo',
        },
      },
      {
        name: 'Ms. Savana Hoover',
        role: { en: 'Girls Basketball Head Coach', es: 'Entrenadora Principal Básquetbol Femenil' },
        email: 'shoover@creightonschools.org',
        roomOrDetail: {
          en: 'Monte Vista Girls Basketball Program',
          es: 'Programa de Básquetbol Femenil Monte Vista',
        },
      },
    ],
  },
  {
    number: 17,
    kind: 'closing',
    kicker: {
      en: 'Presentation Complete',
      es: 'Presentación Completa',
    },
    title: {
      en: 'Thank You!',
      es: '¡Muchas Gracias!',
    },
    subtitle: {
      en: '“Thank you for taking time to review this important Winter Sports information and supporting Monte Vista Blue Devils Basketball!”',
      es: '“¡Gracias por tomarse el tiempo de revisar esta importante información de Deportes de Invierno y apoyar al Básquetbol Monte Vista Blue Devils!”',
    },
    highlightNote: {
      en: 'Final Step: Complete the 1-minute Parent Digital Acknowledgment Form directly below to log your sign-off with Coach Green & Coach Nair.',
      es: 'Paso Final: Complete el Formulario de Firma Digital justo abajo (1 minuto) para registrar su confirmación con los entrenadores Green y Nair.',
    },
  },
];

export interface AktivateStatusOption {
  value: string;
  labelEn: string;
  labelEs: string;
}

export const AKTIVATE_STATUS_OPTIONS: AktivateStatusOption[] = [
  {
    value: 'Cleared — Physical & Aktivate Completed',
    labelEn: 'Cleared — Physical & Aktivate Completed',
    labelEs: 'Aprobado — Examen Físico y Aktivate Completados',
  },
  {
    value: 'In Progress — Uploading Physical / Aktivate This Week',
    labelEn: 'In Progress — Uploading Physical / Aktivate This Week',
    labelEs: 'En Proceso — Subiendo Examen Físico / Aktivate Esta Semana',
  },
  {
    value: 'Need Help — Requesting Aktivate Assistance or $25 Fee Waiver Info',
    labelEn: 'Need Help — Requesting Aktivate Assistance or $25 Fee Waiver Info',
    labelEs: 'Necesito Ayuda — Solicito Asistencia con Aktivate o Información de Apoyo para la Cuota de $25',
  },
];

export const RELATIONSHIP_OPTIONS: Array<{ value: string; en: string; es: string }> = [
  { value: 'Mother', en: 'Mother', es: 'Madre' },
  { value: 'Father', en: 'Father', es: 'Padre' },
  { value: 'Legal Guardian', en: 'Legal Guardian', es: 'Tutor Legal' },
  { value: 'Other', en: 'Other', es: 'Otro Familiar / Responsable' },
];

export interface MandatoryPolicyCheck {
  id: 'slides' | 'aktivate' | 'attendance' | 'academics' | 'fanatic';
  title: BilingualText;
  body: BilingualText;
}

export const MANDATORY_POLICY_CHECKS: MandatoryPolicyCheck[] = [
  {
    id: 'slides',
    title: {
      en: '1. All 17 Slides Reviewed',
      es: '1. Las 17 Diapositivas Revisadas',
    },
    body: {
      en: 'I confirm I have viewed and read the entire 2026–2027 Monte Vista Winter Sports Parent Presentation.',
      es: 'Confirmo que he visto y leído toda la Presentación para Padres de Deportes de Invierno 2026–2027 de Monte Vista.',
    },
  },
  {
    id: 'aktivate',
    title: {
      en: '2. Aktivate, $25 Tax-Credit Fee & 2026–27 Physical',
      es: '2. Aktivate, Cuota de $25 con Crédito Fiscal y Examen Físico 2026–27',
    },
    body: {
      en: 'I understand a current 2026–2027 Sports Physical uploaded to Aktivate and the $25 Sports Activity Fee (or Assistant Principal waiver) are required to participate.',
      es: 'Entiendo que se requiere subir el Examen Físico Deportivo 2026–2027 vigente en Aktivate y cubrir la Cuota de Actividad de $25 (o apoyo con la Subdirectora) para participar.',
    },
  },
  {
    id: 'attendance',
    title: {
      en: '3. Attendance & 3-Practice Rule',
      es: '3. Asistencia y Regla de las 3 Prácticas',
    },
    body: {
      en: 'I understand practices run Mon/Tue/Thu/Fri (3:00–4:00 PM unless adjusted for half-days), 3 unexcused absences may lead to dismissal, and prior coach communication is required for absences.',
      es: 'Entiendo que las prácticas son lun/mar/jue/vie (3:00–4:00 PM salvo medios días), 3 faltas injustificadas pueden causar baja del equipo y se requiere avisar antes al entrenador.',
    },
  },
  {
    id: 'academics',
    title: {
      en: '4. Thursday Grade Checks & Coach Dismissal Safety',
      es: '4. Revisiones de Calificaciones los Jueves y Seguridad de Salida',
    },
    body: {
      en: 'I understand grade checks are due Thursdays at practice and that only a coach can authorize my child to leave a practice or game with a parent.',
      es: 'Entiendo que las boletas de calificaciones se entregan los jueves en la práctica y que únicamente un entrenador puede autorizar que mi hijo se retire con sus padres.',
    },
  },
  {
    id: 'fanatic',
    title: {
      en: '5. Student & “FANATIC” Spectator Conduct',
      es: '5. Conducta del Estudiante y del Espectador “FANATIC”',
    },
    body: {
      en: 'Our family and student-athlete agree to follow Creighton School District sportsmanship rules, never question referees, and cheer positively.',
      es: 'Nuestra familia y nuestro estudiante-atleta aceptamos seguir las normas de espíritu deportivo del Distrito Escolar de Creighton, nunca cuestionar a los árbitros y animar positivamente.',
    },
  },
];

export const PRESENTATION_COPY = {
  en: {
    moduleTitle: 'Required Parent Slides & Sign-Off',
    moduleBadge: 'Mandatory Orientation · 17 Slides',
    moduleSubtitle:
      'Required for all Winter Sports families: View all 17 Creighton School District orientation slides from home and submit your 1-minute digital acknowledgment directly to Coach Green & Coach Nair.',
    homeCtaTitle: 'Required Parent Slides & Sign-Off',
    homeCtaButton: 'Open 17-Slide Orientation & Sign-Off →',
    homeCtaCompletedBadge: 'Signed on this device',
    slideOf: (current: number, total: number) => `Slide ${current} of ${total}`,
    viewedCounter: (count: number, total: number) => `Slide ${count} of ${total} Viewed`,
    prevSlide: 'Previous',
    nextSlide: 'Next Slide',
    scrollModeOn: 'Read All 17 Slides on One Page',
    scrollModeOff: 'Back to Slide-by-Slide View',
    markViewedBtn: 'Mark Slide Viewed',
    markAllReadBtn: 'Mark All 17 Slides Read',
    viewedTag: 'Viewed',
    lockedBanner: (count: number) =>
      `Please view all 17 required slides above to unlock the Parent Acknowledgment Form (Viewed: ${count} of 17)`,
    missingSlidesLabel: 'Still needed — tap to jump:',
    unlockedBanner: 'All 17 Required Slides Viewed — Complete Your Digital Sign-Off Below!',
    jumpToFormBtn: 'Jump to Digital Sign-Off Form ↓',
    formHeading: 'Parent Acknowledgment & Digital Signature Form',
    formSub:
      'Complete once per student-athlete. Logs directly to the Monte Vista Parent Sign-Off Sheet and notifies Co-Coaches Cameron Green & Dhruv Nair.',
    studentLabel: 'Student-Athlete Name',
    studentPlaceholder: 'Select student-athlete from 2026–27 Boys Roster (29 students)...',
    writeInOption: 'Other / Write-In Student',
    writeInLabel: 'Enter Student Full Name',
    writeInPlaceholder: 'e.g., Jordan Ramirez (7th Grade)',
    parentNameLabel: 'Parent / Legal Guardian Full Name',
    parentNamePlaceholder: 'First & Last Name',
    relationshipLabel: 'Relationship to Student',
    emailLabel: 'Parent Email Address',
    emailPlaceholder: 'parent@example.com',
    phoneLabel: 'Parent Cell Phone',
    phonePlaceholder: '(602) 555-0199',
    aktivateLabel: 'Aktivate & 2026–27 Sports Physical Status',
    policiesHeading: '5 Mandatory Policy Checkboxes (All 5 Required)',
    sigHeading: 'Typed Electronic Signature & Timestamp',
    sigLabel: 'Type Your Full Legal Name to Sign Digitally',
    sigPlaceholder: 'Type full name matching Parent / Legal Guardian above',
    sigMismatch: 'Typed signature should match the Parent / Legal Guardian Full Name entered above.',
    timestampLabel: 'Phoenix Time (MST) Stamp',
    submitBtn: 'Submit Required Parent Acknowledgment',
    submittingBtn: 'Submitting to Google Sheet & Co-Coaches...',
    validationIncomplete:
      'Please complete all required fields, check all 5 policy boxes, and enter your typed electronic signature.',
    receiptTitle: 'Blue Devils Parent Orientation Completion Certificate',
    receiptSubtitle: 'Monte Vista Blue Devils Boys Basketball · 2026–2027 Season',
    receiptVerifiedBadge: '17 of 17 Slides Verified & Logged with Co-Coaches Green & Nair',
    receiptDeliveryOk:
      'Signed and logged directly to our Monte Vista Google Sheet! Co-Coaches Cameron Green (cjgreen@creightonschools.org) & Dhruv Nair (dnair@creightonschools.org) have been notified automatically.',
    receiptDeliveryFallback:
      'Saved on this device with your official Verification Code. A network firewall interrupted automatic cloud delivery — tap “Send Backup Email Copy to Coach Green” below so we have your record right away.',
    printReceiptBtn: 'Print / Save Receipt',
    backupEmailBtn: 'Send Backup Email Copy to Coach Green',
    anotherStudentBtn: 'Sign Off for Another Student / Sibling',
  },
  es: {
    moduleTitle: 'Presentación Obligatoria (Firma de Padres)',
    moduleBadge: 'Orientación Obligatoria · 17 Diapositivas',
    moduleSubtitle:
      'Obligatorio para todas las familias de Deportes de Invierno: Revise las 17 diapositivas del Distrito Escolar de Creighton desde casa y envíe su firma digital en 1 minuto a los entrenadores Green y Nair.',
    homeCtaTitle: 'Presentación Obligatoria (Firma de Padres)',
    homeCtaButton: 'Abrir Presentación de 17 Diapositivas y Firmar →',
    homeCtaCompletedBadge: 'Firmado en este dispositivo',
    slideOf: (current: number, total: number) => `Diapositiva ${current} de ${total}`,
    viewedCounter: (count: number, total: number) => `Vistas: ${count} de ${total}`,
    prevSlide: 'Anterior',
    nextSlide: 'Siguiente',
    scrollModeOn: 'Leer las 17 Diapositivas en Una Página',
    scrollModeOff: 'Volver a Vista por Diapositiva',
    markViewedBtn: 'Marcar como Vista',
    markAllReadBtn: 'Marcar las 17 Diapositivas como Leídas',
    viewedTag: 'Vista',
    lockedBanner: (count: number) =>
      `Por favor revise las 17 diapositivas obligatorias arriba para desbloquear el formulario de firma (Vistas: ${count} de 17)`,
    missingSlidesLabel: 'Faltan por revisar — toca para ir:',
    unlockedBanner: '¡Las 17 diapositivas fueron revisadas — Complete su firma digital abajo!',
    jumpToFormBtn: 'Ir al Formulario de Firma Digital ↓',
    formHeading: 'Formulario de Confirmación y Firma Digital de Padres',
    formSub:
      'Complete una vez por estudiante-atleta. Se registra directamente en la hoja oficial de Monte Vista y notifica a los Co-Entrenadores Cameron Green y Dhruv Nair.',
    studentLabel: 'Nombre del Estudiante-Atleta',
    studentPlaceholder: 'Seleccione al estudiante del plantel varonil 2026–27 (29 alumnos)...',
    writeInOption: 'Otro / Escribir Nombre del Estudiante',
    writeInLabel: 'Escriba el Nombre Completo del Estudiante',
    writeInPlaceholder: 'ej. Jordan Ramirez (7.° Grado)',
    parentNameLabel: 'Nombre Completo del Padre / Madre / Tutor Legal',
    parentNamePlaceholder: 'Nombre y Apellido',
    relationshipLabel: 'Parentesco con el Estudiante',
    emailLabel: 'Correo Electrónico del Padre / Tutor',
    emailPlaceholder: 'familia@ejemplo.com',
    phoneLabel: 'Teléfono Celular del Padre / Tutor',
    phonePlaceholder: '(602) 555-0199',
    aktivateLabel: 'Estado de Aktivate y Examen Físico Deportivo 2026–27',
    policiesHeading: '5 Casillas Obligatorias (Todas Requeridas)',
    sigHeading: 'Firma Electrónica Escrita y Fecha/Hora',
    sigLabel: 'Escriba su Nombre Legal Completo para Firmar Digitalmente',
    sigPlaceholder: 'Escriba su nombre completo igual que arriba',
    sigMismatch: 'La firma escrita debe coincidir con el Nombre Completo del Padre / Tutor ingresado arriba.',
    timestampLabel: 'Registro de Hora de Phoenix (MST)',
    submitBtn: 'Enviar Confirmación Obligatoria de Padres',
    submittingBtn: 'Enviando a Google Sheets y Co-Entrenadores...',
    validationIncomplete:
      'Por favor complete todos los campos obligatorios, marque las 5 casillas e ingrese su firma electrónica.',
    receiptTitle: 'Certificado de Orientación para Padres Blue Devils',
    receiptSubtitle: 'Monte Vista Blue Devils Básquetbol Varonil · Temporada 2026–2027',
    receiptVerifiedBadge: '17 de 17 Diapositivas Verificadas y Registradas con Green y Nair',
    receiptDeliveryOk:
      '¡Firmado y registrado directamente en nuestra hoja oficial de Google Sheets! Los Co-Entrenadores Cameron Green (cjgreen@creightonschools.org) y Dhruv Nair (dnair@creightonschools.org) fueron notificados automáticamente.',
    receiptDeliveryFallback:
      'Guardado en este dispositivo con su Código de Verificación oficial. La red interrumpió el envío automático — toque “Enviar Copia de Respaldo por Correo al Coach Green” abajo para asegurar el registro.',
    printReceiptBtn: 'Imprimir / Guardar Recibo',
    backupEmailBtn: 'Enviar Copia de Respaldo por Correo al Coach Green',
    anotherStudentBtn: 'Firmar para Otro Estudiante / Hermano',
  },
} as const;

export function getDivisionDisplayLabel(division: string, lang: ParentLang): string {
  const lower = division.toLowerCase();
  if (lower.includes('roster')) {
    return lang === 'es' ? 'Plantel Oficial' : 'Official Team Roster';
  }
  if (lower.includes('reserve')) {
    return lang === 'es' ? 'Reserva Activa' : 'Active Reserve';
  }
  if (lower.includes('ops')) {
    return lang === 'es' ? 'Equipo de Operaciones Blue Devils' : 'Blue Devils Ops Crew';
  }
  return division || (lang === 'es' ? 'Programa Varonil' : 'Boys Program');
}
