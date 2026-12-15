import React, { useEffect, useState } from 'react';
import { CalendarPlus, Check, ClipboardCheck, Globe } from 'lucide-react';
import { LiveAnnouncement, ParentLang, PROGRAM_INFO } from '../data/programData';
import { copyTextSafely, getPhoenixNow } from '../utils/helpers';
import { downloadMeetingIcsFile, isRunningInsideIframe } from '../utils/calendar';

/**
 * Tuesday, December 15, 2026 at 5:30 PM MST (UTC-07:00) auto-expiration timestamp.
 * Automatically stops showing the meeting takeover right after the 4:15 PM meeting concludes.
 */
const MEETING_AUTO_EXPIRE_MS = new Date('2026-12-15T17:30:00-07:00').getTime();

export function isMandatoryMeetingWindowActive(nowMs: number = Date.now()): boolean {
  return nowMs < MEETING_AUTO_EXPIRE_MS;
}

interface MandatoryMeetingAlertProps {
  lang: ParentLang;
  onToggleLang: () => void;
  onAcknowledge: () => void;
  onOpenParentForm?: () => void;
  /** Optional Coach-published live full-screen urgent takeover (reuses the same flashy alert shell) */
  liveUrgentAnnouncement?: LiveAnnouncement | null;
}

export const MandatoryMeetingAlert: React.FC<MandatoryMeetingAlertProps> = ({
  lang,
  onToggleLang,
  onAcknowledge,
  onOpenParentForm,
  liveUrgentAnnouncement = null,
}) => {
  const [isClosing, setIsClosing] = useState(false);
  const [calFeedback, setCalFeedback] = useState<'saved' | 'copied' | null>(null);
  const isEs = lang === 'es';

  const phoenix = getPhoenixNow();
  const isMeetingToday = phoenix.isoDate === '2026-12-15';
  const isLiveBroadcastMode = Boolean(liveUrgentAnnouncement);

  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, []);

  const triggerClose = (afterClose: () => void) => {
    if (isClosing) return;
    setIsClosing(true);
    window.setTimeout(() => {
      afterClose();
    }, 300);
  };

  const handleAddToCalendar = async () => {
    const insideIframe = isRunningInsideIframe();
    if (!insideIframe && downloadMeetingIcsFile(lang)) {
      setCalFeedback('saved');
      window.setTimeout(() => setCalFeedback(null), 3000);
      return;
    }
    const summaryText = isEs
      ? 'JUNTA OBLIGATORIA DE PADRES — Básquetbol Monte Vista Blue Devils | Martes 15 de Diciembre, 4:15 PM | Biblioteca de la Escuela (3501 E. Osborn Rd., Phoenix, AZ 85018)'
      : 'MANDATORY PARENT MEETING — Monte Vista Blue Devils Basketball | Tuesday, December 15th, 4:15 PM | School Library (3501 E. Osborn Rd., Phoenix, AZ 85018)';
    await copyTextSafely(summaryText);
    setCalFeedback('copied');
    window.setTimeout(() => setCalFeedback(null), 3000);
  };

  const whenTextEn = isMeetingToday
    ? 'TODAY — Tuesday, December 15th'
    : 'Tomorrow — Tuesday, December 15th';
  const whenTextEs = isMeetingToday
    ? 'HOY — Martes 15 de Diciembre'
    : 'Mañana — Martes 15 de Diciembre';

  const liveMessageText = liveUrgentAnnouncement
    ? isEs
      ? liveUrgentAnnouncement.textEs || liveUrgentAnnouncement.textEn
      : liveUrgentAnnouncement.textEn
    : '';

  return (
    <div
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="mandatory-meeting-headline"
      aria-describedby="mandatory-meeting-requirement"
      className={`no-print fixed inset-0 z-50 bg-slate-950/90 backdrop-blur-md flex items-center justify-center p-3 sm:p-5 overflow-y-auto transition-opacity duration-300 ${
        isClosing ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
    >
      <div
        className={`relative max-w-xl w-[92%] mx-auto my-auto rounded-2xl bg-slate-900 border-4 border-amber-400 shadow-[0_0_40px_rgba(251,191,36,0.55)] overflow-hidden transition-all duration-300 ${
          isClosing ? 'scale-95 opacity-0' : 'scale-100 opacity-100'
        }`}
      >
        {/* Top Flashing Urgent Header Bar */}
        <div className="bg-gradient-to-r from-red-600 via-amber-500 to-red-600 animate-pulse px-4 py-3 text-center border-b-2 border-amber-300/80">
          <p className="font-athletic text-sm sm:text-base font-black uppercase tracking-wider text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.85)]">
            {isEs ? '🚨 ANUNCIO URGENTE DEL EQUIPO 🚨' : '🚨 URGENT TEAM ANNOUNCEMENT 🚨'}
          </p>
        </div>

        {/* Card Body */}
        <div className="p-5 sm:p-7 text-white">
          {/* School Label + Quick Bilingual Switch */}
          <div className="flex items-center justify-between gap-2 mb-4">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-10 h-11 rounded-xl bg-white border-2 border-amber-400 p-1 shrink-0 flex items-center justify-center shadow-sm">
                <img
                  src={PROGRAM_INFO.mascotLogoUrl}
                  alt="Monte Vista Blue Devils mascot"
                  className="w-full h-full object-contain"
                />
              </div>
              <div className="min-w-0">
                <p className="text-[11px] font-black uppercase tracking-widest text-amber-300 truncate">
                  {isEs ? 'Básquetbol Monte Vista Blue Devils' : 'Monte Vista Blue Devils Basketball'}
                </p>
                <p className="text-xs font-bold text-slate-300 truncate">
                  {isLiveBroadcastMode
                    ? isEs
                      ? 'Alerta en Vivo del Entrenador'
                      : 'Live Coach Urgent Broadcast'
                    : isEs
                      ? 'Aviso Obligatorio · Varonil y Femenil'
                      : 'Required Notice · Boys & Girls Program'}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onToggleLang}
              aria-label={isEs ? 'Switch to English' : 'Cambiar a Español'}
              className="shrink-0 inline-flex items-center gap-1.5 min-h-[40px] px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-amber-400/60 text-xs font-extrabold text-amber-300 transition-colors"
            >
              <Globe className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>{isEs ? 'EN' : 'Español'}</span>
            </button>
          </div>

          {isLiveBroadcastMode ? (
            /* COACH-PUBLISHED LIVE FULL-SCREEN URGENT ALERT MODE */
            <>
              <div className="text-center space-y-1">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-red-600/25 border border-red-400/70 text-xs font-black uppercase tracking-widest text-amber-300">
                  ⚠️ {isEs ? 'ACTUALIZACIÓN URGENTE' : 'URGENT COACH UPDATE'} ⚠️
                </span>
                <h1
                  id="mandatory-meeting-headline"
                  className="font-athletic text-2xl sm:text-3xl font-black uppercase tracking-tight text-white leading-tight pt-1"
                >
                  {isEs ? (
                    <>
                      AVISO <span className="text-amber-400">IMPORTANTE</span> PARA FAMILIAS
                    </>
                  ) : (
                    <>
                      IMPORTANT <span className="text-amber-400">TEAM ALERT</span>
                    </>
                  )}
                </h1>
              </div>

              <div
                id="mandatory-meeting-requirement"
                className="bg-red-950/80 border-2 border-red-500/90 rounded-xl p-4 sm:p-5 my-5 text-white font-bold text-lg sm:text-xl leading-relaxed text-center shadow-inner"
              >
                {liveMessageText}
              </div>
            </>
          ) : (
            /* TUESDAY DEC 15 MANDATORY PARENT MEETING TAKEOVER MODE */
            <>
              {/* Main Headline */}
              <div className="text-center space-y-1">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-red-600/25 border border-red-400/70 text-xs font-black uppercase tracking-widest text-amber-300">
                  ⚠️{' '}
                  {isMeetingToday
                    ? isEs
                      ? 'HOY A LAS 4:15 PM · ASISTENCIA OBLIGATORIA'
                      : 'TODAY AT 4:15 PM · ACTION REQUIRED'
                    : isEs
                      ? 'ASISTENCIA OBLIGATORIA'
                      : 'ACTION REQUIRED'}{' '}
                  ⚠️
                </span>
                <h1
                  id="mandatory-meeting-headline"
                  className="font-athletic text-2xl sm:text-4xl font-black uppercase tracking-tight text-white leading-tight pt-1"
                >
                  {isEs ? (
                    <>
                      JUNTA <span className="text-amber-400">OBLIGATORIA</span> DE PADRES
                    </>
                  ) : (
                    <>
                      MANDATORY <span className="text-amber-400">PARENT MEETING</span>
                    </>
                  )}
                </h1>
              </div>

              {/* Key Details Highlight Box */}
              <div className="bg-slate-800/90 border-2 border-amber-400/80 rounded-xl p-4 my-4 space-y-3 shadow-inner">
                <div className="flex items-start gap-3">
                  <span className="text-xl sm:text-2xl leading-none shrink-0 mt-0.5" aria-hidden="true">
                    📅
                  </span>
                  <div className="min-w-0">
                    <p className="text-[11px] font-black uppercase tracking-widest text-amber-300">
                      {isEs ? 'CUÁNDO' : 'WHEN'}
                    </p>
                    <p className="text-base sm:text-lg font-extrabold text-white leading-snug">
                      {isEs ? whenTextEs : whenTextEn}
                    </p>
                  </div>
                </div>

                <div className="h-px bg-slate-700/80" />

                <div className="flex items-start gap-3">
                  <span className="text-xl sm:text-2xl leading-none shrink-0 mt-0.5" aria-hidden="true">
                    ⏰
                  </span>
                  <div className="min-w-0">
                    <p className="text-[11px] font-black uppercase tracking-widest text-amber-300">
                      {isEs ? 'HORA' : 'TIME'}
                    </p>
                    <p className="text-lg sm:text-xl font-black text-amber-300 leading-snug">
                      4:15 PM
                    </p>
                  </div>
                </div>

                <div className="h-px bg-slate-700/80" />

                <div className="flex items-start gap-3">
                  <span className="text-xl sm:text-2xl leading-none shrink-0 mt-0.5" aria-hidden="true">
                    📍
                  </span>
                  <div className="min-w-0">
                    <p className="text-[11px] font-black uppercase tracking-widest text-amber-300">
                      {isEs ? 'DÓNDE' : 'WHERE'}
                    </p>
                    <p className="text-base sm:text-lg font-extrabold text-white leading-snug">
                      {isEs ? 'Biblioteca de la Escuela (School Library)' : 'School Library'}
                    </p>
                  </div>
                </div>

                {/* 1-Tap Add to Calendar Button */}
                <div className="pt-1">
                  <button
                    type="button"
                    onClick={handleAddToCalendar}
                    className="w-full min-h-[42px] px-3.5 py-2 rounded-lg bg-slate-900/90 hover:bg-slate-950 border border-amber-400/50 text-amber-300 text-xs sm:text-sm font-extrabold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
                  >
                    {calFeedback ? (
                      <>
                        <Check className="w-4 h-4 text-emerald-400 shrink-0" aria-hidden="true" />
                        <span className="text-emerald-300">
                          {calFeedback === 'saved'
                            ? isEs
                              ? '¡Guardado en tu calendario (.ics)!'
                              : 'Meeting Saved to Calendar (.ics)!'
                            : isEs
                              ? '¡Detalles de la junta copiados!'
                              : 'Meeting Details Copied!'}
                        </span>
                      </>
                    ) : (
                      <>
                        <CalendarPlus className="w-4 h-4 shrink-0" aria-hidden="true" />
                        <span>
                          {isEs
                            ? 'Agregar Junta de 4:15 PM al Calendario (.ics)'
                            : 'Add 4:15 PM Meeting to Calendar (.ics)'}
                        </span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Eligibility Warning Callout */}
              <div
                id="mandatory-meeting-requirement"
                className="bg-red-950/80 border-l-4 border-red-500 p-3.5 rounded-r-lg text-white font-semibold text-base sm:text-lg leading-snug mb-5"
              >
                {isEs
                  ? 'Todos los padres DEBEN asistir a esta junta para que su estudiante sea elegible para jugar y permanecer en el equipo de básquetbol.'
                  : 'All parents MUST attend this meeting in order for their student to be eligible to play and remain on the basketball team.'}
              </div>
            </>
          )}

          {/* Primary Click-Through CTA */}
          <button
            type="button"
            onClick={() => triggerClose(onAcknowledge)}
            className="w-full py-4 px-6 rounded-xl text-base sm:text-lg font-extrabold uppercase tracking-wide bg-gradient-to-r from-amber-400 to-yellow-500 text-slate-950 hover:from-amber-300 hover:to-yellow-400 active:scale-95 transition-all shadow-lg focus:outline-none focus-visible:ring-4 focus-visible:ring-amber-300 cursor-pointer"
          >
            {isEs
              ? 'Entiendo — Continuar a la Página del Equipo →'
              : 'I Understand — Continue to Team Page →'}
          </button>

          {/* Optional Direct Meeting Check-In / Parent Form Shortcut */}
          {!isLiveBroadcastMode && onOpenParentForm && (
            <button
              type="button"
              onClick={() => triggerClose(onOpenParentForm)}
              className="mt-2.5 w-full min-h-[44px] py-2.5 px-4 rounded-xl bg-white/10 hover:bg-white/15 border border-white/20 text-blue-100 hover:text-white text-xs sm:text-sm font-extrabold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <ClipboardCheck className="w-4 h-4 text-amber-300 shrink-0" aria-hidden="true" />
              <span>
                {isEs
                  ? '¿En la junta? Llenar Formulario de Contacto y Permiso de Padres →'
                  : 'At the meeting? Complete Parent Contact & Permission Form →'}
              </span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
