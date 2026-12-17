import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  Bus,
  Check,
  CheckCircle2,
  ClipboardCheck,
  Copy,
  Download,
  ExternalLink,
  FileText,
  HeartPulse,
  Mail,
  MessageSquareHeart,
  Phone,
  Printer,
  Send,
  ShieldCheck,
  User,
} from 'lucide-react';
import { ParentLang, PROGRAM_INFO, ScheduleTeam } from '../data/programData';
import { createDefaultTradingCardSlots } from '../data/tradingCardsData';
import { submitParentIntakeToCloud } from '../utils/appsScript';
import {
  generateAlertTrackingId,
  submitParentIntakeDirectAlert,
} from '../utils/directCoachAlerts';
import { formatPhoenixMstTimestamp } from '../utils/parentAckSync';
import {
  buildGmailWebHref,
  buildMailtoHref as buildDeviceMailtoHref,
  buildParentIntakeEmailOptions,
  triggerDeviceEmail,
} from '../utils/emailLauncher';
import {
  copyTextSafely,
  getPhoenixNow,
  safeGetStorage,
  safeSetStorage,
  triggerPrintDocument,
} from '../utils/helpers';

export type DismissalMethodId = 'activity_bus' | 'walking' | 'parent_pickup' | 'carpool_relative';
export type MedicalFlagId =
  | 'vision_glasses'
  | 'asthma_inhaler'
  | 'allergies_epipen'
  | 'past_injury'
  | 'daily_meds';

export type SquadTierOption = 'roster' | 'reserve' | 'ops';

export interface ParentIntakeFormData {
  team: ScheduleTeam;
  selectedRosterCode: string; // cardCode or '__custom__'
  customStudentName: string;
  squadTier: SquadTierOption | '';
  grade: '6th' | '7th' | '8th' | '';
  jerseySize: 'YL' | 'AS' | 'AM' | 'AL' | 'AXL' | '';
  dismissalMethod: DismissalMethodId | '';
  gameDayTransportNote: string;
  authorizedPickupAdults: string;
  primaryParentName: string;
  primaryRelationship: string;
  primaryPhone: string;
  primaryEmail: string;
  preferredLanguage: 'en' | 'es';
  emergencyContactName: string;
  emergencyRelationship: string;
  emergencyPhone: string;
  medicalFlags: MedicalFlagId[];
  medicalDetails: string;
  motivationSupport: string;
  academicOrScheduleNotes: string;
  coachAdditionalNotes: string;
  photoRosterConsent: boolean;
  parentSignature: string;
  signedDate: string;
}

export interface ParentIntakePrintPayload {
  mode: 'filled' | 'blank';
  data: ParentIntakeFormData;
}

export const DISMISSAL_OPTIONS: { id: DismissalMethodId; en: string; es: string }[] = [
  {
    id: 'activity_bus',
    en: '4:00 PM Activity Bus',
    es: 'Camión Escolar de Actividades (4:00 PM)',
  },
  {
    id: 'walking',
    en: 'Walking Home',
    es: 'Caminando a Casa',
  },
  {
    id: 'parent_pickup',
    en: 'Parent Car Pick-Up (Promptly at 4:00 PM)',
    es: 'Recogida en Auto por Padres (Puntual 4:00 PM)',
  },
  {
    id: 'carpool_relative',
    en: 'Authorized Carpool or Relative',
    es: 'Carpool Autorizado o Familiar',
  },
];

export const MEDICAL_FLAG_OPTIONS: { id: MedicalFlagId; en: string; es: string }[] = [
  {
    id: 'vision_glasses',
    en: 'Wears glasses / sports goggles / eyesight notes',
    es: 'Usa lentes / gafas deportivas / notas de visión',
  },
  {
    id: 'asthma_inhaler',
    en: 'Asthma — rescue inhaler kept at gym/practice',
    es: 'Asma — mantiene inhalador de rescate en el gimnasio',
  },
  {
    id: 'allergies_epipen',
    en: 'Food, medication, or bee allergies (EpiPen)',
    es: 'Alergias a alimentos, medicamentos o abejas (EpiPen)',
  },
  {
    id: 'past_injury',
    en: 'Past ankle, knee, concussion, or physical limitation',
    es: 'Lesión previa de tobillo, rodilla, conmoción o límite físico',
  },
  {
    id: 'daily_meds',
    en: 'Takes daily medication coaches should know about',
    es: 'Toma medicamento diario que los entrenadores deben conocer',
  },
];

export const JERSEY_SIZES: ('YL' | 'AS' | 'AM' | 'AL' | 'AXL')[] = ['YL', 'AS', 'AM', 'AL', 'AXL'];

const SUBMISSIONS_STORAGE_KEY = 'mv_parent_intake_submissions_v1';

export const SQUAD_TIER_OPTIONS: { id: SquadTierOption; en: string; es: string }[] = [
  { id: 'roster', en: 'Official Roster', es: 'Plantel Oficial' },
  { id: 'ops', en: 'Official Team Manager / Ops', es: 'Manager Oficial / Ops' },
];

export function formatSquadTierLabel(tier: SquadTierOption | '', lang: ParentLang): string {
  const found = SQUAD_TIER_OPTIONS.find((o) => o.id === tier);
  if (!found) return '';
  return lang === 'es' ? found.es : found.en;
}

export function createEmptyParentIntakeData(
  _team: ScheduleTeam,
  lang: ParentLang
): ParentIntakeFormData {
  return {
    team: 'boys',
    selectedRosterCode: '',
    customStudentName: '',
    squadTier: '',
    grade: '',
    jerseySize: '',
    dismissalMethod: '',
    gameDayTransportNote: '',
    authorizedPickupAdults: '',
    primaryParentName: '',
    primaryRelationship: '',
    primaryPhone: '',
    primaryEmail: '',
    preferredLanguage: lang,
    emergencyContactName: '',
    emergencyRelationship: '',
    emergencyPhone: '',
    medicalFlags: [],
    medicalDetails: '',
    motivationSupport: '',
    academicOrScheduleNotes: '',
    coachAdditionalNotes: '',
    photoRosterConsent: false,
    parentSignature: '',
    signedDate: getPhoenixNow().isoDate,
  };
}

export function resolveIntakeStudentName(data: ParentIntakeFormData): string {
  if (data.selectedRosterCode && data.selectedRosterCode !== '__custom__') {
    const slot = createDefaultTradingCardSlots().find(
      (s) => s.cardCode === data.selectedRosterCode
    );
    if (slot) return slot.displayName;
  }
  return data.customStudentName.trim();
}

export function formatDismissalLabel(id: DismissalMethodId | '', lang: ParentLang): string {
  const found = DISMISSAL_OPTIONS.find((o) => o.id === id);
  if (!found) return '';
  return lang === 'es' ? found.es : found.en;
}

