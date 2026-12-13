import { PlayerRoleKey } from './tradingCardsData';

export type PlayerToolsSubTab = 'playbook' | 'nutrition' | 'workout';

export interface RolePlaybookGuide {
  role: PlayerRoleKey;
  headlineEn: string;
  headlineEs: string;
  missionEn: string;
  missionEs: string;
  section1TitleEn: string;
  section1TitleEs: string;
  section1BulletsEn: string[];
  section1BulletsEs: string[];
  section2TitleEn: string;
  section2TitleEs: string;
  section2BulletsEn: string[];
  section2BulletsEs: string[];
  dailyHabitsEn: string[];
  dailyHabitsEs: string[];
  gameCueEn: string;
  gameCueEs: string;
}

export const ROLE_PLAYBOOK_GUIDES: Record<PlayerRoleKey, RolePlaybookGuide> = {
  PG: {
    role: 'PG',
    headlineEn: 'Point Guard (1) — Floor General & Tempo Leader',
    headlineEs: 'Base (1) — Mariscal de Cancha y Líder de Ritmo',
    missionEn:
      'Protect the basketball, organize all 5 teammates into spacing, break full-court pressure calmly, and lead our voice on both ends.',
    missionEs:
      'Cuida el balón, organiza el espaciado de los 5 compañeros, rompe la presión con calma y lidera con tu voz en ambos lados.',
    section1TitleEn: 'Offense & Ball Security Checklist',
    section1TitleEs: 'Lista Ofensiva y Seguridad del Balón',
    section1BulletsEn: [
      'Keep eyes up on every dribble — scan ahead to wings before crossing half-court.',
      'Target a 2:1 assist-to-turnover ratio: crisp chest & bounce passes, zero risky jump-passes.',
      'Attack middle gaps off two feet (jump stop) — kick out if help collapses.',
      'Never dribble into sideline "coffin corners" against a full-court press.',
    ],
    section1BulletsEs: [
      'Mantén siempre la vista arriba al botar — busca pases adelantados a las alas antes de cruzar media cancha.',
      'Meta de 2:1 asistencias/pérdidas: pases firmes de pecho y picados, cero pases saltando sin control.',
      'Ataca huecos al centro frenando con dos pies (parada en dos tiempos) — saca el pase si llega la ayuda.',
      'Nunca botes hacia las esquinas trampa de la banda contra la presión cancha completa.',
    ],
    section2TitleEn: 'Defense & Transition Leadership',
    section2TitleEs: 'Defensa y Liderazgo en Transición',
    section2BulletsEn: [
      'Stay chest-to-chest on ball-handlers and force drives toward the sideline (no middle!).',
      'First player back as Safety on shot attempts to stop easy opponent fast breaks.',
      'Call out screens, shot clock/quarter time, and the +10 lead press-cap rule loudly.',
    ],
    section2BulletsEs: [
      'Mantente pecho con pecho frente al driblador y empuja las entradas hacia la banda (¡nunca al centro!).',
      'Primer jugador en regresar como Seguridad tras cada tiro para frenar contragolpes.',
      'Canta pantallas, tiempo del cuarto y la regla de +10 puntos con voz fuerte.',
    ],
    dailyHabitsEn: [
      '10 minutes of weak-hand pound dribbles & eyes-up crossovers',
      'Practice calling out Motion, Press Break, and BLOB sets out loud',
      'Lead warm-up lines and encourage every teammate during drills',
    ],
    dailyHabitsEs: [
      '10 minutos diarios de bote fuerte con mano débil y cambios con vista arriba',
      'Practicar cantar en voz alta las jugadas de Movimiento, Rompe-Presión y BLOB',
      'Liderar filas de calentamiento y animar a cada compañero en los ejercicios',
    ],
    gameCueEn: '"Eyes up · Protect the rock · Get everyone organized!"',
    gameCueEs: '"¡Vista arriba · Cuida el balón · Organiza a todo el equipo!"',
  },
  SG: {
    role: 'SG',
    headlineEn: 'Shooting Guard (2) — Perimeter Spacer & Secondary Handler',
    headlineEs: 'Escolta (2) — Tirador Perimetral y Segundo Manejador',
    missionEn:
      'Stretch the defense with disciplined wing/corner spacing, shoot ready-to-fire catch-and-shoot jumpers, and relieve ball-handling pressure.',
    missionEs:
      'Estira la defensa con gran espaciado en ala y esquina, tira listo al recibir y apoya en el manejo contra presión.',
    section1TitleEn: 'Offense & Shot Readiness Checklist',
    section1TitleEs: 'Lista Ofensiva y Preparación de Tiro',
    section1BulletsEn: [
      'Sprint to wide wing/corner spots in transition to open driving lanes for teammates.',
      'Show target hands and have knees bent BEFORE the pass arrives ("Ready Feet = Ready Shot").',
      'Attack hard closeouts with 1–2 dribbles into a balanced jump-stop pull-up or kick-out.',
      'Relieve the PG immediately on full-court presses by flashing to the elbow.',
    ],
    section1BulletsEs: [
      'Corre rápido al ala o esquina en transición para abrir carriles de penetración.',
      'Muestra tus manos y flexiona rodillas ANTES de que llegue el pase ("Pies listos = Tiro listo").',
      'Ataca cierres defensivos rápidos con 1–2 botes a parada en dos pies o pase extra.',
      'Apoya de inmediato al Base contra presión mostrándote al codo de tiros libres.',
    ],
    section2TitleEn: 'Defense & Closeout Discipline',
    section2TitleEs: 'Defensa y Disciplina de Cierre',
    section2BulletsEn: [
      'Sprint two-thirds, then chop your feet with high hands on every closeout — never fly past shooters.',
      'Deny easy wing-to-wing reversal passes and sprint back to grab long rebounds.',
      'In 2-3 Zone, cover the ball-side wing and drop to bump high-post flashes when ball swings.',
    ],
    section2BulletsEs: [
      'Corre rápido dos tercios y luego frena con pasos cortos y manos arriba — nunca saltes de largo.',
      'Niega pases fáciles de inversión de ala a ala y ataca los rebotes largos.',
      'En Zona 2-3, cubre el ala del balón y baja a frenar cortes al poste alto cuando cambia el lado.',
    ],
    dailyHabitsEn: [
      '50 form-shooting reps focusing on high elbow, clean follow-through, and soft arc',
      'Footwork: hop-catch and 1-2 step catch-and-shoot repetitions',
      'Defensive closeout slides (3 × 30 seconds)',
    ],
    dailyHabitsEs: [
      '50 repeticiones de técnica de tiro enfocadas en codo alineado y arco suave',
      'Juego de pies: recepción en salto y paso 1-2 listo para tirar',
      'Desplazamientos defensivos de cierre (3 × 30 segundos)',
    ],
    gameCueEn: '"Feet ready · Hold spacing · One more pass!"',
    gameCueEs: '"¡Pies listos · Mantén el espacio · Un pase más!"',
  },
  SF: {
    role: 'SF',
    headlineEn: 'Small Forward (3) — Two-Way Slasher & Connector',
    headlineEs: 'Alero (3) — Atacante Versátil y Conector Defensivo',
    missionEn:
      'Do a little bit of everything: make sharp backdoor cuts, crash weak-side offensive boards, break presses through the middle, and lock down versatile wings.',
    missionEs:
      'Haz de todo con energía: cortes por puerta trasera, rebotes ofensivos del lado débil, rompe-presión por el centro y defensa versátil.',
    section1TitleEn: 'Offense & Cutting Checklist',
    section1TitleEs: 'Lista Ofensiva y Cortes',
    section1BulletsEn: [
      'Read your defender: if they overplay the wing pass, sprint backdoor to the rim immediately.',
      'Flash hard to the middle of the floor against full-court presses ("Middle is King!").',
      'Crash the offensive glass from the weak-side wing whenever a shot goes up.',
      'Keep the ball moving in Motion Offense — pass, cut hard, and fill the open spot.',
    ],
    section1BulletsEs: [
      'Lee a tu defensor: si niega demasiado el pase en el ala, corta de inmediato por puerta trasera al aro.',
      'Corta fuerte al centro de la cancha contra presión ("¡El centro manda!").',
      'Ataca el rebote ofensivo desde el ala débil cada vez que sube un tiro.',
      'Mantén el balón en movimiento: pasa, corta con fuerza y rellena el espacio libre.',
    ],
    section2TitleEn: 'Defense & Help-Side IQ',
    section2TitleEs: 'Defensa e Inteligencia de Ayuda',
    section2BulletsEn: [
      'Live in "Ball-You-Man" triangle help position when one or two passes away.',
      'Call out cutters loudly ("CUTTER!") and bump them off their path to the paint.',
      'Lock in 3-second box-outs on every single opponent shot.',
    ],
    section2BulletsEs: [
      'Mantén el triángulo "Balón-Tú-Marca" cuando estés a uno o dos pases de distancia.',
      'Avisa cada corte con voz fuerte ("¡CORTADOR!") y corta su trayectoria hacia la pintura.',
      'Asegura bloqueos de rebote firmes de 3 segundos en cada tiro rival.',
    ],
    dailyHabitsEn: [
      'Two-foot jump-stop finishes with both right and left hands off the glass',
      'Triple-threat jab steps and rip-through drives (5 mins daily)',
      'Box-out pivot drills & weak-side defensive slides',
    ],
    dailyHabitsEs: [
      'Definiciones con parada en dos pies usando mano derecha e izquierda contra el tablero',
      'Triple amenaza, fintas de paso y salidas rápidas (5 min diarios)',
      'Giros de bloqueo de rebote y deslizamientos defensivos',
    ],
    gameCueEn: '"Cut hard · Crash weak-side boards · Own help-side!"',
    gameCueEs: '"¡Corta fuerte · Ataca el rebote · Domina la ayuda defensiva!"',
  },
  PF: {
    role: 'PF',
    headlineEn: 'Power Forward (4) — Tough Screener, High-Post Playmaker & Rebounder',
    headlineEs: 'Ala-Pívot (4) — Pantallas Firmes, Poste Alto y Rebotes',
    missionEn:
      'Bring physical toughness without fouling: set rock-solid stationary screens, flash to the high post vs. zones, protect the paint on help defense, and win contact rebounds.',
    missionEs:
      'Aporta fuerza física sin cometer faltas: pon pantallas firmes sin moverte, corta al poste alto contra zonas, ayuda en la pintura y gana rebotes con contacto.',
    section1TitleEn: 'Offense, Screens & Finishing Checklist',
    section1TitleEs: 'Lista Ofensiva, Pantallas y Definición',
    section1BulletsEn: [
      'Set wide, stationary screens (feet planted, hands tucked) — then roll or pop to open space.',
      'Against 2-3 Zones, flash to the free-throw elbow, catch-face, and hit cutters or shoot the 12-foot jumper.',
      'Finish strong off two feet using the backboard — keep the ball chin-high after rebounds (never bring it to your waist!).',
      'Run the opposite lane in transition for easy trail layups and put-backs.',
    ],
    section1BulletsEs: [
      'Pon pantallas anchas y quietas (pies firmes, manos al pecho) — luego gira al aro o ábrete al espacio.',
      'Contra Zona 2-3, corta al codo de tiros libres, recibe mirando el aro y pasa a cortadores o tira.',
      'Define fuerte sobre dos pies usando el tablero — protege el balón arriba al mentón tras rebotear.',
      'Corre el carril contrario en transición para bandejas fáciles y segundas oportunidades.',
    ],
    section2TitleEn: 'Defense & Paint Protection',
    section2TitleEs: 'Defensa y Protección de la Pintura',
    section2BulletsEn: [
      'Be the #1 help defender from the weak-side block — slide over early and "Wall Up!" with vertical arms.',
      'Make physical forearm-to-chest contact on every box-out before chasing the basketball.',
      'Watch the 3-second key limit and avoid cheap reach-in fouls (5th team foul = 2-shot bonus!).',
    ],
    section2BulletsEs: [
      'Sé el ayudante #1 desde el bloque débil — llega temprano y haz "¡Pared Vertical!" con brazos rectos.',
      'Haz contacto firme de bloqueo antes de ir por el balón en cada rebote.',
      'Cuida el límite de 3 segundos y evita faltas innecesarias (¡la 5.ª falta de equipo da 2 tiros!).',
    ],
    dailyHabitsEn: [
      'Mikan layup drill (or imaginary backboard touch finishes) off two feet',
      'Strong two-hand rebound chin-and-pivot reps',
      'Bodyweight squats, planks, and defensive box-out footwork',
    ],
    dailyHabitsEs: [
      'Ejercicio Mikan de definición con ambas manos frenando en dos pies',
      'Rebote a dos manos, proteger al mentón y pivote de salida',
      'Sentadillas, planchas y juego de pies de bloqueo de rebote',
    ],
    gameCueEn: '"Solid screens · Chin the ball · Own the glass!"',
    gameCueEs: '"¡Pantallas firmes · Balón al mentón · Dueño de los rebotes!"',
  },
  C: {
    role: 'C',
    headlineEn: 'Center (5) — Paint Anchor & Defensive Quarterback',
    headlineEs: 'Pívot (5) — Ancla de la Pintura y Mariscal Defensivo',
    missionEn:
      'Protect the rim vertically without fouling, dominate two-hand rebounds, fire quick outlet passes, and anchor the vocal communication for all 5 Blue Devils.',
    missionEs:
      'Protege el aro en vertical sin cometer faltas, domina los rebotes con dos manos, da pases rápidos de salida y dirige la voz defensiva del equipo.',
    section1TitleEn: 'Low-Post Offense & Rim-Running Checklist',
    section1TitleEs: 'Ofensiva de Poste Bajo y Carrera al Aro',
    section1BulletsEn: [
      'Sprint straight down the middle of the floor ("Rim Run") to pin defenders deep in the paint.',
      'Seal with a wide base and show one clear target hand away from your defender.',
      'Use drop-steps, jump hooks, and pump-fakes off two feet — stay patient and avoid rushing.',
      'Trigger fast breaks by securing the rebound with two hands, chinning it, and hitting the outlet guard immediately.',
    ],
    section1BulletsEs: [
      'Corre recto por el centro de la cancha hacia el aro para fijar defensores en la pintura.',
      'Sella con base amplia y muestra una mano clara pidiendo el balón lejos del defensor.',
      'Usa paso de caída, gancho corto y fintas sobre dos pies — ten paciencia sin apresurarte.',
      'Inicia contragolpes asegurando el rebote con dos manos, protegiendo al mentón y pasando rápido al Base.',
    ],
    section2TitleEn: 'Rim Protection & Vocal Leadership',
    section2TitleEs: 'Protección del Aro y Liderazgo Vocal',
    section2BulletsEn: [
      'You see the entire floor — call out every screen ("SCREEN LEFT!"), cutter, and shooter loudly.',
      'Contest drives straight up ("WALL UP!") — keep arms vertical and never slap downward.',
      'Remember CSD Rim-Contact Free Throws: do NOT step into the lane until the shot hits the rim!',
    ],
    section2BulletsEs: [
      'Tú ves toda la cancha — canta cada pantalla ("¡PANTALLA IZQUIERDA!"), corte y tirador con voz fuerte.',
      'Defiende penetraciones en vertical ("¡PARED!") — brazos rectos hacia arriba sin bajar los brazos.',
      'Recuerda los Tiros Libres CSD: ¡NO entres a la zona hasta que el balón toque el aro!',
    ],
    dailyHabitsEn: [
      'Drop-step footwork & two-foot power finishes (both sides of the lane)',
      'Vertical "Wall Up" jump balance drills (zero leaning forward)',
      'Core planks, calf raises, and hip mobility stretching',
    ],
    dailyHabitsEs: [
      'Juego de pies de paso de caída y definiciones fuertes por ambos lados',
      'Saltos verticales de "Pared" sin inclinarse hacia adelante',
      'Planchas de abdomen, elevaciones de talón y movilidad de cadera',
    ],
    gameCueEn: '"Wall up vertical · Loudest voice · Grab & outlet!"',
    gameCueEs: '"¡Pared vertical · La voz más fuerte · Rebote y salida!"',
  },
  OPS: {
    role: 'OPS',
    headlineEn: 'Blue Devils Ops Crew — Game-Day Operations & Analytics Playbook',
    headlineEs: 'Equipo de Operaciones Blue Devils — Guía de Operación y Analítica',
    missionEn:
      'Championship programs win in the details. Our Ops Crew runs the scorebook, clock, live stat sheet, game film, equipment, hydration, and bench energy with pro-level pride.',
    missionEs:
      'Los equipos campeones ganan en los detalles. Operaciones dirige el libro, reloj, estadísticas, video, equipo, hidratación y energía de banca con orgullo profesional.',
    section1TitleEn: 'Scorebook, Clock & Stat Definitions (PTS / REB / AST / STL / BLK / TO)',
    section1TitleEs: 'Libro Oficial, Reloj y Definiciones Estadísticas',
    section1BulletsEn: [
      'PTS (Points): 2 pts inside the arc, 3 pts behind arc, 1 pt free throw. Verify jersey # before marking.',
      'REB (Rebound): Offensive (own team miss) or Defensive (opponent miss) secured cleanly.',
      'AST (Assist): Pass directly leading to a made basket. STL (Steal): Takeaway causing turnover.',
      'BLK (Block): Clean deflection of an opponent shot. TO (Turnover): Lost possession (travel, bad pass, 3-sec, 5-sec).',
      'Clock & Fouls: 4 × 8:00 running quarters; mark 5th team foul each quarter (2-shot bonus); stop clock last 2:00 of Q4 if score is within 10 pts.',
    ],
    section1BulletsEs: [
      'PTS (Puntos): 2 pts dentro del arco, 3 pts detrás, 1 pt tiro libre. Verifica el # de camiseta antes de anotar.',
      'REB (Rebote): Ofensivo (tiro propio) o Defensivo (tiro rival) asegurado con control.',
      'AST (Asistencia): Pase que genera canasta directa. ROB (Robo): Quitar el balón provocando pérdida.',
      'TAP (Tapón): Desvío limpio de un tiro rival. PER (Pérdida): Caminar, mal pase, 3 seg o 5 seg.',
      'Reloj y Faltas: 4 cuartos de 8:00 corridos; marca la 5.ª falta por cuarto (bono de 2 tiros); detén el reloj en los últimos 2:00 del 4.º cuarto si la diferencia es ≤10.',
    ],
    section2TitleEn: 'Game Film Framing, Equipment & Bench Leadership',
    section2TitleEs: 'Encuadre de Video, Equipo y Liderazgo de Banca',
    section2BulletsEn: [
      'Game Film Framing: Hold iPad/camera horizontally (landscape), slightly elevated, wide enough to see all 5 MV players + spacing — pan smoothly, never zoom tight on just the ball.',
      'Equipment & Hydration: Confirm regulation ball (29.5" Boys / 28.5" Girls), keep water bottles lined up for timeouts, and lead the post-game bench sweep.',
      'Timeout & Bench Energy: Set chairs quickly at timeouts, greet subbing teammates with high-fives, and keep our sideline positive and loud.',
    ],
    section2BulletsEs: [
      'Encuadre de Video: Sostén el iPad/cámara en horizontal, un poco elevado y abierto para ver a los 5 jugadores y el espaciado — mueve suave, nunca hagas zoom solo al balón.',
      'Equipo e Hidratación: Verifica balón oficial (29.5" Varonil / 28.5" Femenil), ordena botellas para tiempos fuera y lidera la limpieza final de banca.',
      'Liderazgo en Banca: Acomoda sillas rápido en tiempos fuera, recibe cada cambio con choque de manos y mantén energía positiva y fuerte.',
    ],
    dailyHabitsEn: [
      'Arrive early to check balls (29.5"/28.5"), cones, scorebook pens, and iPad battery',
      'Track Opponent Points Allowed every quarter (CSD Playoff Tiebreaker #2!)',
      'Lead 3:55 PM equipment pack-up so every teammate makes the 4:00 PM bus/pick-up',
    ],
    dailyHabitsEs: [
      'Llegar temprano para revisar balones (29.5"/28.5"), conos, plumas del libro y batería del iPad',
      'Llevar el conteo de Puntos Permitidos cada cuarto (¡Desempate #2 de Playoffs CSD!)',
      'Liderar recoger todo a las 3:55 PM para la salida puntual de las 4:00 PM',
    ],
    gameCueEn: '"Sharp book · Wide film · Loudest bench in Creighton District!"',
    gameCueEs: '"¡Libro preciso · Video amplio · La mejor banca del Distrito Creighton!"',
  },
};

