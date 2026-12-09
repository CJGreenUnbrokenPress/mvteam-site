import React, { useEffect, useRef, useState } from 'react';
import { Lock, Maximize2, RotateCw, ShieldCheck } from 'lucide-react';
import { ParentLang, PROGRAM_INFO } from '../data/programData';
import {
  formatGradeLabel,
  getSquadMeta,
  getUnitRoleMeta,
  OrangeLabelMode,
  TRADING_CARDS_COPY,
  TradingCardSlot,
} from '../data/tradingCardsData';

export interface TradingCardArtworkProps {
  card: TradingCardSlot;
  uploadedDataUrl?: string;
  orangeLabelMode: OrangeLabelMode;
  lang: ParentLang;
  lockedByFamilyPin: boolean;
  compact?: boolean;
}

/**
 * Renders the 5:7 front artwork with 3-tier fallback resolution:
 * 1) Coach-uploaded compressed data:image/webp or data:image/jpeg URL
 * 2) Static relative asset ./cards/<filename> (works on mvteam.win & subpaths)
 * 3) Monte Vista Blue Devils Midnight Navy & Gold 5:7 collector placeholder card
 * Strictly ZERO raw Google Drive thumbnail/uc URLs.
 */
export const TradingCardFrontArtwork: React.FC<TradingCardArtworkProps> = ({
  card,
  uploadedDataUrl,
  orangeLabelMode,
  lang,
  lockedByFamilyPin,
  compact = false,
}) => {
  const [fallbackStep, setFallbackStep] = useState<number>(0);
  const copy = TRADING_CARDS_COPY[lang];
  const squadMeta = getSquadMeta(card.squad, orangeLabelMode);
  const squadLabel = lang === 'es' ? squadMeta.labelEs : squadMeta.labelEn;

  // Reset fallback step if filename, assetPath, or uploaded image changes
  useEffect(() => {
    setFallbackStep(0);
  }, [card.filename, card.assetPath, uploadedDataUrl]);

  const staticCandidates = [card.assetPath, `./cards/${card.filename}`].filter(
    (src, idx, arr) => Boolean(src) && arr.indexOf(src) === idx
  );
  const activeSrc = uploadedDataUrl || staticCandidates[fallbackStep] || '';

  const showImage = Boolean(activeSrc) && !lockedByFamilyPin;

  if (showImage) {
    return (
      <div className="relative w-full h-full bg-[#0b132b] flex items-center justify-center overflow-hidden">
        <img
          src={activeSrc}
          alt={
            card.displayName
              ? `${card.displayName} — ${squadLabel} ${copy.cardLabel} #${card.cardCode}`
              : `Monte Vista Blue Devils ${squadLabel} ${copy.cardLabel} #${card.cardCode}`
          }
          loading="lazy"
          decoding="async"
          referrerPolicy="no-referrer"
          onError={() => {
            if (!uploadedDataUrl) {
              setFallbackStep((prev) => prev + 1);
            }
          }}
          className="w-full h-full object-contain select-none"
        />
      </div>
    );
  }

  // Collector Placeholder Card (or Family-PIN locked shield card) in Midnight Navy, Royal Blue, Gold & Squad Color
  return (
    <div
      className="relative w-full h-full flex flex-col justify-between overflow-hidden select-none text-white"
      style={{
        background: `linear-gradient(155deg, #0b132b 0%, #172554 52%, ${squadMeta.accentDarkHex} 100%)`,
      }}
    >
      {/* Top accent bar */}
      <div className="h-1.5 w-full shrink-0" style={{ backgroundColor: squadMeta.accentHex }} />

      {/* Top metadata row */}
      <div
        className={`flex items-center justify-between gap-1 ${
          compact ? 'px-2 pt-1.5 text-[9px]' : 'px-3 pt-2.5 text-[11px]'
        }`}
      >
        <span className="font-black tracking-wider uppercase text-amber-300 tabular-nums">
          #{card.cardCode}
        </span>
        <span
          className={`font-extrabold uppercase tracking-wide rounded px-1.5 py-0.5 leading-none ${squadMeta.badgeClass}`}
        >
          {card.squadCode}
        </span>
      </div>

      {/* Center Mascot Emblem */}
      <div className="flex-1 flex flex-col items-center justify-center px-3 text-center">
        <div
          className={`relative rounded-2xl bg-white/95 border-2 shadow-md flex items-center justify-center overflow-hidden ${
            compact ? 'w-12 h-14 p-1' : 'w-20 h-24 sm:w-24 sm:h-28 p-2'
          }`}
          style={{ borderColor: squadMeta.accentHex }}
        >
          <img
            src={PROGRAM_INFO.mascotLogoUrl}
            alt="Monte Vista Blue Devils mascot"
            className={`w-full h-full object-contain ${lockedByFamilyPin ? 'opacity-30' : ''}`}
          />
          {lockedByFamilyPin && (
            <div className="absolute inset-0 flex items-center justify-center bg-slate-950/55">
              <Lock className={compact ? 'w-4 h-4 text-amber-300' : 'w-6 h-6 text-amber-300'} />
            </div>
          )}
        </div>

        {!compact && (
          <div className="mt-3 space-y-0.5">
            <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-amber-300/90">
              {copy.placeholderSubtitle}
            </p>
            <p className="font-athletic font-black text-sm sm:text-base tracking-tight text-white leading-tight">
              {lockedByFamilyPin
                ? copy.pinHiddenFaceLabel
                : card.displayName || `${copy.cardLabel} #${card.cardCode}`}
            </p>
            <p className="text-[11px] font-semibold text-blue-100/85">
              {lockedByFamilyPin ? squadLabel : `${squadLabel} · ${card.squadCode}`}
            </p>
          </div>
        )}
      </div>

      {/* Bottom collector foil footer */}
      <div
        className={`border-t border-white/15 bg-slate-950/65 flex items-center justify-between ${
          compact ? 'px-2 py-1 text-[8px]' : 'px-3 py-2 text-[10px]'
        }`}
      >
        <span className="font-extrabold tracking-wider uppercase text-blue-100/90 truncate">
          MV Blue Devils
        </span>
        <span className="font-black text-amber-300 tabular-nums shrink-0">
          CARD #{card.cardCode}
        </span>
      </div>
    </div>
  );
};

