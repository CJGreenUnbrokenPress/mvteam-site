import React, { useEffect, useState } from 'react';
import { Globe } from 'lucide-react';
import { ParentLang, PROGRAM_INFO } from '../data/programData';

interface MandatoryMeetingAlertProps {
  lang: ParentLang;
  onToggleLang: () => void;
  onAcknowledge: () => void;
}

export const MandatoryMeetingAlert: React.FC<MandatoryMeetingAlertProps> = ({
  lang,
  onToggleLang,
  onAcknowledge,
}) => {
  const [isClosing, setIsClosing] = useState(false);
  const isEs = lang === 'es';

  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, []);

  const handleContinue = () => {
    if (isClosing) return;
    setIsClosing(true);
    window.setTimeout(() => {
      onAcknowledge();
    }, 300);
  };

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
                  {isEs ? 'Aviso Obligatorio · Varonil y Femenil' : 'Required Notice · Boys & Girls Program'}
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

          {/* Main Headline */}
          <div className="text-center space-y-1">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-red-600/25 border border-red-400/70 text-xs font-black uppercase tracking-widest text-amber-300">
              ⚠️ {isEs ? 'ASISTENCIA OBLIGATORIA' : 'ACTION REQUIRED'} ⚠️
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
                  {isEs
                    ? 'Mañana — Martes 15 de Diciembre'
                    : 'Tomorrow — Tuesday, December 15th'}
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

          {/* Primary Click-Through CTA */}
          <button
            type="button"
            onClick={handleContinue}
            className="w-full py-4 px-6 rounded-xl text-base sm:text-lg font-extrabold uppercase tracking-wide bg-gradient-to-r from-amber-400 to-yellow-500 text-slate-950 hover:from-amber-300 hover:to-yellow-400 active:scale-95 transition-all shadow-lg focus:outline-none focus-visible:ring-4 focus-visible:ring-amber-300 cursor-pointer"
          >
            {isEs
              ? 'Entiendo — Continuar a la Página del Equipo →'
              : 'I Understand — Continue to Team Page →'}
          </button>
        </div>
      </div>
    </div>
  );
};