export interface NutritionSection {
  id: string;
  tone: 'blue' | 'emerald' | 'red' | 'sky' | 'amber';
  timingEn: string;
  timingEs: string;
  titleEn: string;
  titleEs: string;
  itemsEn: string[];
  itemsEs: string[];
}

export const NUTRITION_GUIDE: NutritionSection[] = [
  {
    id: 'pre-meal',
    tone: 'blue',
    timingEn: '3–4 Hours Before Tip-Off',
    timingEs: '3–4 Horas Antes del Juego',
    titleEn: 'Balanced Pre-Game Meal (Complex Carbs + Lean Protein)',
    titleEs: 'Comida Pre-Partido Equilibrada (Carbohidratos Complejos + Proteína Magra)',
    itemsEn: [
      'Grilled chicken or turkey sandwich/wrap on whole-wheat bread + fruit + water',
      'Rice & beans with lean chicken or beef + tortilla + steamed veggies',
      'Pasta with light tomato/meat sauce (not heavy cream) + side apple or orange slices',
      'Oatmeal or whole-grain toast with scrambled eggs & banana (for weekend tournaments)',
    ],
    itemsEs: [
      'Sándwich o wrap de pollo o pavo a la plancha en pan integral + fruta + agua',
      'Arroz y frijoles con pollo o carne magra + tortilla + verduras',
      'Pasta con salsa ligera de tomate/carne (sin crema pesada) + manzana o naranja',
      'Avena o pan integral con huevo revuelto y plátano (para torneos de fin de semana)',
    ],
  },
  {
    id: 'pre-snack',
    tone: 'emerald',
    timingEn: '60–90 Minutes Before Tip-Off (After 2:38 PM Dismissal)',
    timingEs: '60–90 Minutos Antes del Juego (Al Salir a las 2:38 PM)',
    titleEn: 'Quick Energy Snack (Easy to Digest)',
    titleEs: 'Refrigerio Rápido de Energía (Fácil de Digerir)',
    itemsEn: [
      'Banana or apple slices with a spoonful of peanut/sunflower butter',
      'Granola bar, pretzels, or whole-grain crackers + string cheese',
      'Orange slices, grapes, or applesauce pouch for quick clean energy',
      'Keep portions light so your stomach feels fast and ready at warm-ups',
    ],
    itemsEs: [
      'Plátano o rebanadas de manzana con un poco de crema de cacahuate/girasol',
      'Barra de granola, pretzels o galletas integrales + queso en tiras',
      'Gajos de naranja, uvas o puré de manzana para energía limpia',
      'Porciones ligeras para sentirte rápido y ligero en el calentamiento',
    ],
  },
  {
    id: 'avoid',
    tone: 'red',
    timingEn: 'Strictly Avoid Before Practice & Games',
    timingEs: 'Evitar Antes de Prácticas y Juegos',
    titleEn: 'Foods That Cause Cramps & Energy Crashes',
    titleEs: 'Alimentos que Causan Calambres y Bajones de Energía',
    itemsEn: [
      'NO Takis, Hot Cheetos, or spicy/greasy chips (causes stomach cramps & dehydration)',
      'NO sodas, energy drinks (Prime Energy, Monster, Red Bull), or sugary iced coffees',
      'NO greasy fast food (burgers, fries, heavy pizza) right before tip-off',
      'NO excess candy or sour gummies (spikes blood sugar, then causes a Q2 energy crash)',
    ],
    itemsEs: [
      'NO Takis, Hot Cheetos ni papas picantes o grasosas (causan dolor de estómago y deshidratación)',
      'NO refrescos, bebidas energéticas (Prime Energy, Monster, Red Bull) ni cafés azucarados',
      'NO comida rápida grasosa (hamburguesas, papas fritas, pizza pesada) justo antes de jugar',
      'NO exceso de dulces o gomitas ácidas (suben el azúcar y provocan bajón en el 2.º cuarto)',
    ],
  },
  {
    id: 'hydration',
    tone: 'sky',
    timingEn: 'All Day in Phoenix Dry Heat',
    timingEs: 'Todo el Día en el Clima Seco de Phoenix',
    titleEn: 'Hydration Rule: Labeled Personal Water Bottle',
    titleEs: 'Regla de Hidratación: Botella Personal con Tu Nombre',
    itemsEn: [
      'Bring your OWN labeled, filled water bottle to school every single day (no shared bottles at CSD gyms).',
      'Sip water steadily from morning through 2:38 PM dismissal — don’t wait until you feel thirsty!',
      'Drink 8–12 oz of water 60 mins before tip-off and take steady sips at every timeout & quarter break.',
    ],
    itemsEs: [
      'Trae TU PROPIA botella de agua llena y marcada con tu nombre todos los días (sin botellas compartidas en gimnasios CSD).',
      'Toma sorbos constantes desde la mañana hasta las 2:38 PM — ¡no esperes a tener sed!',
      'Toma un vaso de agua 60 minutos antes del juego y sorbos cortos en cada tiempo fuera.',
    ],
  },
  {
    id: 'recovery',
    tone: 'amber',
    timingEn: 'Within 45 Minutes After Game / Practice',
    timingEs: 'Dentro de los 45 Minutos Después del Juego / Práctica',
    titleEn: 'Post-Game Recovery (Rebuild Muscles & Refuel)',
    titleEs: 'Recuperación Post-Partido (Reconstruye Músculos y Energía)',
    itemsEn: [
      'Chocolate milk, Greek yogurt + fruit, or turkey/cheese sandwich right after the game',
      'Follow with a full dinner (protein + carbs + vegetables) and finish rehydrating with water',
      'Aim for 8.5–9.5 hours of sleep — recovery happens while you sleep!',
    ],
    itemsEs: [
      'Leche con chocolate, yogur griego con fruta o sándwich de pavo/queso al terminar',
      'Cena completa (proteína + carbohidratos + verduras) y termina de rehidratarte con agua',
      'Duerme de 8.5 a 9.5 horas — ¡tus músculos crecen y se recuperan mientras duermes!',
    ],
  },
];