export function buildIntakeSummaryText(data: ParentIntakeFormData, lang: ParentLang): string {
  const isEs = lang === 'es';
  const studentName = resolveIntakeStudentName(data) || (isEs ? '(No indicado)' : '(Not entered)');
  const teamLabel = isEs ? 'Básquetbol Varonil (6–8)' : 'Boys Basketball (6–8)';
  const tierLabel = formatSquadTierLabel(data.squadTier, lang) || '—';
  const dismissal = formatDismissalLabel(data.dismissalMethod, lang) || '—';
  const medLabels = data.medicalFlags
    .map((id) => {
      const m = MEDICAL_FLAG_OPTIONS.find((x) => x.id === id);
      return m ? (isEs ? m.es : m.en) : id;
    })
    .join('; ');

  return [
    `MONTE VISTA BLUE DEVILS — ${isEs ? 'FORMULARIO DE PADRES Y SALIDA 2026–27' : '2026–27 PARENT INTAKE & DISMISSAL FORM'}`,
    `============================================================`,
    `${isEs ? 'Estudiante' : 'Student'}: ${studentName}`,
    `${isEs ? 'Equipo' : 'Team'}: ${teamLabel} | ${isEs ? 'Nivel' : 'Squad Tier'}: ${tierLabel} | ${isEs ? 'Grado' : 'Grade'}: ${data.grade || '—'} | ${isEs ? 'Talla de Jersey' : 'Jersey Size'}: ${data.jerseySize || '—'}`,
    ``,
    `--- ${isEs ? 'PLAN DE SALIDA Y TRANSPORTE' : 'DISMISSAL & GETTING HOME PLAN'} ---`,
    `${isEs ? 'Plan Principal (4:00 PM)' : 'Primary Dismissal (4:00 PM)'}: ${dismissal}`,
    `${isEs ? 'Transporte en Días de Juego (Local vs. Visita)' : 'Game-Day Transport (Home vs. Away)'}: ${data.gameDayTransportNote || '—'}`,
    `${isEs ? 'Adultos Autorizados para Recoger' : 'Authorized Pick-Up Adults'}: ${data.authorizedPickupAdults || '—'}`,
    ``,
    `--- ${isEs ? 'CONTACTOS DE PADRES Y EMERGENCIA' : 'PARENT & EMERGENCY CONTACTS'} ---`,
    `${isEs ? 'Padre/Tutor Principal' : 'Primary Parent/Guardian'}: ${data.primaryParentName || '—'} (${data.primaryRelationship || '—'})`,
    `${isEs ? 'Celular' : 'Cell Phone'}: ${data.primaryPhone || '—'} | Email: ${data.primaryEmail || '—'}`,
    `${isEs ? 'Idioma Preferido' : 'Preferred Language'}: ${data.preferredLanguage === 'es' ? 'Español' : 'English'}`,
    `${isEs ? 'Contacto Secundario / Emergencia' : 'Secondary / Emergency Contact'}: ${data.emergencyContactName || '—'} (${data.emergencyRelationship || '—'}) — ${data.emergencyPhone || '—'}`,
    ``,
    `--- ${isEs ? 'SALUD, VISIÓN Y CONSIDERACIONES FÍSICAS' : 'MEDICAL, VISION & PHYSICAL NOTES'} ---`,
    `${isEs ? 'Condiciones Marcadas' : 'Checked Items'}: ${medLabels || (isEs ? 'Ninguna marcada' : 'None checked')}`,
    `${isEs ? 'Detalles / Plan de Salud' : 'Health Details'}: ${data.medicalDetails || '—'}`,
    ``,
    `--- ${isEs ? 'MOTIVACIÓN Y NOTAS PARA LOS ENTRENADORES' : 'MOTIVATION & COACHING INSIGHTS'} ---`,
    `${isEs ? 'Cómo motivar / apoyar ante frustración' : 'Motivation / frustration support'}: ${data.motivationSupport || '—'}`,
    `${isEs ? 'Elegibilidad académica C+ / conflictos de horario' : 'CSD C+ academics / schedule conflicts'}: ${data.academicOrScheduleNotes || '—'}`,
    `${isEs ? 'Notas adicionales para coaches' : 'Additional coach notes'}: ${data.coachAdditionalNotes || '—'}`,
    ``,
    `--- ${isEs ? 'FIRMA Y CONSENTIMIENTO' : 'SIGNATURE & CONSENT'} ---`,
    `${isEs ? 'Permiso de Fotos / Roster Escolar' : 'Photo / Roster Consent'}: ${data.photoRosterConsent ? (isEs ? 'SÍ AUTORIZADO' : 'YES APPROVED') : isEs ? 'NO MARCADO' : 'NOT CHECKED'}`,
    `${isEs ? 'Firma del Padre/Tutor' : 'Parent/Guardian Signature'}: ${data.parentSignature || '—'} (${data.signedDate || '—'})`,
  ].join('\n');
}

interface ParentIntakeFormProps {
  lang: ParentLang;
  activeTeam: ScheduleTeam;
  onPreparePrintIntake: (payload: ParentIntakePrintPayload) => void;
  onAlertSubmitted?: () => void;
}

