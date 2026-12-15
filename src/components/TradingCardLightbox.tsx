import React, { useEffect, useRef, useState } from 'react';
import { BookOpen, ChevronLeft, ChevronRight, Lock, RotateCw, Shield, X } from 'lucide-react';
import { ParentLang, PROGRAM_INFO } from '../data/programData';
import {
  formatGradeLabel,
  getRoleMeta,
  getTierMeta,
  TRADING_CARDS_COPY,
  TradingCardImageMap,
  TradingCardSlot,
} from '../data/tradingCardsData';

interface TradingCardLightboxProps {
  cards: TradingCardSlot[];
  activeIndex: number;
  images: TradingCardImageMap;
  lang: ParentLang;
  facesLocked: boolean;
  onClose: () => void;
  onChangeIndex: (nextIndex: number) => void;
  onOpenPlayerTools: (card: TradingCardSlot) => void;
}

export const TradingCardLightbox: React.FC<TradingCardLightboxProps> = ({
  cards,
  activeIndex,
  images,
  lang,
  facesLocked,
  onClose,
  onChangeIndex,
  onOpenPlayerTools,
}) => {
  const copy = TRADING_CARDS_COPY[lang];
  const [isFlipped, setIsFlipped] = useState(false);
  const [failedCode, setFailedCode] = useState<string | null>(null);
  const touchStartXRef = useRef<number | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);

  const safeIndex = Math.max(0, Math.min(activeIndex, cards.length - 1));
  const card = cards[safeIndex];

  useEffect(() => {
    setIsFlipped(false);
  }, [safeIndex]);

  useEffect(() => {
    closeBtnRef.current?.focus();
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        onChangeIndex((safeIndex + 1) % cards.length);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        onChangeIndex((safeIndex - 1 + cards.length) % cards.length);
      } else if (e.key === 'f' || e.key === 'F') {
        e.preventDefault();
        setIsFlipped((prev) => !prev);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [cards.length, onChangeIndex, onClose, safeIndex]);

  if (!card) return null;

  const roleMeta = getRoleMeta(card.role);
  const tierMeta = getTierMeta(card.tier);
  const roleBadgeLabel = lang === 'es' ? roleMeta.badgeLabelEs : roleMeta.badgeLabelEn;
  const tierBadgeLabel = lang === 'es' ? tierMeta.labelEs : tierMeta.labelEn;
  const gradeLabel = formatGradeLabel(card.grade, lang);
  const unitRoleLabel = lang === 'es' ? card.unitRoleEs : card.unitRoleEn;
  const isOps = card.tier === 'ops' || card.role === 'OPS';

  const headingName =
    card.displayName.trim() ||
    (lang === 'es' ? `${roleMeta.fullEs} #${card.cardCode}` : `${roleMeta.fullEn} #${card.cardCode}`);

  const shoutOutText =
    card.shoutOut.trim() || (isOps ? copy.defaultOpsShoutOut : copy.defaultShoutOut);

  const primarySrc = images[card.cardCode] || card.bundledDataUrl || '';
  const fallbackSrc = failedCode !== card.cardCode && card.assetPath ? card.assetPath : '';
  const resolvedImageSrc = primarySrc || fallbackSrc;

  const handlePrev = () => onChangeIndex((safeIndex - 1 + cards.length) % cards.length);
  const handleNext = () => onChangeIndex((safeIndex + 1) % cards.length);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${headingName} — ${roleBadgeLabel}`}
      className="fixed inset-0 z-50 bg-slate-950/92 backdrop-blur-sm flex flex-col justify-between p-3 sm:p-5 overflow-y-auto"
      onClick={onClose}
      onTouchStart={(e) => {
        touchStartXRef.current = e.touches[0]?.clientX ?? null;
      }}
      onTouchEnd={(e) => {
        if (touchStartXRef.current === null) return;
        const endX = e.changedTouches[0]?.clientX ?? touchStartXRef.current;
        const delta = endX - touchStartXRef.current;
        touchStartXRef.current = null;
        if (Math.abs(delta) > 50 && cards.length > 1) {
          if (delta < 0) handleNext();
          else handlePrev();
        }
      }}
    >
      {/* Top Bar */}
      <div
        className="w-full max-w-3xl mx-auto flex items-center justify-between gap-2 text-white"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex flex-wrap items-center gap-2 min-w-0">
          <span className={`px-2.5 py-1 rounded-lg text-xs font-black uppercase ${tierMeta.badgeClass}`}>
            {tierBadgeLabel}
          </span>
          <span
            className="px-2.5 py-1 rounded-lg text-xs font-black uppercase"
            style={{
              backgroundColor: roleMeta.accentHex,
              color: card.role === 'PG' ? '#0f172a' : '#ffffff',
            }}
          >
            {roleBadgeLabel}
          </span>
          <span className="text-xs sm:text-sm font-extrabold text-slate-300 tabular-nums">
            {copy.cardOfTotal(safeIndex + 1, cards.length)}
          </span>
        </div>

        <button
          ref={closeBtnRef}
          type="button"
          onClick={onClose}
          aria-label={copy.closeLightbox}
          className="min-h-[44px] min-w-[44px] rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-white flex items-center justify-center transition-colors shrink-0"
        >
          <X className="w-5 h-5" aria-hidden="true" />
        </button>
      </div>

      {/* Center Stage */}
      <div
        className="flex-1 flex items-center justify-center gap-2 sm:gap-5 my-3"
        onClick={(e) => e.stopPropagation()}
      >
        {cards.length > 1 && (
          <button
            type="button"
            onClick={handlePrev}
            aria-label={copy.prevCard}
            className="hidden sm:flex min-h-[52px] min-w-[52px] rounded-2xl bg-white/10 hover:bg-white/20 border border-white/20 text-white items-center justify-center transition-colors shrink-0"
          >
            <ChevronLeft className="w-6 h-6" aria-hidden="true" />
          </button>
        )}

        <div className="w-full max-w-[350px] sm:max-w-[385px]">
          <div
            className={`relative w-full aspect-[5/7] card-perspective rounded-2xl border-[3px] shadow-2xl ${roleMeta.rimClass}`}
            style={{ boxShadow: roleMeta.glowStyle }}
          >
            <div
              className={`relative w-full h-full card-preserve-3d transition-transform duration-500 ease-out ${
                isFlipped ? 'card-rotate-y-180' : ''
              }`}
            >
              {/* FRONT (REAL STUDENT PORTRAIT) */}
              <div
                aria-hidden={isFlipped}
                onClick={() => !isFlipped && setIsFlipped(true)}
                className={`absolute inset-0 card-backface-hidden card-face-front rounded-[13px] overflow-hidden bg-slate-950 flex flex-col ${
                  isFlipped ? 'pointer-events-none' : 'pointer-events-auto cursor-pointer'
                }`}
              >
                <div className="absolute top-0 inset-x-0 z-20 px-3 py-2 flex items-center justify-between gap-2 bg-gradient-to-b from-slate-950/90 to-transparent">
                  <span
                    className={`px-2 py-0.5 rounded-md text-[11px] font-black uppercase ${tierMeta.badgeClass}`}
                  >
                    {tierBadgeLabel}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="px-2 py-0.5 rounded-md text-[11px] font-black tabular-nums bg-slate-950/85 text-amber-300 border border-amber-400/50">
                      #{card.cardCode}
                    </span>
                    <span
                      className="px-2 py-0.5 rounded-md text-[11px] font-black uppercase"
                      style={{
                        backgroundColor: roleMeta.accentHex,
                        color: card.role === 'PG' ? '#0f172a' : '#ffffff',
                      }}
                    >
                      {roleBadgeLabel}
                    </span>
                  </span>
                </div>

                {facesLocked ? (
                  <div
                    className="w-full h-full flex flex-col items-center justify-center p-6 text-center text-white"
                    style={{
                      background: `linear-gradient(155deg, #0b1635 0%, ${roleMeta.accentDarkHex} 58%, #020617 100%)`,
                    }}
                  >
                    <Lock className="w-10 h-10 text-amber-300 mb-3" aria-hidden="true" />
                    <p className="font-athletic text-2xl font-black text-white">{headingName}</p>
                    <p className="mt-2 text-sm font-bold text-amber-200">{copy.pinHiddenFaceLabel}</p>
                  </div>
                ) : resolvedImageSrc ? (
                  <>
                    <img
                      src={resolvedImageSrc}
                      alt={`${headingName} — ${roleBadgeLabel}`}
                      onError={() => setFailedCode(card.cardCode)}
                      className="w-full h-full object-cover object-top bg-slate-950 select-none"
                    />
                    <div
                      className="absolute bottom-0 inset-x-0 z-20 px-4 pt-7 pb-4"
                      style={{
                        background: `linear-gradient(180deg, rgba(2,6,23,0) 0%, rgba(2,6,23,0.94) 26%, ${roleMeta.accentDarkHex} 100%)`,
                        borderTop: `2px solid ${roleMeta.accentBrightHex}`,
                      }}
                    >
                      <p className="font-athletic text-2xl font-black text-white leading-tight">
                        {headingName}
                      </p>
                      {unitRoleLabel && (
                        <p className="mt-0.5 text-xs font-extrabold text-amber-200 leading-snug">
                          {unitRoleLabel}
                        </p>
                      )}
                      <div className="mt-1.5 flex flex-wrap items-center justify-between gap-2">
                        <span
                          className="rounded-md px-2 py-0.5 text-xs font-black"
                          style={{
                            backgroundColor: roleMeta.accentBrightHex,
                            color: card.role === 'PG' ? '#0f172a' : '#ffffff',
                          }}
                        >
                          {roleBadgeLabel}
                        </span>
                        <span className="text-xs font-extrabold text-slate-200">
                          {gradeLabel ? `${copy.gradeLabel}: ${gradeLabel}` : ''}
                          {!isOps
                            ? `${gradeLabel ? ' · ' : ''}${copy.jerseyLabel} #${card.jerseyNumber || 'TBD'}`
                            : ''}
                        </span>
                      </div>
                    </div>
                  </>
                ) : (
                  <div
                    className="w-full h-full flex flex-col justify-between p-6 pt-12 text-white text-center"
                    style={{
                      background: `linear-gradient(160deg, #0b1635 0%, ${roleMeta.accentDarkHex} 60%, #020617 100%)`,
                    }}
                  >
                    <div className="flex-1 flex flex-col items-center justify-center">
                      <div
                        className="w-24 h-24 rounded-3xl bg-white border-2 p-3 shadow-lg flex items-center justify-center mb-4"
                        style={{ borderColor: roleMeta.accentBrightHex }}
                      >
                        <img
                          src={PROGRAM_INFO.mascotLogoUrl}
                          alt=""
                          aria-hidden="true"
                          className="w-full h-full object-contain"
                        />
                      </div>
                      <p
                        className="font-athletic text-sm font-black uppercase tracking-widest"
                        style={{ color: roleMeta.accentBrightHex }}
                      >
                        {roleBadgeLabel}
                      </p>
                      <p className="mt-1 font-athletic text-2xl font-black text-white">
                        {headingName}
                      </p>
                      <p className="mt-1 text-xs font-semibold text-blue-100/85">
                        {copy.placeholderSubtitle}
                      </p>
                    </div>
                    <div className="rounded-xl bg-slate-950/75 border border-white/15 px-3 py-2 flex items-center justify-between text-xs font-extrabold">
                      <span>{gradeLabel || '6th–8th'}</span>
                      {!isOps && (
                        <span className="text-amber-300">
                          {copy.jerseyLabel} #{card.jerseyNumber || 'TBD'}
                        </span>
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* BACK (PLAYER INFO & PILLARS) */}
              <div
                aria-hidden={!isFlipped}
                onClick={() => isFlipped && setIsFlipped(false)}
                className={`absolute inset-0 card-backface-hidden card-face-back rounded-[13px] overflow-hidden flex flex-col justify-between p-5 text-white ${
                  isFlipped ? 'pointer-events-auto cursor-pointer' : 'pointer-events-none'
                }`}
                style={{
                  background: `linear-gradient(160deg, #0b1635 0%, ${roleMeta.accentDarkHex} 65%, #020617 100%)`,
                }}
              >
                <div className="flex items-start justify-between gap-3 border-b border-white/20 pb-3">
                  <div className="min-w-0">
                    <p className="font-athletic text-2xl font-black text-white leading-tight truncate">
                      {headingName}
                    </p>
                    <div className="mt-1.5 flex flex-wrap gap-1.5">
                      <span
                        className={`px-2 py-0.5 rounded-md text-xs font-black uppercase ${tierMeta.badgeClass}`}
                      >
                        {tierBadgeLabel}
                      </span>
                      <span
                        className="px-2 py-0.5 rounded-md text-xs font-black uppercase"
                        style={{
                          backgroundColor: roleMeta.accentBrightHex,
                          color: card.role === 'PG' ? '#0f172a' : '#ffffff',
                        }}
                      >
                        {roleBadgeLabel}
                      </span>
                    </div>
                    {unitRoleLabel && (
                      <p className="mt-1.5 text-xs font-extrabold text-amber-200">
                        {unitRoleLabel}
                      </p>
                    )}
                  </div>
                  <div className="w-11 h-12 rounded-xl bg-white p-1 shrink-0 flex items-center justify-center">
                    <img
                      src={PROGRAM_INFO.mascotLogoUrl}
                      alt=""
                      aria-hidden="true"
                      className="w-full h-full object-contain"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2.5 my-3">
                  <div className="rounded-xl bg-slate-950/60 border border-white/15 p-3">
                    <p className="text-[10px] font-extrabold uppercase tracking-wider text-blue-200">
                      {copy.gradeLabel}
                    </p>
                    <p className="text-base font-black text-white mt-0.5">
                      {gradeLabel || (lang === 'es' ? '6.º–8.º' : '6th–8th')}
                    </p>
                  </div>
                  <div className="rounded-xl bg-slate-950/60 border border-white/15 p-3">
                    <p className="text-[10px] font-extrabold uppercase tracking-wider text-blue-200">
                      {isOps ? copy.tierLabel : copy.jerseyLabel}
                    </p>
                    <p className="text-base font-black text-amber-300 mt-0.5">
                      {isOps ? tierBadgeLabel : `#${card.jerseyNumber || 'TBD'}`}
                    </p>
                  </div>
                </div>

                <div className="rounded-xl bg-slate-950/75 border border-amber-300/40 p-3.5 space-y-1.5">
                  <p className="text-xs font-black uppercase tracking-wider text-amber-300 flex items-center gap-1.5">
                    <Shield className="w-4 h-4 shrink-0" aria-hidden="true" />
                    {copy.pillarsHeading}
                  </p>
                  <ul className="space-y-1 text-sm font-extrabold text-white">
                    {copy.pillarsItems.map((pillar) => (
                      <li key={pillar}>{pillar}</li>
                    ))}
                  </ul>
                  <p className="text-[11px] font-semibold text-blue-200 pt-1">
                    {copy.pillarsTagline}
                  </p>
                </div>

                <div className="rounded-xl bg-white/10 border border-white/15 p-3 mt-3">
                  <p className="text-[10px] font-extrabold uppercase tracking-wider text-amber-200">
                    {copy.coachShoutOutLabel}
                  </p>
                  <p className="text-xs sm:text-sm font-medium text-blue-50 leading-relaxed mt-0.5">
                    {shoutOutText}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {cards.length > 1 && (
          <button
            type="button"
            onClick={handleNext}
            aria-label={copy.nextCard}
            className="hidden sm:flex min-h-[52px] min-w-[52px] rounded-2xl bg-white/10 hover:bg-white/20 border border-white/20 text-white items-center justify-center transition-colors shrink-0"
          >
            <ChevronRight className="w-6 h-6" aria-hidden="true" />
          </button>
        )}
      </div>

      {/* Bottom Controls */}
      <div
        className="w-full max-w-xl mx-auto space-y-2.5 text-center"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex flex-wrap items-center justify-center gap-2">
          {cards.length > 1 && (
            <button
              type="button"
              onClick={handlePrev}
              aria-label={copy.prevCard}
              className="sm:hidden min-h-[44px] px-3.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-white font-extrabold text-xs inline-flex items-center gap-1"
            >
              <ChevronLeft className="w-4 h-4" aria-hidden="true" />
              {lang === 'es' ? 'Ant.' : 'Prev'}
            </button>
          )}

          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenPlayerTools(card);
            }}
            className="min-h-[44px] px-4 rounded-xl font-extrabold text-xs sm:text-sm inline-flex items-center gap-1.5 shadow-sm"
            style={{
              backgroundColor: roleMeta.accentBrightHex,
              color: card.role === 'PG' ? '#0f172a' : '#ffffff',
            }}
          >
            <BookOpen className="w-4 h-4 shrink-0" aria-hidden="true" />
            {copy.openToolsBtn}
          </button>

          <button
            type="button"
            onClick={() => setIsFlipped((prev) => !prev)}
            className="min-h-[44px] px-4 rounded-xl bg-white hover:bg-slate-100 text-slate-950 font-extrabold text-xs sm:text-sm inline-flex items-center gap-1.5"
          >
            <RotateCw className="w-4 h-4 shrink-0" aria-hidden="true" />
            {isFlipped ? copy.frontBtn : copy.flipBtn}
          </button>

          {cards.length > 1 && (
            <button
              type="button"
              onClick={handleNext}
              aria-label={copy.nextCard}
              className="sm:hidden min-h-[44px] px-3.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-white font-extrabold text-xs inline-flex items-center gap-1"
            >
              {lang === 'es' ? 'Sig.' : 'Next'}
              <ChevronRight className="w-4 h-4" aria-hidden="true" />
            </button>
          )}
        </div>

        <p className="text-[11px] font-medium text-slate-400">{copy.lightboxHint}</p>
      </div>
    </div>
  );
};
