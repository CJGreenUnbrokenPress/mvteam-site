import React, { useEffect, useRef, useState } from 'react';
import { Lock, Maximize2, RotateCw, ShieldCheck } from 'lucide-react';
import { ParentLang, PROGRAM_INFO } from '../data/programData';
import {
  formatFerpaSafeDisplayName,
  formatGradeLabel,
  getSquadMeta,
  getUnitRoleMeta,
  OrangeLabelMode,
  sanitizeFerpaShoutOut,
  TRADING_CARDS_COPY,
  TradingCardSlot,
} from '../data/tradingCardsData';

function isSandboxedSingleFileEmbed(): boolean {
  if (typeof window === 'undefined') return false;
  const flagged = Boolean(
    (window as unknown as { __MV_SINGLE_FILE_EMBED__?: boolean }).__MV_SINGLE_FILE_EMBED__
  );
  if (flagged) return true;
  const host = window.location.hostname || '';
  const proto = window.location.protocol || '';
  return (
    proto === 'about:' ||
    proto === 'data:' ||
    proto === 'blob:' ||
    host.includes('googleusercontent.com') ||
    host.includes('sites.google.com')
  );
}

export interface TradingCardArtworkProps {
  card: TradingCardSlot;
  uploadedDataUrl?: string;
  orangeLabelMode: OrangeLabelMode;
  lang: ParentLang;
  lockedByFamilyPin: boolean;
  compact?: boolean;
}