export interface TradingCardBackProps {
  card: TradingCardSlot;
  orangeLabelMode: OrangeLabelMode;
  lang: ParentLang;
  onFlipFront?: () => void;
  size?: 'grid' | 'lightbox';
}

/**
 * Authentic 2026–27 Monte Vista Blue Devils Collector Card Back
 * Styled in Midnight Navy, Royal Blue, Gold, and the player's Squad Color.
 */
export const TradingCardBackFace: React.FC<TradingCardBackProps> = ({
  card,
  orangeLabelMode,
  lang,
  onFlipFront,
  size = 'grid',
}) => {
  const copy = TRADING_CARDS_COPY[lang];
  const squadMeta = getSquadMeta(card.squad, orangeLabelMode);
  const squadLabel = lang === 'es' ? squadMeta.labelEs : squadMeta.labelEn;
  const roleMeta = getUnitRoleMeta(card.unitRole);
  const gradeText = formatGradeLabel(card.grade, lang);
  const isLightbox = size === 'lightbox';

  return (
    <div
      className="w-full h-full flex flex-col justify-between text-white overflow-hidden select-none"
      style={{
        background: `linear-gradient(160deg, #0a122a 0%, #172554 55%, #1e3a8a 100%)`,
      }}
    >
      {/* Top Squad Color Strip */}
      <div className="h-2 w-full shrink-0" style={{ backgroundColor: squadMeta.accentHex }} />

      {/* Header: Card Number, Squad Badge & Mascot */}
      <div
        className={`flex items-start justify-between gap-2 border-b border-white/15 ${
          isLightbox ? 'px-5 pt-4 pb-3' : 'px-3 pt-2.5 pb-2'
        }`}
      >
        <div className="min-w-0">
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="font-black text-amber-300 tabular-nums text-xs">
              #{card.cardCode}
            </span>
            <span
              className={`inline-block rounded px-1.5 py-0.5 font-extrabold uppercase leading-none ${
                isLightbox ? 'text-[11px]' : 'text-[9px]'
              } ${squadMeta.badgeClass}`}
            >
              {squadLabel} · {card.squadCode}
            </span>
          </div>
          <h3
            className={`font-athletic font-black text-white leading-tight truncate mt-1 ${
              isLightbox ? 'text-xl sm:text-2xl' : 'text-sm sm:text-base'
            }`}
          >
            {card.displayName || `${copy.unnamedPrefix} #${card.cardCode} · ${card.squadCode}`}
          </h3>
        </div>
        <span
          className={`rounded-lg bg-white p-0.5 border border-amber-400/80 shrink-0 ${
            isLightbox ? 'w-10 h-11' : 'w-7 h-8'
          }`}
        >
          <img
            src={PROGRAM_INFO.mascotLogoUrl}
            alt=""
            aria-hidden="true"
            className="w-full h-full object-contain"
          />
        </span>
      </div>

      {/* Middle Details: Grade, Unit Role & Coach Shout-Out */}
      <div
        className={`flex-1 flex flex-col justify-between overflow-y-auto ${
          isLightbox ? 'px-5 py-4 gap-3.5' : 'px-3 py-2.5 gap-2'
        }`}
      >
        {/* Clean unboxed spec rows */}
        <dl
          className={`grid grid-cols-2 gap-x-2 gap-y-1.5 border-b border-white/15 pb-2 ${
            isLightbox ? 'text-xs sm:text-sm' : 'text-[10px]'
          }`}
        >
          <div>
            <dt className="text-blue-200/80 font-semibold">{copy.gradeLabel}</dt>
            <dd className="font-extrabold text-white mt-0.5">
              {gradeText || '6–8'}
            </dd>
          </div>
          <div>
            <dt className="text-blue-200/80 font-semibold">{copy.roleLabel}</dt>
            <dd className="font-extrabold text-amber-300 mt-0.5 leading-snug">
              {roleMeta
                ? lang === 'es'
                  ? isLightbox
                    ? roleMeta.fullEs
                    : roleMeta.shortEs
                  : isLightbox
                    ? roleMeta.fullEn
                    : roleMeta.shortEn
                : lang === 'es'
                  ? '5-Colores MV'
                  : '5-Color Platoon'}
            </dd>
          </div>
        </dl>

        {/* Coach Positive Shout-Out */}
        <div
          className={`rounded-lg bg-slate-950/55 border border-white/15 ${
            isLightbox ? 'p-3.5' : 'p-2'
          }`}
        >
          <p
            className={`font-extrabold text-amber-300 tracking-wide ${
              isLightbox ? 'text-xs mb-1' : 'text-[9px] mb-0.5'
            }`}
          >
            {copy.coachShoutOutLabel}
          </p>
          <p
            className={`text-blue-50/95 leading-snug ${
              isLightbox ? 'text-sm' : 'text-[10px] line-clamp-3'
            }`}
          >
            {card.shoutOut.trim() || copy.defaultShoutOut}
          </p>
        </div>

        {/* Official Blue Devils 3 Non-Negotiable Pillars Badge */}
        <div
          className={`rounded-lg bg-amber-400/12 border border-amber-400/50 ${
            isLightbox ? 'p-3' : 'p-2'
          }`}
        >
          <div className="flex items-center gap-1.5 text-amber-300 font-black">
            <ShieldCheck className={isLightbox ? 'w-4 h-4 shrink-0' : 'w-3.5 h-3.5 shrink-0'} aria-hidden="true" />
            <span className={isLightbox ? 'text-xs' : 'text-[9px] leading-tight'}>
              {copy.pillarsHeading}
            </span>
          </div>
          <p
            className={`text-white font-bold mt-1 leading-snug ${
              isLightbox ? 'text-xs sm:text-sm' : 'text-[9.5px]'
            }`}
          >
            {copy.pillarsItems.join(' · ')}
          </p>
          <p
            className={`text-blue-200/90 mt-0.5 font-semibold ${
              isLightbox ? 'text-[11px]' : 'text-[8.5px]'
            }`}
          >
            {copy.pillarsTagline}
          </p>
        </div>
      </div>

      {/* Bottom Bar */}
      <div
        className={`border-t border-white/15 bg-slate-950/75 flex items-center justify-between gap-2 ${
          isLightbox ? 'px-5 py-2.5' : 'px-3 py-1.5'
        }`}
      >
        <span className="text-[9.5px] font-bold text-blue-200/90 truncate">
          Monte Vista · 2026–27
        </span>
        {onFlipFront && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onFlipFront();
            }}
            className="inline-flex items-center gap-1 text-[10px] font-extrabold text-amber-300 hover:text-white transition-colors whitespace-nowrap shrink-0"
          >
            <RotateCw className="w-3 h-3" aria-hidden="true" />
            {copy.frontBtn}
          </button>
        )}
      </div>
    </div>
  );
};