export const ParentIntakeForm: React.FC<ParentIntakeFormProps> = ({
  lang,
  onPreparePrintIntake,
  onAlertSubmitted,
}) => {
  const isEs = lang === 'es';
  const boysSlots = useMemo(() => createDefaultTradingCardSlots(), []);
  const alphabeticalBoysSlots = useMemo(
    () => [...boysSlots].sort((a, b) => a.displayName.localeCompare(b.displayName)),
    [boysSlots]
  );

  const [form, setForm] = useState<ParentIntakeFormData>(() =>
    createEmptyParentIntakeData('boys', lang)
  );
  const [submitting, setSubmitting] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [submittedState, setSubmittedState] = useState<{
    syncedToCloud: boolean;
    message: string;
    summaryText: string;
    studentName: string;
  } | null>(null);
  const [copiedSummary, setCopiedSummary] = useState(false);

  const coachesLabel = `${PROGRAM_INFO.headCoach} & ${PROGRAM_INFO.coCoach}`;

  const handleSelectBoysRoster = (code: string) => {
    const found = boysSlots.find((s) => s.cardCode === code);
    setForm((prev) => ({
      ...prev,
      selectedRosterCode: code,
      squadTier: found ? found.tier : prev.squadTier,
      grade:
        found && (found.grade === '6th' || found.grade === '7th' || found.grade === '8th')
          ? found.grade
          : prev.grade,
    }));
  };

  const toggleMedicalFlag = (id: MedicalFlagId) => {
    setForm((prev) => {
      const exists = prev.medicalFlags.includes(id);
      return {
        ...prev,
        medicalFlags: exists
          ? prev.medicalFlags.filter((x) => x !== id)
          : [...prev.medicalFlags, id],
      };
    });
  };

  const handlePrint = (mode: 'filled' | 'blank') => {
    onPreparePrintIntake({
      mode,
      data: mode === 'blank' ? createEmptyParentIntakeData(form.team, lang) : form,
    });
    window.setTimeout(() => {
      triggerPrintDocument('parent-intake');
    }, 50);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setValidationError(null);

    const studentName = resolveIntakeStudentName(form);
    if (!studentName) {
      setValidationError(
        isEs
          ? 'Selecciona a tu estudiante de la lista o escribe su nombre completo.'
          : 'Please select your student from the roster or enter their name.'
      );
      return;
    }
    if (!form.dismissalMethod) {
      setValidationError(
        isEs
          ? 'Selecciona el plan principal de salida a las 4:00 PM.'
          : 'Please select your primary 4:00 PM dismissal plan.'
      );
      return;
    }
    if (!form.primaryParentName.trim() || !form.primaryPhone.trim()) {
      setValidationError(
        isEs
          ? 'Ingresa el nombre y teléfono celular del padre/tutor principal.'
          : 'Please enter the primary parent/guardian name and cell phone.'
      );
      return;
    }
    if (!form.parentSignature.trim()) {
      setValidationError(
        isEs
          ? 'Escribe tu nombre completo en la firma digital del padre/tutor.'
          : 'Please type your full name in the Parent/Guardian Digital Signature field.'
      );
      return;
    }

    setSubmitting(true);
    const summaryText = buildIntakeSummaryText(form, lang);

    const payload = {
      team: 'boys' as const,
      studentName,
      studentCardCode:
        form.selectedRosterCode && form.selectedRosterCode !== '__custom__'
          ? form.selectedRosterCode
          : undefined,
      squadTier: formatSquadTierLabel(form.squadTier, 'en') || 'Not specified',
      grade: form.grade || 'Not specified',
      jerseySize: form.jerseySize || 'Not specified',
      dismissalMethod: formatDismissalLabel(form.dismissalMethod, 'en'),
      gameDayTransportNote: form.gameDayTransportNote.trim(),
      authorizedPickupAdults: form.authorizedPickupAdults.trim(),
      primaryParentName: form.primaryParentName.trim(),
      primaryRelationship: form.primaryRelationship.trim(),
      primaryPhone: form.primaryPhone.trim(),
      primaryEmail: form.primaryEmail.trim(),
      preferredLanguage: form.preferredLanguage,
      emergencyContactName: form.emergencyContactName.trim(),
      emergencyRelationship: form.emergencyRelationship.trim(),
      emergencyPhone: form.emergencyPhone.trim(),
      medicalFlags: form.medicalFlags,
      medicalDetails: form.medicalDetails.trim(),
      motivationSupport: form.motivationSupport.trim(),
      academicOrScheduleNotes: form.academicOrScheduleNotes.trim(),
      coachAdditionalNotes: form.coachAdditionalNotes.trim(),
      photoRosterConsent: form.photoRosterConsent,
      parentSignature: form.parentSignature.trim(),
      signedDate: form.signedDate || getPhoenixNow().isoDate,
      submittedLang: lang,
    };

    // Always save local backup copy on device
    try {
      const existingRaw = safeGetStorage(SUBMISSIONS_STORAGE_KEY, '[]');
      const existing = JSON.parse(existingRaw);
      const nextList = Array.isArray(existing) ? existing : [];
      nextList.unshift({
        id: `intake-${Date.now()}`,
        savedAt: new Date().toISOString(),
        ...payload,
      });
      safeSetStorage(SUBMISSIONS_STORAGE_KEY, JSON.stringify(nextList.slice(0, 20)));
    } catch {
      // Ignore storage quota issues
    }

    // Build structured medical & schedule notes for direct red-flag alert stream
    const medicalFlagLabels = form.medicalFlags.map((id) => {
      const m = MEDICAL_FLAG_OPTIONS.find((x) => x.id === id);
      return m ? m.en : id;
    });
    const combinedMedicalNotes = [
      medicalFlagLabels.length > 0 ? `Flags: ${medicalFlagLabels.join('; ')}` : '',
      form.medicalDetails.trim() ? `Details: ${form.medicalDetails.trim()}` : '',
    ]
      .filter(Boolean)
      .join(' | ');
    const scheduleConcerns = form.academicOrScheduleNotes.trim();
    const requiresAttention =
      combinedMedicalNotes.length > 0 || scheduleConcerns.length > 0;
    const emergencyContactCombined = [
      form.emergencyContactName.trim(),
      form.emergencyRelationship.trim() ? `(${form.emergencyRelationship.trim()})` : '',
      form.emergencyPhone.trim() ? `— ${form.emergencyPhone.trim()}` : '',
    ]
      .filter(Boolean)
      .join(' ');

    const [rosterRes, directAlertRes] = await Promise.all([
      submitParentIntakeToCloud(payload),
      submitParentIntakeDirectAlert({
        Tracking_ID: generateAlertTrackingId(),
        Submission_Type: 'PARENT_INTAKE',
        Concern_Category: combinedMedicalNotes
          ? 'INTAKE MEDICAL FLAG'
          : scheduleConcerns
            ? 'INTAKE SCHEDULE CONCERN'
            : 'PARENT INTAKE',
        Requires_Attention: requiresAttention,
        Student_Athlete: studentName,
        Program_Tier: payload.squadTier,
        Grade: payload.grade,
        Jersey_Size: payload.jerseySize,
        Parent_Guardian: form.primaryRelationship.trim()
          ? `${form.primaryParentName.trim()} (${form.primaryRelationship.trim()})`
          : form.primaryParentName.trim(),
        Parent_Phone: payload.primaryPhone,
        Parent_Email: payload.primaryEmail,
        Preferred_Language: form.preferredLanguage === 'es' ? 'Spanish' : 'English',
        Dismissal_Plan: payload.dismissalMethod,
        Game_Day_Transport: payload.gameDayTransportNote,
        Authorized_Pickup_Adults: payload.authorizedPickupAdults,
        Emergency_Contact: emergencyContactCombined,
        Medical_Notes: combinedMedicalNotes,
        Schedule_Concerns: scheduleConcerns,
        Motivation_Notes: payload.motivationSupport,
        Additional_Coach_Notes: payload.coachAdditionalNotes,
        Photo_Roster_Consent: form.photoRosterConsent ? 'YES APPROVED' : 'Not Checked',
        Digital_Signature: payload.parentSignature,
        Signed_Timestamp_MST: formatPhoenixMstTimestamp(),
        Language_Used: lang === 'es' ? 'ES' : 'EN',
      }),
    ]);

    setSubmitting(false);
    const delivered = Boolean((rosterRes.ok && rosterRes.syncedToCloud) || directAlertRes.ok);
    if (directAlertRes.ok) {
      onAlertSubmitted?.();
    }

    if (delivered) {
      setSubmittedState({
        syncedToCloud: true,
        studentName,
        summaryText,
        message: isEs
          ? `¡Formulario enviado directamente a los entrenadores (${coachesLabel}) en Salón C105 y guardado en tu dispositivo! (${directAlertRes.trackingId})`
          : `Form emailed directly to ${coachesLabel} (Room C105) and saved on this device! (${directAlertRes.trackingId})`,
      });
    } else {
      setSubmittedState({
        syncedToCloud: false,
        studentName,
        summaryText,
        message: isEs
          ? `Tu formulario se guardó en este dispositivo. Usa el botón de abajo para enviarlo por correo directo a ${coachesLabel} o imprimir una copia.`
          : `Your form was saved on this device. Use the 1-tap Email Coaches button below to send directly to ${coachesLabel} or print a copy.`,
      });
    }
  };

  const handleCopySummary = async () => {
    if (!submittedState) return;
    const ok = await copyTextSafely(submittedState.summaryText);
    if (ok) {
      setCopiedSummary(true);
      window.setTimeout(() => setCopiedSummary(false), 2400);
    }
  };

  const handleDownloadTxt = () => {
    if (!submittedState) return;
    const safeName = submittedState.studentName.replace(/[^a-z0-9]+/gi, '_').toLowerCase();
    const blob = new Blob([submittedState.summaryText], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `mv_parent_intake_${safeName || 'student'}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const getLiveIntakeEmailOptions = () => {
    const studentName = submittedState?.studentName || resolveIntakeStudentName(form) || 'Student-Athlete';
    const summaryText = submittedState?.summaryText || buildIntakeSummaryText(form, lang);
    return buildParentIntakeEmailOptions({ studentName, summaryText });
  };

  const handleEmailCompletedIntake = () => {
    setValidationError(null);
    const studentName = resolveIntakeStudentName(form);
    if (!studentName) {
      setValidationError(
        isEs
          ? 'Selecciona a tu estudiante de la lista o escribe su nombre antes de abrir el correo.'
          : 'Please select your student from the roster or enter their name before opening email.'
      );
      return;
    }
    const summaryText = buildIntakeSummaryText(form, lang);
    const emailOpts = buildParentIntakeEmailOptions({ studentName, summaryText });
    triggerDeviceEmail(emailOpts);
  };

  return (
    <section
      id="parent-intake-form"
      aria-label={
        isEs
          ? 'Formulario de Contacto, Salida y Registro para Padres'
          : 'Parent Contact, Dismissal & Coach Intake Form'
      }
      className="rounded-2xl bg-white border-2 border-[#1e3a8a] shadow-sm overflow-hidden"
    >
      {/* Banner Header + Dual Print Buttons */}
      <div className="p-5 sm:p-6 text-white bg-gradient-to-r from-[#172554] via-[#1e3a8a] to-[#172554]">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-extrabold uppercase tracking-wider text-amber-300">
              <ClipboardCheck className="w-3.5 h-3.5" aria-hidden="true" />
              {isEs
                ? 'Digital o Impreso (1 Página) · 100% Bilingüe'
                : 'Digital or 1-Page Printable · 100% Bilingual'}
            </div>
            <h2 className="font-athletic text-2xl sm:text-3xl font-black mt-2 leading-tight">
              {isEs
                ? 'Formulario de Contacto, Salida y Registro para Padres'
                : 'Parent Contact, Dismissal & Coach Intake Form'}
            </h2>
            <p className="text-sm sm:text-base text-blue-100 mt-1 max-w-2xl">
              {isEs
                ? `Comparte el plan de salida de las 4:00 PM, contactos de emergencia, notas de salud/visión y cómo motivar mejor a tu estudiante con ${coachesLabel}.`
                : `Share your 4:00 PM dismissal plan, emergency contacts, vision/medical notes, and coaching insights directly with ${coachesLabel}.`}
            </p>
          </div>

          <div className="flex flex-wrap gap-2 shrink-0">
            <button
              type="button"
              onClick={() => handlePrint('filled')}
              className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-extrabold text-xs sm:text-sm shadow-xs transition-colors"
            >
              <Printer className="w-4 h-4 shrink-0" aria-hidden="true" />
              {isEs ? 'Imprimir Formulario Lleno' : 'Print Filled Form'}
            </button>
            <button
              type="button"
              onClick={() => handlePrint('blank')}
              className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-4 py-2 rounded-xl bg-white/15 hover:bg-white/25 border border-white/30 text-white font-extrabold text-xs sm:text-sm transition-colors"
            >
              <FileText className="w-4 h-4 shrink-0" aria-hidden="true" />
              {isEs ? 'Imprimir en Blanco (Papel)' : 'Print Blank Paper Form'}
            </button>
          </div>
        </div>
      </div>

      {/* Confirmation State Banner after Submit */}
      {submittedState && (
        <div className="m-5 sm:m-6 mb-0 rounded-2xl bg-emerald-50 border-2 border-emerald-500 p-4 sm:p-5 space-y-3">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="w-6 h-6 text-emerald-700 shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <h3 className="font-athletic text-lg font-black text-emerald-950">
                {isEs
                  ? `Confirmación Registrada — ${submittedState.studentName}`
                  : `Intake Confirmation — ${submittedState.studentName}`}
              </h3>
              <p className="text-sm text-emerald-900 mt-0.5">{submittedState.message}</p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <a
              href={buildDeviceMailtoHref(getLiveIntakeEmailOptions())}
              target="_top"
              className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-4 py-2 rounded-xl bg-[#172554] hover:bg-[#1e3a8a] text-white font-extrabold text-xs sm:text-sm transition-colors"
            >
              <Mail className="w-4 h-4 shrink-0 text-amber-300" aria-hidden="true" />
              {isEs
                ? '📧 Enviar Formulario Completo a los Coaches'
                : '📧 Email Completed Intake Form to Coaches'}
            </a>
            <a
              href={buildGmailWebHref(getLiveIntakeEmailOptions())}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-extrabold text-xs sm:text-sm transition-colors"
            >
              <span>{isEs ? '🌐 Abrir en Gmail Web' : '🌐 Open in Gmail Web'}</span>
              <ExternalLink className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            </a>
            <button
              type="button"
              onClick={handleCopySummary}
              className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-4 py-2 rounded-xl bg-white hover:bg-slate-50 border border-emerald-400 text-emerald-950 font-bold text-xs sm:text-sm transition-colors"
            >
              {copiedSummary ? (
                <>
                  <Check className="w-4 h-4 text-emerald-700 shrink-0" aria-hidden="true" />
                  {isEs ? '¡Resumen Copiado!' : 'Summary Copied!'}
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4 shrink-0" aria-hidden="true" />
                  {isEs ? 'Copiar Resumen' : 'Copy Summary'}
                </>
              )}
            </button>
            <button
              type="button"
              onClick={handleDownloadTxt}
              className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-4 py-2 rounded-xl bg-white hover:bg-slate-50 border border-emerald-400 text-emerald-950 font-bold text-xs sm:text-sm transition-colors"
            >
              <Download className="w-4 h-4 shrink-0" aria-hidden="true" />
              {isEs ? 'Descargar .txt' : 'Download .txt Copy'}
            </button>
            <button
              type="button"
              onClick={() => handlePrint('filled')}
              className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-extrabold text-xs sm:text-sm transition-colors"
            >
              <Printer className="w-4 h-4 shrink-0" aria-hidden="true" />
              {isEs ? 'Imprimir Copia' : 'Print Copy'}
            </button>
          </div>
        </div>
      )}

      {/* Main 6-Section Form */}
      <form onSubmit={handleSubmit} className="p-5 sm:p-6 space-y-6">
        {/* SECTION 1: STUDENT & TEAM DETAILS */}
        <fieldset className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 sm:p-5 space-y-4">
          <legend className="px-2 inline-flex items-center gap-1.5 font-athletic text-base sm:text-lg font-black text-[#172554]">
            <User className="w-4 h-4 text-[#1e3a8a]" aria-hidden="true" />
            {isEs ? '1. Datos del Estudiante y Equipo' : '1. Student & Team Details'}
          </legend>

          {/* Alphabetical 21-Student Selector + Squad Tier */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Student Selector / Name (A–Z) */}
            <div>
              <label
                htmlFor="intake-student-select"
                className="block text-xs font-extrabold uppercase tracking-wide text-slate-700 mb-1.5"
              >
                {isEs ? 'Nombre del Estudiante (A–Z)' : 'Student Name (Alphabetical A–Z)'} *
              </label>
              <div className="space-y-2">
                <select
                  id="intake-student-select"
                  value={form.selectedRosterCode}
                  onChange={(e) => handleSelectBoysRoster(e.target.value)}
                  className="w-full min-h-[44px] rounded-xl border-2 border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-900 focus:border-[#1e3a8a] focus:outline-none"
                >
                  <option value="">
                    {isEs
                      ? `— Selecciona de los ${alphabeticalBoysSlots.length} estudiantes (A–Z) —`
                      : `— Select from ${alphabeticalBoysSlots.length} Boys Students (A–Z) —`}
                  </option>
                  {alphabeticalBoysSlots.map((s) => (
                    <option key={s.cardCode} value={s.cardCode}>
                      {s.displayName} — {formatSquadTierLabel(s.tier, lang)} · {s.role} ({s.grade || '6–8'})
                    </option>
                  ))}
                  <option value="__custom__">
                    {isEs ? 'Otro / Escribir nombre manualmente' : 'Other / Write-In Student Name'}
                  </option>
                </select>
                {form.selectedRosterCode === '__custom__' && (
                  <input
                    type="text"
                    value={form.customStudentName}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, customStudentName: e.target.value }))
                    }
                    placeholder={
                      isEs
                        ? 'Escribe el nombre completo del estudiante'
                        : 'Enter student full name'
                    }
                    className="w-full min-h-[44px] rounded-xl border-2 border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-900 focus:border-[#1e3a8a] focus:outline-none"
                  />
                )}
              </div>
            </div>

            {/* Squad Tier Selector (Auto-filled from roster selection) */}
            <div>
              <label className="block text-xs font-extrabold uppercase tracking-wide text-slate-700 mb-1.5">
                {isEs ? 'Nivel del Equipo (Básquetbol Varonil)' : 'Squad Tier (Boys Basketball)'}
              </label>
              <div className="grid grid-cols-2 gap-2">
                {SQUAD_TIER_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setForm((prev) => ({ ...prev, squadTier: opt.id }))}
                    className={`min-h-[44px] rounded-xl border-2 px-2 py-2 text-xs sm:text-sm font-extrabold transition-colors ${
                      form.squadTier === opt.id
                        ? 'bg-[#172554] border-yellow-400 text-white shadow-xs'
                        : 'bg-white border-slate-300 text-slate-800 hover:bg-slate-100'
                    }`}
                  >
                    {isEs ? opt.es : opt.en}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Grade + Jersey Size */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-extrabold uppercase tracking-wide text-slate-700 mb-1.5">
                {isEs ? 'Grado Escolar' : 'Grade'}
              </label>
              <div className="grid grid-cols-3 gap-2">
                {(['6th', '7th', '8th'] as const).map((g) => (
                  <button
                    key={g}
                    type="button"
                    onClick={() => setForm((prev) => ({ ...prev, grade: g }))}
                    className={`min-h-[44px] rounded-xl border-2 text-sm font-extrabold transition-colors ${
                      form.grade === g
                        ? 'bg-[#1e3a8a] border-[#172554] text-white'
                        : 'bg-white border-slate-300 text-slate-800 hover:bg-slate-100'
                    }`}
                  >
                    {isEs ? `${g[0]}.º` : g}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-extrabold uppercase tracking-wide text-slate-700 mb-1.5">
                {isEs ? 'Talla de Jersey / Camiseta' : 'Jersey / Uniform Size'}
              </label>
              <div className="grid grid-cols-5 gap-1.5">
                {JERSEY_SIZES.map((sz) => (
                  <button
                    key={sz}
                    type="button"
                    onClick={() => setForm((prev) => ({ ...prev, jerseySize: sz }))}
                    className={`min-h-[44px] rounded-xl border-2 text-xs sm:text-sm font-extrabold transition-colors ${
                      form.jerseySize === sz
                        ? 'bg-amber-400 border-amber-600 text-slate-950'
                        : 'bg-white border-slate-300 text-slate-800 hover:bg-slate-100'
                    }`}
                  >
                    {sz}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </fieldset>

        {/* SECTION 2: POST-PRACTICE & POST-GAME DISMISSAL / GETTING HOME PLAN */}
        <fieldset className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 sm:p-5 space-y-4">
          <legend className="px-2 inline-flex items-center gap-1.5 font-athletic text-base sm:text-lg font-black text-[#172554]">
            <Bus className="w-4 h-4 text-[#1e3a8a]" aria-hidden="true" />
            {isEs
              ? '2. Plan de Salida y Regreso a Casa (Prácticas y Juegos)'
              : '2. Post-Practice & Post-Game Dismissal / Getting Home Plan'}
          </legend>

          <div>
            <p className="text-xs font-extrabold uppercase tracking-wide text-slate-700 mb-2">
              {isEs
                ? 'Plan Principal a las 4:00 PM (Lun/Mar/Jue/Vie)'
                : 'Primary 4:00 PM Practice Dismissal Plan (Mon/Tue/Thu/Fri)'}{' '}
              *
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {DISMISSAL_OPTIONS.map((opt) => {
                const active = form.dismissalMethod === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setForm((prev) => ({ ...prev, dismissalMethod: opt.id }))}
                    className={`min-h-[48px] text-left rounded-xl border-2 px-3.5 py-2.5 text-sm font-bold flex items-center gap-2.5 transition-colors ${
                      active
                        ? 'bg-[#172554] border-yellow-400 text-white shadow-xs'
                        : 'bg-white border-slate-300 text-slate-800 hover:bg-slate-100'
                    }`}
                  >
                    <span
                      className={`w-4 h-4 rounded-full border-2 shrink-0 flex items-center justify-center ${
                        active ? 'border-yellow-400 bg-yellow-400' : 'border-slate-400'
                      }`}
                    >
                      {active && <span className="w-2 h-2 rounded-full bg-[#172554]" />}
                    </span>
                    <span>{isEs ? opt.es : opt.en}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="intake-gameday-transport"
                className="block text-xs font-extrabold uppercase tracking-wide text-slate-700 mb-1.5"
              >
                {isEs
                  ? 'Transporte en Días de Juego (Local vs. Juegos Fuera)'
                  : 'Game-Day Transport Note (Home vs. Away Games)'}
              </label>
              <input
                id="intake-gameday-transport"
                type="text"
                value={form.gameDayTransportNote}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, gameDayTransportNote: e.target.value }))
                }
                placeholder={
                  isEs
                    ? 'Ej. Recogida familiar al terminar el juego; viaje con tía en juegos fuera'
                    : 'e.g. Parent picks up after games; rides with aunt on away games'
                }
                className="w-full min-h-[44px] rounded-xl border-2 border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-[#1e3a8a] focus:outline-none"
              />
            </div>
            <div>
              <label
                htmlFor="intake-authorized-adults"
                className="block text-xs font-extrabold uppercase tracking-wide text-slate-700 mb-1.5"
              >
                {isEs
                  ? 'Adultos Autorizados para Recoger al Estudiante'
                  : 'Authorized Pick-Up Adult Names'}
              </label>
              <input
                id="intake-authorized-adults"
                type="text"
                value={form.authorizedPickupAdults}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, authorizedPickupAdults: e.target.value }))
                }
                placeholder={
                  isEs
                    ? 'Nombres completos y parentesco (ej. Mamá, Papá, Abuela María)'
                    : 'Full names & relationship (e.g. Mom, Dad, Aunt Maria)'
                }
                className="w-full min-h-[44px] rounded-xl border-2 border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-[#1e3a8a] focus:outline-none"
              />
            </div>
          </div>
        </fieldset>

        {/* SECTION 3: PARENT/GUARDIAN & EMERGENCY CONTACTS */}
        <fieldset className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 sm:p-5 space-y-4">
          <legend className="px-2 inline-flex items-center gap-1.5 font-athletic text-base sm:text-lg font-black text-[#172554]">
            <Phone className="w-4 h-4 text-[#1e3a8a]" aria-hidden="true" />
            {isEs
              ? '3. Contactos de Padres/Tutores y Emergencia'
              : '3. Parent/Guardian & Emergency Contacts'}
          </legend>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
            <div>
              <label
                htmlFor="intake-primary-name"
                className="block text-xs font-extrabold uppercase tracking-wide text-slate-700 mb-1"
              >
                {isEs ? 'Padre / Tutor Principal' : 'Primary Parent / Guardian'} *
              </label>
              <input
                id="intake-primary-name"
                type="text"
                value={form.primaryParentName}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, primaryParentName: e.target.value }))
                }
                placeholder={isEs ? 'Nombre completo' : 'Full name'}
                className="w-full min-h-[44px] rounded-xl border-2 border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-[#1e3a8a] focus:outline-none"
              />
            </div>
            <div>
              <label
                htmlFor="intake-primary-rel"
                className="block text-xs font-extrabold uppercase tracking-wide text-slate-700 mb-1"
              >
                {isEs ? 'Parentesco' : 'Relationship'}
              </label>
              <input
                id="intake-primary-rel"
                type="text"
                value={form.primaryRelationship}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, primaryRelationship: e.target.value }))
                }
                placeholder={isEs ? 'Mamá / Papá / Tutor' : 'Mother / Father / Guardian'}
                className="w-full min-h-[44px] rounded-xl border-2 border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-[#1e3a8a] focus:outline-none"
              />
            </div>
            <div>
              <label
                htmlFor="intake-primary-phone"
                className="block text-xs font-extrabold uppercase tracking-wide text-slate-700 mb-1"
              >
                {isEs ? 'Teléfono Celular' : 'Cell Phone'} *
              </label>
              <input
                id="intake-primary-phone"
                type="tel"
                value={form.primaryPhone}
                onChange={(e) => setForm((prev) => ({ ...prev, primaryPhone: e.target.value }))}
                placeholder="(602) 555-0199"
                className="w-full min-h-[44px] rounded-xl border-2 border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-[#1e3a8a] focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            <div>
              <label
                htmlFor="intake-primary-email"
                className="block text-xs font-extrabold uppercase tracking-wide text-slate-700 mb-1"
              >
                {isEs ? 'Correo Electrónico' : 'Email Address'}
              </label>
              <input
                id="intake-primary-email"
                type="email"
                value={form.primaryEmail}
                onChange={(e) => setForm((prev) => ({ ...prev, primaryEmail: e.target.value }))}
                placeholder="parent@email.com"
                className="w-full min-h-[44px] rounded-xl border-2 border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-[#1e3a8a] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-extrabold uppercase tracking-wide text-slate-700 mb-1">
                {isEs ? 'Idioma Preferido para Mensajes' : 'Preferred Language for Team Messages'}
              </label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setForm((prev) => ({ ...prev, preferredLanguage: 'en' }))}
                  className={`min-h-[44px] rounded-xl border-2 text-sm font-extrabold transition-colors ${
                    form.preferredLanguage === 'en'
                      ? 'bg-[#172554] border-[#172554] text-white'
                      : 'bg-white border-slate-300 text-slate-800 hover:bg-slate-100'
                  }`}
                >
                  English
                </button>
                <button
                  type="button"
                  onClick={() => setForm((prev) => ({ ...prev, preferredLanguage: 'es' }))}
                  className={`min-h-[44px] rounded-xl border-2 text-sm font-extrabold transition-colors ${
                    form.preferredLanguage === 'es'
                      ? 'bg-[#172554] border-[#172554] text-white'
                      : 'bg-white border-slate-300 text-slate-800 hover:bg-slate-100'
                  }`}
                >
                  Español
                </button>
              </div>
            </div>
          </div>

          <div className="pt-2 border-t border-slate-200 grid grid-cols-1 md:grid-cols-3 gap-3.5">
            <div>
              <label
                htmlFor="intake-emerg-name"
                className="block text-xs font-extrabold uppercase tracking-wide text-slate-700 mb-1"
              >
                {isEs ? 'Contacto Secundario / Emergencia' : 'Secondary / Emergency Contact'}
              </label>
              <input
                id="intake-emerg-name"
                type="text"
                value={form.emergencyContactName}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, emergencyContactName: e.target.value }))
                }
                placeholder={isEs ? 'Nombre completo' : 'Full name'}
                className="w-full min-h-[44px] rounded-xl border-2 border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-[#1e3a8a] focus:outline-none"
              />
            </div>
            <div>
              <label
                htmlFor="intake-emerg-rel"
                className="block text-xs font-extrabold uppercase tracking-wide text-slate-700 mb-1"
              >
                {isEs ? 'Parentesco' : 'Relationship'}
              </label>
              <input
                id="intake-emerg-rel"
                type="text"
                value={form.emergencyRelationship}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, emergencyRelationship: e.target.value }))
                }
                placeholder={isEs ? 'Ej. Tío, Abuela, Vecina' : 'e.g. Uncle, Grandmother'}
                className="w-full min-h-[44px] rounded-xl border-2 border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-[#1e3a8a] focus:outline-none"
              />
            </div>
            <div>
              <label
                htmlFor="intake-emerg-phone"
                className="block text-xs font-extrabold uppercase tracking-wide text-slate-700 mb-1"
              >
                {isEs ? 'Teléfono de Emergencia' : 'Emergency Cell Phone'}
              </label>
              <input
                id="intake-emerg-phone"
                type="tel"
                value={form.emergencyPhone}
                onChange={(e) => setForm((prev) => ({ ...prev, emergencyPhone: e.target.value }))}
                placeholder="(602) 555-0144"
                className="w-full min-h-[44px] rounded-xl border-2 border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-[#1e3a8a] focus:outline-none"
              />
            </div>
          </div>
        </fieldset>

        {/* SECTION 4: MEDICAL, VISION & PHYSICAL CONSIDERATIONS */}
        <fieldset className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 sm:p-5 space-y-4">
          <legend className="px-2 inline-flex items-center gap-1.5 font-athletic text-base sm:text-lg font-black text-[#172554]">
            <HeartPulse className="w-4 h-4 text-rose-600" aria-hidden="true" />
            {isEs
              ? '4. Salud, Visión y Consideraciones Físicas'
              : '4. Medical, Vision & Physical Considerations'}
          </legend>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {MEDICAL_FLAG_OPTIONS.map((flag) => {
              const checked = form.medicalFlags.includes(flag.id);
              return (
                <button
                  key={flag.id}
                  type="button"
                  role="checkbox"
                  aria-checked={checked}
                  onClick={() => toggleMedicalFlag(flag.id)}
                  className={`min-h-[46px] text-left rounded-xl border-2 px-3.5 py-2 text-sm font-semibold flex items-center gap-2.5 transition-colors ${
                    checked
                      ? 'bg-rose-50 border-rose-500 text-rose-950'
                      : 'bg-white border-slate-300 text-slate-800 hover:bg-slate-100'
                  }`}
                >
                  <span
                    className={`w-5 h-5 rounded-md border-2 shrink-0 flex items-center justify-center ${
                      checked ? 'bg-rose-600 border-rose-600 text-white' : 'border-slate-400 bg-white'
                    }`}
                  >
                    {checked && <Check className="w-3.5 h-3.5" aria-hidden="true" />}
                  </span>
                  <span>{isEs ? flag.es : flag.en}</span>
                </button>
              );
            })}
          </div>

          <div>
            <label
              htmlFor="intake-medical-details"
              className="block text-xs font-extrabold uppercase tracking-wide text-slate-700 mb-1"
            >
              {isEs
                ? 'Detalles de Salud, Inhalador, Alergias o Lentes (Confidencial para Coaches)'
                : 'Medical, Inhaler, Allergy, or Glasses Details (Confidential for Coaches)'}
            </label>
            <textarea
              id="intake-medical-details"
              rows={2}
              value={form.medicalDetails}
              onChange={(e) => setForm((prev) => ({ ...prev, medicalDetails: e.target.value }))}
              placeholder={
                isEs
                  ? 'Ej. Lleva inhalador en su mochila azul; necesita gafas deportivas para juegos; sin alergias.'
                  : 'e.g. Keeps rescue inhaler in blue backpack; wears sports goggles during games; no allergies.'
              }
              className="w-full rounded-xl border-2 border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-[#1e3a8a] focus:outline-none"
            />
          </div>
        </fieldset>

        {/* SECTION 5: PLAYER MOTIVATION & COACHING INSIGHTS */}
        <fieldset className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 sm:p-5 space-y-4">
          <legend className="px-2 inline-flex items-center gap-1.5 font-athletic text-base sm:text-lg font-black text-[#172554]">
            <MessageSquareHeart className="w-4 h-4 text-amber-600" aria-hidden="true" />
            {isEs
              ? '5. Motivación del Jugador y Notas para los Entrenadores'
              : '5. Player Motivation & Coaching Insights'}
          </legend>

          <div>
            <label
              htmlFor="intake-motivation"
              className="block text-xs font-extrabold uppercase tracking-wide text-slate-700 mb-1"
            >
              {isEs
                ? '¿Qué motiva más a tu estudiante o cómo podemos apoyarlo si se frustra en la cancha?'
                : 'What motivates your student best, or how can coaches support them if they get frustrated?'}
            </label>
            <textarea
              id="intake-motivation"
              rows={2}
              value={form.motivationSupport}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, motivationSupport: e.target.value }))
              }
              placeholder={
                isEs
                  ? 'Ej. Responde muy bien a ánimo positivo y metas claras paso a paso...'
                  : 'e.g. Responds great to positive encouragement and clear 1-on-1 cues...'
              }
              className="w-full rounded-xl border-2 border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-[#1e3a8a] focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="intake-academics"
              className="block text-xs font-extrabold uppercase tracking-wide text-slate-700 mb-1"
            >
              {isEs
                ? 'Elegibilidad Académica CSD (C o superior) o Conflictos de Horario/Tutoría'
                : 'CSD Academic Eligibility (C or Above) or Schedule / Tutoring Notes'}
            </label>
            <textarea
              id="intake-academics"
              rows={2}
              value={form.academicOrScheduleNotes}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, academicOrScheduleNotes: e.target.value }))
              }
              placeholder={
                isEs
                  ? 'Ej. Necesita recordatorio de matemáticas los martes; citas médicas ya programadas...'
                  : 'e.g. Needs quick math check-in on Tuesdays; upcoming orthodontist dates...'
              }
              className="w-full rounded-xl border-2 border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-[#1e3a8a] focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="intake-coach-notes"
              className="block text-xs font-extrabold uppercase tracking-wide text-slate-700 mb-1"
            >
              {isEs
                ? `¿Algo más que deban saber ${coachesLabel}?`
                : `Anything else ${coachesLabel} should know?`}
            </label>
            <textarea
              id="intake-coach-notes"
              rows={2}
              value={form.coachAdditionalNotes}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, coachAdditionalNotes: e.target.value }))
              }
              placeholder={
                isEs
                  ? 'Experiencia previa en básquetbol, metas de la temporada o preguntas para los coaches...'
                  : 'Prior basketball experience, season goals, or questions for the coaches...'
              }
              className="w-full rounded-xl border-2 border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-[#1e3a8a] focus:outline-none"
            />
          </div>
        </fieldset>

        {/* SECTION 6: SIGNATURE, ACKNOWLEDGMENT & PHOTO/ROSTER CONSENT */}
        <fieldset className="rounded-xl border-2 border-[#1e3a8a]/30 bg-blue-50/40 p-4 sm:p-5 space-y-4">
          <legend className="px-2 inline-flex items-center gap-1.5 font-athletic text-base sm:text-lg font-black text-[#172554]">
            <ShieldCheck className="w-4 h-4 text-[#1e3a8a]" aria-hidden="true" />
            {isEs
              ? '6. Firma del Padre/Tutor y Consentimiento'
              : '6. Parent Signature, Acknowledgment & Photo/Roster Consent'}
          </legend>

          <button
            type="button"
            role="checkbox"
            aria-checked={form.photoRosterConsent}
            onClick={() =>
              setForm((prev) => ({ ...prev, photoRosterConsent: !prev.photoRosterConsent }))
            }
            className={`w-full min-h-[48px] text-left rounded-xl border-2 px-3.5 py-2.5 text-sm font-semibold flex items-start gap-3 transition-colors ${
              form.photoRosterConsent
                ? 'bg-emerald-50 border-emerald-500 text-emerald-950'
                : 'bg-white border-slate-300 text-slate-800 hover:bg-slate-50'
            }`}
          >
            <span
              className={`mt-0.5 w-5 h-5 rounded-md border-2 shrink-0 flex items-center justify-center ${
                form.photoRosterConsent
                  ? 'bg-emerald-600 border-emerald-600 text-white'
                  : 'border-slate-400 bg-white'
              }`}
            >
              {form.photoRosterConsent && <Check className="w-3.5 h-3.5" aria-hidden="true" />}
            </span>
            <span>
              {isEs
                ? 'Autorizo que aparezca el primer nombre / inicial y tarjeta/fotos de equipo de mi estudiante en el sitio escolar Monte Vista Blue Devils (mvteam.win). (Opcional — también puedes ajustarlo en cualquier momento en el Control de Privacidad).'
                : 'I approve displaying my student’s first name / initial and team photos/player card on the Monte Vista Blue Devils school hub (mvteam.win). (Optional — you can also update this anytime in Privacy Controls.)'}
            </span>
          </button>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
            <div className="md:col-span-2">
              <label
                htmlFor="intake-signature"
                className="block text-xs font-extrabold uppercase tracking-wide text-slate-700 mb-1"
              >
                {isEs
                  ? 'Firma Digital del Padre/Tutor (Escribe tu nombre completo)'
                  : 'Parent / Guardian Digital Signature (Type Full Name)'}{' '}
                *
              </label>
              <input
                id="intake-signature"
                type="text"
                value={form.parentSignature}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, parentSignature: e.target.value }))
                }
                placeholder={isEs ? 'Ej. María González' : 'e.g. Maria Gonzalez'}
                className="w-full min-h-[44px] rounded-xl border-2 border-slate-300 bg-white px-3 py-2 text-sm font-bold text-[#172554] focus:border-[#1e3a8a] focus:outline-none"
              />
            </div>
            <div>
              <label
                htmlFor="intake-date"
                className="block text-xs font-extrabold uppercase tracking-wide text-slate-700 mb-1"
              >
                {isEs ? 'Fecha' : 'Date'}
              </label>
              <input
                id="intake-date"
                type="date"
                value={form.signedDate}
                onChange={(e) => setForm((prev) => ({ ...prev, signedDate: e.target.value }))}
                className="w-full min-h-[44px] rounded-xl border-2 border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-900 focus:border-[#1e3a8a] focus:outline-none"
              />
            </div>
          </div>

          <p className="text-xs text-slate-600 leading-relaxed">
            {isEs
              ? 'Al firmar arriba confirmo que la información de salida a las 4:00 PM, contactos de emergencia y salud es correcta, y entiendo que los miércoles NO hay práctica ni camión escolar.'
              : 'By signing above, I confirm the 4:00 PM dismissal plan, emergency contacts, and health notes are accurate, and I acknowledge there is NO practice or 4:00 PM activity bus on Wednesdays.'}
          </p>
        </fieldset>

        {/* Validation Error */}
        {validationError && (
          <div
            role="alert"
            className="rounded-xl bg-red-50 border-2 border-red-400 px-4 py-3 text-sm font-bold text-red-900 flex items-center gap-2"
          >
            <AlertCircle className="w-5 h-5 text-red-600 shrink-0" aria-hidden="true" />
            <span>{validationError}</span>
          </div>
        )}

        {/* Action Row: Submit Online + Email Completed Form + Print Filled + Print Blank */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center justify-center gap-2 min-h-[50px] px-6 py-3 rounded-xl font-black text-sm sm:text-base shadow-sm transition-colors disabled:opacity-60 bg-[#172554] hover:bg-[#1e3a8a] text-white cursor-pointer"
            >
              <Send className="w-4 h-4 shrink-0" aria-hidden="true" />
              {submitting
                ? isEs
                  ? 'Enviando...'
                  : 'Submitting...'
                : isEs
                  ? 'Enviar Formulario Electrónico'
                  : 'Submit Electronic Form'}
            </button>

            <button
              type="button"
              onClick={handleEmailCompletedIntake}
              className="inline-flex items-center justify-center gap-2 min-h-[50px] px-5 py-3 rounded-xl font-black text-xs sm:text-sm shadow-sm transition-colors bg-emerald-700 hover:bg-emerald-800 text-white cursor-pointer"
            >
              <Mail className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>
                {isEs
                  ? '📧 Enviar Formulario Completo a los Coaches'
                  : '📧 Email Completed Intake Form to Coaches'}
              </span>
            </button>
          </div>

          <div className="flex flex-wrap gap-2">
            <a
              href={buildGmailWebHref(getLiveIntakeEmailOptions())}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-1.5 min-h-[48px] px-3.5 py-2 rounded-xl bg-white hover:bg-blue-50 border-2 border-[#172554] text-[#172554] font-extrabold text-xs sm:text-sm transition-colors"
            >
              <span>Gmail Web</span>
              <ExternalLink className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            </a>
            <button
              type="button"
              onClick={() => handlePrint('filled')}
              className="inline-flex items-center justify-center gap-1.5 min-h-[48px] px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-extrabold text-sm transition-colors cursor-pointer"
            >
              <Printer className="w-4 h-4 shrink-0" aria-hidden="true" />
              {isEs ? 'Imprimir Lleno' : 'Print Filled Form'}
            </button>
            <button
              type="button"
              onClick={() => handlePrint('blank')}
              className="inline-flex items-center justify-center gap-1.5 min-h-[48px] px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 border border-slate-300 text-slate-900 font-bold text-sm transition-colors cursor-pointer"
            >
              <FileText className="w-4 h-4 shrink-0" aria-hidden="true" />
              {isEs ? 'Imprimir en Blanco' : 'Print Blank Form'}
            </button>
          </div>
        </div>
      </form>
    </section>
  );
};
