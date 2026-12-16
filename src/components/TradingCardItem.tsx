import React, { useState } from 'react';
import { Award, BookOpen, Eye, Lock, RotateCw, Shield } from 'lucide-react';
import { ParentLang, PROGRAM_INFO } from '../data/programData';
import {
  formatGradeLabel,
  getRoleMeta,
  getTierMeta,
  TRADING_CARDS_COPY,
  TradingCardSlot,
} from '../data/tradingCardsData';

interface TradingCardItemProps {
  card: TradingCardSlot;
  imageDataUrl?: string;
  lang: ParentLang;
  isFlipped: boolean;
  facesLocked: boolean;
  onToggleFlip: () => void;
  onOpenLightbox: () => void;
  onOpenPlayerTools: (card: TradingCardSlot) => void;
  onRequestUnlockPin?: () => void;
}

export const TradingCardItem: React.FC<TradingCardItemProps> = ({
  card,
  imageDataUrl,
  lang,
  isFlipped,
  facesLocked,
  onToggleFlip,
  onOpenLightbox,
  onOpenPlayerTools,
  onRequestUnlockPin,
}) => {
  const copy = TRADING_CARDS_COPY[lang];
  const roleMeta = getRoleMeta(card.role);
  const tierMeta = getTierMeta(card.tier);
  const [assetLoadFailed, setAssetLoadFailed] = useState(false);

  const primarySrc = imageDataUrl || card.bundledDataUrl || '';
  const fallbackSrc = !assetLoadFailed && card.assetPath ? card.assetPath : '';
  const resolvedImageSrc = primarySrc || fallbackSrc;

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

  return (
    <article
      aria-label={`${headingName} — ${tierBadgeLabel} — ${roleBadgeLabel}`}
      className="flex flex-col"
    >
      {/* 5:7 Trading Card Frame with Role-Colored Rim & Glow */}
      <div
        className={`relative w-full aspect-[5/7] card-perspective rounded-2xl border-[3px] transition-shadow ${roleMeta.rimClass}`}
        style={{ boxShadow: roleMeta.glowStyle }}
      >
        <div
          className={`relative w-full h-full card-preserve-3d transition-transform duration-500 ease-out ${
            isFlipped ? 'card-rotate-y-180' : ''
          }`}
        >
          {/* ================= FRONT FACE (REAL STUDENT PORTRAIT) ================= */}
          <div
            aria-hidden={isFlipped}
            className={`absolute inset-0 card-backface-hidden card-face-front rounded-[13px] overflow-hidden bg-slate-950 flex flex-col ${
              isFlipped ? 'pointer-events-none' : 'pointer-events-auto'
            }`}
          >
            <button
              type="button"
              tabIndex={isFlipped ? -1 : 0}
              onClick={facesLocked ? onRequestUnlockPin : onOpenLightbox}
              aria-label={
                facesLocked
                  ? copy.pinGateUnlockBtn
                  : `${copy.openLightboxLabel}: ${headingName}`
              }
              className="relative flex-1 w-full h-full text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 cursor-pointer overflow-hidden"
            >
              {/* Top Role-Color Accent Strip + Badges */}
              <div
                className="absolute top-0 inset-x-0 z-20 px-2 py-1.5 flex items-center justify-between gap-1 bg-gradient-to-b from-slate-950/90 via-slate-950/65 to-transparent"
              >
                <span
                  className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md text-[10px] font-black uppercase tracking-wide leading-none ${tierMeta.badgeClass}`}
                >
                  {isOps && <Award className="w-3 h-3 text-amber-300 shrink-0" aria-hidden="true" />}
                  {tierBadgeLabel}
                </span>
                <span className="inline-flex items-center gap-1 shrink-0">
                  <span className="inline-flex items-center px-1.5 py-0.5 rounded-md text-[10px] font-black tabular-nums leading-none bg-slate-950/85 text-amber-300 border border-amber-400/50">
                    #{card.cardCode}
                  </span>
                  <span
                    className="inline-flex items-center px-1.5 py-0.5 rounded-md text-[10px] font-black uppercase tracking-wide leading-none shadow-xs"
                    style={{
                      backgroundColor: roleMeta.accentHex,
                      color: card.role === 'PG' ? '#0f172a' : '#ffffff',
                    }}
                  >
                    {roleMeta.shortEn}
                  </span>
                </span>
              </div>

              {facesLocked ? (
                <div
                  className="w-full h-full flex flex-col items-center justify-center p-4 text-center text-white"
                  style={{
                    background: `linear-gradient(155deg, #0b1635 0%, ${roleMeta.accentDarkHex} 58%, #020617 100%)`,
                  }}
                >
                  <div className="w-12 h-12 rounded-2xl bg-white/10 border border-amber-300/60 flex items-center justify-center mb-2.5">
                    <Lock className="w-6 h-6 text-amber-300" aria-hidden="true" />
                  </div>
                  <p className="font-athletic text-sm font-black uppercase tracking-wide text-white">
                    {headingName}
                  </p>
                  <p className="mt-1 text-[11px] font-bold text-amber-200">
                    {copy.pinHiddenFaceLabel}
                  </p>
                </div>
              ) : resolvedImageSrc ? (
                <>
                  <img
                    src={resolvedImageSrc}
                    alt={`${headingName} — ${roleBadgeLabel}`}
                    loading="lazy"
                    decoding="async"
                    onError={() => setAssetLoadFailed(true)}
                    className="w-full h-full object-cover object-top bg-slate-950 select-none"
                  />
                  {/* Bottom Role-Colored Nameplate seamlessly framing portrait & masking any legacy PNG footer */}
                  <div
                    className="absolute bottom-0 inset-x-0 z-20 px-2.5 pt-5 pb-2.5 text-left"
                    style={{
                      background: `linear-gradient(180deg, rgba(2,6,23,0) 0%, rgba(2,6,23,0.92) 28%, ${roleMeta.accentDarkHex} 100%)`,
                      borderTop: `2px solid ${roleMeta.accentBrightHex}`,
                    }}
                  >
                    <div className="flex items-center justify-between gap-1">
                      <p className="font-athletic text-sm sm:text-[15px] font-black text-white leading-tight truncate">
                        {headingName}
                      </p>
                      <span
                        className="shrink-0 inline-flex items-center gap-0.5 text-[9px] font-extrabold uppercase tracking-wider text-amber-200/90"
                        aria-hidden="true"
                      >
                        <RotateCw className="w-2.5 h-2.5" />
                        {lang === 'es' ? 'Info' : 'Info'}
                      </span>
                    </div>
                    <div className="mt-1 flex flex-wrap items-center justify-between gap-1">
                      <span
                        className="inline-flex items-center rounded px-1.5 py-0.5 text-[10px] font-black leading-none"
                        style={{
                          backgroundColor: roleMeta.accentBrightHex,
                          color: card.role === 'PG' ? '#0f172a' : '#ffffff',
                        }}
                      >
                        {roleBadgeLabel}
                      </span>
                      <span className="text-[10px] font-extrabold text-slate-200 whitespace-nowrap">
                        {gradeLabel ? `${gradeLabel}` : ''}
                        {!isOps ? `${gradeLabel ? ' · ' : ''}#${card.jerseyNumber || 'TBD'}` : ''}
                      </span>
                    </div>
                  </div>
                </>
              ) : (
                /* Clean Role-Colored Template Card (Girls Coming Soon / Awaiting Portrait) */
                <div
                  className="w-full h-full flex flex-col justify-between p-3 pt-9 text-white relative overflow-hidden"
                  style={{
                    background: `linear-gradient(160deg, #0b1635 0%, ${roleMeta.accentDarkHex} 60%, #020617 100%)`,
                  }}
                >
                  <div className="flex-1 flex flex-col items-center justify-center text-center px-2">
                    <div
                      className="w-16 h-16 rounded-2xl bg-white/95 border-2 p-2 shadow-md flex items-center justify-center mb-3"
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
                      className="font-athletic text-xs font-black uppercase tracking-widest"
                      style={{ color: roleMeta.accentBrightHex }}
                    >
                      {roleBadgeLabel}
                    </p>
                    <p className="mt-1 font-athletic text-base font-black text-white leading-tight">
                      {headingName}
                    </p>
                    <p className="mt-1 text-[11px] font-semibold text-blue-100/85">
                      {copy.placeholderAwaiting}
                    </p>
                  </div>

                  <div
                    className="rounded-lg px-2.5 py-1.5 bg-slate-950/80 border flex items-center justify-between gap-2 text-[10px] font-extrabold"
                    style={{ borderColor: roleMeta.accentBrightHex }}
                  >
                    <span className="text-slate-200 uppercase">
                      {gradeLabel || (lang === 'es' ? 'Grados 6–8' : 'Grades 6–8')}
                    </span>
                    {!isOps && (
                      <span className="text-amber-300 uppercase">
                        {copy.jerseyLabel} #{card.jerseyNumber || 'TBD'}
                      </span>
                    )}
                  </div>
                </div>
              )}
            </button>
          </div>

          {/* ================= BACK FACE (PLAYER INFO & PILLARS) ================= */}
          <div
            aria-hidden={!isFlipped}
            onClick={isFlipped ? onToggleFlip : undefined}
            className={`absolute inset-0 card-backface-hidden card-face-back rounded-[13px] overflow-hidden flex flex-col justify-between p-3 text-white ${
              isFlipped ? 'pointer-events-auto cursor-pointer' : 'pointer-events-none'
            }`}
            style={{
              background: `linear-gradient(160deg, #0b1635 0%, ${roleMeta.accentDarkHex} 65%, #020617 100%)`,
            }}
          >
            {/* Header */}
            <div className="flex items-start justify-between gap-1.5 border-b border-white/15 pb-2">
              <div className="min-w-0">
                <p className="font-athletic text-sm sm:text-base font-black text-white leading-tight truncate">
                  {headingName}
                </p>
                <div className="mt-1 flex flex-wrap items-center gap-1">
                  <span
                    className={`rounded px-1.5 py-0.5 text-[10px] font-black uppercase ${tierMeta.badgeClass}`}
                  >
                    {tierBadgeLabel}
                  </span>
                    <span
                      className="rounded px-1.5 py-0.5 text-[10px] font-black uppercase"
                      style={{
                        backgroundColor: roleMeta.accentBrightHex,
                        color: card.role === 'PG' ? '#0f172a' : '#ffffff',
                      }}
                    >
                      {roleBadgeLabel}
                    </span>
                  </div>
                  {unitRoleLabel && (
                    <p className="mt-1 text-[10px] font-extrabold text-amber-200 leading-tight truncate">
                      {unitRoleLabel}
                    </p>
                  )}
                </div>
              <div className="w-7 h-8 rounded-lg bg-white p-0.5 shrink-0 flex items-center justify-center">
                <img
                  src={PROGRAM_INFO.mascotLogoUrl}
                  alt=""
                  aria-hidden="true"
                  className="w-full h-full object-contain"
                />
              </div>
            </div>

            {/* Grade + Jersey */}
            <div className="grid grid-cols-2 gap-1.5 my-1.5">
              <div className="rounded-lg bg-slate-950/60 border border-white/15 px-2 py-1.5">
                <p className="text-[9px] font-extrabold uppercase tracking-wider text-blue-200">
                  {copy.gradeLabel}
                </p>
                <p className="text-xs font-black text-white truncate">
                  {gradeLabel || (lang === 'es' ? '6.º–8.º' : '6th–8th')}
                </p>
              </div>
              <div className="rounded-lg bg-slate-950/60 border border-white/15 px-2 py-1.5">
                <p className="text-[9px] font-extrabold uppercase tracking-wider text-blue-200">
                  {isOps ? copy.tierLabel : copy.jerseyLabel}
                </p>
                <p className="text-xs font-black text-amber-300 truncate">
                  {isOps ? tierBadgeLabel : `#${card.jerseyNumber || 'TBD'}`}
                </p>
              </div>
            </div>

            {/* 3 Non-Negotiable Pillars */}
            <div className="rounded-lg bg-slate-950/75 border border-amber-300/35 p-2 space-y-1">
              <p className="text-[9px] font-black uppercase tracking-wider text-amber-300 flex items-center gap-1">
                <Shield className="w-3 h-3 shrink-0" aria-hidden="true" />
                {copy.pillarsHeading}
              </p>
              <ul className="space-y-0.5 text-[10px] font-extrabold text-white leading-tight">
                {copy.pillarsItems.map((pillar) => (
                  <li key={pillar}>{pillar}</li>
                ))}
              </ul>
            </div>

            {/* Coach Note */}
            <div className="rounded-lg bg-white/10 border border-white/15 p-2 mt-1.5">
              <p className="text-[9px] font-extrabold uppercase tracking-wider text-amber-200">
                {copy.coachShoutOutLabel}
              </p>
              <p className="text-[10px] sm:text-[11px] font-medium text-blue-50 leading-snug line-clamp-2 mt-0.5">
                {shoutOutText}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Touch-First Action Bar Below Card (>= 44px tap targets) */}
      <div className="mt-2 space-y-1.5">
        <button
          type="button"
          onClick={() => onOpenPlayerTools(card)}
          className="w-full min-h-[44px] px-2.5 py-2 rounded-xl font-extrabold text-xs flex items-center justify-center gap-1.5 shadow-xs transition-opacity hover:opacity-95"
          style={{
            backgroundColor: roleMeta.accentHex,
            color: card.role === 'PG' ? '#0f172a' : '#ffffff',
          }}
        >
          <BookOpen className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span className="truncate">{copy.openToolsBtn}</span>
        </button>

        <div className="grid grid-cols-2 gap-1.5">
          <button
            type="button"
            onClick={onToggleFlip}
            aria-pressed={isFlipped}
            className="min-h-[44px] px-2 py-1.5 rounded-xl bg-white hover:bg-slate-100 border border-slate-300 text-slate-900 text-xs font-extrabold flex items-center justify-center gap-1 transition-colors"
          >
            <RotateCw className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>{isFlipped ? copy.frontBtn : copy.flipBtn}</span>
          </button>
          <button
            type="button"
            onClick={facesLocked ? onRequestUnlockPin : onOpenLightbox}
            className="min-h-[44px] px-2 py-1.5 rounded-xl bg-[#172554] hover:bg-[#1e3a8a] text-white text-xs font-extrabold flex items-center justify-center gap-1 transition-colors"
          >
            <Eye className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span className="truncate">{lang === 'es' ? 'Ver' : 'View'}</span>
          </button>
        </div>
      </div>
    </article>
  );
};
