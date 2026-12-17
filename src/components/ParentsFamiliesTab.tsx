import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  Car,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  ClipboardCheck,
  Copy,
  CreditCard,
  ExternalLink,
  Languages,
  Mail,
  MapPin,
  Megaphone,
  MessageSquare,
  Printer,
  QrCode,
  ShieldAlert,
  Stethoscope,
  UserCheck,
} from 'lucide-react';
import {
  DISTRICT_VENUES,
  ParentLang,
  PROGRAM_INFO,
  ScheduleTeam,
} from '../data/programData';
import {
  buildGoogleMapsUrl,
  copyTextSafely,
  triggerPrintDocument,
} from '../utils/helpers';
import {
  loadLatestLocalParentAck,
  ParentAckRecord,
  printOrientationReceipt,
} from '../utils/parentAckSync';
import {
  buildGmailWebHref,
  buildMailtoHref,
  buildMrsArroyoFeeWaiverEmailOptions,
  buildParentSignOffReceiptEmailOptions,
  buildStaffContactEmailOptions,
} from '../utils/emailLauncher';
import { QrCodeSvg } from './QrCodeSvg';
import { ParentIntakeForm, ParentIntakePrintPayload } from './ParentIntakeForm';
import { ParentPresentationModule } from './ParentPresentationModule';
import { DirectCoachAlertForm } from './DirectCoachAlertForm';

export type ParentPriorityAnchor =
  | 'aktivate'
  | 'slides'
  | 'fee'
  | 'rules'
  | 'intake'
  | 'contacts'
  | 'alert';

interface ParentsFamiliesTabProps {
  lang: ParentLang;
  activeTeam: ScheduleTeam;
  focusSection?: ParentPriorityAnchor | null;
  focusRequestId?: number;
  onChangeLang: (next: ParentLang) => void;
  onPreparePrintIntake: (payload: ParentIntakePrintPayload) => void;
  onAlertSubmitted?: () => void;
}

const AKTIVATE_URL = 'https://www.registermyathlete.com/';
const GAME_DAY_CONCERN_URL = 'https://forms.gle/pyE3MgcANKeMc74D9';

const FANATIC_ROWS = [
  {
    letter: 'F',
    en: 'Fun — Keep middle school basketball joyful, encouraging, and student-centered.',
    es: 'Fomenta la diversión — Mantén el básquetbol escolar alegre y centrado en los estudiantes.',
  },
  {
    letter: 'A',
    en: 'Always Positive — Cheer for effort, hustle, and teamwork rather than criticizing mistakes.',
    es: 'Actitud positiva siempre — Aplaude el esfuerzo y el trabajo en equipo sin criticar errores.',
  },
  {
    letter: 'N',
    en: 'No Coaching from the Stands — Let Coaches Green & Nair give court instructions so players hear one clear voice.',
    es: 'No dirijas desde las gradas — Deja que los Entrenadores Green y Nair den las indicaciones en cancha.',
  },
  {
    letter: 'A',
    en: 'Act Respectfully — Treat referees, opposing schools, score table workers, and families with dignity.',
    es: 'Actúa con respeto — Trata con dignidad a árbitros, equipos rivales, mesa y familias.',
  },
  {
    letter: 'T',
    en: 'Team First — Celebrate every Blue Devil on the Official Roster and Team Managers / Ops Crew.',
    es: 'Todo por el equipo — Celebra a cada Blue Devil del Plantel Oficial y Equipo de Operaciones.',
  },
  {
    letter: 'I',
    en: 'Inspire Greatness — Model calm composure in close games and sportsmanship win or lose.',
    es: 'Inspira grandeza — Modela calma en juegos cerrados y deportividad al ganar o perder.',
  },
  {
    letter: 'C',
    en: 'Community Pride — Represent Monte Vista Elementary & Creighton School District with class.',
    es: 'Comunidad con orgullo — Representa a Monte Vista y al Distrito Creighton con clase.',
  },
] as const;

