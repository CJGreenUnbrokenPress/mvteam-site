import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  Calendar,
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
  Flag,
  Lock,
  Mail,
  Send,
  ShieldAlert,
} from 'lucide-react';
import { ParentLang, PROGRAM_INFO } from '../data/programData';
import { MASTER_PROGRAM_17 } from '../data/masterRoster21';
import {
  DirectCoachAlertPayload,
  generateAlertTrackingId,
  submitDirectCoachAlert,
} from '../utils/directCoachAlerts';
import { formatPhoenixMstTimestamp } from '../utils/parentAckSync';
import { copyTextSafely, getPhoenixNow } from '../utils/helpers';
import {
  buildDirectAlertEmailOptions,
  buildGmailWebHref,
  buildMailtoHref,
  PreparedEmailOptions,
  triggerDeviceEmail,
} from '../utils/emailLauncher';

interface DirectCoachAlertFormProps {
  lang: ParentLang;
  onAlertSubmitted?: () => void;
}

type AlertOptionId = 'absence' | 'concern' | 'dismissal' | 'aktivate_fee';

interface AlertTypeOption {
  id: AlertOptionId;
  submissionType: 'ABSENCE_NOTICE' | 'PARENT_CONCERN' | 'COACH_ALERT';
  categoryLabelEn: string;
  labelEn: string;
  labelEs: string;
  needsDate: boolean;
}

const ALERT_TYPE_OPTIONS: AlertTypeOption[] = [
  {
    id: 'absence',
    submissionType: 'ABSENCE_NOTICE',
    categoryLabelEn: 'Practice or Game Absence Excuse',
    labelEn: '📅 Practice or Game Absence Excuse',
    labelEs: '📅 Aviso de Ausencia a Práctica o Partido',
    needsDate: true,
  },
  {
    id: 'concern',
    submissionType: 'PARENT_CONCERN',
    categoryLabelEn: 'Parent Concern or Question for Coach',
    labelEn: '🚨 Parent Concern or Question for Coach',
    labelEs: '🚨 Inquietud o Pregunta para el Entrenador',
    needsDate: false,
  },
  {
    id: 'dismissal',
    submissionType: 'COACH_ALERT',
    categoryLabelEn: 'Urgent Dismissal / Ride-Home Change',
    labelEn: '🚗 Urgent Dismissal / Ride-Home Change',
    labelEs: '🚗 Cambio Urgente de Salida / Transporte',
    needsDate: true,
  },
  {
    id: 'aktivate_fee',
    submissionType: 'PARENT_CONCERN',
    categoryLabelEn: 'Aktivate / Physical / $25 Fee Waiver Help',
    labelEn: '🩺 Aktivate / Physical / $25 Fee Waiver Help',
    labelEs: '🩺 Ayuda con Aktivate / Físico / Cuota de $25',
    needsDate: false,
  },
];

