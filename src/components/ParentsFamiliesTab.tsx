import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  Bus,
  Check,
  CheckCircle2,
  CheckSquare,
  ClipboardCheck,
  Clock,
  Copy,
  ExternalLink,
  FileText,
  Languages,
  Mail,
  MapPin,
  MessageSquare,
  Printer,
  ShieldAlert,
  UserCheck,
} from 'lucide-react';
import {
  DISTRICT_VENUES,
  PARENTS_COPY,
  ParentLang,
  PROGRAM_INFO,
  ScheduleTeam,
} from '../data/programData';
import { PRESENTATION_COPY } from '../data/parentPresentationData';
import {
  buildGoogleMapsUrl,
  copyTextSafely,
  triggerPrintDocument,
} from '../utils/helpers';
import { loadLatestLocalParentAck } from '../utils/parentAckSync';
import { ParentIntakeForm, ParentIntakePrintPayload } from './ParentIntakeForm';
import { ParentPresentationModule } from './ParentPresentationModule';

export type ParentSubSection = 'slides' | 'intake';

interface ParentsFamiliesTabProps {
  lang: ParentLang;
  activeTeam: ScheduleTeam;
  initialSection?: ParentSubSection;
  onChangeSection?: (section: ParentSubSection) => void;
  onChangeLang: (next: ParentLang) => void;
  onPreparePrintIntake: (payload: ParentIntakePrintPayload) => void;
}

