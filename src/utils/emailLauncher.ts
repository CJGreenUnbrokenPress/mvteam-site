import type { ParentLang } from '../data/programData';

export const COACH_GREEN_EMAIL = 'cjgreen@creightonschools.org';
export const COACH_NAIR_EMAIL = 'dnair@creightonschools.org';
export const MRS_ARROYO_EMAIL = 'karroyo@creightonschools.org';
export const COACH_HOOVER_EMAIL = 'shoover@creightonschools.org';

export interface PreparedEmailOptions {
  to: string | string[];
  cc?: string | string[];
  subject: string;
  bodyLines: string[];
}

/**
 * Builds an RFC-compliant, mobile-safe `mailto:` href.
 * Uses `encodeURIComponent` (NEVER `URLSearchParams`) so spaces encode as `%20`
 * instead of literal `+` signs in Apple Mail, iOS Mail, and Outlook.
 */
export function buildMailtoHref({ to, cc, subject, bodyLines }: PreparedEmailOptions): string {
  const toAddr = Array.isArray(to) ? to.map((v) => v.trim()).filter(Boolean).join(',') : to.trim();
  const ccAddr = Array.isArray(cc)
    ? cc.map((v) => v.trim()).filter(Boolean).join(',')
    : (cc || '').trim();

  // Join lines with CRLF (\r\n) and cap body length safely so iOS Mail, Android Gmail, and Outlook mobile open reliably
  const rawBody = bodyLines.join('\r\n').slice(0, 1750);

  const params: string[] = [];
  if (ccAddr) params.push(`cc=${encodeURIComponent(ccAddr)}`);
  if (subject) params.push(`subject=${encodeURIComponent(subject)}`);
  if (rawBody) params.push(`body=${encodeURIComponent(rawBody)}`);

  const query = params.length > 0 ? `?${params.join('&')}` : '';
  return `mailto:${toAddr}${query}`;
}

/**
 * Builds a Gmail Web compose URL for Chromebook / desktop users without a default OS mail app.
 */
export function buildGmailWebHref({ to, cc, subject, bodyLines }: PreparedEmailOptions): string {
  const toAddr = Array.isArray(to) ? to.map((v) => v.trim()).filter(Boolean).join(',') : to.trim();
  const ccAddr = Array.isArray(cc)
    ? cc.map((v) => v.trim()).filter(Boolean).join(',')
    : (cc || '').trim();
  const rawBody = bodyLines.join('\n').slice(0, 1750);

  const params = new URLSearchParams({
    view: 'cm',
    fs: '1',
    to: toAddr,
    su: subject,
    body: rawBody,
  });
  if (ccAddr) params.set('cc', ccAddr);
  return `https://mail.google.com/mail/?${params.toString()}`;
}

/**
 * Triggers the user's device-native mail app via a temporary top-level anchor click
 * so mobile Safari, Chrome, and desktop browsers invoke mailto: reliably inside iframes too.
 */
export function triggerDeviceEmail(opts: PreparedEmailOptions): void {
  const href = buildMailtoHref(opts);
  const a = document.createElement('a');
  a.href = href;
  a.target = '_top';
  a.rel = 'noopener noreferrer';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
}

/**
 * 1. Coach Mr. Cameron Green (cjgreen@creightonschools.org, CC Coach Nair)
 */
export function buildCoachGreenEmailOptions(lang: ParentLang = 'en'): PreparedEmailOptions {
  if (lang === 'es') {
    return {
      to: COACH_GREEN_EMAIL,
      cc: COACH_NAIR_EMAIL,
      subject: '[Baloncesto MV] Pregunta para el Entrenador Green',
      bodyLines: [
        'Hola Entrenador Green y Entrenador Nair,',
        '',
        'Nombre del Estudiante-Atleta: ',
        'Nombre y Teléfono del Padre / Tutor: ',
        '',
        'Mensaje:',
        '',
      ],
    };
  }
  return {
    to: COACH_GREEN_EMAIL,
    cc: COACH_NAIR_EMAIL,
    subject: '[MV Boys Basketball] Parent / Player Question',
    bodyLines: [
      'Hello Coach Green and Coach Nair,',
      '',
      'Student-Athlete Name: ',
      'Parent / Guardian Name & Phone: ',
      '',
      'Message:',
      '',
    ],
  };
}

/**
 * 2. Co-Coach Mr. Dhruv Nair (dnair@creightonschools.org, CC Coach Green)
 */