/**
 * School-Filter & Cookie-Safe 5:7 Front Artwork Renderer:
 * 1) Coach-uploaded compressed SiteState data:image/webp|jpeg URL
 * 2) Inside Google Sites / single-file embed: self-contained inline bundled WebP data URL immediately
 * 3) On mvteam.win: crisp static asset (./assets/aistudio/... or ./cards/...) with automatic fallback to inline bundled WebP data URL
 * 4) Monte Vista Blue Devils Midnight Navy & Gold 5:7 collector placeholder card
 * Strictly ZERO raw drive.google.com URLs.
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
  const safeDisplayName = formatFerpaSafeDisplayName(card.displayName);

  useEffect(() => {
    setFallbackStep(0);
  }, [card.filename, card.assetPath, card.bundledDataUrl, uploadedDataUrl]);

  const embedded = isSandboxedSingleFileEmbed();
  const candidates = (
    embedded
      ? [card.bundledDataUrl, card.assetPath, `./cards/${card.filename}`]
      : [card.assetPath, `./cards/${card.filename}`, card.bundledDataUrl]
  ).filter((src, idx, arr) => Boolean(src) && arr.indexOf(src) === idx);

  const activeSrc = uploadedDataUrl || candidates[fallbackStep] || '';
  const showImage = Boolean(activeSrc) && !lockedByFamilyPin;

  if (showImage) {
    return (
      <div className="relative w-full h-full bg-[#0b132b] flex items-center justify-center overflow-hidden">
        <img
          src={activeSrc}
          alt={
            safeDisplayName
              ? `${safeDisplayName} — ${squadLabel} ${copy.cardLabel} #${card.cardCode}`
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

  return (
    <div
      className="relative w-full h-full flex flex-col justify-between overflow-hidden select-none text-white"
      style={{
        background: `linear-gradient(155deg, #0b132b 0%, #172554 52%, ${squadMeta.accentDarkHex} 100%)`,
      }}
    >
      <div className="h-1.5 w-full shrink-0" style={{ backgroundColor: squadMeta.accentHex }} />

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
                : safeDisplayName || `${copy.cardLabel} #${card.cardCode}`}
            </p>
            <p className="text-[11px] font-semibold text-blue-100/85">
              {lockedByFamilyPin ? squadLabel : `${squadLabel} · ${card.squadCode}`}
            </p>
          </div>
        )}
      </div>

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
 * Enforces FERPA-safe names/notes and avoids nested scrollbars in grid mode for smooth iPad iframe scrolling.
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
  const safeDisplayName = formatFerpaSafeDisplayName(card.displayName);
  const safeShoutOut = sanitizeFerpaShoutOut(card.shoutOut);
  const isLightbox = size === 'lightbox';

  return (
    <div
      className="w-full h-full flex flex-col justify-between text-white overflow-hidden select-none"
      style={{
        background: `linear-gradient(160deg, #0a122a 0%, #172554 55%, #1e3a8a 100%)`,
      }}
    >
      <div className="h-2 w-full shrink-0" style={{ backgroundColor: squadMeta.accentHex }} />

      <div
        className={`flex items-start justify-between gap-2 border-b border-white/15 shrink-0 ${
          isLightbox ? 'px-5 pt-4 pb-3' : 'px-3 pt-2 pb-1.5'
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
              isLightbox ? 'text-xl sm:text-2xl' : 'text-sm'
            }`}
          >
            {safeDisplayName || `${copy.unnamedPrefix} #${card.cardCode} · ${card.squadCode}`}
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

      {/* No overflow-y-auto in grid mode so iPad iframe vertical scrolling never gets trapped */}
      <div
        className={`flex-1 flex flex-col justify-between overflow-hidden ${
          isLightbox ? 'px-5 py-4 gap-3.5' : 'px-3 py-2 gap-1.5'
        }`}
      >
        <dl
          className={`grid grid-cols-2 gap-x-2 gap-y-1 border-b border-white/15 pb-1.5 ${
            isLightbox ? 'text-xs sm:text-sm' : 'text-[10px]'
          }`}
        >
          <div>
            <dt className="text-blue-200/80 font-semibold">{copy.gradeLabel}</dt>
            <dd className="font-extrabold text-white mt-0.5">{gradeText || '6–8'}</dd>
          </div>
          <div>
            <dt className="text-blue-200/80 font-semibold">{copy.roleLabel}</dt>
            <dd className="font-extrabold text-amber-300 mt-0.5 leading-snug truncate">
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
              isLightbox ? 'text-sm' : 'text-[10px] line-clamp-2'
            }`}
          >
            {safeShoutOut || copy.defaultShoutOut}
          </p>
        </div>

        <div
          className={`rounded-lg bg-amber-400/12 border border-amber-400/50 ${
            isLightbox ? 'p-3' : 'p-1.5'
          }`}
        >
          <div className="flex items-center gap-1.5 text-amber-300 font-black">
            <ShieldCheck
              className={isLightbox ? 'w-4 h-4 shrink-0' : 'w-3.5 h-3.5 shrink-0'}
              aria-hidden="true"
            />
            <span className={isLightbox ? 'text-xs' : 'text-[9px] leading-tight'}>
              {copy.pillarsHeading}
            </span>
          </div>
          <p
            className={`text-white font-bold mt-0.5 leading-snug ${
              isLightbox ? 'text-xs sm:text-sm' : 'text-[9px]'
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

      <div
        className={`border-t border-white/15 bg-slate-950/75 flex items-center justify-between gap-2 shrink-0 ${
          isLightbox ? 'px-5 py-2' : 'px-2.5 py-1'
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
            className="inline-flex items-center gap-1 min-h-[44px] px-3 text-xs font-extrabold text-amber-300 hover:text-white transition-colors whitespace-nowrap shrink-0 -my-1 -mr-1.5"
          >
            <RotateCw className="w-3.5 h-3.5" aria-hidden="true" />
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
  const safeDisplayName = formatFerpaSafeDisplayName(card.displayName);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse' || isFlipped) return;
    const el = tiltRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    const ry = (px - 0.5) * 11;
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
    safeDisplayName || `${copy.unnamedPrefix} #${card.cardCode} · ${card.squadCode}`;

  return (
    <article className="flex flex-col">
      {/* 5:7 Zero-Crop Single-Tap Card Stage (tap opens Lightbox directly; zero hover-only controls) */}
      <div
        className="mv-card-scene w-full aspect-[5/7] cursor-pointer focus-within:ring-2 focus-within:ring-amber-400 rounded-xl"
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
            <div
              className={`mv-card-face rounded-xl overflow-hidden border-2 shadow-sm ${squadMeta.rimClass}`}
            >
              <TradingCardFrontArtwork
                card={card}
                uploadedDataUrl={uploadedDataUrl}
                orangeLabelMode={orangeLabelMode}
                lang={lang}
                lockedByFamilyPin={lockedByFamilyPin}
              />
              {/* Holographic Prizm Foil Sheen (desktop mouse hover only; auto-disabled on iPad/touch & reduced motion) */}
              <div className="mv-prism-sheen absolute inset-0 rounded-xl" aria-hidden="true" />
            </div>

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

      {/* TOUCH-FIRST VARSITY TAG BAR DOCKED BELOW THE 5:7 CARD (>=44px TAP TARGETS, ZERO OVERLAP) */}
      <div className="mt-2 px-0.5 flex flex-col gap-1.5">
        <div className="min-w-0">
          <h3 className="text-xs sm:text-sm font-extrabold text-[#172554] leading-tight truncate">
            {titleDisplay}
          </h3>
          <div className="mt-0.5 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[11px] text-slate-600 font-semibold leading-tight">
            <span className="tabular-nums font-bold text-slate-700">#{card.cardCode}</span>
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

        {/* Always-visible >=44px touch buttons: single-tap Flip & single-tap Full View */}
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setIsFlipped((prev) => !prev)}
            aria-pressed={isFlipped}
            className="flex-1 inline-flex items-center justify-center gap-1.5 min-h-[44px] px-2.5 py-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-100 active:bg-slate-200 text-[#172554] text-xs font-extrabold transition-colors whitespace-nowrap"
          >
            <RotateCw className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>{isFlipped ? copy.frontBtn : copy.flipBtn}</span>
          </button>
          <button
            type="button"
            onClick={() => onOpenLightbox(card)}
            aria-label={`${copy.openLightboxLabel} — ${titleDisplay}`}
            className="inline-flex items-center justify-center min-w-[44px] min-h-[44px] rounded-xl border border-slate-300 bg-white hover:bg-slate-100 active:bg-slate-200 text-[#172554] transition-colors shrink-0"
          >
            <Maximize2 className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </article>
  );
};
