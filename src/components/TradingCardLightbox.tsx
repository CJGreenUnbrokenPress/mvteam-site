import React, { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, RotateCw, X } from 'lucide-react';
import { ParentLang } from '../data/programData';
import {
  formatFerpaSafeDisplayName,
  formatGradeLabel,
  getSquadMeta,
  getUnitRoleMeta,
  OrangeLabelMode,
  TRADING_CARDS_COPY,
  TradingCardImageMap,
  TradingCardSlot,
} from '../data/tradingCardsData';
import { TradingCardBackFace, TradingCardFrontArtwork } from './TradingCardItem';

export interface TradingCardLightboxProps {
  cards: TradingCardSlot[];
  activeIndex: number;
  images: TradingCardImageMap;
  orangeLabelMode: OrangeLabelMode;
  lang: ParentLang;
  lockedByFamilyPin: boolean;
  onChangeIndex: (nextIndex: number) => void;
  onClose: () => void;
}

export const TradingCardLightbox: React.FC<TradingCardLightboxProps> = ({
  cards,
  activeIndex,
  images,
  orangeLabelMode,
  lang,
  lockedByFamilyPin,
  onChangeIndex,
  onClose,
}) => {
  const [isFlipped, setIsFlipped] = useState<boolean>(false);
  const touchStartX = useRef<number | null>(null);
  const copy = TRADING_CARDS_COPY[lang];

  const safeIndex = Math.max(0, Math.min(activeIndex, cards.length - 1));
  const activeCard = cards[safeIndex];

  // Reset flip when switching cards
  useEffect(() => {
    setIsFlipped(false);
  }, [safeIndex]);

  // Keyboard navigation: Esc, ArrowLeft, ArrowRight, F to flip
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        onChangeIndex((safeIndex - 1 + cards.length) % cards.length);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        onChangeIndex((safeIndex + 1) % cards.length);
      } else if (e.key === 'f' || e.key === 'F') {
        e.preventDefault();
        setIsFlipped((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [safeIndex, cards.length, onChangeIndex, onClose]);

  if (!activeCard) return null;

  const squadMeta = getSquadMeta(activeCard.squad, orangeLabelMode);
  const squadLabel = lang === 'es' ? squadMeta.labelEs : squadMeta.labelEn;
  const roleMeta = getUnitRoleMeta(activeCard.unitRole);
  const gradeText = formatGradeLabel(activeCard.grade, lang);
  const displayName =
    formatFerpaSafeDisplayName(activeCard.displayName) ||
    `${copy.unnamedPrefix} #${activeCard.cardCode} · ${activeCard.squadCode}`;

  const goPrev = () => onChangeIndex((safeIndex - 1 + cards.length) % cards.length);
  const goNext = () => onChangeIndex((safeIndex + 1) % cards.length);

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
    const delta = endX - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(delta) > 45) {
      if (delta > 0) goPrev();
      else goNext();
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${displayName} — ${copy.cardOfTotal(safeIndex + 1, cards.length)}`}
      className="fixed inset-0 z-50 bg-slate-950/92 backdrop-blur-xs flex flex-col justify-between p-3 sm:p-6 overflow-y-auto"
      onClick={onClose}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      {/* Top Bar */}
      <div
        className="w-full max-w-4xl mx-auto flex items-center justify-between gap-3 text-white"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <span
            className={`px-2.5 py-1 rounded-md text-xs font-extrabold whitespace-nowrap shrink-0 ${squadMeta.badgeClass}`}
          >
            {squadLabel} · {activeCard.squadCode}
          </span>
          <span className="text-xs sm:text-sm font-bold text-slate-200 tabular-nums whitespace-nowrap">
            {copy.cardOfTotal(safeIndex + 1, cards.length)}
          </span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setIsFlipped((prev) => !prev)}
            className="inline-flex items-center gap-1.5 min-h-[44px] px-3.5 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-extrabold text-xs sm:text-sm transition-colors whitespace-nowrap"
          >
            <RotateCw className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{isFlipped ? copy.frontBtn : copy.flipBtn}</span>
          </button>
          <button
            type="button"
            onClick={onClose}
            aria-label={copy.closeLightbox}
            className="inline-flex items-center justify-center min-w-[44px] min-h-[44px] rounded-xl bg-white/10 hover:bg-white/20 text-white transition-colors"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Center Stage: Prev Arrow + 5:7 Flippable Card + Next Arrow */}
      <div
        className="w-full max-w-4xl mx-auto my-4 flex items-center justify-center gap-2 sm:gap-6"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={goPrev}
          aria-label={copy.prevCard}
          className="inline-flex items-center justify-center min-w-[44px] min-h-[44px] sm:w-12 sm:h-12 rounded-full bg-white/12 hover:bg-white/25 text-white transition-colors shrink-0"
        >
          <ChevronLeft className="w-6 h-6" aria-hidden="true" />
        </button>

        {/* Exact 5:7 Card Viewer */}
        <div className="mv-card-scene w-full max-w-[360px] sm:max-w-[400px] aspect-[5/7]">
          <div
            className={`mv-card-flipper ${isFlipped ? 'is-flipped' : ''}`}
            onClick={() => setIsFlipped((prev) => !prev)}
            role="button"
            tabIndex={0}
            aria-label={isFlipped ? copy.frontBtn : copy.flipBtn}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                setIsFlipped((prev) => !prev);
              }
            }}
          >
            <div
              className={`mv-card-face rounded-2xl overflow-hidden border-2 shadow-2xl ${squadMeta.rimClass}`}
            >
              <TradingCardFrontArtwork
                card={activeCard}
                uploadedDataUrl={images[activeCard.cardCode]}
                orangeLabelMode={orangeLabelMode}
                lang={lang}
                lockedByFamilyPin={lockedByFamilyPin}
              />
            </div>

            <div
              className={`mv-card-face mv-card-face-back rounded-2xl overflow-hidden border-2 shadow-2xl ${squadMeta.rimClass}`}
            >
              <TradingCardBackFace
                card={activeCard}
                orangeLabelMode={orangeLabelMode}
                lang={lang}
                onFlipFront={() => setIsFlipped(false)}
                size="lightbox"
              />
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={goNext}
          aria-label={copy.nextCard}
          className="inline-flex items-center justify-center min-w-[44px] min-h-[44px] sm:w-12 sm:h-12 rounded-full bg-white/12 hover:bg-white/25 text-white transition-colors shrink-0"
        >
          <ChevronRight className="w-6 h-6" aria-hidden="true" />
        </button>
      </div>

      {/* Bottom Caption & Controls Hint */}
      <div
        className="w-full max-w-2xl mx-auto text-center text-white space-y-1"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 className="font-athletic font-black text-lg sm:text-xl tracking-tight text-white">
          {displayName}
        </h2>
        <div className="flex flex-wrap items-center justify-center gap-x-2 gap-y-0.5 text-xs sm:text-sm text-slate-300 font-semibold">
          <span className="tabular-nums text-amber-300 font-extrabold">
            {copy.cardLabel} #{activeCard.cardCode}
          </span>
          {gradeText && (
            <>
              <span aria-hidden="true">·</span>
              <span>{gradeText}</span>
            </>
          )}
          {roleMeta && (
            <>
              <span aria-hidden="true">·</span>
              <span>{lang === 'es' ? roleMeta.fullEs : roleMeta.fullEn}</span>
            </>
          )}
        </div>
        <p className="text-[11px] text-slate-400 pt-1">{copy.lightboxHint}</p>
      </div>
    </div>
  );
};
