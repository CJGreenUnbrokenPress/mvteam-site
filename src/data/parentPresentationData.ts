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

export const AKTIVATE_URL = 'https://www.registermyathlete.com/';
export const GAME_DAY_CONCERN_URL = 'https://forms.gle/pyE3MgcANKeMc74D9';

export const PRESENTATION_SLIDES: PresentationSlide[] = [
  {
    number: 1,
    kind: 'cover',
    kicker: {
      en: 'Monte Vista School · Creighton School District',
      es: 'Escuela Monte Vista · Distrito Escolar Creighton',
    },
    title: {
      en: 'Winter Season Sports: Monte Vista 2026–2027',
      es: 'Deportes de Temporada de Invierno: Monte Vista 2026–2027',
    },
    subtitle: {
      en: 'Required Creighton School District & Monte Vista Athletics Parent Orientation',
      es: 'Orientación Obligatoria para Padres de Deportes del Distrito Escolar Creighton y Monte Vista',
    },
    highlightNote: {
      en: 'Blue Devils Boys Basketball · Grades 6–8 · Co-Coaches Mr. Cameron Green (Room C105) & Mr. Dhruv Nair',
      es: 'Básquetbol Varonil Blue Devils · Grados 6–8 · Co-Entrenadores Sr. Cameron Green (Salón C105) y Sr. Dhruv Nair',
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
      en: 'Objective for this orientation is to understand:',
      es: 'El objetivo de esta orientación es comprender:',
    },
    bullets: [
      {
        en: 'Updates for Student Athletics',
        es: 'Actualizaciones para los Deportes Estudiantiles',
      },
      {
        en: 'Fee Structure ($25 Tax-Credit Activity Fee)',
        es: 'Estructura de Cuotas (Cuota de Actividad de $25 con Crédito Fiscal)',
      },
      {
        en: '2026–2027 Sports Physical Requirement',
        es: 'Requisito del Examen Físico Deportivo 2026–2027',
      },
      {
        en: 'Concussion Training & Safety',
        es: 'Capacitación y Seguridad sobre Conmociones Cerebrales',
      },
      {
        en: 'Required Athletic Forms (Aktivate)',
        es: 'Formularios Atléticos Obligatorios (Aktivate)',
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
      es: 'Misión de Deportes del Distrito Escolar Creighton',
    },
    quotes: [
      {
        en: '“The mission of the Creighton School District Athletic program is to work together to provide a caring, personal learning experience that teaches each child to think, create, and lead.”',
        es: '“La misión del programa atlético del Distrito Escolar Creighton es trabajar juntos para brindar una experiencia de aprendizaje cálida y personal que enseñe a cada estudiante a pensar, crear y liderar.”',
      },
      {
        en: '“Creighton School District Athletics is a competitive league that fosters leadership, skill building, social development, and sportsmanship.”',
        es: '“Los Deportes del Distrito Escolar Creighton forman una liga competitiva que fomenta el liderazgo, el desarrollo de habilidades, el crecimiento social y el espíritu deportivo.”',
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
      { en: 'Foundation for Exercise', es: 'Base para una Vida Activa' },
      { en: 'Positive Academic Incentive', es: 'Incentivo Académico Positivo' },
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
      en: 'Role Model Standard',
      es: 'Estándar de Modelo a Seguir',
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
      en: 'All athletic registration, required forms, concussion paperwork, and 2026–2027 sports physical uploads are completed online through Aktivate.',
      es: 'Todo el registro atlético, formularios obligatorios, capacitación de conmoción cerebral y exámenes físicos deportivos 2026–2027 se completan en línea en Aktivate.',
    },
    url: AKTIVATE_URL,
    actionLabel: {
      en: 'Open Aktivate Portal ↗',
      es: 'Abrir Portal de Aktivate ↗',
    },
    secondaryNote: {
      en: 'Scan the QR code with your phone camera or tap the button directly to create/update your athlete profile.',
      es: 'Escanea el código QR con la cámara de tu teléfono o toca el botón directamente para crear o actualizar el perfil de tu hijo.',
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
        en: 'The sports fee is required of all athletes. If the fee is a financial burden, please contact Assistant Principal Mrs. Arroyo (karroyo@creightonschools.org) for confidential support.',
        es: 'La cuota deportiva es obligatoria para todos los atletas. Si representa una dificultad económica, comuníquese de forma confidencial con la Subdirectora Sra. Arroyo (karroyo@creightonschools.org).',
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
        en: 'Sports physicals for the 2026–2027 school year are required. Each student must have a current sports physical on file before participating in any sport.',
        es: 'Los exámenes físicos deportivos del ciclo escolar 2026–2027 son obligatorios. Cada estudiante debe tener un examen físico vigente registrado antes de participar en cualquier deporte.',
      },
      {
        en: 'Yearly sports physicals ensure players are cleared by a medical professional to participate safely.',
        es: 'Los exámenes físicos anuales garantizan que un profesional médico autorice la participación segura de cada jugador.',
      },
      {
        en: 'Completed sports physicals must be uploaded to Aktivate (registermyathlete.com).',
        es: 'Los exámenes físicos completados deben subirse a Aktivate (registermyathlete.com).',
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
        en: 'Proper conduct & good sportsmanship at all times',
        es: 'Conducta adecuada y buen espíritu deportivo en todo momento',
      },
      {
        en: 'Gracious in victory and defeat',
        es: 'Respetuoso y digno tanto en la victoria como en la derrota',
      },
      {
        en: 'Cooperate with ALL school personnel',
        es: 'Cooperar con TODO el personal escolar',
      },
      {
        en: 'Athletes do NOT question the referees',
        es: 'Los atletas NO cuestionan ni discuten con los árbitros',
      },
      {
        en: 'Report on time for practices & games',
        es: 'Llegar puntualmente a todas las prácticas y juegos',
      },
      {
        en: 'Dismissal Safety: Only the coach can authorize students to leave with their parents',
        es: 'Seguridad de Salida: Únicamente el entrenador puede autorizar que los estudiantes se retiren con sus padres',
      },
      {
        en: 'Remain academically eligible',
        es: 'Mantenerse académicamente elegible todas las semanas',
      },
      {
        en: 'Take proper care of school-issued uniform',
        es: 'Cuidar adecuadamente el uniforme proporcionado por la escuela',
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
        es: 'Los jugadores tienen un límite total de 3 prácticas sin justificar antes de ser dados de baja del equipo.',
      },
      {
        en: 'Exemptions with Prior Communication: Appointments, funerals, family emergencies, or illness communicated to the coach in advance are exempt from this rule.',
        es: 'Exenciones con Comunicación Previa: Citas médicas, funerales, emergencias familiares o enfermedad comunicadas al entrenador con anticipación están exentas de esta regla.',
      },
    ],
    highlightNote: {
      en: 'Key Rule: Communicate BEFORE practice begins so an excused absence is documented cleanly.',
      es: 'Regla Clave: Comuníquese ANTES de que inicie la práctica para registrar debidamente la ausencia justificada.',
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
      en: 'Academic Expectations & Weekly Grade Checks',
      es: 'Expectativas Académicas y Revisiones Semanales de Calificaciones',
    },
    bullets: [
      {
        en: 'Procedure: Weekly Grade & Classroom Behavior Checks across every class.',
        es: 'Procedimiento: Revisión Semanal de Calificaciones y Conducta en el Salón en todas las clases.',
      },
      {
        en: 'Due Date: Grade checks are due every Thursday at practice (maintain C / 70% or higher and respectful behavior).',
        es: 'Fecha de Entrega: Las boletas se entregan cada jueves en la práctica (mantener C / 70% o más y conducta respetuosa).',
      },
      {
        en: 'Students should keep grades up consistently every week—not scramble the week of games in order to play.',
        es: 'Los estudiantes deben mantener sus calificaciones al día todas las semanas, sin esperar a la semana de juegos para ponerse al corriente.',
      },
    ],
    highlightNote: {
      en: 'Zero-Exception Classroom Rule: If any teacher marks a student ineligible for academics or behavior, the student does not play.',
      es: 'Regla Sin Excepciones: Si cualquier maestro marca al alumno como no elegible por calificaciones o conducta, el estudiante no juega.',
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
        en: 'Game venues include Monte Vista, Iron Mountain, TCA, & Biltmore (check the live mvteam.win Schedule tab for exact opponent dates & gym addresses).',
        es: 'Las sedes incluyen Monte Vista, Iron Mountain, TCA y Biltmore (revisa la pestaña Calendario en vivo en mvteam.win para fechas exactas y direcciones de gimnasios).',
      },
      {
        en: 'Boys & Girls teams alternate starting order across district matchups; district doubleheaders begin as early as 4:15 PM / 4:30 PM (check each game listing on mvteam.win).',
        es: 'Los equipos Varonil y Femenil alternan el orden de inicio en la liga; las jornadas dobles comienzan desde las 4:15 PM / 4:30 PM (verifica cada juego en mvteam.win).',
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
      en: 'Practice Schedule & Attendance Requirements',
      es: 'Horario de Prácticas y Requisitos de Asistencia',
    },
    bullets: [
      {
        en: 'Standard weekly practices are held 4 times a week: Monday, Tuesday, Thursday, and Friday from 3:00 PM – 4:00 PM (unless adjusted for half-days/holidays on the mvteam.win weekly alert banner).',
        es: 'Las prácticas semanales regulares son 4 veces por semana: lunes, martes, jueves y viernes de 3:00 PM a 4:00 PM (salvo ajustes por medios días o feriados en el aviso semanal de mvteam.win).',
      },
      {
        en: 'Missing 3 unexcused practices may lead to removal from the team.',
        es: 'Faltar a 3 prácticas sin justificar puede resultar en la baja del equipo.',
      },
      {
        en: 'Required Communication: Players/parents are required to communicate with Coach Green or Coach Nair ahead of time if they cannot make a practice or game.',
        es: 'Comunicación Obligatoria: Jugadores y padres deben avisar con anticipación al Entrenador Green o al Entrenador Nair si no pueden asistir a una práctica o juego.',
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
      en: 'Official Creighton School District feedback & concern form for game-day matters.',
      es: 'Formulario oficial del Distrito Escolar Creighton para comentarios o inquietudes relacionadas con los días de juego.',
    },
    url: GAME_DAY_CONCERN_URL,
    actionLabel: {
      en: 'Open Game Day Concern Form ↗',
      es: 'Abrir Formulario de Día de Juego ↗',
    },
    secondaryNote: {
      en: 'Scan the QR code or tap the button directly to open the official district Google Form.',
      es: 'Escanea el código QR o toca el botón directamente para abrir el formulario oficial del distrito.',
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
      en: 'Monte Vista & District Athletic Contacts',
      es: 'Contactos Atléticos de Monte Vista y del Distrito',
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
      en: '“Thank you for taking the time to review this required Winter Sports information and partner with us for a safe, positive, championship-character 2026–2027 Blue Devils season!”',
      es: '“¡Gracias por tomarse el tiempo de revisar esta información obligatoria de Deportes de Invierno y colaborar con nosotros para una temporada 2026–2027 segura, positiva y de gran carácter Blue Devils!”',
    },
    highlightNote: {
      en: 'Final Step: Complete the 1-minute Parent Digital Acknowledgment Form directly below to notify Co-Coaches Green & Nair.',
      es: 'Paso Final: Completa el Formulario Digital de Confirmación para Padres justo abajo (toma 1 minuto) para notificar a los Co-Entrenadores Green y Nair.',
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
    value: 'Already uploaded & cleared on Aktivate',
    labelEn: 'Already uploaded & cleared on Aktivate',
    labelEs: 'Ya subido y aprobado en Aktivate',
  },
  {
    value: 'In progress — completing physical / Aktivate upload this week',
    labelEn: 'In progress — completing physical / Aktivate upload this week',
    labelEs: 'En proceso — completando el examen físico / registro en Aktivate esta semana',
  },
  {
    value: 'Need assistance with Aktivate or $25 fee waiver referral',
    labelEn: 'Need assistance with Aktivate or $25 fee waiver referral',
    labelEs: 'Necesito ayuda con Aktivate o referencia para apoyo con la cuota de $25',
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
      en: '1. Full Presentation Reviewed',
      es: '1. Presentación Completa Revisada',
    },
    body: {
      en: 'I confirm I have viewed and read all 17 slides of the 2026–2027 Monte Vista Winter Sports Parent Presentation.',
      es: 'Confirmo que he visto y leído las 17 diapositivas de la Presentación para Padres de Deportes de Invierno 2026–2027 de Monte Vista.',
    },
  },
  {
    id: 'aktivate',
    title: {
      en: '2. Aktivate, $25 Activity Fee & Sports Physical',
      es: '2. Aktivate, Cuota de $25 y Examen Físico Deportivo',
    },
    body: {
      en: 'I understand a 2026–2027 Sports Physical uploaded to Aktivate and the $25 Tax-Credit Sports Activity Fee (or Assistant Principal waiver arrangement) are required for athletic participation.',
      es: 'Entiendo que se requiere subir el Examen Físico Deportivo 2026–2027 en Aktivate y cubrir la Cuota de Actividad de $25 con Crédito Fiscal (o solicitar apoyo confidencial con la Subdirectora) para participar.',
    },
  },
  {
    id: 'attendance',
    title: {
      en: '3. Attendance & 3-Practice Rule',
      es: '3. Asistencia y Regla de las 3 Prácticas',
    },
    body: {
      en: 'I understand practices run Mon/Tue/Thu/Fri (3:00–4:00 PM unless noted for half-days), missing 3 unexcused practices may result in dismissal, and advance coach communication is required for any excused absence.',
      es: 'Entiendo que las prácticas son lun/mar/jue/vie (3:00–4:00 PM salvo medios días), faltar a 3 prácticas sin justificar puede resultar en baja del equipo y se requiere avisar antes al entrenador para justificar ausencias.',
    },
  },
  {
    id: 'academics',
    title: {
      en: '4. Thursday Grade Checks & Coach Sign-Out',
      es: '4. Revisiones de Calificaciones los Jueves y Salida con el Coach',
    },
    body: {
      en: 'I understand academic grade checks are due Thursdays at practice and that only a coach may authorize a student-athlete to leave a game or practice with a parent.',
      es: 'Entiendo que las boletas de calificaciones se entregan cada jueves en la práctica y que únicamente un entrenador puede autorizar que el estudiante se retire de un juego o práctica con sus padres.',
    },
  },
  {
    id: 'fanatic',
    title: {
      en: '5. Student & “FANATIC” Spectator Conduct',
      es: '5. Conducta del Estudiante y del Espectador “FANATIC”',
    },
    body: {
      en: 'Both my family and my student-athlete agree to uphold Creighton School District sportsmanship standards—never questioning referees and cheering positively for everyone.',
      es: 'Tanto mi familia como mi hijo nos comprometemos a cumplir las normas de espíritu deportivo del Distrito Escolar Creighton: nunca cuestionar a los árbitros y animar positivamente a todos.',
    },
  },
];

export const PRESENTATION_COPY = {
  en: {
    moduleTitle: 'Required Parent Slides & Sign-Off',
    moduleBadge: 'Mandatory Clearance · 17 Slides',
    moduleSubtitle:
      'Missed the live Winter Sports Parent Meeting or completing clearance from home? View all 17 required slides below and submit your 1-minute digital acknowledgment directly to Coach Green.',
    homeCtaTitle: 'Required Parent Slides & Sign-Off',
    homeCtaButton: 'Open 17-Slide Orientation & Sign-Off →',
    homeCtaCompletedBadge: 'Completed on this device',
    slideOf: (current: number, total: number) => `Slide ${current} of ${total}`,
    viewedCounter: (count: number, total: number) => `Viewed ${count} of ${total}`,
    prevSlide: 'Previous',
    nextSlide: 'Next Slide',
    scrollModeOn: 'View All Slides Scroll Mode',
    scrollModeOff: 'Back to Slide-by-Slide View',
    markViewedBtn: 'Mark Slide Viewed',
    viewedTag: 'Viewed',
    lockedBanner: (count: number) =>
      `Please view all 17 slides above to unlock the Parent Acknowledgment Form (Viewed: ${count} of 17)`,
    missingSlidesLabel: 'Still needed — tap to jump:',
    unlockedBanner: 'All 17 Required Slides Viewed — Ready for Parent Sign-Off Below!',
    jumpToFormBtn: 'Jump to Parent Sign-Off Form ↓',
    formHeading: 'Parent Obligation Acknowledgment & Digital Sign-Off',
    formSub:
      'Complete once per student-athlete. Instantly emails Co-Coaches Cameron Green & Dhruv Nair and generates your official confirmation receipt.',
    studentLabel: 'Student-Athlete Name',
    studentPlaceholder: 'Select student-athlete from 2026–27 Boys Roster...',
    writeInOption: 'Other / Write-In Student Name',
    writeInLabel: 'Enter Student Full Name',
    writeInPlaceholder: 'e.g., Jordan Ramirez (7th Grade)',
    parentNameLabel: 'Parent / Legal Guardian Full Name',
    parentNamePlaceholder: 'First & Last Name',
    relationshipLabel: 'Relationship to Student',
    emailLabel: 'Parent Email Address',
    emailPlaceholder: 'parent@example.com',
    phoneLabel: 'Parent Cell Phone',
    phonePlaceholder: '(602) 555-0199',
    aktivateLabel: 'Aktivate & 2026–2027 Sports Physical Quick-Check',
    policiesHeading: 'Required Policy Acknowledgments (All 5 Must Be Checked)',
    sigHeading: 'Typed Digital Signature & Timestamp',
    sigLabel: 'Type Your Full Name as Electronic Signature',
    sigPlaceholder: 'Must match Parent / Legal Guardian Name above',
    sigMismatch: 'Typed signature must match the Parent / Legal Guardian Full Name entered above.',
    timestampLabel: 'Phoenix Time (MST) Stamp',
    submitBtn: 'Submit Required Parent Acknowledgment',
    submittingBtn: 'Submitting & Notifying Co-Coaches...',
    validationIncomplete: 'Please complete all required fields, check all 5 policies, and match your typed signature.',
    receiptTitle: 'Official Parent Orientation Completion Receipt',
    receiptSubtitle: 'Monte Vista Blue Devils Boys Basketball · 2026–2027 Season',
    receiptVerifiedBadge: '17 of 17 Slides Verified & Digitally Signed',
    receiptDeliveryOk:
      'Confirmation sent directly to Co-Coach Cameron Green (cjgreen@creightonschools.org) & Co-Coach Dhruv Nair (dnair@creightonschools.org) and saved to this device.',
    receiptDeliveryFallback:
      'Saved on this device with your official Verification Code. If your network firewall blocked the instant email, tap “Send Backup Email Copy to Coach Green” below.',
    printReceiptBtn: 'Print / Save PDF Receipt',
    backupEmailBtn: 'Send Backup Email Copy to Coach Green',
    anotherStudentBtn: 'Sign Off for Another Student / Sibling',
    reviewSlidesAgainBtn: 'Review Slides Again',
  },
  es: {
    moduleTitle: 'Presentación Obligatoria (Firma de Padres)',
    moduleBadge: 'Requisito Obligatorio · 17 Diapositivas',
    moduleSubtitle:
      '¿No pudiste asistir a la junta de padres de Deportes de Invierno o estás completando el registro desde casa? Revisa las 17 diapositivas obligatorias y envía tu firma digital de 1 minuto directamente al Entrenador Green.',
    homeCtaTitle: 'Presentación Obligatoria (Firma de Padres)',
    homeCtaButton: 'Abrir Presentación de 17 Diapositivas y Firmar →',
    homeCtaCompletedBadge: 'Completada en este dispositivo',
    slideOf: (current: number, total: number) => `Diapositiva ${current} de ${total}`,
    viewedCounter: (count: number, total: number) => `Vistas: ${count} de ${total}`,
    prevSlide: 'Anterior',
    nextSlide: 'Siguiente',
    scrollModeOn: 'Ver Todas en Modo Desplazamiento',
    scrollModeOff: 'Volver a Vista por Diapositiva',
    markViewedBtn: 'Marcar como Vista',
    viewedTag: 'Vista',
    lockedBanner: (count: number) =>
      `Por favor revisa las 17 diapositivas arriba para desbloquear el Formulario de Firma de Padres (Vistas: ${count} de 17)`,
    missingSlidesLabel: 'Faltan por revisar — toca para ir:',
    unlockedBanner: '¡Las 17 Diapositivas Obligatorias Fueron Vistas — Listo para Firmar Abajo!',
    jumpToFormBtn: 'Ir al Formulario de Firma ↓',
    formHeading: 'Confirmación Obligatoria y Firma Digital de Padres',
    formSub:
      'Complétalo una vez por estudiante-atleta. Notifica al instante a los Co-Entrenadores Cameron Green y Dhruv Nair y genera tu comprobante oficial.',
    studentLabel: 'Nombre del Estudiante-Atleta',
    studentPlaceholder: 'Selecciona al estudiante del plantel varonil 2026–27...',
    writeInOption: 'Otro / Escribir Nombre del Estudiante',
    writeInLabel: 'Escribe el Nombre Completo del Estudiante',
    writeInPlaceholder: 'ej. Jordan Ramirez (7.° Grado)',
    parentNameLabel: 'Nombre Completo del Padre / Madre / Tutor Legal',
    parentNamePlaceholder: 'Nombre y Apellido',
    relationshipLabel: 'Parentesco con el Estudiante',
    emailLabel: 'Correo Electrónico del Padre / Tutor',
    emailPlaceholder: 'familia@ejemplo.com',
    phoneLabel: 'Teléfono Celular del Padre / Tutor',
    phonePlaceholder: '(602) 555-0199',
    aktivateLabel: 'Estado Rápido de Aktivate y Examen Físico 2026–2027',
    policiesHeading: 'Confirmaciones Obligatorias (Debe Marcar las 5 Casillas)',
    sigHeading: 'Firma Digital Escrita y Fecha/Hora',
    sigLabel: 'Escribe tu Nombre Completo como Firma Electrónica',
    sigPlaceholder: 'Debe coincidir con el Nombre del Padre / Tutor arriba',
    sigMismatch: 'La firma escrita debe coincidir con el Nombre Completo del Padre / Tutor ingresado arriba.',
    timestampLabel: 'Registro de Hora de Phoenix (MST)',
    submitBtn: 'Enviar Confirmación Obligatoria de Padres',
    submittingBtn: 'Enviando y Notificando a los Co-Entrenadores...',
    validationIncomplete:
      'Por favor completa todos los campos obligatorios, marca las 5 casillas y verifica que tu firma coincida.',
    receiptTitle: 'Comprobante Oficial de Orientación para Padres',
    receiptSubtitle: 'Monte Vista Blue Devils Básquetbol Varonil · Temporada 2026–2027',
    receiptVerifiedBadge: '17 de 17 Diapositivas Verificadas y Firmado Digitalmente',
    receiptDeliveryOk:
      'Confirmación enviada directamente a los Co-Entrenadores Cameron Green (cjgreen@creightonschools.org) y Dhruv Nair (dnair@creightonschools.org) y guardada en este dispositivo.',
    receiptDeliveryFallback:
      'Guardado en este dispositivo con tu Código de Verificación oficial. Si la red bloqueó el envío automático, toca “Enviar Copia de Respaldo por Correo al Coach Green” abajo.',
    printReceiptBtn: 'Imprimir / Guardar Recibo PDF',
    backupEmailBtn: 'Enviar Copia de Respaldo por Correo al Coach Green',
    anotherStudentBtn: 'Firmar para Otro Estudiante / Hermano',
    reviewSlidesAgainBtn: 'Revisar Diapositivas de Nuevo',
  },
} as const;

export function getTierDisplayLabel(
  tier: 'roster' | 'reserve' | 'ops' | string,
  lang: ParentLang
): string {
  if (tier === 'roster') return lang === 'es' ? 'Jugador del Plantel Oficial' : 'Roster Player';
  if (tier === 'reserve') return lang === 'es' ? 'Reserva Activa' : 'Active Reserve';
  if (tier === 'ops') return lang === 'es' ? 'Equipo de Operaciones Blue Devils' : 'Blue Devils Ops Crew';
  return lang === 'es' ? 'Programa Varonil' : 'Boys Program';
}
