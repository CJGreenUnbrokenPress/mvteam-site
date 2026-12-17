import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  BookOpen,
  Calendar,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  ExternalLink,
  FileCheck2,
  LayoutList,
  Lock,
  Mail,
  Printer,
  ShieldCheck,
  Sparkles,
  Unlock,
  Users,
} from 'lucide-react';
import { ParentLang, PROGRAM_INFO } from '../data/programData';
import {
  AKTIVATE_STATUS_OPTIONS,
  getDivisionDisplayLabel,
  MANDATORY_POLICY_CHECKS,
  MandatoryPolicyCheck,
  PRESENTATION_COPY,
  PRESENTATION_SLIDES,
  PresentationSlide,
  RELATIONSHIP_OPTIONS,
  SIGNOFF_ROSTER_29,
} from '../data/parentPresentationData';
import {
  formatPhoenixMstTimestamp,
  generateVerificationCode,
  loadLatestLocalParentAck,
  ParentAckRecord,
  printOrientationReceipt,
  submitParentSignOffToAppsScript,
} from '../utils/parentAckSync';
import {
  buildGmailWebHref,
  buildMailtoHref,
  buildMrsArroyoFeeWaiverEmailOptions,
  buildParentSignOffReceiptEmailOptions,
  buildStaffContactEmailOptions,
} from '../utils/emailLauncher';
import { QrCodeSvg } from './QrCodeSvg';

interface ParentPresentationModuleProps {
  lang: ParentLang;
  onAckSubmitted?: (record: ParentAckRecord) => void;
}

const TOTAL_SLIDES = PRESENTATION_SLIDES.length; // 17