export interface TradingCardItemProps {
  card: TradingCardSlot;
  uploadedDataUrl?: string;
  orangeLabelMode: OrangeLabelMode;
  lang: ParentLang;
  lockedByFamilyPin: boolean;
  onOpenLightbox: (card: TradingCardSlot) => void;
}

export const TradingCardItem: React.FC<TradingCardItemProps> = ({
  card,
  uploadedDataUrl,
  orangeLabelMode,
  lang,
  lockedByFamilyPin,
  onOpenLightbox,
}) => {
  const [isFlipped, setIsFlipped] = useState<boolean>(false);
  const tiltRef = useRef<HTMLDivElement | null>(null);
  const copy = TRADING_CARDS_COPY[lang];
  const squadMeta = getSquadMeta(card.squad, orangeLabelMode);
  const roleMeta = getUnitRoleMeta(card.unitRole);
  const gradeText = formatGradeLabel(card.grade, lang);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse' || isFlipped) return;
    const el = tiltRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    const ry = (px - 0.5) * 11; // gentle +/- 5.5 deg
    const rx = (0.5 - py) * 11;
    el.style.setProperty('--rx', `${rx.toFixed(2)}deg`);
    el.style.setProperty('--ry', `${ry.toFixed(2)}deg`);
    el.style.setProperty('--mx', `${(px * 100).toFixed(1)}%`);
    el.style.setProperty('--my', `${(py * 100).toFixed(1)}%`);
  };

  const resetTilt = () => {
    const el = tiltRef.current;
    if (!el) return;
    el.style.setProperty('--rx', '0deg');
    el.style.setProperty('--ry', '0deg');
    el.style.setProperty('--mx', '50%');
    el.style.setProperty('--my', '30%');
  };

  const titleDisplay =
    card.displayName.trim() || `${copy.unnamedPrefix} #${card.cardCode} · ${card.squadCode}`;

  return (
    <article className="flex flex-col">
      {/* 5:7 Zero-Crop Interactive Card Stage */}
      <div
        className="mv-card-scene w-full aspect-[5/7] cursor-pointer group focus-within:ring-2 focus-within:ring-amber-400 rounded-xl"
        onPointerMove={handlePointerMove}
        onPointerLeave={resetTilt}
      >
        <div
          ref={tiltRef}
          className="mv-card-tilt w-full h-full rounded-xl"
          onClick={() => onOpenLightbox(card)}
          role="button"
          tabIndex={0}
          aria-label={`${titleDisplay} — ${copy.openLightboxLabel}`}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              onOpenLightbox(card);
            }
          }}
        >
          <div className={`mv-card-flipper ${isFlipped ? 'is-flipped' : ''}`}>
            {/* FRONT FACE: Exact 5:7 rounded frame, object-contain (zero crop, never obscures built-in nameplate) */}
            <div
              className={`mv-card-face rounded-xl overflow-hidden border-2 shadow-sm group-hover:shadow-md transition-shadow ${squadMeta.rimClass}`}
            >
              <TradingCardFrontArtwork
                card={card}
                uploadedDataUrl={uploadedDataUrl}
                orangeLabelMode={orangeLabelMode}
                lang={lang}
                lockedByFamilyPin={lockedByFamilyPin}
              />

              {/* Subtle Holographic Prizm Foil Sheen on hover (disabled on reduced motion) */}
              <div className="mv-prism-sheen absolute inset-0 rounded-xl" aria-hidden="true" />

              {/* Subtle top-right expand affordance on hover/focus (does NOT cover bottom nameplate) */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute top-2 right-2 w-7 h-7 rounded-lg bg-slate-950/65 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <Maximize2 className="w-3.5 h-3.5" />
              </span>
            </div>

            {/* BACK FACE */}
            <div
              className={`mv-card-face mv-card-face-back rounded-xl overflow-hidden border-2 shadow-sm ${squadMeta.rimClass}`}
            >
              <TradingCardBackFace
                card={card}
                orangeLabelMode={orangeLabelMode}
                lang={lang}
                onFlipFront={() => setIsFlipped(false)}
                size="grid"
              />
            </div>
          </div>
        </div>
      </div>

      {/* SLEEK VARSITY TAG BAR DOCKED CLEANLY BELOW THE 5:7 CARD (NEVER OVERLAPS CARD NAMEPLATE) */}
      <div className="mt-2 px-1 flex flex-col gap-1.5">
        <div className="flex items-start justify-between gap-1.5">
          <div className="min-w-0">
            <h3 className="text-xs sm:text-sm font-extrabold text-[#172554] leading-tight truncate">
              {titleDisplay}
            </h3>
            <div className="mt-0.5 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[11px] text-slate-600 font-semibold leading-tight">
              <span className="tabular-nums font-bold text-slate-700">
                #{card.cardCode}
              </span>
              <span aria-hidden="true">·</span>
              <span>{card.squadCode}</span>
              {gradeText && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="text-[#1e3a8a] font-bold">{gradeText}</span>
                </>
              )}
              {roleMeta && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="text-slate-700 truncate">
                    {lang === 'es' ? roleMeta.shortEs : roleMeta.shortEn}
                  </span>
                </>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={() => setIsFlipped((prev) => !prev)}
            aria-pressed={isFlipped}
            className="inline-flex items-center gap-1 min-h-[34px] px-2 py-1 rounded-lg border border-slate-300 bg-white hover:bg-slate-100 text-[#172554] text-[11px] font-extrabold transition-colors whitespace-nowrap shrink-0"
          >
            <RotateCw className="w-3 h-3 shrink-0" aria-hidden="true" />
            <span>{isFlipped ? copy.frontBtn : copy.flipBtn}</span>
          </button>
        </div>
      </div>
    </article>
  );
};