export interface WorkoutBlock {
  id: string;
  phaseEn: string;
  phaseEs: string;
  durationEn: string;
  durationEs: string;
  items: Array<{
    id: string;
    labelEn: string;
    labelEs: string;
    detailEn: string;
    detailEs: string;
  }>;
}

export const BREAK_WORKOUT_BLOCKS: WorkoutBlock[] = [
  {
    id: 'warmup',
    phaseEn: '1. 5-Min Dynamic Warm-Up',
    phaseEs: '1. Calentamiento Dinámico (5 Min)',
    durationEn: '5 mins',
    durationEs: '5 min',
    items: [
      {
        id: 'wu-1',
        labelEn: 'High Knees & Butt Kicks',
        labelEs: 'Rodillas Arriba y Talones al Glúteo',
        detailEn: '2 × 30 seconds each in place or down driveway',
        detailEs: '2 × 30 segundos cada uno en el lugar o patio',
      },
      {
        id: 'wu-2',
        labelEn: 'Leg Swings & Arm Circles',
        labelEs: 'Balanceo de Piernas y Círculos de Brazos',
        detailEn: '10 forward/side swings per leg + 15 forward/back arm circles',
        detailEs: '10 balanceos por pierna + 15 círculos adelante/atrás con brazos',
      },
      {
        id: 'wu-3',
        labelEn: 'Walking Lunge Twists',
        labelEs: 'Zancadas con Giro de Torso',
        detailEn: '10 total reps (5 per leg), slow and balanced',
        detailEs: '10 repeticiones totales (5 por pierna), lentas y equilibradas',
      },
    ],
  },
  {
    id: 'skills',
    phaseEn: '2. Daily 15-Min Ball-Handling & Footwork Circuit (No Gym Needed)',
    phaseEs: '2. Circuito Diario de Bote y Juego de Pies (15 Min · Sin Gimnasio)',
    durationEn: '15 mins',
    durationEs: '15 min',
    items: [
      {
        id: 'sk-1',
        labelEn: 'Pound Dribbles (Right & Left Hand)',
        labelEs: 'Bote Fuerte (Mano Derecha e Izquierda)',
        detailEn: '50 hard waist-high pounds each hand with eyes up (no looking down!)',
        detailEs: '50 botes fuertes a la cintura con cada mano y vista arriba (¡sin mirar el balón!)',
      },
      {
        id: 'sk-2',
        labelEn: 'Figure-8 Dribbles / Wraps',
        labelEs: 'Bote o Giros en Figura 8',
        detailEn: '2 × 45 seconds low athletic stance around legs',
        detailEs: '2 × 45 segundos en postura atlética baja alrededor de las piernas',
      },
      {
        id: 'sk-3',
        labelEn: '2-Foot Jump-Stop & Pivots',
        labelEs: 'Parada en Dos Pies y Pivotes',
        detailEn: '12 reps: attack 2 steps → land softly on 2 feet → front & reverse pivot',
        detailEs: '12 reps: ataca 2 pasos → frena en dos pies → pivote frontal y reverso',
      },
      {
        id: 'sk-4',
        labelEn: 'Defensive Slide Shuttle',
        labelEs: 'Desplazamientos Defensivos Laterales',
        detailEn: '3 × 30 seconds (stay low, chest up, never cross feet)',
        detailEs: '3 × 30 segundos (cadera baja, pecho arriba, nunca cruces los pies)',
      },
      {
        id: 'sk-5',
        labelEn: '50 Form-Shooting Reps',
        labelEs: '50 Tiros de Técnica (Form Shooting)',
        detailEn: 'At a hoop OR lying on back shooting straight up with clean backspin & gooseneck finish',
        detailEs: 'En aro O acostado boca arriba tirando recto con buen giro y muñeca doblada',
      },
    ],
  },
  {
    id: 'strength',
    phaseEn: '3. Bodyweight Strength & Conditioning',
    phaseEs: '3. Fuerza con Peso Corporal y Acondicionamiento',
    durationEn: '10 mins',
    durationEs: '10 min',
    items: [
      {
        id: 'st-1',
        labelEn: 'Bodyweight Squats or Jump Squats',
        labelEs: 'Sentadillas o Sentadillas con Salto',
        detailEn: '3 sets × 12 reps (land softly like a ninja on jump squats)',
        detailEs: '3 series × 12 reps (aterriza suave en las sentadillas con salto)',
      },
      {
        id: 'st-2',
        labelEn: 'Push-Ups (Regular or Incline)',
        labelEs: 'Lagartijas (Normales o Inclinadas)',
        detailEn: '3 sets × 8–15 reps with straight core',
        detailEs: '3 series × 8–15 reps manteniendo la espalda recta',
      },
      {
        id: 'st-3',
        labelEn: 'Forearm Plank Holds',
        labelEs: 'Plancha Abdominal',
        detailEn: '3 sets × 30–45 seconds (tight abs & flat back)',
        detailEs: '3 series × 30–45 segundos (abdomen firme y espalda plana)',
      },
      {
        id: 'st-4',
        labelEn: 'Calf Raises & Quick Line Hops',
        labelEs: 'Elevaciones de Talón y Saltos en Línea',
        detailEn: '2 × 20 calf raises + 3 × 25 seconds quick two-foot line hops',
        detailEs: '2 × 20 elevaciones de talón + 3 × 25 segundos de saltos rápidos sobre una línea',
      },
    ],
  },
  {
    id: 'cooldown',
    phaseEn: '4. 8-Min Post-Workout Mobility Cooldown',
    phaseEs: '4. Enfriamiento y Movilidad Post-Entrenamiento (8 Min)',
    durationEn: '8 mins',
    durationEs: '8 min',
    items: [
      {
        id: 'cd-1',
        labelEn: 'Hamstring & Calf Stretches',
        labelEs: 'Estiramiento de Isquiotibiales y Pantorrillas',
        detailEn: 'Hold 45 seconds each side — slow deep breaths',
        detailEs: 'Sostén 45 segundos por lado — respiración profunda y lenta',
      },
      {
        id: 'cd-2',
        labelEn: 'Quad & Hip Flexor Kneeling Stretch',
        labelEs: 'Estiramiento de Cuádriceps y Flexores de Cadera',
        detailEn: 'Hold 45 seconds each leg to protect knees & jumping power',
        detailEs: 'Sostén 45 segundos por pierna para proteger rodillas y salto',
      },
      {
        id: 'cd-3',
        labelEn: 'Cross-Body Shoulder & Overhead Triceps Stretch',
        labelEs: 'Estiramiento de Hombros y Tríceps',
        detailEn: 'Hold 30 seconds each arm to keep shooting motion loose',
        detailEs: 'Sostén 30 segundos cada brazo para mantener el tiro suelto',
      },
    ],
  },
];