export const ParentPresentationModule: React.FC<ParentPresentationModuleProps> = ({
  lang,
  onAckSubmitted,
}) => {
  const t = PRESENTATION_COPY[lang];
  const isEs = lang === 'es';

  // 17-Slide Viewer state
  const [currentSlideIdx, setCurrentSlideIdx] = useState<number>(0); // 0..16
  const [visitedSlides, setVisitedSlides] = useState<Set<number>>(() => new Set([1]));
  const [scrollMode, setScrollMode] = useState<boolean>(false);
  const touchStartXRef = useRef<number | null>(null);
  const touchStartYRef = useRef<number | null>(null);
  const scrollCardRefs = useRef<Record<number, HTMLElement | null>>({});

  // Gated Sign-Off Form state
  const [selectedStudentValue, setSelectedStudentValue] = useState<string>('');
  const [writeInStudentName, setWriteInStudentName] = useState<string>('');
  const [parentName, setParentName] = useState<string>('');
  const [relationship, setRelationship] = useState<string>('Mother');
  const [parentEmail, setParentEmail] = useState<string>('');
  const [parentPhone, setParentPhone] = useState<string>('');
  const [aktivateStatus, setAktivateStatus] = useState<string>(AKTIVATE_STATUS_OPTIONS[0].value);
  const [checkedPolicies, setCheckedPolicies] = useState<
    Record<MandatoryPolicyCheck['id'], boolean>
  >({
    slides: false,
    aktivate: false,
    attendance: false,
    academics: false,
    fanatic: false,
  });
  const [typedSignature, setTypedSignature] = useState<string>('');
  const [liveTimestamp, setLiveTimestamp] = useState<string>(() => formatPhoenixMstTimestamp());
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState<boolean>(false);

  // Completed certificate state
  const [completedReceipt, setCompletedReceipt] = useState<ParentAckRecord | null>(null);
  const [deliverySucceeded, setDeliverySucceeded] = useState<boolean>(true);
  const [previousLocalReceipt, setPreviousLocalReceipt] = useState<ParentAckRecord | null>(() =>
    loadLatestLocalParentAck()
  );

  // Refresh live Phoenix MST stamp every 15s while signing
  useEffect(() => {
    const id = window.setInterval(() => setLiveTimestamp(formatPhoenixMstTimestamp()), 15000);
    return () => window.clearInterval(id);
  }, []);

  const markSlideVisited = useCallback((slideNum: number) => {
    setVisitedSlides((prev) => {
      if (prev.has(slideNum)) return prev;
      const next = new Set(prev);
      next.add(slideNum);
      return next;
    });
  }, []);

  const markAllSlidesVisited = useCallback(() => {
    const all = new Set<number>();
    for (let n = 1; n <= TOTAL_SLIDES; n += 1) {
      all.add(n);
    }
    setVisitedSlides(all);
    window.setTimeout(() => {
      const el = document.getElementById('parent-orientation-signoff-form');
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 60);
  }, []);

  const goToSlide = useCallback(
    (index: number) => {
      const clamped = Math.max(0, Math.min(TOTAL_SLIDES - 1, index));
      setCurrentSlideIdx(clamped);
      markSlideVisited(PRESENTATION_SLIDES[clamped].number);
    },
    [markSlideVisited]
  );

  // Keyboard arrow navigation for desktop slide-by-slide mode
  useEffect(() => {
    if (scrollMode) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }
      if (e.key === 'ArrowRight') {
        goToSlide(currentSlideIdx + 1);
      } else if (e.key === 'ArrowLeft') {
        goToSlide(currentSlideIdx - 1);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [scrollMode, currentSlideIdx, goToSlide]);

  // IntersectionObserver for One-Page Scroll Mode: auto-marks slides as parent scrolls through
  useEffect(() => {
    if (!scrollMode) return;
    if (typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const numAttr = entry.target.getAttribute('data-slide-number');
            if (numAttr) {
              const num = Number.parseInt(numAttr, 10);
              if (Number.isFinite(num)) markSlideVisited(num);
            }
          }
        }
      },
      { threshold: 0.4 }
    );

    for (const slide of PRESENTATION_SLIDES) {
      const el = scrollCardRefs.current[slide.number];
      if (el) observer.observe(el);
    }

    return () => observer.disconnect();
  }, [scrollMode, markSlideVisited]);

  const handleTouchStart = (e: React.TouchEvent) => {
    const touch = e.touches[0];
    if (!touch) return;
    touchStartXRef.current = touch.clientX;
    touchStartYRef.current = touch.clientY;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartXRef.current === null || touchStartYRef.current === null) return;
    const touch = e.changedTouches[0];
    if (!touch) return;
    const dx = touch.clientX - touchStartXRef.current;
    const dy = touch.clientY - touchStartYRef.current;
    touchStartXRef.current = null;
    touchStartYRef.current = null;
    if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.2) {
      if (dx < 0) goToSlide(currentSlideIdx + 1);
      else goToSlide(currentSlideIdx - 1);
    }
  };

  const allSlidesViewed = visitedSlides.size >= TOTAL_SLIDES;
  const missingSlideNumbers = useMemo(() => {
    const missing: number[] = [];
    for (let n = 1; n <= TOTAL_SLIDES; n += 1) {
      if (!visitedSlides.has(n)) missing.push(n);
    }
    return missing;
  }, [visitedSlides]);

  const selectedRosterEntry = useMemo(
    () => SIGNOFF_ROSTER_29.find((s) => s.name === selectedStudentValue) || null,
    [selectedStudentValue]
  );

  const isWriteInStudent = selectedStudentValue === '__OTHER__';
  // Exact full name WITHOUT grade suffix so Google Sheet RosterChecklist matches character-for-character
  const resolvedStudentName = isWriteInStudent
    ? writeInStudentName.trim()
    : selectedRosterEntry?.name || '';
  const resolvedGrade = isWriteInStudent ? '' : selectedRosterEntry?.grade || '';
  const resolvedTierLabel = isWriteInStudent
    ? 'Write-In Student'
    : selectedRosterEntry?.division || '';

  const allPoliciesChecked = useMemo(
    () => MANDATORY_POLICY_CHECKS.every((item) => checkedPolicies[item.id]),
    [checkedPolicies]
  );

  const signatureEntered = typedSignature.trim().length >= 2;

  const canSubmit =
    allSlidesViewed &&
    resolvedStudentName.length >= 2 &&
    parentName.trim().length >= 2 &&
    parentEmail.trim().includes('@') &&
    parentPhone.trim().length >= 7 &&
    allPoliciesChecked &&
    signatureEntered &&
    !submitting;

  const handleTogglePolicy = (id: MandatoryPolicyCheck['id']) => {
    setCheckedPolicies((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const scrollToForm = () => {
    const el = document.getElementById('parent-orientation-signoff-form');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!allSlidesViewed) {
      setFormError(t.lockedBanner(visitedSlides.size));
      return;
    }

    if (!canSubmit) {
      setFormError(t.validationIncomplete);
      return;
    }

    setSubmitting(true);
    const mstTimestamp = formatPhoenixMstTimestamp();
    setLiveTimestamp(mstTimestamp);

    const record: ParentAckRecord = {
      verificationCode: generateVerificationCode(resolvedStudentName, 'MV27'),
      studentName: resolvedStudentName,
      grade: resolvedGrade,
      programTier: resolvedTierLabel || 'Official Team Roster',
      parentGuardian: `${parentName.trim()} (${relationship})`,
      parentEmail: parentEmail.trim(),
      parentPhone: parentPhone.trim(),
      aktivateStatus,
      slidesViewed: '17 of 17 Verified',
      allPoliciesAccepted: 'YES — All 5 Policies Checked & Digitally Signed',
      digitalSignature: typedSignature.trim(),
      signedTimestampMst: mstTimestamp,
      languageUsed: lang === 'es' ? 'ES' : 'EN',
      status: 'SIGNED',
    };

    try {
      const result = await submitParentSignOffToAppsScript(record);
      setCompletedReceipt(result.record);
      setPreviousLocalReceipt(result.record);
      setDeliverySucceeded(result.syncedToSheet);
      onAckSubmitted?.(result.record);
      window.setTimeout(() => {
        const el = document.getElementById('parent-orientation-receipt');
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 60);
    } finally {
      setSubmitting(false);
    }
  };

  const handleResetForSibling = () => {
    setCompletedReceipt(null);
    setSelectedStudentValue('');
    setWriteInStudentName('');
    setFormError(null);
    window.setTimeout(scrollToForm, 60);
  };

  const currentSlide = PRESENTATION_SLIDES[currentSlideIdx];
  const progressPct = Math.round((visitedSlides.size / TOTAL_SLIDES) * 100);

  return (
    <div id="parent-orientation-module" className="space-y-6">
      {/* MODULE HEADER */}
      <section className="rounded-2xl bg-[#0B2351] text-white border-2 border-[#F59E0B] p-5 sm:p-6 shadow-sm">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div className="space-y-1.5 max-w-3xl">
            <div className="text-xs font-extrabold tracking-wide text-[#FCD34D]">
              {t.moduleBadge} · {isEs ? 'Ciclo Escolar 2026–2027' : '2026–2027 Season'}
            </div>
            <h1 className="font-athletic text-2xl sm:text-3xl font-black tracking-tight text-white [text-wrap:balance]">
              {t.moduleTitle}
            </h1>
            <p className="text-sm sm:text-base text-blue-100 leading-relaxed">
              {t.moduleSubtitle}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => setScrollMode((v) => !v)}
              className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2 rounded-xl bg-white/15 hover:bg-white/25 border border-white/25 text-white text-xs sm:text-sm font-extrabold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {scrollMode ? (
                <>
                  <BookOpen className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{t.scrollModeOff}</span>
                </>
              ) : (
                <>
                  <LayoutList className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{t.scrollModeOn}</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Prior Completion Shortcut Notice (if already signed on this device earlier) */}
        {previousLocalReceipt && !completedReceipt && (
          <div className="mt-4 pt-3.5 border-t border-white/15 flex flex-wrap items-center justify-between gap-2 text-xs text-emerald-200">
            <span className="inline-flex items-center gap-1.5 font-bold">
              <CheckCircle2 className="w-4 h-4 text-emerald-300 shrink-0" aria-hidden="true" />
              <span>
                {isEs
                  ? `Confirmación previa guardada para ${previousLocalReceipt.studentName} (${previousLocalReceipt.verificationCode})`
                  : `Saved sign-off on this device for ${previousLocalReceipt.studentName} (${previousLocalReceipt.verificationCode})`}
              </span>
            </span>
            <button
              type="button"
              onClick={() => setCompletedReceipt(previousLocalReceipt)}
              className="underline font-extrabold text-amber-300 hover:text-amber-200 cursor-pointer"
            >
              {isEs ? 'Ver Certificado Oficial →' : 'View Official Certificate →'}
            </button>
          </div>
        )}
      </section>

      {/* INTERACTIVE 17-SLIDE VIEWER */}
      <section aria-label={t.moduleTitle} className="space-y-4">
        {/* Progress Bar + Clickable Slide Number Buttons 1–17 */}
        <div className="rounded-2xl bg-white border border-slate-200 p-4 shadow-xs space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
            <div className="flex items-center gap-2 font-extrabold text-[#0B2351] tabular-nums">
              <span>{t.slideOf(currentSlide.number, TOTAL_SLIDES)}</span>
              <span aria-hidden="true" className="text-slate-300">·</span>
              <span className={allSlidesViewed ? 'text-emerald-700' : 'text-blue-700'}>
                {t.viewedCounter(visitedSlides.size, TOTAL_SLIDES)} ({progressPct}%)
              </span>
            </div>
            <div className="text-xs font-semibold text-slate-500">
              {scrollMode
                ? isEs
                  ? 'Lea las 17 diapositivas en una sola página y pulse el botón al final de la diapositiva 17'
                  : 'Scroll through all 17 slides and click “Mark All 17 Slides Read” at the bottom of Slide 17'
                : isEs
                  ? 'Desliza en tu teléfono o usa las flechas del teclado ← →'
                  : 'Swipe on mobile or use arrow keys ← → to advance'}
            </div>
          </div>

          <div
            role="progressbar"
            aria-valuenow={visitedSlides.size}
            aria-valuemin={0}
            aria-valuemax={TOTAL_SLIDES}
            aria-label="Presentation slides viewed progress"
            className="h-2.5 w-full rounded-full bg-slate-100 overflow-hidden"
          >
            <div
              className={`h-full rounded-full transition-all duration-300 ${
                allSlidesViewed ? 'bg-emerald-600' : 'bg-[#1D4ED8]'
              }`}
              style={{ width: `${progressPct}%` }}
            />
          </div>

          {!scrollMode && (
            <div
              role="tablist"
              aria-label={isEs ? 'Selector de diapositivas 1 a 17' : 'Slide selector 1 through 17'}
              className="flex flex-wrap items-center gap-1.5 pt-1"
            >
              {PRESENTATION_SLIDES.map((s, idx) => {
                const isCurrent = idx === currentSlideIdx;
                const isVisited = visitedSlides.has(s.number);
                return (
                  <button
                    key={s.number}
                    type="button"
                    role="tab"
                    aria-selected={isCurrent}
                    aria-label={`${t.slideOf(s.number, TOTAL_SLIDES)}: ${s.title[lang]}`}
                    onClick={() => goToSlide(idx)}
                    className={`min-w-[34px] h-[34px] px-1.5 rounded-lg text-xs font-black tabular-nums transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 ${
                      isCurrent
                        ? 'bg-[#0B2351] text-[#FACC15] shadow-xs ring-2 ring-[#F59E0B]'
                        : isVisited
                          ? 'bg-emerald-50 text-emerald-800 border border-emerald-300 hover:bg-emerald-100'
                          : 'bg-slate-100 text-slate-600 border border-slate-200 hover:bg-slate-200'
                    }`}
                  >
                    {s.number}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* SLIDE STAGE */}
        {!scrollMode ? (
          <div className="space-y-3">
            <div
              onTouchStart={handleTouchStart}
              onTouchEnd={handleTouchEnd}
              className="select-none sm:select-auto"
            >
              <SlideCard
                slide={currentSlide}
                lang={lang}
                isVisited={visitedSlides.has(currentSlide.number)}
                showMarkButton={false}
                onMarkVisited={() => markSlideVisited(currentSlide.number)}
                onJumpToForm={allSlidesViewed ? scrollToForm : undefined}
              />
            </div>

            <div className="flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => goToSlide(currentSlideIdx - 1)}
                disabled={currentSlideIdx === 0}
                className="inline-flex items-center justify-center gap-2 min-h-[48px] px-5 py-2.5 rounded-xl bg-white hover:bg-slate-100 disabled:opacity-40 border-2 border-slate-300 text-[#0B2351] font-extrabold text-sm transition-colors cursor-pointer disabled:cursor-not-allowed whitespace-nowrap shrink-0"
              >
                <ChevronLeft className="w-5 h-5 shrink-0" aria-hidden="true" />
                <span>{t.prevSlide}</span>
              </button>

              <span className="text-xs sm:text-sm font-black text-slate-600 tabular-nums">
                {currentSlide.number} / {TOTAL_SLIDES}
              </span>

              {currentSlideIdx < TOTAL_SLIDES - 1 ? (
                <button
                  type="button"
                  onClick={() => goToSlide(currentSlideIdx + 1)}
                  className="inline-flex items-center justify-center gap-2 min-h-[48px] px-6 py-2.5 rounded-xl bg-[#0B2351] hover:bg-[#1D4ED8] text-white font-extrabold text-sm shadow-xs transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  <span>{t.nextSlide}</span>
                  <ChevronRight className="w-5 h-5 shrink-0" aria-hidden="true" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={
                    allSlidesViewed
                      ? scrollToForm
                      : () => goToSlide((missingSlideNumbers[0] || 1) - 1)
                  }
                  className="inline-flex items-center justify-center gap-2 min-h-[48px] px-5 py-2.5 rounded-xl bg-[#F59E0B] hover:bg-[#FBBF24] text-slate-950 font-black text-sm shadow-xs transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  <span>
                    {allSlidesViewed
                      ? t.jumpToFormBtn
                      : isEs
                        ? `Ir a Diapositiva ${missingSlideNumbers[0]}`
                        : `Jump to Slide ${missingSlideNumbers[0]}`}
                  </span>
                </button>
              )}
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            {PRESENTATION_SLIDES.map((slide) => (
              <div
                key={slide.number}
                ref={(el) => {
                  scrollCardRefs.current[slide.number] = el;
                }}
                data-slide-number={slide.number}
              >
                <SlideCard
                  slide={slide}
                  lang={lang}
                  isVisited={visitedSlides.has(slide.number)}
                  showMarkButton={true}
                  onMarkVisited={() => markSlideVisited(slide.number)}
                  onMarkAllRead={
                    slide.number === TOTAL_SLIDES && !allSlidesViewed
                      ? markAllSlidesVisited
                      : undefined
                  }
                  onJumpToForm={
                    slide.number === TOTAL_SLIDES && allSlidesViewed ? scrollToForm : undefined
                  }
                />
              </div>
            ))}
          </div>
        )}
      </section>

      {/* COMPLETION PROGRESS GATE BANNER */}
      <section
        id="parent-orientation-signoff-form"
        aria-live="polite"
        className={`rounded-2xl border-2 p-4 sm:p-5 transition-colors ${
          allSlidesViewed
            ? 'bg-emerald-50 border-emerald-600 text-emerald-950'
            : 'bg-amber-50 border-amber-500 text-slate-950'
        }`}
      >
        <div className="flex items-start gap-3">
          {allSlidesViewed ? (
            <Unlock className="w-6 h-6 text-emerald-700 shrink-0 mt-0.5" aria-hidden="true" />
          ) : (
            <Lock className="w-6 h-6 text-amber-700 shrink-0 mt-0.5" aria-hidden="true" />
          )}
          <div className="space-y-2 min-w-0 flex-1">
            <p className="text-sm sm:text-base font-black leading-snug">
              {allSlidesViewed
                ? `✅ ${t.unlockedBanner}`
                : `🔒 ${t.lockedBanner(visitedSlides.size)}`}
            </p>
            {!allSlidesViewed && missingSlideNumbers.length > 0 && (
              <div className="flex flex-wrap items-center gap-1.5 text-xs font-bold text-slate-700">
                <span>{t.missingSlidesLabel}</span>
                {missingSlideNumbers.map((num) => (
                  <button
                    key={num}
                    type="button"
                    onClick={() => {
                      if (scrollMode) {
                        const el = scrollCardRefs.current[num];
                        el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
                        markSlideVisited(num);
                      } else {
                        goToSlide(num - 1);
                      }
                    }}
                    className="px-2.5 py-1 rounded-lg bg-white hover:bg-[#0B2351] hover:text-white border border-amber-400 text-[#0B2351] font-black tabular-nums transition-colors cursor-pointer"
                  >
                    #{num}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* OFFICIAL COMPLETION CERTIFICATE (AFTER SUBMIT) OR GATED SIGN-OFF FORM */}
      {completedReceipt ? (
        <section
          id="parent-orientation-receipt"
          className="rounded-2xl bg-white border-2 border-emerald-600 shadow-sm overflow-hidden"
        >
          <div className="bg-emerald-700 text-white px-5 py-5 sm:px-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start gap-3">
              <CheckCircle2 className="w-8 h-8 text-emerald-200 shrink-0 mt-0.5" aria-hidden="true" />
              <div>
                <p className="text-xs font-extrabold uppercase tracking-wider text-emerald-200">
                  {t.receiptSubtitle}
                </p>
                <h2 className="font-athletic text-xl sm:text-2xl font-black text-white">
                  {t.receiptTitle}
                </h2>
                <p className="text-xs sm:text-sm text-emerald-100 font-bold mt-0.5">
                  {t.receiptVerifiedBadge}
                </p>
              </div>
            </div>
            <div className="rounded-xl bg-white/15 border border-white/30 px-4 py-2 text-left sm:text-right shrink-0">
              <div className="text-[11px] font-bold uppercase tracking-wider text-emerald-100">
                {isEs ? 'Código de Verificación' : 'Verification Code'}
              </div>
              <div className="font-mono text-lg font-black tracking-wider text-[#FDE047] tabular-nums">
                {completedReceipt.verificationCode}
              </div>
            </div>
          </div>

          <div className="p-5 sm:p-6 space-y-5">
            <div
              className={`rounded-xl p-3.5 text-sm font-semibold border ${
                deliverySucceeded
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                  : 'bg-amber-50 border-amber-300 text-amber-950'
              }`}
            >
              {deliverySucceeded ? t.receiptDeliveryOk : t.receiptDeliveryFallback}
            </div>

            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm border-t border-b border-slate-200 py-4">
              <div>
                <dt className="text-xs font-bold text-slate-500">
                  {isEs ? 'Estudiante-Atleta' : 'Student-Athlete'}
                </dt>
                <dd className="font-black text-[#0B2351] text-base mt-0.5">
                  {completedReceipt.studentName}
                  {completedReceipt.grade ? ` · ${completedReceipt.grade}` : ''}
                </dd>
                <dd className="text-xs font-semibold text-slate-600">
                  {getDivisionDisplayLabel(completedReceipt.programTier, lang)}
                </dd>
              </div>

              <div>
                <dt className="text-xs font-bold text-slate-500">
                  {isEs ? 'Padre / Tutor Legal' : 'Parent / Legal Guardian'}
                </dt>
                <dd className="font-black text-slate-900 mt-0.5">
                  {completedReceipt.parentGuardian}
                </dd>
                <dd className="text-xs font-semibold text-slate-600">
                  {completedReceipt.parentEmail} · {completedReceipt.parentPhone}
                </dd>
              </div>

              <div>
                <dt className="text-xs font-bold text-slate-500">
                  {isEs ? 'Estado Aktivate y Examen Físico' : 'Aktivate & Physical Status'}
                </dt>
                <dd className="font-bold text-slate-900 mt-0.5">
                  {completedReceipt.aktivateStatus}
                </dd>
              </div>

              <div>
                <dt className="text-xs font-bold text-slate-500">
                  {isEs ? 'Firma Digital y Fecha/Hora (MST)' : 'Typed Signature & Timestamp (MST)'}
                </dt>
                <dd className="font-black text-[#0B2351] mt-0.5">
                  {completedReceipt.digitalSignature}
                </dd>
                <dd className="text-xs font-mono text-slate-600 tabular-nums">
                  {completedReceipt.signedTimestampMst} MST
                </dd>
              </div>
            </dl>

            <div className="flex flex-wrap items-center gap-2.5">
              <a
                href={buildMailtoHref(buildParentSignOffReceiptEmailOptions(completedReceipt))}
                target="_top"
                className="inline-flex items-center justify-center gap-2 min-h-[46px] px-5 py-2.5 rounded-xl bg-[#F59E0B] hover:bg-[#FBBF24] text-slate-950 font-black text-sm shadow-xs transition-colors"
              >
                <Mail className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>
                  {isEs
                    ? '📧 Enviar Comprobante Firmado a Coaches Green y Nair'
                    : '📧 Email Signed Receipt to Coach Green & Coach Nair'}
                </span>
              </a>

              <a
                href={buildGmailWebHref(buildParentSignOffReceiptEmailOptions(completedReceipt))}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-1.5 min-h-[46px] px-4 py-2.5 rounded-xl bg-white hover:bg-blue-50 border-2 border-[#0B2351] text-[#0B2351] font-extrabold text-sm transition-colors"
              >
                <span>{isEs ? '🌐 Abrir en Gmail Web' : '🌐 Open in Gmail Web'}</span>
                <ExternalLink className="w-4 h-4 shrink-0" aria-hidden="true" />
              </a>

              <button
                type="button"
                onClick={() => printOrientationReceipt(completedReceipt, lang)}
                className="inline-flex items-center justify-center gap-2 min-h-[46px] px-5 py-2.5 rounded-xl bg-[#0B2351] hover:bg-[#1D4ED8] text-white font-extrabold text-sm shadow-xs transition-colors cursor-pointer"
              >
                <Printer className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{t.printReceiptBtn}</span>
              </button>

              <button
                type="button"
                onClick={handleResetForSibling}
                className="inline-flex items-center justify-center gap-2 min-h-[46px] px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 border border-slate-300 text-slate-800 font-bold text-sm transition-colors cursor-pointer"
              >
                <span>{t.anotherStudentBtn}</span>
              </button>
            </div>
          </div>
        </section>
      ) : (
        <section
          className={`rounded-2xl bg-white border-2 shadow-sm overflow-hidden transition-opacity ${
            allSlidesViewed ? 'border-[#0B2351] opacity-100' : 'border-slate-200 opacity-65'
          }`}
        >
          <div className="bg-slate-50 border-b border-slate-200 px-5 py-4 sm:px-6">
            <h2 className="font-athletic text-xl sm:text-2xl font-black text-[#0B2351]">
              {t.formHeading}
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 mt-0.5">{t.formSub}</p>
          </div>

          <form onSubmit={handleSubmit} className="p-5 sm:p-6 space-y-6">
            <fieldset disabled={!allSlidesViewed} className="space-y-6 disabled:cursor-not-allowed">
              {/* 1. Student & Parent Identification Fields */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="md:col-span-2 space-y-1.5">
                  <label
                    htmlFor="ack-student-select"
                    className="block text-sm font-extrabold text-[#0B2351]"
                  >
                    {t.studentLabel} <span className="text-red-600">*</span>
                  </label>
                  <select
                    id="ack-student-select"
                    required
                    value={selectedStudentValue}
                    onChange={(e) => setSelectedStudentValue(e.target.value)}
                    className="w-full min-h-[46px] rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-bold text-slate-900 focus:border-[#1D4ED8] focus:outline-none"
                  >
                    <option value="">{t.studentPlaceholder}</option>
                    {SIGNOFF_ROSTER_29.map((student) => (
                      <option key={student.name} value={student.name}>
                        {student.displayName} ({student.grade} · {getDivisionDisplayLabel(student.division, lang)})
                      </option>
                    ))}
                    <option value="__OTHER__">{t.writeInOption}</option>
                  </select>

                  {selectedRosterEntry && (
                    <p className="text-xs font-semibold text-slate-600 pt-1">
                      <span className="font-extrabold text-[#0B2351]">
                        {selectedRosterEntry.displayName}
                      </span>{' '}
                      · {selectedRosterEntry.grade} ·{' '}
                      {getDivisionDisplayLabel(selectedRosterEntry.division, lang)}
                    </p>
                  )}

                  {isWriteInStudent && (
                    <div className="pt-2">
                      <label
                        htmlFor="ack-writein-name"
                        className="block text-xs font-extrabold text-slate-700 mb-1"
                      >
                        {t.writeInLabel} <span className="text-red-600">*</span>
                      </label>
                      <input
                        id="ack-writein-name"
                        type="text"
                        required
                        value={writeInStudentName}
                        onChange={(e) => setWriteInStudentName(e.target.value)}
                        placeholder={t.writeInPlaceholder}
                        className="w-full min-h-[44px] rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm font-bold text-slate-900 focus:border-[#1D4ED8] focus:outline-none"
                      />
                    </div>
                  )}
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="ack-parent-name"
                    className="block text-sm font-extrabold text-[#0B2351]"
                  >
                    {t.parentNameLabel} <span className="text-red-600">*</span>
                  </label>
                  <input
                    id="ack-parent-name"
                    type="text"
                    required
                    value={parentName}
                    onChange={(e) => setParentName(e.target.value)}
                    placeholder={t.parentNamePlaceholder}
                    className="w-full min-h-[44px] rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm font-semibold text-slate-900 focus:border-[#1D4ED8] focus:outline-none"
                  />
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="ack-relationship"
                    className="block text-sm font-extrabold text-[#0B2351]"
                  >
                    {t.relationshipLabel} <span className="text-red-600">*</span>
                  </label>
                  <select
                    id="ack-relationship"
                    value={relationship}
                    onChange={(e) => setRelationship(e.target.value)}
                    className="w-full min-h-[44px] rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm font-semibold text-slate-900 focus:border-[#1D4ED8] focus:outline-none"
                  >
                    {RELATIONSHIP_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {isEs ? opt.es : opt.en}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="ack-parent-phone"
                    className="block text-sm font-extrabold text-[#0B2351]"
                  >
                    {t.phoneLabel} <span className="text-red-600">*</span>
                  </label>
                  <input
                    id="ack-parent-phone"
                    type="tel"
                    required
                    value={parentPhone}
                    onChange={(e) => setParentPhone(e.target.value)}
                    placeholder={t.phonePlaceholder}
                    className="w-full min-h-[44px] rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm font-semibold text-slate-900 focus:border-[#1D4ED8] focus:outline-none"
                  />
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="ack-parent-email"
                    className="block text-sm font-extrabold text-[#0B2351]"
                  >
                    {t.emailLabel} <span className="text-red-600">*</span>
                  </label>
                  <input
                    id="ack-parent-email"
                    type="email"
                    required
                    value={parentEmail}
                    onChange={(e) => setParentEmail(e.target.value)}
                    placeholder={t.emailPlaceholder}
                    className="w-full min-h-[44px] rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm font-semibold text-slate-900 focus:border-[#1D4ED8] focus:outline-none"
                  />
                </div>
              </div>

              {/* 2. Aktivate & Physical Status */}
              <div className="space-y-2.5 pt-2 border-t border-slate-200">
                <p className="text-sm font-extrabold text-[#0B2351]">
                  {t.aktivateLabel} <span className="text-red-600">*</span>
                </p>
                <div className="grid grid-cols-1 gap-2">
                  {AKTIVATE_STATUS_OPTIONS.map((opt) => {
                    const active = aktivateStatus === opt.value;
                    return (
                      <label
                        key={opt.value}
                        className={`flex items-start gap-3 p-3.5 rounded-xl border cursor-pointer transition-colors ${
                          active
                            ? 'bg-blue-50 border-[#1D4ED8] text-[#0B2351]'
                            : 'bg-white border-slate-200 text-slate-800 hover:bg-slate-50'
                        }`}
                      >
                        <input
                          type="radio"
                          name="aktivate-status"
                          value={opt.value}
                          checked={active}
                          onChange={() => setAktivateStatus(opt.value)}
                          className="mt-1 h-4 w-4 accent-[#0B2351] shrink-0"
                        />
                        <span className="text-sm font-bold leading-snug">
                          {isEs ? opt.labelEs : opt.labelEn}
                        </span>
                      </label>
                    );
                  })}
                </div>
              </div>

              {/* 3. All 5 Mandatory Policy Checkboxes */}
              <div className="space-y-2.5 pt-2 border-t border-slate-200">
                <p className="text-sm font-extrabold text-[#0B2351]">
                  {t.policiesHeading} <span className="text-red-600">*</span>
                </p>
                <div className="space-y-2.5">
                  {MANDATORY_POLICY_CHECKS.map((policy) => {
                    const checked = checkedPolicies[policy.id];
                    return (
                      <label
                        key={policy.id}
                        className={`flex items-start gap-3 p-3.5 rounded-xl border cursor-pointer transition-colors ${
                          checked
                            ? 'bg-emerald-50/70 border-emerald-400 text-slate-900'
                            : 'bg-slate-50/60 border-slate-200 text-slate-800 hover:bg-slate-50'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => handleTogglePolicy(policy.id)}
                          className="mt-1 h-5 w-5 accent-emerald-700 shrink-0"
                        />
                        <div className="text-sm leading-relaxed">
                          <span className="font-black text-[#0B2351]">{policy.title[lang]}: </span>
                          <span className="text-slate-700">{policy.body[lang]}</span>
                        </div>
                      </label>
                    );
                  })}
                </div>
              </div>

              {/* 4. Typed Electronic Signature & Phoenix MST Timestamp */}
              <div className="space-y-3 pt-2 border-t border-slate-200">
                <h3 className="text-sm font-extrabold text-[#0B2351] flex items-center gap-2">
                  <FileCheck2 className="w-4 h-4 text-[#1D4ED8]" aria-hidden="true" />
                  <span>{t.sigHeading}</span>
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-start">
                  <div className="md:col-span-2 space-y-1.5">
                    <label
                      htmlFor="ack-digital-signature"
                      className="block text-xs font-extrabold text-slate-700"
                    >
                      {t.sigLabel} <span className="text-red-600">*</span>
                    </label>
                    <input
                      id="ack-digital-signature"
                      type="text"
                      required
                      value={typedSignature}
                      onChange={(e) => setTypedSignature(e.target.value)}
                      placeholder={t.sigPlaceholder}
                      className="w-full min-h-[46px] rounded-xl border border-slate-300 focus:border-[#1D4ED8] px-3.5 py-2.5 text-base font-black italic text-[#0B2351] bg-white focus:outline-none"
                    />
                  </div>

                  <div className="rounded-xl bg-slate-50 border border-slate-200 p-3">
                    <div className="text-[11px] font-bold text-slate-500 flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{t.timestampLabel}</span>
                    </div>
                    <div className="font-mono text-xs font-black text-slate-900 mt-1 tabular-nums">
                      {liveTimestamp} MST
                    </div>
                  </div>
                </div>
              </div>

              {formError && (
                <div
                  role="alert"
                  className="rounded-xl bg-red-50 border border-red-300 p-3.5 text-sm font-bold text-red-800 flex items-start gap-2"
                >
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{formError}</span>
                </div>
              )}

              {/* Primary Submit CTA */}
              <div className="pt-2">
                <button
                  type="submit"
                  disabled={!canSubmit}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 min-h-[52px] px-7 py-3 rounded-xl bg-emerald-700 hover:bg-emerald-800 disabled:bg-slate-300 disabled:text-slate-600 text-white font-black text-base shadow-sm transition-colors cursor-pointer disabled:cursor-not-allowed"
                >
                  <CheckCircle2 className="w-5 h-5 shrink-0" aria-hidden="true" />
                  <span>{submitting ? t.submittingBtn : `✅ ${t.submitBtn}`}</span>
                </button>
              </div>
            </fieldset>
          </form>
        </section>
      )}
    </div>
  );
};

interface SlideCardProps {
  slide: PresentationSlide;
  lang: ParentLang;
  isVisited: boolean;
  showMarkButton: boolean;
  onMarkVisited: () => void;
  onMarkAllRead?: () => void;
  onJumpToForm?: () => void;
}

const SlideCard: React.FC<SlideCardProps> = ({
  slide,
  lang,
  isVisited,
  showMarkButton,
  onMarkVisited,
  onMarkAllRead,
  onJumpToForm,
}) => {
  const t = PRESENTATION_COPY[lang];
  const isEs = lang === 'es';
  const isDarkHeroSlide =
    slide.kind === 'cover' || slide.kind === 'quote' || slide.kind === 'closing';

  return (
    <article
      className={`rounded-2xl border-2 overflow-hidden shadow-sm ${
        isDarkHeroSlide
          ? 'bg-gradient-to-br from-[#0B2351] via-[#13326E] to-[#0B2351] border-[#F59E0B] text-white'
          : 'bg-white border-[#0B2351]/20 text-slate-900'
      }`}
    >
      {/* Top Slide Header Bar */}
      <div
        className={`px-5 py-3 flex items-center justify-between gap-3 border-b text-xs font-extrabold ${
          isDarkHeroSlide
            ? 'border-white/15 bg-black/15 text-[#FCD34D]'
            : 'border-slate-200 bg-slate-50 text-[#1D4ED8]'
        }`}
      >
        <div className="flex items-center gap-2 min-w-0">
          <span className="tabular-nums font-black shrink-0">
            {slide.number} / {TOTAL_SLIDES}
          </span>
          <span aria-hidden="true" className="opacity-40">·</span>
          <span className="truncate">{slide.kicker[lang]}</span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {showMarkButton && !isVisited ? (
            <button
              type="button"
              onClick={onMarkVisited}
              className="px-2.5 py-1 rounded-lg bg-[#F59E0B] hover:bg-[#FBBF24] text-slate-950 text-[11px] font-black cursor-pointer"
            >
              {t.markViewedBtn}
            </button>
          ) : (
            <span
              className={`inline-flex items-center gap-1 text-[11px] font-bold ${
                isDarkHeroSlide ? 'text-emerald-300' : 'text-emerald-700'
              }`}
            >
              <Check className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{t.viewedTag}</span>
            </span>
          )}
        </div>
      </div>

      {/* Main Slide Body */}
      <div className="p-6 sm:p-8 min-h-[340px] sm:min-h-[370px] flex flex-col justify-center gap-5">
        {/* SLIDE 1: COVER */}
        {slide.kind === 'cover' && (
          <div className="flex flex-col md:flex-row items-center gap-6 text-center md:text-left">
            <div className="w-28 h-32 sm:w-32 sm:h-36 rounded-2xl bg-white border-4 border-[#F59E0B] p-2.5 shadow-md shrink-0 flex items-center justify-center">
              <img
                src={PROGRAM_INFO.mascotLogoUrl}
                alt="Monte Vista Blue Devils emblem"
                referrerPolicy="no-referrer"
                className="w-full h-full object-contain"
              />
            </div>
            <div className="space-y-3">
              <h2 className="font-athletic text-3xl sm:text-4xl font-black tracking-tight text-white [text-wrap:balance]">
                {slide.title[lang]}
              </h2>
              {slide.subtitle && (
                <p className="text-base sm:text-lg font-bold text-[#FDE047] leading-snug">
                  {slide.subtitle[lang]}
                </p>
              )}
              {slide.highlightNote && (
                <p className="text-sm text-blue-100 leading-relaxed pt-1">
                  {slide.highlightNote[lang]}
                </p>
              )}
            </div>
          </div>
        )}

        {/* SLIDE 5: FEATURED QUOTE */}
        {slide.kind === 'quote' && (
          <div className="max-w-2xl mx-auto text-center space-y-5 py-2">
            <h2 className="font-athletic text-xl sm:text-2xl font-black text-[#FCD34D]">
              {slide.title[lang]}
            </h2>
            {slide.quotes?.[0] && (
              <blockquote className="font-athletic text-2xl sm:text-3xl font-black leading-snug text-white [text-wrap:balance]">
                {slide.quotes[0][lang]}
              </blockquote>
            )}
            {slide.quoteAuthor && (
              <p className="text-base font-extrabold text-[#FDE047]">— {slide.quoteAuthor}</p>
            )}
            {slide.secondaryNote && (
              <p className="text-sm text-blue-100 max-w-xl mx-auto pt-2 border-t border-white/15">
                {slide.secondaryNote[lang]}
              </p>
            )}
          </div>
        )}

        {/* SLIDE 17: CLOSING THANK YOU */}
        {slide.kind === 'closing' && (
          <div className="max-w-2xl mx-auto text-center space-y-5 py-2">
            <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-[#F59E0B] text-slate-950 mx-auto">
              <Sparkles className="w-7 h-7" aria-hidden="true" />
            </div>
            <h2 className="font-athletic text-3xl sm:text-4xl font-black text-white">
              {slide.title[lang]}
            </h2>
            {slide.subtitle && (
              <p className="text-base sm:text-lg font-semibold text-blue-100 leading-relaxed">
                {slide.subtitle[lang]}
              </p>
            )}
            {slide.highlightNote && (
              <p className="text-sm font-bold text-[#FDE047]">{slide.highlightNote[lang]}</p>
            )}
            <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
              {onMarkAllRead && (
                <button
                  type="button"
                  onClick={onMarkAllRead}
                  className="inline-flex items-center justify-center gap-2 min-h-[48px] px-6 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-sm shadow-sm cursor-pointer"
                >
                  <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{t.markAllReadBtn}</span>
                </button>
              )}
              {onJumpToForm && (
                <button
                  type="button"
                  onClick={onJumpToForm}
                  className="inline-flex items-center justify-center gap-2 min-h-[48px] px-6 py-3 rounded-xl bg-[#F59E0B] hover:bg-[#FBBF24] text-slate-950 font-black text-sm shadow-sm cursor-pointer"
                >
                  <span>{t.jumpToFormBtn}</span>
                </button>
              )}
            </div>
          </div>
        )}

        {/* SLIDE 3: MISSION */}
        {slide.kind === 'mission' && (
          <div className="space-y-5">
            <h2 className="font-athletic text-2xl sm:text-3xl font-black text-[#0B2351] [text-wrap:balance]">
              {slide.title[lang]}
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {slide.quotes?.map((q, idx) => (
                <blockquote
                  key={idx}
                  className="rounded-xl bg-slate-50 border border-slate-200 p-5 text-base font-semibold text-slate-800 leading-relaxed"
                >
                  {q[lang]}
                </blockquote>
              ))}
            </div>
          </div>
        )}

        {/* SLIDE 4: LIFETIME VALUES */}
        {slide.kind === 'values' && (
          <div className="space-y-5">
            <h2 className="font-athletic text-2xl sm:text-3xl font-black text-[#0B2351] [text-wrap:balance]">
              {slide.title[lang]}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {slide.bullets?.map((val, idx) => (
                <div
                  key={idx}
                  className="rounded-xl bg-slate-50 border border-slate-200 px-4 py-3.5 flex items-center gap-2.5"
                >
                  <span className="font-mono text-xs font-black text-[#1D4ED8] tabular-nums">
                    0{idx + 1}
                  </span>
                  <span className="text-sm font-extrabold text-[#0B2351]">{val[lang]}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* SLIDES 6 & 15: QR PORTAL SLIDES */}
        {slide.kind === 'qr-portal' && slide.url && (
          <div className="grid grid-cols-1 md:grid-cols-[1fr_auto] gap-6 items-center">
            <div className="space-y-4">
              <h2 className="font-athletic text-2xl sm:text-3xl font-black text-[#0B2351] [text-wrap:balance]">
                {slide.title[lang]}
              </h2>
              {slide.subtitle && (
                <p className="text-base text-slate-700 leading-relaxed">{slide.subtitle[lang]}</p>
              )}
              {slide.secondaryNote && (
                <p className="text-sm font-semibold text-slate-600">{slide.secondaryNote[lang]}</p>
              )}
              <div className="pt-1 flex flex-wrap items-center gap-3">
                <a
                  href={slide.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 min-h-[48px] px-5 py-3 rounded-xl bg-[#0B2351] hover:bg-[#1D4ED8] text-white font-black text-sm shadow-xs transition-colors"
                >
                  <span>{slide.actionLabel?.[lang]}</span>
                  <ExternalLink className="w-4 h-4 shrink-0" aria-hidden="true" />
                </a>
                <span className="text-xs font-mono text-slate-500 break-all">{slide.url}</span>
              </div>
            </div>

            <div className="mx-auto md:mx-0 flex flex-col items-center gap-2 rounded-2xl bg-slate-50 border-2 border-[#0B2351]/20 p-4">
              <QrCodeSvg
                value={slide.url}
                size={168}
                label={`${slide.title[lang]} QR code`}
                className="rounded-lg border border-slate-200"
              />
              <span className="text-[11px] font-extrabold text-[#0B2351] uppercase tracking-wider">
                {isEs ? 'Escanea con tu cámara' : 'Scan with phone camera'}
              </span>
            </div>
          </div>
        )}

        {/* SLIDE 12: FANATIC SPECTATOR ACROSTIC */}
        {slide.kind === 'fanatic' && slide.fanaticRows && (
          <div className="space-y-4">
            <h2 className="font-athletic text-2xl sm:text-3xl font-black text-[#0B2351] [text-wrap:balance]">
              {slide.title[lang]}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {slide.fanaticRows.map((row, idx) => (
                <div
                  key={`${row.letter}-${idx}`}
                  className="flex items-center gap-3.5 rounded-xl bg-slate-50 border border-slate-200 px-3.5 py-2.5"
                >
                  <span className="inline-flex items-center justify-center w-9 h-9 rounded-lg bg-[#0B2351] text-[#FACC15] font-athletic text-xl font-black shrink-0">
                    {row.letter}
                  </span>
                  <span className="text-sm sm:text-base font-extrabold text-slate-900">
                    {isEs ? row.wordEs : row.wordEn}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* SLIDE 16: CONTACTS DIRECTORY */}
        {slide.kind === 'contacts' && slide.contacts && (
          <div className="space-y-4">
            <h2 className="font-athletic text-2xl sm:text-3xl font-black text-[#0B2351] [text-wrap:balance]">
              {slide.title[lang]}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {slide.contacts.map((person) => {
                const emailOpts = buildStaffContactEmailOptions(person.email, lang);
                return (
                  <div
                    key={person.email}
                    className="rounded-xl bg-slate-50 border border-slate-200 p-4 space-y-2"
                  >
                    <div>
                      <div className="font-black text-base text-[#0B2351]">{person.name}</div>
                      <div className="text-xs font-bold text-[#1D4ED8]">{person.role[lang]}</div>
                      {person.roomOrDetail && (
                        <div className="text-xs text-slate-600">{person.roomOrDetail[lang]}</div>
                      )}
                      <div className="text-[11px] font-semibold text-slate-500 mt-0.5 break-all">
                        {person.email}
                      </div>
                    </div>
                    <div className="flex flex-wrap items-center gap-2 pt-0.5">
                      <a
                        href={buildMailtoHref(emailOpts)}
                        target="_top"
                        className="inline-flex items-center gap-1.5 min-h-[36px] px-3 py-1.5 rounded-lg bg-[#0B2351] hover:bg-[#1D4ED8] text-white text-xs font-extrabold transition-colors"
                      >
                        <Mail className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        <span>{isEs ? 'Enviar Correo' : 'Email App'}</span>
                      </a>
                      <a
                        href={buildGmailWebHref(emailOpts)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 min-h-[36px] px-2.5 py-1.5 rounded-lg bg-white hover:bg-blue-50 border border-slate-300 text-[#0B2351] text-xs font-bold transition-colors"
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
        )}

        {/* STANDARD STRUCTURED CONTENT SLIDES */}
        {(slide.kind === 'bullets' ||
          slide.kind === 'fees' ||
          slide.kind === 'physicals' ||
          slide.kind === 'conduct' ||
          slide.kind === 'three-practice' ||
          slide.kind === 'academics' ||
          slide.kind === 'schedule' ||
          slide.kind === 'practice') && (
          <div className="space-y-4">
            <div className="flex items-start justify-between gap-4">
              <div className="space-y-1">
                <h2 className="font-athletic text-2xl sm:text-3xl font-black text-[#0B2351] [text-wrap:balance]">
                  {slide.title[lang]}
                </h2>
                {slide.subtitle && (
                  <p className="text-sm sm:text-base font-bold text-slate-600">
                    {slide.subtitle[lang]}
                  </p>
                )}
              </div>
              {slide.kind === 'schedule' || slide.kind === 'practice' ? (
                <Calendar className="w-7 h-7 text-[#1D4ED8] shrink-0 hidden sm:block" aria-hidden="true" />
              ) : slide.kind === 'conduct' || slide.kind === 'academics' ? (
                <ShieldCheck className="w-7 h-7 text-[#1D4ED8] shrink-0 hidden sm:block" aria-hidden="true" />
              ) : (
                <Users className="w-7 h-7 text-[#1D4ED8] shrink-0 hidden sm:block" aria-hidden="true" />
              )}
            </div>

            {slide.bullets && (
              <ul
                className={`grid gap-2.5 ${
                  slide.bullets.length >= 6 ? 'grid-cols-1 sm:grid-cols-2' : 'grid-cols-1'
                }`}
              >
                {slide.bullets.map((item, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-2.5 rounded-xl bg-slate-50 border border-slate-200 px-3.5 py-3 text-sm sm:text-[15px] font-semibold text-slate-800 leading-snug"
                  >
                    <span className="inline-flex items-center justify-center w-5 h-5 rounded-md bg-[#0B2351] text-[#FACC15] text-[11px] font-black shrink-0 mt-0.5 tabular-nums">
                      {idx + 1}
                    </span>
                    <span>{item[lang]}</span>
                  </li>
                ))}
              </ul>
            )}

            {slide.highlightNote && (
              <div className="rounded-xl bg-amber-50 border border-amber-300 px-4 py-3 text-xs sm:text-sm font-extrabold text-slate-900">
                {slide.kind === 'fees' ? (
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <a
                      href={buildMailtoHref(buildMrsArroyoFeeWaiverEmailOptions(lang))}
                      target="_top"
                      className="underline hover:text-[#1D4ED8]"
                    >
                      {slide.highlightNote[lang]}
                    </a>
                    <a
                      href={buildGmailWebHref(buildMrsArroyoFeeWaiverEmailOptions(lang))}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white border border-amber-400 text-[#0B2351] text-[11px] font-black hover:bg-amber-100 shrink-0"
                    >
                      <span>Gmail Web</span>
                      <ExternalLink className="w-3 h-3 shrink-0" aria-hidden="true" />
                    </a>
                  </div>
                ) : (
                  slide.highlightNote[lang]
                )}
              </div>
            )}

            {slide.url && slide.actionLabel && (
              <div className="pt-1">
                <a
                  href={slide.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 min-h-[46px] px-5 py-2.5 rounded-xl bg-[#0B2351] hover:bg-[#1D4ED8] text-white font-extrabold text-sm shadow-xs transition-colors"
                >
                  <span>{slide.actionLabel[lang]}</span>
                  <ExternalLink className="w-4 h-4 shrink-0" aria-hidden="true" />
                </a>
              </div>
            )}
          </div>
        )}
      </div>
    </article>
  );
};