export function buildCoachNairEmailOptions(lang: ParentLang = 'en'): PreparedEmailOptions {
  if (lang === 'es') {
    return {
      to: COACH_NAIR_EMAIL,
      cc: COACH_GREEN_EMAIL,
      subject: '[Baloncesto MV] Pregunta para el Entrenador Nair',
      bodyLines: [
        'Hola Entrenador Nair y Entrenador Green,',
        '',
        'Nombre del Estudiante-Atleta: ',
        'Nombre y Teléfono del Padre / Tutor: ',
        '',
        'Mensaje:',
        '',
      ],
    };
  }
  return {
    to: COACH_NAIR_EMAIL,
    cc: COACH_GREEN_EMAIL,
    subject: '[MV Boys Basketball] Question for Coach Nair',
    bodyLines: [
      'Hello Coach Nair and Coach Green,',
      '',
      'Student-Athlete Name: ',
      'Parent / Guardian Name & Phone: ',
      '',
      'Message:',
      '',
    ],
  };
}

/**
 * 3. Assistant Principal Mrs. Arroyo — $25 Fee Waiver / Athletic Clearance
 */
export function buildMrsArroyoFeeWaiverEmailOptions(lang: ParentLang = 'en'): PreparedEmailOptions {
  if (lang === 'es') {
    return {
      to: MRS_ARROYO_EMAIL,
      cc: COACH_GREEN_EMAIL,
      subject: '[Monte Vista Deportes de Invierno] Consulta sobre Cuota Deportiva / Elegibilidad',
      bodyLines: [
        'Hola Sra. Arroyo,',
        '',
        'Me comunico respecto al equipo de Básquetbol Varonil de Monte Vista (2026-2027) para mi estudiante:',
        'Nombre y Grado del Estudiante: ',
        'Nombre y Teléfono del Padre / Tutor: ',
        '',
        'Cómo necesitamos apoyo (ej., apoyo confidencial con la cuota deportiva de $25 o pregunta de elegibilidad):',
        '',
      ],
    };
  }
  return {
    to: MRS_ARROYO_EMAIL,
    cc: COACH_GREEN_EMAIL,
    subject: '[Monte Vista Winter Sports] Boys Basketball Activity Fee / Clearance Question',
    bodyLines: [
      'Hello Mrs. Arroyo,',
      '',
      'I am reaching out regarding Monte Vista Boys Basketball (2026-2027) for my student:',
      'Student Name & Grade: ',
      'Parent / Guardian Name & Phone: ',
      '',
      'How we would like assistance (e.g., $25 Sports Activity Fee hardship arrangement or athletic clearance question):',
      '',
    ],
  };
}

/**
 * 4. Girls Basketball Coach Ms. Savana Hoover (shoover@creightonschools.org)
 */
export function buildCoachHooverEmailOptions(lang: ParentLang = 'en'): PreparedEmailOptions {
  if (lang === 'es') {
    return {
      to: COACH_HOOVER_EMAIL,
      subject: '[Monte Vista Básquetbol Femenil] Pregunta sobre Horario / Programa',
      bodyLines: [
        'Hola Entrenadora Hoover,',
        '',
        'Nombre de la Estudiante-Atleta: ',
        'Nombre y Teléfono del Padre / Tutor: ',
        '',
        'Mensaje:',
        '',
      ],
    };
  }
  return {
    to: COACH_HOOVER_EMAIL,
    subject: '[Monte Vista Girls Basketball] Schedule / Program Question',
    bodyLines: [
      'Hello Coach Hoover,',
      '',
      'Student-Athlete Name: ',
      'Parent / Guardian Name & Phone: ',
      '',
      'Message:',
      '',
    ],
  };
}

/**
 * Maps any Monte Vista staff email address to its pre-populated PreparedEmailOptions.
 */
export function buildStaffContactEmailOptions(
  emailAddress: string,
  lang: ParentLang = 'en'
): PreparedEmailOptions {
  const lower = emailAddress.trim().toLowerCase();
  if (lower === COACH_GREEN_EMAIL) return buildCoachGreenEmailOptions(lang);
  if (lower === COACH_NAIR_EMAIL) return buildCoachNairEmailOptions(lang);
  if (lower === MRS_ARROYO_EMAIL) return buildMrsArroyoFeeWaiverEmailOptions(lang);
  if (lower === COACH_HOOVER_EMAIL) return buildCoachHooverEmailOptions(lang);
  return {
    to: emailAddress.trim(),
    subject: '[Monte Vista Blue Devils Basketball] Program Inquiry',
    bodyLines: ['Hello,', '', 'Student-Athlete Name: ', 'Message:', ''],
  };
}

/**
 * Direct Absence, Ride-Change & Parent Concern Form email draft
 */