export const ParentsFamiliesTab: React.FC<ParentsFamiliesTabProps> = ({
  lang,
  activeTeam,
  focusSection = null,
  focusRequestId = 0,
  onChangeLang,
  onPreparePrintIntake,
  onAlertSubmitted,
}) => {
  const isEs = lang === 'es';

  const [savedAck, setSavedAck] = useState<ParentAckRecord | null>(() =>
    loadLatestLocalParentAck()
  );
  // Returning parents who already signed get a compact green banner; new parents see the 17-slide module immediately
  const [slidesExpanded, setSlidesExpanded] = useState<boolean>(() => !loadLatestLocalParentAck());
  const [showAktivateQr, setShowAktivateQr] = useState<boolean>(false);
  const [intakeExpanded, setIntakeExpanded] = useState<boolean>(true);
  const [venuesExpanded, setVenuesExpanded] = useState<boolean>(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const scrollToPriority = (anchor: ParentPriorityAnchor) => {
    const idMap: Record<ParentPriorityAnchor, string> = {
      aktivate: 'priority-1-aktivate',
      slides: 'priority-2-parent-slides',
      fee: 'priority-3-activity-fee',
      rules: 'priority-4-weekly-rules',
      intake: 'priority-5-parent-intake',
      contacts: 'priority-6-fanatic-contacts',
      alert: 'priority-direct-coach-alert',
    };
    if (anchor === 'slides') setSlidesExpanded(true);
    if (anchor === 'intake') setIntakeExpanded(true);
    window.setTimeout(() => {
      const el = document.getElementById(idMap[anchor]);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 60);
  };

  // Handle deep links / quick-action jumps from Home, Player Tools, or Alert Banner
  useEffect(() => {
    if (!focusSection) return;
    scrollToPriority(focusSection);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [focusSection, focusRequestId]);

  const handleCopy = async (id: string, text: string) => {
    const ok = await copyTextSafely(text);
    if (ok) {
      setCopiedId(id);
      window.setTimeout(() => {
        setCopiedId((prev) => (prev === id ? null : prev));
      }, 2200);
    }
  };

  return (
    <div className="space-y-6">
      {/* HEADER + GLOBAL LANGUAGE SWITCHER + 1-PAGE RULES PRINT */}
      <section className="rounded-2xl bg-gradient-to-br from-[#0B2351] via-[#172554] to-[#0f172a] border-2 border-amber-400 text-white p-5 sm:p-6 shadow-sm space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <p className="text-xs font-black uppercase tracking-wider text-amber-300">
              {isEs
                ? `${PROGRAM_INFO.schoolEs} · Centro Familiar de Elegibilidad 2026–2027`
                : `${PROGRAM_INFO.school} · Family Eligibility Hub 2026–2027`}
            </p>
            <h1 className="font-athletic text-2xl sm:text-3xl font-black text-white leading-tight">
              {isEs
                ? 'Padres y Elegibilidad (Orden de Prioridad)'
                : 'Parents & Athlete Eligibility Hub'}
            </h1>
            <p className="text-xs sm:text-sm text-blue-100 max-w-2xl leading-relaxed">
              {isEs
                ? 'Todo lo que necesita tu familia en un solo lugar, ordenado del paso más urgente para poder jugar (#1) a los contactos de apoyo (#6).'
                : 'Everything your family needs in one place—strictly ordered from #1 Most Urgent to Play down to #6 Reference & District Contacts.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <div
              role="group"
              aria-label="Language selection"
              className="inline-flex rounded-xl border border-white/25 bg-white/10 p-1"
            >
              <button
                type="button"
                aria-pressed={lang === 'en'}
                onClick={() => onChangeLang('en')}
                className={`min-h-[42px] px-3.5 py-1.5 rounded-lg text-xs font-extrabold transition-colors inline-flex items-center gap-1.5 cursor-pointer ${
                  lang === 'en'
                    ? 'bg-amber-400 text-slate-950 shadow-xs'
                    : 'text-blue-100 hover:bg-white/10'
                }`}
              >
                <Languages className="w-4 h-4" aria-hidden="true" />
                English
              </button>
              <button
                type="button"
                aria-pressed={lang === 'es'}
                onClick={() => onChangeLang('es')}
                className={`min-h-[42px] px-3.5 py-1.5 rounded-lg text-xs font-extrabold transition-colors cursor-pointer ${
                  lang === 'es'
                    ? 'bg-amber-400 text-slate-950 shadow-xs'
                    : 'text-blue-100 hover:bg-white/10'
                }`}
              >
                Español
              </button>
            </div>

            <button
              type="button"
              onClick={() => triggerPrintDocument('family-rules')}
              className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2 rounded-xl bg-white hover:bg-slate-100 text-[#172554] font-black text-xs sm:text-sm shadow-xs transition-colors cursor-pointer"
            >
              <Printer className="w-4 h-4 shrink-0" aria-hidden="true" />
              {isEs ? 'Imprimir Guía Familiar' : 'Print Family Guide'}
            </button>
          </div>
        </div>

        {/* COMPACT 4-BOX "ELIGIBILITY AT-A-GLANCE" PROGRESS TRACKER */}
        <div className="space-y-2">
          <div className="text-[11px] font-black uppercase tracking-wider text-blue-200">
            {isEs
              ? 'Resumen Rápido de Elegibilidad (Toca cualquier paso para ir directo):'
              : 'Eligibility At-A-Glance (Tap any step to jump directly):'}
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
            <button
              type="button"
              onClick={() => scrollToPriority('aktivate')}
              className="text-left rounded-xl bg-white/10 hover:bg-white/15 border border-red-400/70 p-3 transition-colors cursor-pointer"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-[10px] font-black uppercase tracking-wider text-red-200">
                  {isEs ? 'Paso 1 · Urgente' : 'Step 1 · Urgent'}
                </span>
                <span className="px-1.5 py-0.5 rounded bg-red-600 text-white text-[10px] font-black">
                  {isEs ? 'Médico' : 'Required'}
                </span>
              </div>
              <div className="font-athletic text-sm font-black text-white mt-1">
                {isEs ? '🩺 Examen Físico y Aktivate' : '🩺 Physical & Aktivate'}
              </div>
              <p className="text-[11px] text-blue-100 mt-0.5">
                {isEs ? 'Obligatorio antes de pisar cancha' : 'Required before stepping on court'}
              </p>
            </button>

            <button
              type="button"
              onClick={() => scrollToPriority('slides')}
              className={`text-left rounded-xl p-3 border transition-colors cursor-pointer ${
                savedAck
                  ? 'bg-emerald-500/20 hover:bg-emerald-500/25 border-emerald-400'
                  : 'bg-white/10 hover:bg-white/15 border-amber-400'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-[10px] font-black uppercase tracking-wider text-amber-200">
                  {isEs ? 'Paso 2 · Padres' : 'Step 2 · Parents'}
                </span>
                {savedAck ? (
                  <span className="px-1.5 py-0.5 rounded bg-emerald-500 text-slate-950 text-[10px] font-black">
                    {isEs ? '✅ Firmado' : '✅ Signed'}
                  </span>
                ) : (
                  <span className="px-1.5 py-0.5 rounded bg-amber-400 text-slate-950 text-[10px] font-black">
                    {isEs ? '2 Min' : '2 Mins'}
                  </span>
                )}
              </div>
              <div className="font-athletic text-sm font-black text-white mt-1">
                {isEs ? '📋 17 Diapositivas + Firma' : '📋 17-Slide Sign-Off'}
              </div>
              <p className="text-[11px] text-blue-100 mt-0.5">
                {savedAck
                  ? `${savedAck.studentName}`
                  : isEs
                    ? 'Orientación obligatoria CSD'
                    : 'Mandatory CSD orientation'}
              </p>
            </button>

            <button
              type="button"
              onClick={() => scrollToPriority('fee')}
              className="text-left rounded-xl bg-white/10 hover:bg-white/15 border border-white/25 p-3 transition-colors cursor-pointer"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-[10px] font-black uppercase tracking-wider text-blue-200">
                  {isEs ? 'Paso 3 · Cuota' : 'Step 3 · Fee'}
                </span>
                <span className="px-1.5 py-0.5 rounded bg-blue-500/60 text-white text-[10px] font-black tabular-nums">
                  $25
                </span>
              </div>
              <div className="font-athletic text-sm font-black text-white mt-1">
                {isEs ? '💳 Cuota Deportiva (AZ Tax)' : '💳 $25 Activity Fee'}
              </div>
              <p className="text-[11px] text-blue-100 mt-0.5">
                {isEs ? 'Oficina / Crédito Fiscal AZ' : 'Front Office / AZ Tax Credit'}
              </p>
            </button>

            <button
              type="button"
              onClick={() => scrollToPriority('rules')}
              className="text-left rounded-xl bg-white/10 hover:bg-white/15 border border-white/25 p-3 transition-colors cursor-pointer"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-[10px] font-black uppercase tracking-wider text-blue-200">
                  {isEs ? 'Paso 4 · Semanal' : 'Step 4 · Weekly'}
                </span>
                <span className="px-1.5 py-0.5 rounded bg-white/20 text-white text-[10px] font-black">
                  {isEs ? 'Jueves' : 'Thursdays'}
                </span>
              </div>
              <div className="font-athletic text-sm font-black text-white mt-1">
                {isEs ? '📚 Boleta C (70%+) y 3 Faltas' : '📚 Thu Grades & 3-Absence Rule'}
              </div>
              <p className="text-[11px] text-blue-100 mt-0.5">
                {isEs ? 'Elegibilidad académica cada semana' : 'Weekly C/70%+ & practice rule'}
              </p>
            </button>
          </div>
        </div>
      </section>

      {/* DIRECT NO-MIDDLEMAN CONCERN, ABSENCE & COACH ALERT FORM */}
      <DirectCoachAlertForm lang={lang} onAlertSubmitted={onAlertSubmitted} />

      {/* ====================================================================
          PRIORITY 1 (MOST CRITICAL): SPORTS PHYSICAL & AKTIVATE REGISTRATION
         ==================================================================== */}
      <section
        id="priority-1-aktivate"
        className="scroll-mt-24 rounded-2xl bg-white border-2 border-red-600 shadow-sm overflow-hidden"
      >
        <div className="bg-gradient-to-r from-red-700 via-red-600 to-amber-600 text-white px-5 py-3 flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-black uppercase tracking-wider inline-flex items-center gap-1.5">
            <Stethoscope className="w-4 h-4 shrink-0" aria-hidden="true" />
            {isEs
              ? 'PRIORIDAD 1 — OBLIGATORIO ANTES DE PISAR LA CANCHA (MÉDICO Y DISTRITO)'
              : 'PRIORITY 1 — REQUIRED BEFORE STEPPING ON THE COURT (MEDICAL & DISTRICT CLEARANCE)'}
          </span>
          <span className="px-2.5 py-0.5 rounded-md bg-amber-300 text-slate-950 text-[11px] font-black uppercase">
            {isEs ? 'Más Urgente' : 'Most Urgent'}
          </span>
        </div>

        <div className="p-5 sm:p-6 space-y-4">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
            <div className="space-y-2 max-w-2xl">
              <h2 className="font-athletic text-xl sm:text-2xl font-black text-[#172554]">
                {isEs
                  ? '🩺 1. Examen Físico Deportivo 2026–2027 y Registro en Aktivate'
                  : '🩺 1. 2026–2027 Sports Physical & Aktivate Registration'}
              </h2>
              <p className="text-sm sm:text-base text-slate-800 leading-relaxed">
                {isEs ? (
                  <>
                    <strong>Sin excepciones del Distrito Escolar Creighton:</strong> Cada jugador debe
                    tener un <strong>examen físico médico deportivo 2026–2027 vigente</strong> subido y
                    aprobado en el portal de <strong>Aktivate (RegisterMyAthlete.com)</strong> antes de
                    participar en prácticas o juegos.
                  </>
                ) : (
                  <>
                    <strong>Creighton School District requirement:</strong> Every student-athlete must
                    have a current <strong>2026–2027 medical sports physical</strong> uploaded and
                    marked cleared inside <strong>Aktivate (RegisterMyAthlete.com)</strong> before
                    stepping on the court for practices or games.
                  </>
                )}
              </p>
            </div>

            <div className="flex flex-col sm:flex-row lg:flex-col gap-2.5 shrink-0">
              <a
                href={AKTIVATE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[50px] px-5 py-3 rounded-xl bg-red-700 hover:bg-red-800 text-white font-black text-sm inline-flex items-center justify-center gap-2 shadow-sm transition-colors"
              >
                <span>
                  {isEs
                    ? 'Abrir Portal Aktivate (RegisterMyAthlete.com)'
                    : 'Open Aktivate Portal (RegisterMyAthlete.com)'}
                </span>
                <ExternalLink className="w-4 h-4 shrink-0" aria-hidden="true" />
              </a>

              <button
                type="button"
                onClick={() => setShowAktivateQr((v) => !v)}
                className="min-h-[44px] px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 border border-slate-300 text-[#172554] font-extrabold text-xs inline-flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <QrCode className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>
                  {showAktivateQr
                    ? isEs
                      ? 'Ocultar Código QR de Aktivate'
                      : 'Hide Aktivate QR Code'
                    : isEs
                      ? 'Mostrar Código QR Escaneable'
                      : 'Show Scannable Aktivate QR Code'}
                </span>
              </button>
            </div>
          </div>

          {showAktivateQr && (
            <div className="rounded-2xl bg-slate-50 border border-slate-200 p-4 flex flex-col sm:flex-row items-center gap-4">
              <div className="p-2.5 bg-white rounded-xl border border-slate-300 shadow-2xs shrink-0">
                <QrCodeSvg
                  value={AKTIVATE_URL}
                  size={148}
                  label={
                    isEs
                      ? 'Código QR del Portal Aktivate (RegisterMyAthlete.com)'
                      : 'Aktivate Portal QR Code (RegisterMyAthlete.com)'
                  }
                />
              </div>
              <div className="space-y-1 text-center sm:text-left">
                <p className="font-athletic text-base font-black text-[#172554]">
                  {isEs
                    ? 'Escanea con la cámara de tu teléfono para abrir Aktivate'
                    : 'Scan with your phone camera to open Aktivate'}
                </p>
                <p className="text-xs text-slate-600">
                  {isEs
                    ? 'Selecciona Monte Vista Elementary School → Boys Basketball 2026–2027 y sube las páginas firmadas del examen físico.'
                    : 'Select Monte Vista Elementary School → Boys Basketball 2026–2027 and upload all signed physical pages.'}
                </p>
                <p className="text-xs font-mono font-bold text-blue-800">{AKTIVATE_URL}</p>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* ====================================================================
          PRIORITY 2 (REQUIRED PARENT OBLIGATION): 17-SLIDE PRESENTATION & SIGN-OFF
         ==================================================================== */}
      <section
        id="priority-2-parent-slides"
        className="scroll-mt-24 rounded-2xl bg-white border-2 border-[#1e3a8a] shadow-sm overflow-hidden"
      >
        <div className="bg-gradient-to-r from-[#0B2351] via-[#172554] to-[#1e3a8a] text-white px-5 py-3 flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-black uppercase tracking-wider text-amber-300 inline-flex items-center gap-1.5">
            <ClipboardCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
            {isEs
              ? 'PRIORIDAD 2 — ORIENTACIÓN OBLIGATORIA CSD PARA PADRES (TOMA 2 MINUTOS)'
              : 'PRIORITY 2 — MANDATORY CREIGHTON SCHOOL DISTRICT PARENT ORIENTATION (TAKES 2 MINUTES)'}
          </span>
          {savedAck ? (
            <span className="px-2.5 py-0.5 rounded-md bg-emerald-400 text-slate-950 text-[11px] font-black uppercase inline-flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
              {isEs ? 'Completado en este dispositivo' : 'Completed on This Device'}
            </span>
          ) : (
            <span className="px-2.5 py-0.5 rounded-md bg-amber-400 text-slate-950 text-[11px] font-black uppercase">
              {isEs ? 'Firma Digital Requerida' : 'Digital Sign-Off Required'}
            </span>
          )}
        </div>

        <div className="p-5 sm:p-6 space-y-4">
          <div className="space-y-1">
            <h2 className="font-athletic text-xl sm:text-2xl font-black text-[#172554]">
              {isEs
                ? '📋 2. Presentación Obligatoria de Deportes de Invierno (17 Diapositivas) y Firma Digital'
                : '📋 2. Required 17-Slide Winter Sports Presentation & Digital Sign-Off'}
            </h2>
            <p className="text-xs sm:text-sm text-slate-700">
              {isEs
                ? 'Revisa las 17 diapositivas oficiales del Distrito Creighton y completa las 5 casillas de confirmación + firma digital. Se sincroniza al instante con los Entrenadores Green y Nair.'
                : 'Review all 17 official Creighton School District orientation slides and complete the 5 policy checkboxes + digital signature. Syncs instantly to Coaches Green & Nair.'}
            </p>
          </div>

          {/* RETURNING PARENT COMPACT GREEN BANNER WHEN ALREADY SIGNED ON THIS DEVICE */}
          {savedAck && (
            <div className="rounded-2xl bg-emerald-50 border-2 border-emerald-500 p-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
              <div className="flex items-start gap-3">
                <CheckCircle2
                  className="w-6 h-6 text-emerald-700 shrink-0 mt-0.5"
                  aria-hidden="true"
                />
                <div className="space-y-0.5">
                  <p className="font-athletic text-base font-black text-emerald-950">
                    {isEs
                      ? '✅ Completado — Ver Comprobante o Enviar por Otro Alumno'
                      : '✅ Completed — View Receipt or Submit for Another Student'}
                  </p>
                  <p className="text-xs font-semibold text-emerald-900">
                    {savedAck.studentName} · {savedAck.parentGuardian} ·{' '}
                    <span className="font-mono font-black">{savedAck.verificationCode}</span> ·{' '}
                    {savedAck.signedTimestampMst}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <a
                  href={buildMailtoHref(buildParentSignOffReceiptEmailOptions(savedAck))}
                  target="_top"
                  className="min-h-[42px] px-3.5 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-black text-xs inline-flex items-center gap-1.5 transition-colors"
                >
                  <Mail className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{isEs ? 'Enviar Comprobante por Correo' : 'Email Signed Receipt'}</span>
                </a>
                <a
                  href={buildGmailWebHref(buildParentSignOffReceiptEmailOptions(savedAck))}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[42px] px-3 py-2 rounded-xl bg-white hover:bg-emerald-100 border border-emerald-400 text-emerald-950 font-black text-xs inline-flex items-center gap-1 transition-colors"
                >
                  <span>Gmail Web</span>
                  <ExternalLink className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                </a>
                <button
                  type="button"
                  onClick={() => printOrientationReceipt(savedAck, lang)}
                  className="min-h-[42px] px-3.5 py-2 rounded-xl bg-white hover:bg-emerald-100 border border-emerald-400 text-emerald-950 font-black text-xs inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Printer className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{isEs ? 'Imprimir Comprobante' : 'Print Receipt'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setSlidesExpanded((v) => !v)}
                  className="min-h-[42px] px-3.5 py-2 rounded-xl bg-[#172554] hover:bg-[#1e3a8a] text-amber-300 font-black text-xs inline-flex items-center gap-1.5 cursor-pointer"
                >
                  {slidesExpanded ? (
                    <>
                      <ChevronUp className="w-4 h-4" />
                      <span>{isEs ? 'Contraer Diapositivas' : 'Collapse Slides'}</span>
                    </>
                  ) : (
                    <>
                      <ChevronDown className="w-4 h-4" />
                      <span>
                        {isEs
                          ? 'Ver Diapositivas / Otro Alumno'
                          : 'Open Slides / Another Student'}
                      </span>
                    </>
                  )}
                </button>
              </div>
            </div>
          )}

          {/* FULL 17-SLIDE INTERACTIVE VIEWER + GATED SIGN-OFF MODULE */}
          {slidesExpanded && (
            <div className="pt-1">
              <ParentPresentationModule
                lang={lang}
                onAckSubmitted={(record) => {
                  setSavedAck(record);
                  onAlertSubmitted?.();
                }}
              />
            </div>
          )}
        </div>
      </section>

      {/* ====================================================================
          PRIORITY 3 (REQUIRED ACTIVITY FEE / WAIVER): $25 SPORTS ACTIVITY FEE
         ==================================================================== */}
      <section
        id="priority-3-activity-fee"
        className="scroll-mt-24 rounded-2xl bg-white border-2 border-amber-400 shadow-sm overflow-hidden"
      >
        <div className="bg-amber-100 border-b border-amber-300 px-5 py-2.5 flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-black uppercase tracking-wider text-amber-950 inline-flex items-center gap-1.5">
            <CreditCard className="w-4 h-4 text-amber-800 shrink-0" aria-hidden="true" />
            {isEs
              ? 'PRIORIDAD 3 — CUOTA DEPORTIVA REQUERIDA / CRÉDITO FISCAL DE ARIZONA'
              : 'PRIORITY 3 — REQUIRED ACTIVITY FEE / ARIZONA TAX CREDIT WAIVER'}
          </span>
          <span className="px-2.5 py-0.5 rounded-md bg-[#172554] text-amber-300 text-[11px] font-black tabular-nums">
            $25 · $50 Indiv. Cap · $200 Family Cap
          </span>
        </div>

        <div className="p-5 sm:p-6 grid grid-cols-1 lg:grid-cols-3 gap-4 items-center">
          <div className="lg:col-span-2 space-y-2">
            <h2 className="font-athletic text-xl sm:text-2xl font-black text-[#172554]">
              {isEs
                ? '💳 3. Cuota Deportiva de $25 (Crédito Fiscal de Arizona)'
                : '💳 3. $25 Sports Activity Fee (Arizona Tax Credit)'}
            </h2>
            <p className="text-sm text-slate-800 leading-relaxed">
              {isEs ? (
                <>
                  El Distrito Escolar Creighton requiere una <strong>cuota de actividad de $25</strong>{' '}
                  por deporte (límite anual de <strong>$50 por estudiante</strong> o{' '}
                  <strong>$200 por familia</strong>). Se paga directamente en la{' '}
                  <strong>Oficina Principal de Monte Vista</strong> usando el{' '}
                  <strong>Formulario de Crédito Fiscal de Arizona (deducible de impuestos)</strong>.
                </>
              ) : (
                <>
                  Creighton School District requires a <strong>$25 sports activity fee</strong> per
                  sport (capped at <strong>$50 per individual student</strong> or{' '}
                  <strong>$200 per family</strong> per year). Pay directly in the{' '}
                  <strong>Monte Vista Front Office</strong> using the{' '}
                  <strong>tax-deductible Arizona Tax Credit Form</strong>.
                </>
              )}
            </p>
          </div>

          <div className="rounded-xl bg-blue-50 border border-blue-200 p-4 space-y-2">
            <p className="text-xs font-black uppercase tracking-wider text-[#172554]">
              {isEs ? '¿Necesitas Apoyo Confidencial?' : 'Confidential Hardship Support'}
            </p>
            <p className="text-xs text-slate-700 leading-relaxed">
              {isEs
                ? 'Ningún estudiante se queda fuera por motivos económicos. Contacta de forma confidencial a la Subdirectora Sra. Arroyo:'
                : 'No Blue Devil is ever turned away for financial need. Contact Assistant Principal Mrs. Arroyo confidentially:'}
            </p>
            <div className="flex flex-col gap-2">
              <a
                href={buildMailtoHref(buildMrsArroyoFeeWaiverEmailOptions(lang))}
                target="_top"
                className="w-full min-h-[44px] px-3 py-2 rounded-xl bg-[#172554] hover:bg-[#1e3a8a] text-white font-extrabold text-xs inline-flex items-center justify-center gap-1.5 transition-colors"
              >
                <Mail className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>
                  {isEs ? 'Enviar Correo a Sra. Arroyo' : 'Email Mrs. Arroyo (Fee Waiver)'}
                </span>
              </a>
              <a
                href={buildGmailWebHref(buildMrsArroyoFeeWaiverEmailOptions(lang))}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full min-h-[36px] px-3 py-1.5 rounded-xl bg-white hover:bg-blue-100 border border-blue-300 text-[#172554] font-bold text-[11px] inline-flex items-center justify-center gap-1.5 transition-colors"
              >
                <span>
                  {isEs ? 'Abrir en Gmail Web (karroyo@creightonschools.org)' : 'Open in Gmail Web (karroyo@creightonschools.org)'}
                </span>
                <ExternalLink className="w-3 h-3 shrink-0" aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* ====================================================================
          PRIORITY 4 (WEEKLY GAME ELIGIBILITY): THURSDAY GRADES & 3-PRACTICE RULE
         ==================================================================== */}
      <section
        id="priority-4-weekly-rules"
        className="scroll-mt-24 rounded-2xl bg-white border-2 border-slate-300 shadow-sm overflow-hidden"
      >
        <div className="bg-slate-100 border-b border-slate-200 px-5 py-2.5 flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-black uppercase tracking-wider text-[#172554] inline-flex items-center gap-1.5">
            <BookOpen className="w-4 h-4 text-[#1e3a8a] shrink-0" aria-hidden="true" />
            {isEs
              ? 'PRIORIDAD 4 — ELEGIBILIDAD SEMANAL PARA PARTIDOS'
              : 'PRIORITY 4 — WEEKLY GAME ELIGIBILITY & ATTENDANCE STANDARDS'}
          </span>
          <button
            type="button"
            onClick={() => triggerPrintDocument('eligibility')}
            className="text-xs font-black text-[#1e3a8a] hover:underline inline-flex items-center gap-1 cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" aria-hidden="true" />
            {isEs ? 'Imprimir Boleta Semanal' : 'Print Blank Grade Check'}
          </button>
        </div>

        <div className="p-5 sm:p-6 space-y-4">
          <h2 className="font-athletic text-xl sm:text-2xl font-black text-[#172554]">
            {isEs
              ? '📚 4. Revisión Semanal de Calificaciones (Jueves) y Regla de 3 Faltas'
              : '📚 4. Weekly Thursday Grade Checks & 3-Practice Attendance Rule'}
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Academic & Behavior Eligibility */}
            <article className="rounded-2xl bg-blue-50/70 border-2 border-[#1e3a8a] p-5 space-y-2.5">
              <div className="flex items-center gap-2 text-[#172554]">
                <UserCheck className="w-5 h-5 text-[#1e3a8a] shrink-0" aria-hidden="true" />
                <h3 className="font-athletic text-lg font-black">
                  {isEs ? '1) Elegibilidad Académica y de Conducta' : '1) Academic & Behavior Eligibility'}
                </h3>
              </div>
              <p className="text-sm text-slate-800 leading-relaxed">
                {isEs ? (
                  <>
                    Las boletas semanales de calificaciones se entregan{' '}
                    <strong>todos los jueves en la práctica</strong> (Salón C105). Los jugadores
                    deben mantener <strong>C (70%) o más en TODAS sus clases</strong> y conducta
                    respetuosa en el salón—sin carreras de último minuto en semana de juego. Si{' '}
                    <strong>cualquier maestro</strong> marca al alumno como{' '}
                    <strong>NO ELEGIBLE</strong> por calificaciones o conducta,{' '}
                    <strong>no jugará</strong>.
                  </>
                ) : (
                  <>
                    Weekly Grade Checks are due <strong>every Thursday at practice</strong> (Room
                    C105). Athletes must maintain a <strong>C (70%) or higher in ALL classes</strong>{' '}
                    and respectful classroom behavior—no last-minute game-week scrambling. If{' '}
                    <strong>ANY teacher</strong> marks a student <strong>INELIGIBLE</strong> for
                    academics or behavior, that student <strong>will not play</strong>.
                  </>
                )}
              </p>
            </article>

            {/* Attendance & Pick-Up Safety */}
            <article className="rounded-2xl bg-amber-50/70 border-2 border-amber-500 p-5 space-y-2.5">
              <div className="flex items-center gap-2 text-amber-950">
                <AlertTriangle className="w-5 h-5 text-amber-700 shrink-0" aria-hidden="true" />
                <h3 className="font-athletic text-lg font-black">
                  {isEs ? '2) Asistencia y Seguridad al Salir' : '2) Attendance & Sign-Out Safety'}
                </h3>
              </div>
              <p className="text-sm text-slate-900 leading-relaxed">
                {isEs ? (
                  <>
                    Las prácticas son <strong>lun/mar/jue/vie de 3:00–4:00 PM</strong> (sin
                    miércoles; revisa la alerta en Inicio para días de medio horario). Máximo{' '}
                    <strong>3 faltas injustificadas</strong> antes de baja del equipo.{' '}
                    <strong>Se requiere avisar al entrenador por adelantado</strong> para ausencias
                    justificadas, y <strong>solo un entrenador puede autorizar y firmar la salida</strong>{' '}
                    de un jugador con su padre o tutor.
                  </>
                ) : (
                  <>
                    Practices run <strong>Mon/Tue/Thu/Fri 3:00–4:00 PM</strong> (no Wednesdays;
                    check the Home alert banner for half-days). Max{' '}
                    <strong>3 unexcused missed practices</strong> before dismissal.{' '}
                    <strong>Advance coach communication is required</strong> for excused absences,
                    and <strong>only a coach can sign out / authorize a player to leave</strong>{' '}
                    with a parent or guardian.
                  </>
                )}
              </p>
            </article>
          </div>
        </div>
      </section>

      {/* ====================================================================
          PRIORITY 5 (COACH COMMUNICATION & PICK-UP SAFETY): PARENT INTAKE FORM
         ==================================================================== */}
      <section
        id="priority-5-parent-intake"
        className="scroll-mt-24 rounded-2xl bg-white border-2 border-slate-300 shadow-sm overflow-hidden"
      >
        <button
          type="button"
          onClick={() => setIntakeExpanded((v) => !v)}
          aria-expanded={intakeExpanded}
          className="w-full bg-slate-100 hover:bg-slate-200/70 border-b border-slate-200 px-5 py-4 flex items-center justify-between gap-3 text-left transition-colors cursor-pointer"
        >
          <div className="space-y-1 min-w-0">
            <span className="text-xs font-black uppercase tracking-wider text-[#1e3a8a] inline-flex items-center gap-1.5">
              <Car className="w-4 h-4 shrink-0" aria-hidden="true" />
              {isEs
                ? 'PRIORIDAD 5 — COMUNICACIÓN CON ENTRENADORES Y SEGURIDAD AL SALIR'
                : 'PRIORITY 5 — COACH COMMUNICATION & PICK-UP SAFETY'}
            </span>
            <h2 className="font-athletic text-xl sm:text-2xl font-black text-[#172554]">
              {isEs
                ? '🚗 5. Plan de Salida, Contacto de Emergencia y Ficha Médica'
                : '🚗 5. Player Dismissal Plan, Emergency Contact & Medical Intake Form'}
            </h2>
            <p className="text-xs text-slate-600">
              {isEs
                ? 'Camión escolar 4:00 PM / Recogida en auto / Caminante, inhalador/alergias y motivación del jugador (incluye impresión en 1 página).'
                : '4:00 PM Activity Bus / Car Pick-Up / Walker plan, inhaler/medical notes & player motivation (includes 1-page printable copy).'}
            </p>
          </div>
          <span className="p-2 rounded-xl bg-white border border-slate-300 text-[#172554] shrink-0">
            {intakeExpanded ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
          </span>
        </button>

        {intakeExpanded && (
          <div className="p-4 sm:p-6 bg-slate-50/50">
            <ParentIntakeForm
              lang={lang}
              activeTeam={activeTeam}
              onPreparePrintIntake={onPreparePrintIntake}
              onAlertSubmitted={onAlertSubmitted}
            />
          </div>
        )}
      </section>

      {/* ====================================================================
          PRIORITY 6 (GAME-DAY CONDUCT & DISTRICT CONTACTS): FANATIC + CONTACTS + MAPS
         ==================================================================== */}
      <section
        id="priority-6-fanatic-contacts"
        className="scroll-mt-24 rounded-2xl bg-white border-2 border-slate-300 shadow-sm overflow-hidden"
      >
        <div className="bg-slate-100 border-b border-slate-200 px-5 py-2.5">
          <span className="text-xs font-black uppercase tracking-wider text-[#172554] inline-flex items-center gap-1.5">
            <Megaphone className="w-4 h-4 text-[#1e3a8a] shrink-0" aria-hidden="true" />
            {isEs
              ? 'PRIORIDAD 6 — CONDUCTA EN PARTIDOS, CONTACTOS Y MAPAS DE GIMNASIOS'
              : 'PRIORITY 6 — GAME-DAY CONDUCT, DISTRICT CONTACTS & GYM MAPS'}
          </span>
        </div>

        <div className="p-5 sm:p-6 space-y-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div>
              <h2 className="font-athletic text-xl sm:text-2xl font-black text-[#172554]">
                {isEs
                  ? '📣 6. Código de Espectadores "FANATIC", Reporte de Partido y Contactos'
                  : '📣 6. "FANATIC" Spectator Code, Game Day Concern Form & Contacts'}
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
                {isEs
                  ? 'Creighton School District espera respeto ejemplar de familias y porras en cada gimnasio.'
                  : 'Creighton School District expects exemplary sportsmanship from families and fans at every gym.'}
              </p>
            </div>

            <a
              href={GAME_DAY_CONCERN_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[46px] px-4 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs sm:text-sm inline-flex items-center justify-center gap-2 shadow-xs transition-colors shrink-0"
            >
              <ShieldAlert className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>
                {isEs ? 'Formulario CSD de Inquietudes en Juegos' : 'CSD Game Day Concern Form'}
              </span>
              <ExternalLink className="w-4 h-4 shrink-0" aria-hidden="true" />
            </a>
          </div>

          {/* FANATIC ACRONYM GRID */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
            {FANATIC_ROWS.map((row, idx) => (
              <div
                key={`${row.letter}-${idx}`}
                className="rounded-xl bg-slate-50 border border-slate-200 p-3 flex items-start gap-3"
              >
                <span className="w-8 h-8 rounded-lg bg-[#172554] text-amber-300 font-athletic text-lg font-black flex items-center justify-center shrink-0">
                  {row.letter}
                </span>
                <p className="text-xs sm:text-sm text-slate-800 font-semibold leading-snug pt-0.5">
                  {isEs ? row.es : row.en}
                </p>
              </div>
            ))}
          </div>

          {/* 1-TAP DISTRICT & COACHING CONTACTS */}
          <div className="rounded-2xl bg-[#172554] text-white p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-athletic text-lg font-black text-white">
                {isEs
                  ? 'Contactos Oficiales de Monte Vista y Distrito Creighton'
                  : 'Official Monte Vista & Creighton District Contacts'}
              </h3>
              <a
                href={`sms:${PROGRAM_INFO.parentTextSms}`}
                className="min-h-[40px] px-3.5 py-1.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs inline-flex items-center gap-1.5 transition-colors"
              >
                <MessageSquare className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>
                  {isEs
                    ? `Texto Coach Green: ${PROGRAM_INFO.parentText}`
                    : `Text Coach Green: ${PROGRAM_INFO.parentText}`}
                </span>
              </a>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {[
                {
                  name: 'Mr. Cameron Green',
                  role: isEs ? 'Co-Entrenador Varonil · Salón C105' : 'Boys Co-Coach · Room C105',
                  email: 'cjgreen@creightonschools.org',
                },
                {
                  name: 'Mr. Dhruv Nair',
                  role: isEs ? 'Co-Entrenador Varonil' : 'Boys Co-Coach',
                  email: 'dnair@creightonschools.org',
                },
                {
                  name: 'Ms. Savana Hoover',
                  role: isEs ? 'Entrenadora de Básquetbol Femenil' : 'Girls Basketball Coach',
                  email: 'shoover@creightonschools.org',
                },
                {
                  name: 'Mrs. Arroyo',
                  role: isEs
                    ? 'Subdirectora · Apoyo Confidencial de Cuotas'
                    : 'Assistant Principal · Confidential Fee Waivers',
                  email: 'karroyo@creightonschools.org',
                },
              ].map((person) => {
                const emailOpts = buildStaffContactEmailOptions(person.email, lang);
                return (
                  <div
                    key={person.email}
                    className="rounded-xl bg-white/10 border border-white/15 p-3.5 flex flex-col justify-between gap-2.5"
                  >
                    <div className="min-w-0">
                      <p className="font-extrabold text-sm text-white truncate">{person.name}</p>
                      <p className="text-[11px] font-semibold text-amber-200 truncate">
                        {person.role}
                      </p>
                      <p className="text-xs text-blue-100 truncate mt-0.5">{person.email}</p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <a
                        href={buildMailtoHref(emailOpts)}
                        target="_top"
                        className="flex-1 min-h-[38px] px-3 py-1.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs inline-flex items-center justify-center gap-1.5 transition-colors"
                      >
                        <Mail className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        <span>{isEs ? 'Enviar Correo' : 'Email App'}</span>
                      </a>
                      <a
                        href={buildGmailWebHref(emailOpts)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="min-h-[38px] px-3 py-1.5 rounded-lg bg-white/15 hover:bg-white/25 border border-white/25 text-white font-bold text-xs inline-flex items-center justify-center gap-1 transition-colors"
                      >
                        <span>Gmail Web</span>
                        <ExternalLink className="w-3 h-3 shrink-0" aria-hidden="true" />
                      </a>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* COLLAPSIBLE GYM MAPS & ADDRESSES DIRECTORY */}
          <div className="rounded-2xl border border-slate-200 bg-slate-50 overflow-hidden">
            <button
              type="button"
              onClick={() => setVenuesExpanded((v) => !v)}
              aria-expanded={venuesExpanded}
              className="w-full px-4 py-3.5 flex items-center justify-between gap-3 text-left hover:bg-slate-100 transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-[#1e3a8a] shrink-0" aria-hidden="true" />
                <span className="font-athletic text-base font-black text-[#172554]">
                  {isEs
                    ? 'Direcciones y Mapas de Gimnasios CSD (Google Maps)'
                    : 'CSD Gym Maps & Venue Addresses Directory'}
                </span>
              </div>
              {venuesExpanded ? (
                <ChevronUp className="w-4 h-4 text-slate-600 shrink-0" />
              ) : (
                <ChevronDown className="w-4 h-4 text-slate-600 shrink-0" />
              )}
            </button>

            {venuesExpanded && (
              <div className="border-t border-slate-200 p-4 grid grid-cols-1 md:grid-cols-2 gap-3 bg-white">
                {DISTRICT_VENUES.map((venue) => {
                  const role = isEs ? venue.roleEs : venue.roleEn;
                  const gateTip = isEs ? venue.gateTipEs : venue.gateTipEn;
                  return (
                    <div
                      key={venue.id}
                      className="rounded-xl bg-slate-50 border border-slate-200 p-3.5 flex flex-col justify-between gap-2.5"
                    >
                      <div>
                        <h4 className="font-athletic text-base font-black text-[#172554]">
                          {venue.name}
                        </h4>
                        <p className="text-xs font-semibold text-slate-600">{role}</p>
                        <p className="text-xs text-slate-900 mt-1 flex items-start gap-1.5">
                          <MapPin
                            className="w-3.5 h-3.5 text-[#1e3a8a] shrink-0 mt-0.5"
                            aria-hidden="true"
                          />
                          <span>{venue.address}</span>
                        </p>
                        {gateTip && (
                          <p className="mt-1.5 rounded-lg bg-amber-50 border border-amber-200 px-2.5 py-1.5 text-xs font-semibold text-amber-950">
                            {gateTip}
                          </p>
                        )}
                      </div>
                      <div className="flex gap-2">
                        <a
                          href={buildGoogleMapsUrl(venue.address)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex-1 inline-flex items-center justify-center gap-1 min-h-[38px] px-2.5 py-1.5 rounded-lg bg-[#1e3a8a] hover:bg-[#172554] text-white font-bold text-xs transition-colors"
                        >
                          <ExternalLink className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                          {isEs ? 'Google Maps' : 'Google Maps'}
                        </a>
                        <button
                          type="button"
                          onClick={() => handleCopy(venue.id, venue.address)}
                          className="flex-1 inline-flex items-center justify-center gap-1 min-h-[38px] px-2.5 py-1.5 rounded-lg bg-white hover:bg-slate-100 text-slate-900 border border-slate-300 font-semibold text-xs transition-colors cursor-pointer"
                        >
                          {copiedId === venue.id ? (
                            <>
                              <Check className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                              {isEs ? '¡Copiado!' : 'Copied!'}
                            </>
                          ) : (
                            <>
                              <Copy className="w-3.5 h-3.5 shrink-0" />
                              {isEs ? 'Copiar' : 'Copy'}
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
};
