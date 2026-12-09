import React, { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ChevronUp,
  FileSignature,
  Send,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react';
import { ParentLang, PROGRAM_INFO } from '../data/programData';
import { getPhoenixNow } from '../utils/helpers';
import { submitMediaPreferenceToCloud } from '../utils/appsScript';

interface ParentPrivacyControlsProps {
  lang: ParentLang;
}

type PrivacyTab = 'opt_in' | 'opt_out' | null;

const CONSENT_TEXT_EN =
  "As parent/legal guardian, I authorize Monte Vista Blue Devils Basketball (Coach Green) to publicly display my student's first and last name, squad/grade, and practice/game photographs on mvteam.win for team rosters, recognition, and the Season Photo Book. I understand this site is publicly viewable and I may revoke this permission at any time using the Opt-Out tab.";

const CONSENT_TEXT_ES =
  'Como padre/tutor legal, autorizo al programa de baloncesto Monte Vista Blue Devils (Entrenador Green) a mostrar públicamente el nombre y apellido de mi estudiante, escuadrón/grado y fotografías de prácticas o juegos en mvteam.win para listas del equipo, reconocimientos y el Álbum de Fotos. Entiendo que el sitio es público y puedo revocar este permiso en cualquier momento en la pestaña de Exclusión.';

const SQUAD_OPTIONS: { value: string; labelEn: string; labelEs: string }[] = [
  { value: 'Red Squad', labelEn: 'Red Squad (6th–8th)', labelEs: 'Escuadrón Rojo (6.º–8.º)' },
  { value: 'Yellow Squad', labelEn: 'Yellow Squad (6th–8th)', labelEs: 'Escuadrón Amarillo (6.º–8.º)' },
  { value: 'Blue Squad', labelEn: 'Blue Squad (6th–8th)', labelEs: 'Escuadrón Azul (6.º–8.º)' },
  { value: 'Black Squad', labelEn: 'Black Squad (6th–8th)', labelEs: 'Escuadrón Negro (6.º–8.º)' },
  { value: 'Green Squad', labelEn: 'Green Squad (6th–8th)', labelEs: 'Escuadrón Verde (6.º–8.º)' },
  {
    value: 'Support Crew / Manager',
    labelEn: 'Support Crew / Manager',
    labelEs: 'Equipo de Apoyo / Mánager',
  },
];

export const ParentPrivacyControls: React.FC<ParentPrivacyControlsProps> = ({ lang }) => {
  const isEs = lang === 'es';
  const [activeTab, setActiveTab] = useState<PrivacyTab>(null);
  const todayPhoenixIso = getPhoenixNow().isoDate;

  // TAB 1 — OPT_IN (FERPA 34 CFR § 99.30 Electronic Consent)
  const [optInStudent, setOptInStudent] = useState('');
  const [optInSquad, setOptInSquad] = useState('');
  const [optInParent, setOptInParent] = useState('');
  const [optInPhone, setOptInPhone] = useState('');
  const [optInEmail, setOptInEmail] = useState('');
  const [optInAgreed, setOptInAgreed] = useState(false);
  const [optInSignature, setOptInSignature] = useState('');
  const [optInSubmitting, setOptInSubmitting] = useState(false);
  const [optInSuccess, setOptInSuccess] = useState<string | null>(null);
  const [optInError, setOptInError] = useState<string | null>(null);

  // TAB 2 — OPT_OUT (Immediate Red-Flag Photo Removal Alert)
  const [optOutStudent, setOptOutStudent] = useState('');
  const [optOutSquad, setOptOutSquad] = useState('');
  const [optOutParent, setOptOutParent] = useState('');
  const [optOutContact, setOptOutContact] = useState('');
  const [optOutNotes, setOptOutNotes] = useState('');
  const [optOutSubmitting, setOptOutSubmitting] = useState(false);
  const [optOutSuccess, setOptOutSuccess] = useState<string | null>(null);
  const [optOutError, setOptOutError] = useState<string | null>(null);

  const toggleTab = (tab: 'opt_in' | 'opt_out') => {
    setActiveTab((prev) => (prev === tab ? null : tab));
  };

  const handleSubmitOptIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setOptInError(null);
    setOptInSuccess(null);

    if (
      !optInStudent.trim() ||
      !optInSquad.trim() ||
      !optInParent.trim() ||
      !optInPhone.trim() ||
      !optInAgreed ||
      !optInSignature.trim()
    ) {
      setOptInError(
        isEs
          ? 'Por favor complete todos los campos obligatorios, marque la casilla de autorización y escriba su firma digital.'
          : 'Please complete all required fields, check the authorization box, and type your digital signature.'
      );
      return;
    }

    setOptInSubmitting(true);
    const consentText = isEs ? CONSENT_TEXT_ES : CONSENT_TEXT_EN;
    const res = await submitMediaPreferenceToCloud({
      requestType: 'OPT_IN',
      studentName: optInStudent.trim(),
      squadOrGrade: optInSquad.trim(),
      parentName: optInParent.trim(),
      parentPhone: optInPhone.trim(),
      parentEmail: optInEmail.trim(),
      signature: optInSignature.trim(),
      consentText,
      signedDate: todayPhoenixIso,
    });
    setOptInSubmitting(false);

    if (res.ok) {
      setOptInSuccess(
        isEs
          ? `¡Autorización FERPA registrada para ${optInStudent.trim()} (${todayPhoenixIso})! El Entrenador Green ha recibido su permiso firmado.`
          : `FERPA electronic consent recorded for ${optInStudent.trim()} (${todayPhoenixIso})! Coach Green has received your signed authorization.`
      );
      setOptInStudent('');
      setOptInSquad('');
      setOptInParent('');
      setOptInPhone('');
      setOptInEmail('');
      setOptInAgreed(false);
      setOptInSignature('');
    } else {
      setOptInError(
        res.error ||
          (isEs
            ? `No se pudo enviar en este momento. Intente de nuevo o envíe un mensaje de texto al Entrenador Green (${PROGRAM_INFO.parentText}).`
            : `Could not submit right now. Please try again or text Coach Green directly at ${PROGRAM_INFO.parentText}.`)
      );
    }
  };

  const handleSubmitOptOut = async (e: React.FormEvent) => {
    e.preventDefault();
    setOptOutError(null);
    setOptOutSuccess(null);

    if (
      !optOutStudent.trim() ||
      !optOutSquad.trim() ||
      !optOutParent.trim() ||
      !optOutContact.trim()
    ) {
      setOptOutError(
        isEs
          ? 'Por favor complete el nombre del estudiante, escuadrón/grado, nombre del padre/tutor y teléfono o correo.'
          : 'Please complete the student name, squad/grade, parent/guardian name, and phone or email.'
      );
      return;
    }

    const contactTrimmed = optOutContact.trim();
    const looksLikeEmail = contactTrimmed.includes('@');

    setOptOutSubmitting(true);
    const res = await submitMediaPreferenceToCloud({
      requestType: 'OPT_OUT',
      studentName: optOutStudent.trim(),
      squadOrGrade: optOutSquad.trim(),
      parentName: optOutParent.trim(),
      parentPhone: looksLikeEmail ? '' : contactTrimmed,
      parentEmail: looksLikeEmail ? contactTrimmed : '',
      photoNotes: optOutNotes.trim(),
    });
    setOptOutSubmitting(false);

    if (res.ok) {
      setOptOutSuccess(
        isEs
          ? '¡Alerta urgente enviada! El Entrenador Green acaba de recibir un correo prioritario marcado en rojo para retirar la foto de su estudiante lo más rápido posible.'
          : "Urgent alert sent! Coach Green just received a red-flagged email to remove your student's photo as quickly as possible."
      );
      setOptOutStudent('');
      setOptOutSquad('');
      setOptOutParent('');
      setOptOutContact('');
      setOptOutNotes('');
    } else {
      setOptOutError(
        res.error ||
          (isEs
            ? `Error de conexión al enviar la alerta. Por favor envíe un mensaje de texto urgente al Entrenador Green (${PROGRAM_INFO.parentText}) para retiro inmediato.`
            : `Connection error sending alert. Please text Coach Green directly at ${PROGRAM_INFO.parentText} for immediate removal.`)
      );
    }
  };

  return (
    <section
      aria-label={
        isEs
          ? 'Control de Privacidad de Fotos y Nombres para Padres'
          : 'Parent Photo & Name Privacy Controls'
      }
      className="rounded-2xl bg-white border-2 border-slate-300 shadow-xs overflow-hidden"
    >
      {/* COMPACT HEADER + TWO SIDE-BY-SIDE PILL TABS */}
      <div className="p-4 sm:p-5 bg-slate-50/90 space-y-3.5">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-[#172554] text-amber-300 flex items-center justify-center shrink-0 mt-0.5 shadow-xs">
              <ShieldCheck className="w-5 h-5" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <h2 className="font-athletic text-lg sm:text-xl font-black text-[#172554] leading-tight">
                {isEs
                  ? 'Control de Privacidad de Fotos y Nombres para Padres'
                  : 'Parent Photo & Name Privacy Controls'}
              </h2>
              <p className="text-xs sm:text-sm text-slate-700 mt-0.5">
                {isEs
                  ? 'Autorice el nombre completo y fotos de su estudiante, o solicite retirar una foto de inmediato.'
                  : "Approve your student's full name & photos, or request immediate photo removal."}
              </p>
            </div>
          </div>

          {activeTab !== null && (
            <button
              type="button"
              onClick={() => setActiveTab(null)}
              aria-label={isEs ? 'Cerrar panel de privacidad' : 'Collapse privacy panel'}
              className="shrink-0 inline-flex items-center gap-1 min-h-[38px] px-2.5 py-1.5 rounded-lg bg-white hover:bg-slate-100 border border-slate-300 text-xs font-bold text-slate-700 transition-colors"
            >
              <ChevronUp className="w-4 h-4" aria-hidden="true" />
              <span className="hidden sm:inline">{isEs ? 'Ocultar' : 'Hide'}</span>
            </button>
          )}
        </div>

        {/* Two Clear Side-by-Side Pill Tabs */}
        <div
          role="tablist"
          aria-label={
            isEs ? 'Opciones de privacidad de fotos' : 'Photo and name privacy options'
          }
          className="grid grid-cols-1 sm:grid-cols-2 gap-2.5"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'opt_in'}
            onClick={() => toggleTab('opt_in')}
            className={`min-h-[46px] px-4 py-2.5 rounded-full text-xs sm:text-sm font-extrabold border-2 transition-all flex items-center justify-center gap-2 text-center ${
              activeTab === 'opt_in'
                ? 'bg-emerald-700 border-emerald-800 text-white shadow-sm ring-2 ring-emerald-200'
                : 'bg-emerald-50 hover:bg-emerald-100 border-emerald-400 text-emerald-950'
            }`}
          >
            <span>
              {isEs
                ? '✅ Permitir Foto y Nombre Público'
                : '✅ Allow Student Photo & Full Name'}
            </span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'opt_out'}
            onClick={() => toggleTab('opt_out')}
            className={`min-h-[46px] px-4 py-2.5 rounded-full text-xs sm:text-sm font-extrabold border-2 transition-all flex items-center justify-center gap-2 text-center ${
              activeTab === 'opt_out'
                ? 'bg-red-700 border-red-800 text-white shadow-sm ring-2 ring-red-200'
                : 'bg-red-50 hover:bg-red-100 border-red-400 text-red-950'
            }`}
          >
            <span>
              {isEs
                ? '🚨 Excluir Fotos de Mi Estudiante'
                : '🚨 Opt Out of Website Photos'}
            </span>
          </button>
        </div>
      </div>

      {/* TAB 1: ALLOW STUDENT PHOTO & FULL NAME (FERPA 34 CFR § 99.30) */}
      {activeTab === 'opt_in' && (
        <div
          role="tabpanel"
          className="p-4 sm:p-5 border-t-2 border-emerald-500 bg-emerald-50/40 space-y-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-emerald-900">
              <FileSignature className="w-5 h-5 shrink-0" aria-hidden="true" />
              <h3 className="font-athletic text-base sm:text-lg font-black">
                {isEs
                  ? 'Autorización Electrónica FERPA (34 CFR § 99.30)'
                  : 'FERPA Electronic Media Consent (34 CFR § 99.30)'}
              </h3>
            </div>
            <span className="rounded-md bg-emerald-100 border border-emerald-300 px-2.5 py-0.5 text-[11px] font-extrabold text-emerald-900 uppercase">
              {isEs ? 'Opcional · Revocable' : 'Optional · Revocable'}
            </span>
          </div>

          {optInSuccess && (
            <div
              role="status"
              className="rounded-xl bg-emerald-700 text-white p-3.5 flex items-start gap-2.5 text-sm font-bold shadow-xs"
            >
              <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5 text-emerald-200" aria-hidden="true" />
              <span>{optInSuccess}</span>
            </div>
          )}

          {optInError && (
            <div
              role="alert"
              className="rounded-xl bg-red-50 border border-red-400 text-red-900 p-3 text-xs sm:text-sm font-bold flex items-start gap-2"
            >
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-red-700" aria-hidden="true" />
              <span>{optInError}</span>
            </div>
          )}

          <form onSubmit={handleSubmitOptIn} className="space-y-3.5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="block text-xs font-extrabold uppercase tracking-wide text-slate-800">
                {isEs ? 'Nombre y Apellido del Estudiante *' : 'Student First & Last Name *'}
                <input
                  type="text"
                  required
                  value={optInStudent}
                  onChange={(e) => setOptInStudent(e.target.value)}
                  placeholder={isEs ? 'Ej. Mateo Ramírez' : 'e.g., Jordan Alvarez'}
                  className="mt-1 w-full min-h-[44px] px-3 py-2 rounded-lg bg-white border border-slate-300 text-sm font-normal text-slate-900 focus:outline-none focus:border-emerald-700"
                />
              </label>

              <label className="block text-xs font-extrabold uppercase tracking-wide text-slate-800">
                {isEs ? 'Grado y Escuadrón de Color *' : 'Grade & Color Squad *'}
                <select
                  required
                  value={optInSquad}
                  onChange={(e) => setOptInSquad(e.target.value)}
                  className="mt-1 w-full min-h-[44px] px-3 py-2 rounded-lg bg-white border border-slate-300 text-sm font-bold text-slate-900 focus:outline-none focus:border-emerald-700"
                >
                  <option value="">
                    {isEs ? '— Seleccionar Escuadrón —' : '— Select Color Squad —'}
                  </option>
                  {SQUAD_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {isEs ? opt.labelEs : opt.labelEn}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block text-xs font-extrabold uppercase tracking-wide text-slate-800">
                {isEs
                  ? 'Nombre Completo del Padre / Tutor Legal *'
                  : 'Parent / Legal Guardian Full Name *'}
                <input
                  type="text"
                  required
                  value={optInParent}
                  onChange={(e) => setOptInParent(e.target.value)}
                  placeholder={isEs ? 'Nombre completo del padre/tutor' : 'Parent or legal guardian full name'}
                  className="mt-1 w-full min-h-[44px] px-3 py-2 rounded-lg bg-white border border-slate-300 text-sm font-normal text-slate-900 focus:outline-none focus:border-emerald-700"
                />
              </label>

              <label className="block text-xs font-extrabold uppercase tracking-wide text-slate-800">
                {isEs ? 'Teléfono Celular del Padre *' : 'Parent Cell Phone *'}
                <input
                  type="tel"
                  required
                  value={optInPhone}
                  onChange={(e) => setOptInPhone(e.target.value)}
                  placeholder="602-555-0199"
                  className="mt-1 w-full min-h-[44px] px-3 py-2 rounded-lg bg-white border border-slate-300 text-sm font-normal text-slate-900 focus:outline-none focus:border-emerald-700"
                />
                <span className="block mt-1 text-[11px] font-medium normal-case text-slate-600">
                  {isEs
                    ? 'Usado por el Entrenador Green para verificar con los registros del equipo.'
                    : 'Used by Coach Green to verify against team records.'}
                </span>
              </label>

              <label className="block text-xs font-extrabold uppercase tracking-wide text-slate-800 sm:col-span-2">
                {isEs ? 'Correo Electrónico del Padre (Opcional)' : 'Parent Email (Optional)'}
                <input
                  type="email"
                  value={optInEmail}
                  onChange={(e) => setOptInEmail(e.target.value)}
                  placeholder="parent@example.com"
                  className="mt-1 w-full min-h-[44px] px-3 py-2 rounded-lg bg-white border border-slate-300 text-sm font-normal text-slate-900 focus:outline-none focus:border-emerald-700"
                />
              </label>
            </div>

            {/* Required FERPA Legal Consent Checkbox */}
            <label className="flex items-start gap-3 rounded-xl bg-white border-2 border-emerald-300 p-3.5 cursor-pointer">
              <input
                type="checkbox"
                required
                checked={optInAgreed}
                onChange={(e) => setOptInAgreed(e.target.checked)}
                className="w-5 h-5 mt-0.5 shrink-0 accent-emerald-700"
              />
              <span className="text-xs sm:text-sm text-slate-800 leading-relaxed font-medium">
                {isEs ? CONSENT_TEXT_ES : CONSENT_TEXT_EN}
              </span>
            </label>

            {/* Electronic Signature + Auto-Filled Today's Date */}
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
              <label className="block sm:col-span-8 text-xs font-extrabold uppercase tracking-wide text-slate-800">
                {isEs
                  ? 'Escriba el Nombre Completo del Padre/Tutor como Firma Digital *'
                  : 'Type Parent Full Name as Digital Signature *'}
                <input
                  type="text"
                  required
                  value={optInSignature}
                  onChange={(e) => setOptInSignature(e.target.value)}
                  placeholder={
                    isEs
                      ? 'Escriba su nombre completo como firma'
                      : 'Type Parent Full Name as Digital Signature'
                  }
                  className="mt-1 w-full min-h-[44px] px-3 py-2 rounded-lg bg-white border border-slate-300 text-sm font-semibold italic text-[#172554] focus:outline-none focus:border-emerald-700"
                />
              </label>

              <label className="block sm:col-span-4 text-xs font-extrabold uppercase tracking-wide text-slate-800">
                {isEs ? 'Fecha (Phoenix MST)' : 'Date (Phoenix MST)'}
                <input
                  type="text"
                  readOnly
                  value={todayPhoenixIso}
                  className="mt-1 w-full min-h-[44px] px-3 py-2 rounded-lg bg-slate-100 border border-slate-300 text-sm font-bold font-mono text-slate-700"
                />
              </label>
            </div>

            <button
              type="submit"
              disabled={optInSubmitting}
              className="w-full min-h-[46px] px-4 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 disabled:opacity-60 text-white font-extrabold text-sm inline-flex items-center justify-center gap-2 shadow-xs transition-colors"
            >
              <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
              {optInSubmitting
                ? isEs
                  ? 'Enviando Autorización...'
                  : 'Submitting Consent...'
                : isEs
                  ? 'Enviar Autorización de Foto y Nombre'
                  : 'Submit Photo & Full Name Authorization'}
            </button>
          </form>
        </div>
      )}

      {/* TAB 2: OPT OUT OF ANY WEBSITE PHOTOGRAPHS (IMMEDIATE RED-FLAG ALERT) */}
      {activeTab === 'opt_out' && (
        <div
          role="tabpanel"
          className="p-4 sm:p-5 border-t-2 border-red-600 bg-red-50/75 space-y-4"
        >
          <div className="rounded-xl bg-white border-2 border-red-600 p-3.5 flex items-start gap-3">
            <ShieldAlert className="w-5 h-5 text-red-700 shrink-0 mt-0.5" aria-hidden="true" />
            <div className="min-w-0">
              <h3 className="font-athletic text-base sm:text-lg font-black text-red-950">
                {isEs
                  ? 'Alerta Inmediata de Retiro de Fotos — Prioridad Alta'
                  : 'Immediate Photo Removal & Opt-Out Alert'}
              </h3>
              <p className="text-xs sm:text-sm text-slate-800 mt-0.5 leading-relaxed">
                {isEs
                  ? 'La privacidad de su familia es lo primero. Esta solicitud envía de inmediato un correo prioritario marcado en rojo al Entrenador Green para retirar cualquier foto de su estudiante y excluirlo de futuras publicaciones en mvteam.win.'
                  : "Your family's privacy comes first. Submitting this form sends an immediate red-flagged email straight to Coach Green to remove your student's photos and keep them off mvteam.win."}
              </p>
            </div>
          </div>

          {optOutSuccess && (
            <div
              role="status"
              className="rounded-xl bg-red-700 text-white p-3.5 flex items-start gap-2.5 text-sm font-bold shadow-xs"
            >
              <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5 text-amber-300" aria-hidden="true" />
              <span>{optOutSuccess}</span>
            </div>
          )}

          {optOutError && (
            <div
              role="alert"
              className="rounded-xl bg-white border-2 border-red-500 text-red-900 p-3 text-xs sm:text-sm font-bold flex items-start gap-2"
            >
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-red-700" aria-hidden="true" />
              <span>{optOutError}</span>
            </div>
          )}

          <form onSubmit={handleSubmitOptOut} className="space-y-3.5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="block text-xs font-extrabold uppercase tracking-wide text-red-950">
                {isEs
                  ? 'Nombre del Estudiante (o Número / Color) *'
                  : 'Student Name (or Jersey / Color Squad) *'}
                <input
                  type="text"
                  required
                  value={optOutStudent}
                  onChange={(e) => setOptOutStudent(e.target.value)}
                  placeholder={
                    isEs
                      ? 'Nombre del estudiante para que el entrenador verifique'
                      : 'Student name or jersey so Coach knows who to check'
                  }
                  className="mt-1 w-full min-h-[44px] px-3 py-2 rounded-lg bg-white border border-red-300 text-sm font-normal text-slate-900 focus:outline-none focus:border-red-600"
                />
              </label>

              <label className="block text-xs font-extrabold uppercase tracking-wide text-red-950">
                {isEs ? 'Escuadrón / Grado *' : 'Squad / Grade *'}
                <select
                  required
                  value={optOutSquad}
                  onChange={(e) => setOptOutSquad(e.target.value)}
                  className="mt-1 w-full min-h-[44px] px-3 py-2 rounded-lg bg-white border border-red-300 text-sm font-bold text-slate-900 focus:outline-none focus:border-red-600"
                >
                  <option value="">
                    {isEs ? '— Seleccionar Escuadrón —' : '— Select Squad / Grade —'}
                  </option>
                  {SQUAD_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {isEs ? opt.labelEs : opt.labelEn}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block text-xs font-extrabold uppercase tracking-wide text-red-950">
                {isEs ? 'Nombre del Padre / Tutor Legal *' : 'Parent / Legal Guardian Name *'}
                <input
                  type="text"
                  required
                  value={optOutParent}
                  onChange={(e) => setOptOutParent(e.target.value)}
                  placeholder={isEs ? 'Su nombre completo' : 'Your full name'}
                  className="mt-1 w-full min-h-[44px] px-3 py-2 rounded-lg bg-white border border-red-300 text-sm font-normal text-slate-900 focus:outline-none focus:border-red-600"
                />
              </label>

              <label className="block text-xs font-extrabold uppercase tracking-wide text-red-950">
                {isEs ? 'Teléfono o Correo del Padre *' : 'Parent Phone or Email *'}
                <input
                  type="text"
                  required
                  value={optOutContact}
                  onChange={(e) => setOptOutContact(e.target.value)}
                  placeholder={isEs ? '602-555-0199 o correo@ejemplo.com' : '602-555-0199 or email@example.com'}
                  className="mt-1 w-full min-h-[44px] px-3 py-2 rounded-lg bg-white border border-red-300 text-sm font-normal text-slate-900 focus:outline-none focus:border-red-600"
                />
                <span className="block mt-1 text-[11px] font-medium normal-case text-slate-700">
                  {isEs
                    ? 'Por si el Entrenador necesita confirmar cuál foto retirar.'
                    : 'In case Coach needs help identifying the right photo.'}
                </span>
              </label>

              <label className="block text-xs font-extrabold uppercase tracking-wide text-red-950 sm:col-span-2">
                {isEs
                  ? '¿Qué foto(s) deben retirarse? (Opcional)'
                  : 'Which photo(s) should be removed? (Optional)'}
                <input
                  type="text"
                  value={optOutNotes}
                  onChange={(e) => setOptOutNotes(e.target.value)}
                  placeholder={
                    isEs
                      ? "Ej. Polaroid del Escuadrón Rojo del 12/9, o 'Todas las fotos actuales y futuras'"
                      : "e.g., Red Squad polaroid from 12/9, or 'All future & current photos'"
                  }
                  className="mt-1 w-full min-h-[44px] px-3 py-2 rounded-lg bg-white border border-red-300 text-sm font-normal text-slate-900 focus:outline-none focus:border-red-600"
                />
              </label>
            </div>

            <button
              type="submit"
              disabled={optOutSubmitting}
              className="w-full min-h-[46px] px-4 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 disabled:opacity-60 text-white font-extrabold text-sm inline-flex items-center justify-center gap-2 shadow-sm transition-colors"
            >
              <Send className="w-4 h-4 shrink-0" aria-hidden="true" />
              {optOutSubmitting
                ? isEs
                  ? 'Enviando Alerta Inmediata...'
                  : 'Sending Immediate Alert...'
                : isEs
                  ? 'Enviar Alerta Inmediata de Retiro al Entrenador'
                  : 'Send Immediate Removal Alert to Coach Green'}
            </button>
          </form>
        </div>
      )}
    </section>
  );
};