export function buildDirectAlertEmailOptions(params: {
  categoryLabel: string;
  studentName: string;
  studentTier: string;
  affectedDate: string;
  parentName: string;
  parentPhone: string;
  parentEmail: string;
  messageText: string;
  trackingId: string;
  isPrivateToGreen: boolean;
  timestampMst: string;
}): PreparedEmailOptions {
  const cleanCategory = params.categoryLabel.replace(/^[^\w\s]+\s*/, '').trim();
  const subject = `🚩 [MV Boys Basketball - ${cleanCategory}] ${params.studentName}`;
  const bodyLines = [
    'MONTE VISTA BLUE DEVILS BOYS BASKETBALL — DIRECT PARENT ALERT',
    '============================================================',
    `Tracking ID: ${params.trackingId}`,
    `Alert Category: ${cleanCategory}`,
    `Student-Athlete: ${params.studentName} (${params.studentTier})`,
    `Affected Date: ${params.affectedDate || 'Immediate / General'}`,
    `Parent / Guardian: ${params.parentName}`,
    `Parent Cell Phone: ${params.parentPhone}`,
    `Parent Email: ${params.parentEmail}`,
    `Timestamp (Phoenix MST): ${params.timestampMst}`,
    ...(params.isPrivateToGreen
      ? ['Privacy: PRIVATE — Head Coach Mr. Cameron Green Only']
      : []),
    '',
    'Message / Details:',
    params.messageText,
    '',
    'Sent via mvteam.win (Monte Vista Blue Devils Boys Basketball 2026-2027)',
  ];

  return {
    to: COACH_GREEN_EMAIL,
    cc: params.isPrivateToGreen ? '' : COACH_NAIR_EMAIL,
    subject,
    bodyLines,
  };
}

/**
 * Required 17-Slide Winter Sports Presentation Sign-Off Receipt email draft
 */
export function buildParentSignOffReceiptEmailOptions(record: {
  verificationCode: string;
  studentName: string;
  grade?: string;
  programTier: string;
  parentGuardian: string;
  parentPhone: string;
  parentEmail: string;
  aktivateStatus: string;
  digitalSignature: string;
  signedTimestampMst: string;
  languageUsed?: string;
}): PreparedEmailOptions {
  const subject = `✅ [MV Parent Slide Sign-Off] ${record.studentName} (${record.verificationCode})`;
  const bodyLines = [
    'MONTE VISTA BLUE DEVILS BOYS BASKETBALL — REQUIRED PARENT PRESENTATION SIGN-OFF',
    '========================================================================',
    `Verification Code: ${record.verificationCode}`,
    `Student-Athlete: ${record.studentName}${record.grade ? ` (${record.grade})` : ''}`,
    `Program Division: ${record.programTier}`,
    `Parent / Guardian: ${record.parentGuardian}`,
    `Parent Phone: ${record.parentPhone}`,
    `Parent Email: ${record.parentEmail}`,
    `Aktivate & Physical Status: ${record.aktivateStatus}`,
    'Slides Verified: 17 of 17 Required Winter Sports Slides Viewed',
    'District Policies: All 5 District Policies Accepted',
    `Digital Signature: ${record.digitalSignature}`,
    `Timestamp (Phoenix MST): ${record.signedTimestampMst} MST`,
    ...(record.languageUsed ? [`Language Used: ${record.languageUsed}`] : []),
  ];

  return {
    to: COACH_GREEN_EMAIL,
    cc: COACH_NAIR_EMAIL,
    subject,
    bodyLines,
  };
}

/**
 * Player Dismissal Plan, Emergency Contact & Medical Intake Form email draft
 */
export function buildParentIntakeEmailOptions(params: {
  studentName: string;
  summaryText: string;
}): PreparedEmailOptions {
  const cleanStudent = params.studentName.trim() || 'Student-Athlete';
  const subject = `🚗 [MV Dismissal & Medical Intake] ${cleanStudent}`;
  const bodyLines = params.summaryText.split(/\r?\n/);

  return {
    to: COACH_GREEN_EMAIL,
    cc: COACH_NAIR_EMAIL,
    subject,
    bodyLines,
  };
}

/**
 * Coach Hub 1-Tap Parent Reply email draft (Action Inbox & Parent Compliance)
 */
export function buildCoachParentReplyOptions(params: {
  parentEmail: string;
  studentName: string;
  parentName?: string;
  trackingId?: string;
  privateOnly?: boolean;
  lang?: ParentLang;
}): PreparedEmailOptions {
  const student = params.studentName.trim() || 'Blue Devils Student-Athlete';
  const greeting =
    params.lang === 'es'
      ? `Hola ${params.parentName?.trim() || 'familia'},`
      : `Hello ${params.parentName?.trim() || 'Family'},`;
  const intro =
    params.lang === 'es'
      ? `Gracias por comunicarse respecto a ${student}${params.trackingId ? ` (Ref: ${params.trackingId})` : ''}.`
      : `Thank you for reaching out regarding ${student}${params.trackingId ? ` (Ref: ${params.trackingId})` : ''}.`;

  return {
    to: params.parentEmail.trim(),
    cc: params.privateOnly ? '' : COACH_NAIR_EMAIL,
    subject: `Re: [Monte Vista Boys Basketball] ${student}`,
    bodyLines: [
      greeting,
      '',
      intro,
      '',
      '',
      'Best regards,',
      'Coach Cameron Green (Room C105) · Monte Vista Blue Devils',
      'Boys Basketball 2026-2027 · mvteam.win',
    ],
  };
}