export const ParentsFamiliesTab: React.FC<ParentsFamiliesTabProps> = ({
  lang,
  activeTeam,
  initialSection = 'slides',
  onChangeSection,
  onChangeLang,
  onPreparePrintIntake,
}) => {
  const t = PARENTS_COPY[lang];
  const pt = PRESENTATION_COPY[lang];
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [activeSection, setActiveSection] = useState<ParentSubSection>(initialSection);
  const [hasCompletedSlidesOnDevice, setHasCompletedSlidesOnDevice] = useState<boolean>(() =>
    Boolean(loadLatestLocalParentAck())
  );

  useEffect(() => {
    setActiveSection(initialSection);
  }, [initialSection]);

  const handleSelectSection = (next: ParentSubSection) => {
    setActiveSection(next);
    onChangeSection?.(next);
  };

  const handleCopy = async (id: string, text: string) => {
    const ok = await copyTextSafely(text);
    if (ok) {
      setCopiedId(id);
      window.setTimeout(() => {
        setCopiedId((prev) => (prev === id ? null : prev));
      }, 2200);
    }
  };

  const checklistItems = [t.check1, t.check2, t.check3, t.check4];

  return (
    <div className="space-y-6">
      {/* 1. HEADER + PROMINENT 1-TAP ENGLISH / ESPAÑOL TOGGLE + PRINT BUTTON */}
      <section className="rounded-2xl bg-white border-2 border-[#1e3a8a] p-5 sm:p-6 shadow-sm">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <p className="text-xs font-extrabold uppercase tracking-wider text-[#1e3a8a]">
              {lang === 'es' ? PROGRAM_INFO.schoolEs : PROGRAM_INFO.school} ·{' '}
              {lang === 'es' ? 'Básquetbol Varonil (6–8)' : 'Boys Basketball (6–8)'}
            </p>
            <h1 className="font-athletic text-2xl sm:text-3xl font-black text-[#172554] mt-1">
              {t.pageTitle}
            </h1>
            <p className="text-base text-slate-700 mt-1">{t.pageSub}</p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* 1-Tap Bilingual Switcher */}
            <div
              role="group"
              aria-label="Language selection"
              className="inline-flex rounded-xl border-2 border-[#172554] bg-slate-100 p-1"
            >
              <button
                type="button"
                aria-pressed={lang === 'en'}
                onClick={() => onChangeLang('en')}
                className={`min-h-[44px] px-4 py-2 rounded-lg text-sm font-extrabold transition-colors inline-flex items-center gap-1.5 ${
                  lang === 'en'
                    ? 'bg-[#172554] text-white shadow-xs'
                    : 'text-slate-800 hover:bg-white'
                }`}
              >
                <Languages className="w-4 h-4" aria-hidden="true" />
                English
              </button>
              <button
                type="button"
                aria-pressed={lang === 'es'}
                onClick={() => onChangeLang('es')}
                className={`min-h-[44px] px-4 py-2 rounded-lg text-sm font-extrabold transition-colors inline-flex items-center gap-1.5 ${
                  lang === 'es'
                    ? 'bg-[#172554] text-white shadow-xs'
                    : 'text-slate-800 hover:bg-white'
                }`}
              >
                Español
              </button>
            </div>

            {/* Print 1-Page CSD Family Rules Guide */}
            <button
              type="button"
              onClick={() => triggerPrintDocument('family-rules')}
              className="inline-flex items-center justify-center gap-2 min-h-[48px] px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-extrabold text-sm shadow-xs transition-colors"
            >
              <Printer className="w-4 h-4 shrink-0" aria-hidden="true" />
              {t.printRulesBtn}
            </button>
          </div>
        </div>
      </section>

      {/* 1A. HIGH-VISIBILITY PARENT SECTION SWITCHER (REQUIRED 17-SLIDE SIGN-OFF VS INTAKE & RULES) */}
      <nav
        aria-label={lang === 'es' ? 'Secciones para padres' : 'Parent sections'}
        className="grid grid-cols-1 sm:grid-cols-2 gap-3"
      >
        <button
          type="button"
          onClick={() => handleSelectSection('slides')}
          aria-pressed={activeSection === 'slides'}
          className={`flex items-start justify-between gap-3 p-4 rounded-2xl border-2 text-left transition-colors cursor-pointer ${
            activeSection === 'slides'
              ? 'bg-[#0B2351] border-[#F59E0B] text-white shadow-sm'
              : 'bg-white border-amber-400 text-[#0B2351] hover:bg-amber-50'
          }`}
        >
          <div className="flex items-start gap-3 min-w-0">
            <ClipboardCheck
              className={`w-6 h-6 shrink-0 mt-0.5 ${
                activeSection === 'slides' ? 'text-[#FACC15]' : 'text-amber-600'
              }`}
              aria-hidden="true"
            />
            <div className="min-w-0">
              <div className="font-athletic text-base sm:text-lg font-black leading-tight">
                {pt.moduleTitle}
              </div>
              <div
                className={`text-xs font-semibold mt-1 ${
                  activeSection === 'slides' ? 'text-blue-100' : 'text-slate-600'
                }`}
              >
                {hasCompletedSlidesOnDevice ? (
                  <span className="inline-flex items-center gap-1 font-extrabold text-emerald-400">
                    <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span className={activeSection === 'slides' ? 'text-emerald-300' : 'text-emerald-700'}>
                      {pt.homeCtaCompletedBadge}
                    </span>
                  </span>
                ) : (
                  <span>
                    {lang === 'es'
                      ? '17 Diapositivas Obligatorias + Firma Digital (1 min)'
                      : '17 Required Slides + 1-Min Digital Sign-Off'}
                  </span>
                )}
              </div>
            </div>
          </div>
        </button>

        <button
          type="button"
          onClick={() => handleSelectSection('intake')}
          aria-pressed={activeSection === 'intake'}
          className={`flex items-start justify-between gap-3 p-4 rounded-2xl border-2 text-left transition-colors cursor-pointer ${
            activeSection === 'intake'
              ? 'bg-[#0B2351] border-[#F59E0B] text-white shadow-sm'
              : 'bg-white border-slate-200 text-[#0B2351] hover:bg-slate-50'
          }`}
        >
          <div className="flex items-start gap-3 min-w-0">
            <FileText
              className={`w-6 h-6 shrink-0 mt-0.5 ${
                activeSection === 'intake' ? 'text-[#FACC15]' : 'text-[#1D4ED8]'
              }`}
              aria-hidden="true"
            />
            <div className="min-w-0">
              <div className="font-athletic text-base sm:text-lg font-black leading-tight">
                {lang === 'es'
                  ? 'Formulario de Contacto, Salida y Reglas CSD'
                  : 'Parent Contact, Dismissal Form & CSD Rules'}
              </div>
              <div
                className={`text-xs font-semibold mt-1 ${
                  activeSection === 'intake' ? 'text-blue-100' : 'text-slate-600'
                }`}
              >
                {lang === 'es'
                  ? 'Contactos de emergencia, recogida 4:00 PM y direcciones'
                  : 'Emergency contacts, 4:00 PM pick-up rules & gym addresses'}
              </div>
            </div>
          </div>
        </button>
      </nav>

      {/* 1B. REQUIRED 17-SLIDE PARENT PRESENTATION & DIGITAL SIGN-OFF */}
      {activeSection === 'slides' && (
        <ParentPresentationModule
          lang={lang}
          onAckSubmitted={() => setHasCompletedSlidesOnDevice(true)}
        />
      )}

      {/* 1C. BILINGUAL PARENT CONTACT, DISMISSAL & COACH INTAKE FORM */}
      {activeSection === 'intake' && (
        <ParentIntakeForm
          lang={lang}
          activeTeam={activeTeam}
          onPreparePrintIntake={onPreparePrintIntake}
        />
      )}

      {/* 2. DAILY PRACTICE & PROMPT 4:00 PM PICK-UP RULES */}
      <section aria-label={t.practiceHeading} className="space-y-3">
        <h2 className="font-athletic text-xl sm:text-2xl font-black text-[#172554]">
          {t.practiceHeading}
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="rounded-2xl bg-white border-2 border-[#1e3a8a] p-5 shadow-xs">
            <div className="flex items-center gap-2 text-[#1e3a8a] mb-2">
              <Bus className="w-5 h-5 shrink-0" aria-hidden="true" />
              <h3 className="font-athletic text-lg font-black text-[#172554]">
                {t.regDaysTitle}
              </h3>
            </div>
            <p className="text-base text-slate-800 leading-relaxed">{t.regDaysBody}</p>
            <div className="mt-4 grid grid-cols-3 gap-2 text-center">
              <div className="rounded-lg bg-slate-100 border border-slate-200 p-2">
                <p className="text-xs font-bold text-slate-600 uppercase">
                  {lang === 'en' ? 'Dismissal' : 'Salida'}
                </p>
                <p className="font-black text-[#172554] text-base">2:38 PM</p>
              </div>
              <div className="rounded-lg bg-blue-50 border border-blue-200 p-2">
                <p className="text-xs font-bold text-[#1e3a8a] uppercase">
                  {lang === 'en' ? 'Practice' : 'Práctica'}
                </p>
                <p className="font-black text-[#172554] text-base">3:00–3:55</p>
              </div>
              <div className="rounded-lg bg-amber-100 border border-amber-300 p-2">
                <p className="text-xs font-bold text-amber-900 uppercase">
                  {lang === 'en' ? 'Bus / Pick-Up' : 'Camión / Recoger'}
                </p>
                <p className="font-black text-slate-950 text-base">4:00 PM</p>
              </div>
            </div>
          </div>

          <div className="rounded-2xl bg-red-50 border-2 border-red-600 p-5 shadow-xs flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2 text-red-800 mb-2">
                <AlertTriangle className="w-5 h-5 shrink-0" aria-hidden="true" />
                <h3 className="font-athletic text-lg font-black text-red-950">
                  {t.wedTitle}
                </h3>
              </div>
              <p className="text-base text-slate-900 leading-relaxed">{t.wedBody}</p>
            </div>
            <p className="mt-4 rounded-lg bg-white border border-red-200 px-3 py-2 text-sm font-bold text-red-900">
              {lang === 'en'
                ? 'Reminder: Wednesday is early dismissal for teacher training — please plan regular dismissal transportation.'
                : 'Recordatorio: Los miércoles hay salida temprana por capacitación docente — planea transporte regular a la salida.'}
            </p>
          </div>
        </div>
      </section>

      {/* 3. OFFICIAL CSD PRESEASON RULES BRIEFING (REVISED AUGUST 2026) */}
      <section aria-label={t.csdBriefingTitle} className="space-y-3">
        <h2 className="font-athletic text-xl sm:text-2xl font-black text-[#172554]">
          {t.csdBriefingTitle}
        </h2>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <article className="rounded-2xl bg-white border border-slate-300 p-5 shadow-xs space-y-2">
            <div className="flex items-center gap-2 text-[#1e3a8a]">
              <UserCheck className="w-5 h-5 shrink-0" aria-hidden="true" />
              <h3 className="font-athletic text-lg font-black text-[#172554]">
                {t.attTitle}
              </h3>
            </div>
            <p className="text-base text-slate-800 leading-relaxed">{t.attBody}</p>
          </article>

          <article className="rounded-2xl bg-white border border-slate-300 p-5 shadow-xs space-y-2">
            <div className="flex items-center gap-2 text-[#1e3a8a]">
              <Clock className="w-5 h-5 shrink-0" aria-hidden="true" />
              <h3 className="font-athletic text-lg font-black text-[#172554]">
                {t.clockTitle}
              </h3>
            </div>
            <p className="text-base text-slate-800 leading-relaxed">{t.clockBody}</p>
          </article>

          <article className="rounded-2xl bg-amber-50/70 border-2 border-amber-500 p-5 shadow-xs space-y-2">
            <div className="flex items-center gap-2 text-amber-900">
              <ShieldAlert className="w-5 h-5 shrink-0" aria-hidden="true" />
              <h3 className="font-athletic text-lg font-black text-slate-950">
                {t.conductTitle}
              </h3>
            </div>
            <p className="text-base text-slate-900 leading-relaxed">{t.conductBody}</p>
          </article>
        </div>
      </section>

      {/* 4. GAME-DAY FAMILY CHECKLIST */}
      <section
        aria-label={t.checklistTitle}
        className="rounded-2xl bg-white border border-slate-300 p-5 sm:p-6 shadow-xs"
      >
        <div className="flex items-center gap-2 mb-3">
          <CheckSquare className="w-5 h-5 text-[#1e3a8a]" aria-hidden="true" />
          <h2 className="font-athletic text-xl font-black text-[#172554]">
            {t.checklistTitle}
          </h2>
        </div>
        <ul className="space-y-2.5 text-base text-slate-800">
          {checklistItems.map((item, idx) => (
            <li key={idx} className="flex items-start gap-3">
              <span className="mt-1 inline-flex items-center justify-center w-6 h-6 rounded-full bg-[#1e3a8a] text-white text-xs font-extrabold shrink-0">
                {idx + 1}
              </span>
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </section>

      {/* 5. GYM MAPS & ADDRESSES DIRECTORY */}
      <section aria-label={t.venuesTitle} className="space-y-3">
        <div>
          <h2 className="font-athletic text-xl sm:text-2xl font-black text-[#172554]">
            {t.venuesTitle}
          </h2>
          <p className="text-sm text-slate-700">{t.venuesSub}</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {DISTRICT_VENUES.map((venue) => {
            const role = lang === 'en' ? venue.roleEn : venue.roleEs;
            const gateTip = lang === 'en' ? venue.gateTipEn : venue.gateTipEs;
            return (
              <div
                key={venue.id}
                className="rounded-2xl bg-white border border-slate-300 p-4 shadow-xs flex flex-col justify-between gap-3"
              >
                <div>
                  <h3 className="font-athletic text-lg font-black text-[#172554]">
                    {venue.name}
                  </h3>
                  <p className="text-sm font-semibold text-slate-700 mt-0.5">{role}</p>
                  <p className="text-sm text-slate-900 mt-1.5 flex items-start gap-1.5">
                    <MapPin className="w-4 h-4 text-[#1e3a8a] shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{venue.address}</span>
                  </p>
                  {gateTip && (
                    <p className="mt-2 rounded-lg bg-amber-50 border border-amber-300 px-3 py-2 text-sm font-semibold text-amber-950">
                      {gateTip}
                    </p>
                  )}
                </div>
                <div className="flex flex-wrap gap-2">
                  <a
                    href={buildGoogleMapsUrl(venue.address)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3 py-2 rounded-lg bg-[#1e3a8a] hover:bg-[#172554] text-white font-bold text-sm transition-colors"
                  >
                    <ExternalLink className="w-4 h-4 shrink-0" aria-hidden="true" />
                    {t.openMaps}
                  </a>
                  <button
                    type="button"
                    onClick={() => handleCopy(venue.id, venue.address)}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-900 border border-slate-300 font-semibold text-sm transition-colors"
                  >
                    {copiedId === venue.id ? (
                      <>
                        <Check className="w-4 h-4 text-emerald-700 shrink-0" aria-hidden="true" />
                        {t.copiedAddr}
                      </>
                    ) : (
                      <>
                        <Copy className="w-4 h-4 shrink-0" aria-hidden="true" />
                        {t.copyAddr}
                      </>
                    )}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 6. QUICK PARENT CONTACT CARD (BOYS CO-COACHES GREEN & DHRUV NAIR) */}
      <section className="rounded-2xl bg-[#172554] text-white p-5 sm:p-6 shadow-sm">
        <h2 className="font-athletic text-xl font-black text-white">{t.contactTitle}</h2>
        <p className="text-sm text-blue-100 mt-1">{t.contactSub}</p>
        <div className="mt-4 flex flex-wrap gap-3">
          <a
            href={`sms:${PROGRAM_INFO.parentTextSms}`}
            className="inline-flex items-center justify-center gap-2 min-h-[48px] px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-extrabold text-sm transition-colors"
          >
            <MessageSquare className="w-4 h-4 shrink-0" aria-hidden="true" />
            {t.textCoachBtn}
          </a>
          <a
            href={`mailto:${PROGRAM_INFO.coachEmail}`}
            className="inline-flex items-center justify-center gap-2 min-h-[48px] px-4 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 text-white font-bold text-sm transition-colors"
          >
            <Mail className="w-4 h-4 shrink-0" aria-hidden="true" />
            {t.emailCoachBtn}
          </a>
          <a
            href={`mailto:${PROGRAM_INFO.coCoachEmail}`}
            className="inline-flex items-center justify-center gap-2 min-h-[48px] px-4 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 text-white font-bold text-sm transition-colors"
          >
            <Mail className="w-4 h-4 shrink-0" aria-hidden="true" />
            {t.emailCoCoachBtn}
          </a>
        </div>
      </section>
    </div>
  );
};