export const DirectCoachAlertForm: React.FC<DirectCoachAlertFormProps> = ({
  lang,
  onAlertSubmitted,
}) => {
  const isEs = lang === 'es';

  const rosterAlphabetical = useMemo(
    () => [...MASTER_PROGRAM_17].sort((a, b) => a.name.localeCompare(b.name)),
    []
  );

  const [selectedOptionId, setSelectedOptionId] = useState<AlertOptionId | ''>('');
  const [selectedStudentValue, setSelectedStudentValue] = useState<string>('');
  const [parentName, setParentName] = useState<string>('');
  const [parentPhone, setParentPhone] = useState<string>('');
  const [parentEmail, setParentEmail] = useState<string>('');
  const [affectedDate, setAffectedDate] = useState<string>(() => getPhoenixNow().isoDate);
  const [messageText, setMessageText] = useState<string>('');
  const [isPrivateToGreen, setIsPrivateToGreen] = useState<boolean>(false);

  const [submitting, setSubmitting] = useState<boolean>(false);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [copiedEmailText, setCopiedEmailText] = useState<boolean>(false);
  const [confirmation, setConfirmation] = useState<{
    trackingId: string;
    delivered: boolean;
    categoryLabel: string;
    studentName: string;
    parentEmail: string;
    timestampMst: string;
    privateOnly: boolean;
    emailOpts: PreparedEmailOptions;
  } | null>(null);

  const activeOption = useMemo(
    () => ALERT_TYPE_OPTIONS.find((opt) => opt.id === selectedOptionId) || null,
    [selectedOptionId]
  );

  const selectedStudent = useMemo(
    () => rosterAlphabetical.find((m) => m.name === selectedStudentValue) || null,
    [rosterAlphabetical, selectedStudentValue]
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setValidationError(null);

    if (!activeOption) {
      setValidationError(
        isEs
          ? 'Selecciona el tipo de alerta o mensaje arriba.'
          : 'Please choose an Alert Type above.'
      );
      return;
    }
    if (!selectedStudentValue) {
      setValidationError(
        isEs
          ? 'Selecciona al estudiante-atleta (o "General / Otro").'
          : 'Please select a Student-Athlete (or "General / Other").'
      );
      return;
    }
    if (parentName.trim().length < 2) {
      setValidationError(
        isEs
          ? 'Ingresa el nombre completo del padre o tutor.'
          : 'Please enter the Parent / Guardian full name.'
      );
      return;
    }
    if (parentPhone.trim().length < 7) {
      setValidationError(
        isEs
          ? 'Ingresa un número de teléfono celular válido.'
          : 'Please enter a valid parent cell phone number.'
      );
      return;
    }
    if (!parentEmail.trim().includes('@') || !parentEmail.trim().includes('.')) {
      setValidationError(
        isEs
          ? 'Ingresa un correo electrónico válido para que Coach Green pueda responderte.'
          : 'Please enter a valid parent email address so Coach Green can reply directly.'
      );
      return;
    }
    if (messageText.trim().length < 5) {
      setValidationError(
        isEs
          ? 'Escribe el mensaje o detalles para el Entrenador Green.'
          : 'Please enter your message or details for Coach Green.'
      );
      return;
    }

    setSubmitting(true);
    const trackingId = generateAlertTrackingId();
    const mstTimestamp = formatPhoenixMstTimestamp();

    const studentName =
      selectedStudentValue === '__GENERAL__'
        ? 'General / Other'
        : selectedStudent?.name || selectedStudentValue;
    const studentTier =
      selectedStudentValue === '__GENERAL__'
        ? 'General / Program'
        : selectedStudent?.divisionLabel || 'Program Member';

    const affectedDateLabel =
      activeOption.needsDate && affectedDate ? affectedDate : 'Immediate / General';

    const payload: DirectCoachAlertPayload = {
      Tracking_ID: trackingId,
      Submission_Type: activeOption.submissionType,
      Concern_Category: activeOption.categoryLabelEn,
      Requires_Attention: true,
      Private_Coach_Green_Only: isPrivateToGreen,
      Student_Athlete: studentName,
      Program_Tier: studentTier,
      Parent_Guardian: parentName.trim(),
      Parent_Phone: parentPhone.trim(),
      Parent_Email: parentEmail.trim(),
      Affected_Date: affectedDateLabel,
      Message: messageText.trim(),
      Signed_Timestamp_MST: mstTimestamp,
      Language_Used: isEs ? 'ES' : 'EN',
    };

    const emailOpts = buildDirectAlertEmailOptions({
      categoryLabel: activeOption.categoryLabelEn,
      studentName,
      studentTier,
      affectedDate: affectedDateLabel,
      parentName: parentName.trim(),
      parentPhone: parentPhone.trim(),
      parentEmail: parentEmail.trim(),
      messageText: messageText.trim(),
      trackingId,
      isPrivateToGreen,
      timestampMst: mstTimestamp,
    });

    try {
      // Fire background Google Sheet log AND trigger device-native email inside user gesture
      const submitPromise = submitDirectCoachAlert(payload);
      triggerDeviceEmail(emailOpts);
      const res = await submitPromise;

      setConfirmation({
        trackingId: res.trackingId || trackingId,
        delivered: res.ok,
        categoryLabel: isEs ? activeOption.labelEs : activeOption.labelEn,
        studentName,
        parentEmail: parentEmail.trim(),
        timestampMst: mstTimestamp,
        privateOnly: isPrivateToGreen,
        emailOpts,
      });
      if (res.ok) {
        onAlertSubmitted?.();
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleCopyEmailText = async () => {
    if (!confirmation) return;
    const formatted = [
      `To: ${Array.isArray(confirmation.emailOpts.to) ? confirmation.emailOpts.to.join(', ') : confirmation.emailOpts.to}`,
      ...(confirmation.emailOpts.cc
        ? [
            `CC: ${Array.isArray(confirmation.emailOpts.cc) ? confirmation.emailOpts.cc.join(', ') : confirmation.emailOpts.cc}`,
          ]
        : []),
      `Subject: ${confirmation.emailOpts.subject}`,
      '',
      ...confirmation.emailOpts.bodyLines,
    ].join('\n');
    const ok = await copyTextSafely(formatted);
    if (ok) {
      setCopiedEmailText(true);
      window.setTimeout(() => setCopiedEmailText(false), 2400);
    }
  };

  const handleSendAnother = () => {
    setConfirmation(null);
    setSelectedOptionId('');
    setMessageText('');
    setValidationError(null);
    setCopiedEmailText(false);
  };

  return (
    <section
      id="priority-direct-coach-alert"
      aria-label={
        isEs
          ? 'Alerta Directa al Entrenador: Reportar Ausencia, Cambio de Transporte o Inquietud'
          : 'Direct Coach Alert: Report Absence, Ride Change or Parent Concern'
      }
      className="scroll-mt-24 rounded-2xl bg-white border-2 border-red-600 shadow-sm overflow-hidden"
    >
      {/* HEADER STRIP */}
      <div className="bg-gradient-to-r from-[#0B2351] via-red-800 to-[#172554] text-white px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 text-[11px] font-black uppercase tracking-wider text-amber-300">
            <Flag className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>
              {isEs
                ? 'Envío Directo al Correo del Entrenador · Salón C105'
                : 'Direct to Coach Green’s Inbox · Room C105 (Instant Red-Flag Alert)'}
            </span>
          </div>
          <h2 className="font-athletic text-xl sm:text-2xl font-black text-white leading-tight">
            {isEs
              ? '🚩 Alerta Directa al Entrenador: Reportar Ausencia, Cambio de Transporte o Inquietud'
              : '🚩 Direct Coach Alert: Report Absence, Ride Change or Parent Concern'}
          </h2>
          <p className="text-xs sm:text-sm text-blue-100 max-w-2xl">
            {isEs
              ? 'Avisa con anticipación sobre faltas a práctica/juego, cambios de recogida a las 4:00 PM o cualquier duda. Se envía directo al correo de Coach Green sin salir del sitio.'
              : 'Report an excused practice/game absence, urgent 4:00 PM pickup change, or parent question directly to Coach Green without leaving mvteam.win.'}
          </p>
        </div>
        <span className="self-start sm:self-center px-3 py-1 rounded-lg bg-amber-400 text-slate-950 text-[11px] font-black uppercase whitespace-nowrap shrink-0">
          {isEs ? 'Respuesta Directa' : 'Direct Email Alert'}
        </span>
      </div>

      {/* CONFIRMATION CARD */}
      {confirmation ? (
        <div className="p-5 sm:p-6">
          <div
            className={`rounded-2xl border-2 p-5 space-y-4 ${
              confirmation.delivered
                ? 'bg-emerald-50 border-emerald-500'
                : 'bg-amber-50 border-amber-500'
            }`}
          >
            <div className="flex items-start gap-3">
              <CheckCircle2
                className={`w-7 h-7 shrink-0 mt-0.5 ${
                  confirmation.delivered ? 'text-emerald-700' : 'text-amber-700'
                }`}
                aria-hidden="true"
              />
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="font-athletic text-lg sm:text-xl font-black text-slate-950">
                    {confirmation.delivered
                      ? isEs
                        ? '¡Alerta Enviada Directamente a Coach Green (Salón C105)!'
                        : 'Alert Sent Directly to Coach Green (Room C105)!'
                      : isEs
                        ? 'No se confirmó la entrega automática — usa el correo de respaldo abajo'
                        : 'Could not verify instant delivery — use the backup email link below'}
                  </h3>
                  <span className="font-mono text-xs font-black px-2.5 py-0.5 rounded-lg bg-[#172554] text-amber-300">
                    {confirmation.trackingId}
                  </span>
                </div>
                <p className="text-sm text-slate-800 leading-relaxed">
                  {confirmation.delivered
                    ? isEs
                      ? `Coach Cameron Green ha sido notificado por correo electrónico directo (${PROGRAM_INFO.coachEmail}) con tu reporte para ${confirmation.studentName}. Puede responder directamente a ${confirmation.parentEmail}.`
                      : `Coach Cameron Green has been emailed directly in Room C105 (${PROGRAM_INFO.coachEmail}) regarding ${confirmation.studentName}. He can hit Reply straight to ${confirmation.parentEmail}.`
                    : isEs
                      ? 'Por favor toca el botón de correo de respaldo abajo o envía un texto al Entrenador Green para asegurar que reciba tu aviso.'
                      : 'Please tap the backup email button below or text Coach Green to make sure he receives your notice right away.'}
                </p>
                <div className="pt-1 flex flex-wrap gap-x-4 gap-y-1 text-xs font-bold text-slate-700">
                  <span>{confirmation.categoryLabel}</span>
                  <span>· {confirmation.timestampMst} MST</span>
                  {confirmation.privateOnly && (
                    <span className="text-[#172554]">
                      · {isEs ? 'Privado solo para Coach Green' : 'Private to Head Coach Green Only'}
                    </span>
                  )}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <a
                href={buildMailtoHref(confirmation.emailOpts)}
                target="_top"
                className="min-h-[44px] px-4 py-2 rounded-xl bg-[#172554] hover:bg-[#1e3a8a] text-white font-black text-xs inline-flex items-center gap-1.5 shadow-xs transition-colors"
              >
                <Mail className="w-4 h-4 shrink-0 text-amber-300" aria-hidden="true" />
                <span>
                  {isEs
                    ? '📨 Reabrir Borrador en Mi App de Correo'
                    : '📨 Re-Open Email Draft in My Mail App'}
                </span>
              </a>
              <a
                href={buildGmailWebHref(confirmation.emailOpts)}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[44px] px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs inline-flex items-center gap-1.5 shadow-xs transition-colors"
              >
                <span>{isEs ? '🌐 Abrir en Gmail Web' : '🌐 Open in Gmail Web'}</span>
                <ExternalLink className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              </a>
              <button
                type="button"
                onClick={handleCopyEmailText}
                className="min-h-[44px] px-4 py-2 rounded-xl bg-white hover:bg-slate-100 border border-slate-300 text-[#172554] font-black text-xs inline-flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                {copiedEmailText ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-700 shrink-0" aria-hidden="true" />
                    <span>{isEs ? '¡Texto Copiado!' : 'Email Text Copied!'}</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>{isEs ? '📋 Copiar Texto del Correo' : '📋 Copy Email Text'}</span>
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={handleSendAnother}
                className="min-h-[44px] px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 border border-slate-300 text-slate-800 font-bold text-xs transition-colors cursor-pointer"
              >
                {isEs ? 'Enviar Otro Mensaje / Alerta' : 'Send Another Notice / Message'}
              </button>
            </div>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="p-5 sm:p-6 space-y-5">
          {/* 1. REQUIRED ALERT TYPE PILL SELECTOR */}
          <div className="space-y-2">
            <label className="block text-xs font-black uppercase tracking-wider text-[#172554]">
              {isEs
                ? '1. Tipo de Alerta o Mensaje (Obligatorio) *'
                : '1. Select Alert Type (Required) *'}
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {ALERT_TYPE_OPTIONS.map((opt) => {
                const selected = selectedOptionId === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => {
                      setSelectedOptionId(opt.id);
                      setValidationError(null);
                    }}
                    className={`min-h-[50px] text-left px-4 py-3 rounded-xl border-2 font-extrabold text-xs sm:text-sm transition-all cursor-pointer flex items-center justify-between gap-2 ${
                      selected
                        ? 'bg-[#172554] border-amber-400 text-white shadow-sm'
                        : 'bg-slate-50 hover:bg-red-50/50 border-slate-300 hover:border-red-400 text-slate-900'
                    }`}
                  >
                    <span>{isEs ? opt.labelEs : opt.labelEn}</span>
                    {selected && (
                      <CheckCircle2 className="w-4 h-4 text-amber-300 shrink-0" aria-hidden="true" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 2. STUDENT + OPTIONAL AFFECTED DATE */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="direct-alert-student"
                className="block text-xs font-black uppercase tracking-wider text-[#172554] mb-1.5"
              >
                {isEs ? '2. Estudiante-Atleta *' : '2. Student-Athlete *'}
              </label>
              <select
                id="direct-alert-student"
                value={selectedStudentValue}
                onChange={(e) => setSelectedStudentValue(e.target.value)}
                required
                className="w-full min-h-[46px] rounded-xl border-2 border-slate-300 bg-white px-3 py-2 text-sm font-bold text-slate-900 focus:border-[#1e3a8a] focus:outline-none"
              >
                <option value="">
                  {isEs
                    ? `— Selecciona de los ${rosterAlphabetical.length} miembros del programa —`
                    : `— Select from ${rosterAlphabetical.length} Active Program Members —`}
                </option>
                {rosterAlphabetical.map((m) => (
                  <option key={m.cardCode} value={m.name}>
                    {m.name} ({m.grade}) · {m.divisionLabel}
                  </option>
                ))}
                <option value="__GENERAL__">
                  {isEs ? 'General / Otro Estudiante' : 'General / Other'}
                </option>
              </select>
            </div>

            {activeOption?.needsDate && (
              <div>
                <label
                  htmlFor="direct-alert-date"
                  className="flex items-center gap-1.5 text-xs font-black uppercase tracking-wider text-red-800 mb-1.5"
                >
                  <Calendar className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>{isEs ? 'Fecha Afectada' : 'Date Affected'}</span>
                </label>
                <input
                  id="direct-alert-date"
                  type="date"
                  value={affectedDate}
                  onChange={(e) => setAffectedDate(e.target.value)}
                  className="w-full min-h-[46px] rounded-xl border-2 border-red-300 bg-red-50/40 px-3 py-2 text-sm font-bold text-slate-900 focus:border-red-600 focus:outline-none"
                />
              </div>
            )}
          </div>

          {/* 3. PARENT CONTACT FIELDS (NAME, PHONE, EMAIL REQUIRED) */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label
                htmlFor="direct-alert-parent-name"
                className="block text-xs font-black uppercase tracking-wider text-[#172554] mb-1.5"
              >
                {isEs ? '3. Nombre del Padre / Tutor *' : '3. Parent / Guardian Name *'}
              </label>
              <input
                id="direct-alert-parent-name"
                type="text"
                required
                value={parentName}
                onChange={(e) => setParentName(e.target.value)}
                placeholder={isEs ? 'Nombre y apellido' : 'First & Last Name'}
                className="w-full min-h-[46px] rounded-xl border-2 border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-900 focus:border-[#1e3a8a] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="direct-alert-parent-phone"
                className="block text-xs font-black uppercase tracking-wider text-[#172554] mb-1.5"
              >
                {isEs ? '4. Teléfono Celular *' : '4. Parent Cell Phone *'}
              </label>
              <input
                id="direct-alert-parent-phone"
                type="tel"
                required
                value={parentPhone}
                onChange={(e) => setParentPhone(e.target.value)}
                placeholder="(602) 555-0199"
                className="w-full min-h-[46px] rounded-xl border-2 border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-900 focus:border-[#1e3a8a] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="direct-alert-parent-email"
                className="block text-xs font-black uppercase tracking-wider text-[#172554] mb-1.5"
              >
                {isEs ? '5. Correo Electrónico *' : '5. Parent Email (For Reply) *'}
              </label>
              <input
                id="direct-alert-parent-email"
                type="email"
                required
                value={parentEmail}
                onChange={(e) => setParentEmail(e.target.value)}
                placeholder="parent@email.com"
                className="w-full min-h-[46px] rounded-xl border-2 border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-900 focus:border-[#1e3a8a] focus:outline-none"
              />
            </div>
          </div>

          {/* 4. MESSAGE / DETAILS */}
          <div>
            <label
              htmlFor="direct-alert-message"
              className="block text-xs font-black uppercase tracking-wider text-[#172554] mb-1.5"
            >
              {isEs
                ? '6. Mensaje o Detalles para el Entrenador Green *'
                : '6. Message / Details for Coach Green *'}
            </label>
            <textarea
              id="direct-alert-message"
              rows={3}
              required
              value={messageText}
              onChange={(e) => setMessageText(e.target.value)}
              placeholder={
                isEs
                  ? 'Ej. Mi hijo tiene cita médica el jueves y no podrá asistir a la práctica; o hoy lo recogerá su tía María a las 4:00 PM...'
                  : 'e.g., My son has a doctor appointment Thursday and will miss practice; or Aunt Maria will pick him up at 4:00 PM today...'
              }
              className="w-full rounded-xl border-2 border-slate-300 bg-white px-3.5 py-2.5 text-sm font-medium text-slate-900 focus:border-[#1e3a8a] focus:outline-none"
            />
          </div>

          {/* 5. PRIVACY TOGGLE CHECKBOX */}
          <label className="flex items-start gap-3 rounded-xl bg-slate-50 border border-slate-200 px-3.5 py-3 cursor-pointer hover:bg-slate-100/70 transition-colors">
            <input
              type="checkbox"
              checked={isPrivateToGreen}
              onChange={(e) => setIsPrivateToGreen(e.target.checked)}
              className="mt-0.5 w-4 h-4 accent-[#172554] rounded cursor-pointer shrink-0"
            />
            <span className="text-xs sm:text-sm font-bold text-slate-800 flex items-center gap-1.5 flex-wrap">
              <Lock className="w-3.5 h-3.5 text-[#172554] shrink-0" aria-hidden="true" />
              <span>
                {isEs
                  ? 'Nota privada solo para el Entrenador Principal Sr. Green (no enviar copia al co-entrenador)'
                  : 'Private note for Head Coach Mr. Green only (do not CC assistant coach)'}
              </span>
            </span>
          </label>

          {validationError && (
            <div className="rounded-xl bg-red-50 border-2 border-red-400 px-4 py-2.5 text-xs sm:text-sm font-bold text-red-900 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-red-700 shrink-0" aria-hidden="true" />
              <span>{validationError}</span>
            </div>
          )}

          {/* SUBMIT BUTTON */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
            <p className="text-xs text-slate-600 flex items-center gap-1.5">
              <ShieldAlert className="w-4 h-4 text-red-700 shrink-0" aria-hidden="true" />
              <span>
                {isEs
                  ? 'Llega al instante al correo de Coach Green (Salón C105) y marca bandera roja en Coach Hub.'
                  : 'Delivers directly to Coach Green (Room C105) and flags Coach Hub immediately.'}
              </span>
            </p>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center justify-center gap-2 min-h-[48px] px-5 py-3 rounded-xl bg-red-700 hover:bg-red-800 disabled:bg-slate-400 text-white font-black text-xs sm:text-sm shadow-sm transition-colors cursor-pointer shrink-0"
            >
              <Send className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>
                {submitting
                  ? isEs
                    ? 'Enviando y Abriendo Correo...'
                    : 'Submitting & Opening Email...'
                  : isEs
                    ? '📧 Enviar y Abrir Correo Pre-Llenado a Coach Green'
                    : '📧 Submit & Open Pre-Filled Email to Coach Green'}
              </span>
            </button>
          </div>
        </form>
      )}
    </section>
  );
};
