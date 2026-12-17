import React, { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Expand, Images, Users, X } from 'lucide-react';
import { ParentLang } from '../data/programData';
import {
  DivisionTierKey,
  getRoleMeta,
  OFFICIAL_ROSTER_POSTERS,
  OfficialRosterPoster,
} from '../data/tradingCardsData';
import { BUNDLED_CARD_DATA_URLS } from '../data/bundledCardDataUrls';
import { MASTER_PROGRAM_17, MASTER_ROSTER_13 } from '../data/masterRoster21';

interface OfficialRosterPostersProps {
  lang: ParentLang;
  /** 'grid' renders both official posters (13 Official Roster + 4 Team Managers). 'single' highlights 1 poster. */
  variant?: 'grid' | 'single';
  posterId?: DivisionTierKey;
  /** Currently active division filter in Player Cards tab (optional highlight) */
  activeTier?: DivisionTierKey | 'all';
  onSelectTier?: (tier: DivisionTierKey) => void;
  onOpenPlayerCards?: () => void;
  compactHeader?: boolean;
}

const LiveOfficial13RosterPoster: React.FC<{
  lang: ParentLang;
  size?: 'card' | 'lightbox';
}> = ({ lang, size = 'card' }) => {
  const isEs = lang === 'es';
  const isLightbox = size === 'lightbox';

  return (
    <div
      className={`w-full h-full bg-gradient-to-b from-[#071535] via-[#0B2351] to-[#06112b] text-white flex flex-col justify-between select-none ${
        isLightbox ? 'p-4 sm:p-6 rounded-2xl border-2 border-amber-400' : 'p-2.5 sm:p-3.5'
      }`}
    >
      {/* Top Banner */}
      <div className="text-center border-b border-amber-400/40 pb-1.5 sm:pb-2">
        <div
          className={`font-athletic font-black tracking-wide text-amber-300 uppercase leading-none ${
            isLightbox ? 'text-xl sm:text-3xl' : 'text-xs sm:text-sm'
          }`}
        >
          MONTE VISTA BLUE DEVILS
        </div>
        <div
          className={`font-extrabold uppercase tracking-wider text-blue-100 mt-0.5 ${
            isLightbox ? 'text-xs sm:text-sm' : 'text-[8.5px] sm:text-[10px]'
          }`}
        >
          {isEs
            ? `PLANTEL OFICIAL VARONIL 2026–27 · ${MASTER_ROSTER_13.length} JUGADORES ACTIVOS`
            : `2026–27 BOYS OFFICIAL TEAM ROSTER · ${MASTER_ROSTER_13.length} ACTIVE PLAYERS`}
        </div>
      </div>

      {/* 12 Active Player Portraits Grid */}
      <div
        className={`grid ${
          isLightbox
            ? 'grid-cols-3 sm:grid-cols-4 gap-2.5 sm:gap-3 my-3 sm:my-4'
            : 'grid-cols-4 gap-1.5 my-2'
        }`}
      >
        {MASTER_ROSTER_13.map((player) => {
          const roleMeta = getRoleMeta(player.role);
          const photoSrc =
            BUNDLED_CARD_DATA_URLS[player.cardCode] || `./cards/mv_card_${player.cardCode}_official.webp`;
          return (
            <div
              key={player.cardCode}
              className="rounded-lg bg-slate-950/90 overflow-hidden flex flex-col border"
              style={{ borderColor: roleMeta.accentBrightHex }}
            >
              <div className="relative aspect-[3/4] w-full bg-slate-900 overflow-hidden">
                <img
                  src={photoSrc}
                  alt={player.name}
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-cover object-top"
                />
                <span
                  className={`absolute top-0.5 right-0.5 rounded px-1 font-black leading-tight ${
                    isLightbox ? 'text-[10px] py-0.5' : 'text-[7px]'
                  }`}
                  style={{
                    backgroundColor: roleMeta.accentHex,
                    color: player.role === 'PG' ? '#0f172a' : '#ffffff',
                  }}
                >
                  {player.role}
                </span>
              </div>
              <div className={isLightbox ? 'px-1.5 py-1 text-center' : 'px-1 py-0.5 text-center'}>
                <div
                  className={`font-black text-white truncate leading-tight ${
                    isLightbox ? 'text-[11px] sm:text-xs' : 'text-[7.5px] sm:text-[8.5px]'
                  }`}
                >
                  {player.name}
                </div>
                <div
                  className={`font-bold text-amber-300/90 truncate ${
                    isLightbox ? 'text-[9.5px]' : 'text-[6.5px]'
                  }`}
                >
                  #{player.cardCode} · {player.grade}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Bottom Footer Strip */}
      <div
        className={`text-center border-t border-amber-400/40 pt-1 text-amber-200 font-extrabold uppercase tracking-wider ${
          isLightbox ? 'text-[11px] sm:text-xs' : 'text-[7.5px] sm:text-[9px]'
        }`}
      >
        {isEs
          ? 'CO-ENTRENADORES GREEN (C105) Y NAIR · MVTEAM.WIN'
          : 'CO-COACHES GREEN (ROOM C105) & NAIR · MVTEAM.WIN'}
      </div>
    </div>
  );
};

const PosterVisual: React.FC<{
  poster: OfficialRosterPoster;
  lang: ParentLang;
  size?: 'card' | 'lightbox';
  className?: string;
}> = ({ poster, lang, size = 'card', className }) => {
  const [useFallback, setUseFallback] = useState(false);

  if (poster.isLiveRosterComposite) {
    return (
      <div className={size === 'lightbox' ? 'w-full max-w-4xl mx-auto' : className}>
        <LiveOfficial13RosterPoster lang={lang} size={size} />
      </div>
    );
  }

  const src = useFallback
    ? poster.bundledDataUrl || poster.fullAssetPath
    : poster.fullAssetPath || poster.bundledDataUrl;

  return (
    <img
      src={src}
      alt={lang === 'es' ? poster.titleEs : poster.titleEn}
      loading="lazy"
      decoding="async"
      onError={() => {
        if (!useFallback && poster.bundledDataUrl) {
          setUseFallback(true);
        }
      }}
      className={className}
    />
  );
};

export const OfficialRosterPosters: React.FC<OfficialRosterPostersProps> = ({
  lang,
  variant = 'grid',
  posterId = 'roster',
  activeTier,
  onSelectTier,
  onOpenPlayerCards,
  compactHeader = false,
}) => {
  const isEs = lang === 'es';
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);
  const touchStartX = useRef<number | null>(null);

  const totalPosters = OFFICIAL_ROSTER_POSTERS.length;

  const openPosterById = (id: DivisionTierKey) => {
    const idx = OFFICIAL_ROSTER_POSTERS.findIndex((p) => p.id === id);
    setLightboxIdx(idx >= 0 ? idx : 0);
  };

  useEffect(() => {
    if (lightboxIdx === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setLightboxIdx(null);
      } else if (e.key === 'ArrowRight') {
        setLightboxIdx((prev) => (prev === null ? null : (prev + 1) % totalPosters));
      } else if (e.key === 'ArrowLeft') {
        setLightboxIdx((prev) =>
          prev === null ? null : (prev - 1 + totalPosters) % totalPosters
        );
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightboxIdx, totalPosters]);

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null || lightboxIdx === null) return;
    const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
    const diff = endX - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(diff) > 48) {
      if (diff < 0) {
        setLightboxIdx((lightboxIdx + 1) % totalPosters);
      } else {
        setLightboxIdx((lightboxIdx - 1 + totalPosters) % totalPosters);
      }
    }
  };

  const activeLightboxPoster =
    lightboxIdx !== null ? OFFICIAL_ROSTER_POSTERS[lightboxIdx] : null;

  return (
    <>
      {variant === 'single' ? (
        (() => {
          const poster =
            OFFICIAL_ROSTER_POSTERS.find((p) => p.id === posterId) || OFFICIAL_ROSTER_POSTERS[0];
          return (
            <div
              className={`rounded-2xl bg-slate-950 border-2 ${poster.borderClass} overflow-hidden shadow-sm`}
            >
              <div className="p-3.5 sm:p-4 flex flex-col sm:flex-row sm:items-center gap-4">
                <button
                  type="button"
                  onClick={() => openPosterById(poster.id)}
                  aria-label={
                    isEs
                      ? `Ampliar póster oficial: ${poster.titleEs}`
                      : `Zoom official poster: ${poster.titleEn}`
                  }
                  className="group relative w-full sm:w-56 md:w-64 shrink-0 rounded-xl overflow-hidden border border-white/20 bg-slate-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 cursor-pointer"
                >
                  <PosterVisual
                    poster={poster}
                    lang={lang}
                    size="card"
                    className="w-full aspect-[3/4] object-cover object-top"
                  />
                  <span className="absolute bottom-2 right-2 inline-flex items-center gap-1 rounded-lg bg-slate-950/90 border border-white/25 px-2.5 py-1 text-[11px] font-extrabold text-white shadow-sm">
                    <Expand className="w-3.5 h-3.5 text-amber-300" aria-hidden="true" />
                    {isEs ? 'Ampliar' : 'Zoom'}
                  </span>
                </button>

                <div className="flex-1 text-white space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`inline-flex items-center rounded-lg px-2.5 py-0.5 text-xs font-black uppercase tracking-wide ${poster.badgeClass}`}
                    >
                      {isEs ? 'Póster Oficial 2026–27' : 'Official 2026–27 Poster'}
                    </span>
                  </div>
                  <h3 className="font-athletic text-lg sm:text-xl font-black leading-tight">
                    {isEs ? poster.titleEs : poster.titleEn}
                  </h3>
                  <p className="text-sm text-slate-300 leading-relaxed">
                    {isEs ? poster.subtitleEs : poster.subtitleEn}
                  </p>
                  <div className="pt-1 flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => openPosterById(poster.id)}
                      className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-extrabold text-xs sm:text-sm transition-colors cursor-pointer"
                    >
                      <Expand className="w-4 h-4 shrink-0" aria-hidden="true" />
                      {isEs ? 'Ver Póster Completo' : 'View Full Poster'}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          );
        })()
      ) : (
        <section
          aria-label={
            isEs
              ? 'Pósteres Oficiales del Plantel Varonil 2026–27'
              : 'Official 2026–27 Boys Team Roster Posters'
          }
          className="rounded-2xl bg-slate-950 text-white border-2 border-[#1e3a8a] p-4 sm:p-5 shadow-sm space-y-4"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <div className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-amber-300">
                <Images className="w-4 h-4 shrink-0" aria-hidden="true" />
                {isEs
                  ? `Pósteres Oficiales 2026–27 · ${MASTER_PROGRAM_17.length} Estudiantes`
                  : `Official 2026–27 Boys Roster Posters · ${MASTER_PROGRAM_17.length} Students`}
              </div>
              {!compactHeader && (
                <h2 className="font-athletic text-xl sm:text-2xl font-black text-white mt-0.5">
                  {isEs
                    ? `Plantel Oficial (${MASTER_ROSTER_13.length}) y Managers / Ops (4)`
                    : `Official Team Roster (${MASTER_ROSTER_13.length}) & Team Managers / Ops (4)`}
                </h2>
              )}
              <p className="text-xs sm:text-sm text-slate-300 mt-0.5">
                {isEs
                  ? 'Toca cualquier póster para verlo en pantalla completa con todos los retratos oficiales.'
                  : 'Tap any official poster to inspect full screen with every student portrait & position.'}
              </p>
            </div>

            {onOpenPlayerCards && (
              <button
                type="button"
                onClick={onOpenPlayerCards}
                className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-4 py-2 rounded-xl bg-yellow-400 hover:bg-yellow-300 text-slate-950 font-extrabold text-xs sm:text-sm shrink-0 transition-colors cursor-pointer"
              >
                {isEs
                  ? `Ver las ${MASTER_PROGRAM_17.length} Tarjetas Interactivas`
                  : `Open ${MASTER_PROGRAM_17.length} Interactive Cards`}
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {OFFICIAL_ROSTER_POSTERS.map((poster, idx) => {
              const isHighlighted = activeTier === poster.id;
              return (
                <article
                  key={poster.id}
                  className={`rounded-2xl bg-slate-900 border-2 overflow-hidden flex flex-col transition-all ${
                    isHighlighted
                      ? `${poster.borderClass} ring-2 ring-white/40 shadow-md`
                      : 'border-slate-700 hover:border-slate-500'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setLightboxIdx(idx)}
                    aria-label={
                      isEs
                        ? `Ampliar póster ${poster.titleEs}`
                        : `Open full-screen poster ${poster.titleEn}`
                    }
                    className="relative w-full text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 cursor-pointer"
                  >
                    <PosterVisual
                      poster={poster}
                      lang={lang}
                      size="card"
                      className="w-full aspect-[3/4] object-cover object-top bg-slate-950"
                    />
                    <span
                      className={`absolute top-2.5 left-2.5 inline-flex items-center rounded-lg px-2.5 py-1 text-[11px] font-black shadow-sm ${poster.badgeClass}`}
                    >
                      {isEs ? poster.titleEs : poster.titleEn}
                    </span>
                    <span className="absolute bottom-2.5 right-2.5 inline-flex items-center gap-1 rounded-lg bg-slate-950/90 border border-white/25 px-2.5 py-1.5 text-xs font-extrabold text-white shadow-md">
                      <Expand className="w-3.5 h-3.5 text-amber-300" aria-hidden="true" />
                      {isEs ? 'Ampliar' : 'Zoom'}
                    </span>
                  </button>

                  <div className="p-3 flex-1 flex flex-col justify-between gap-2.5">
                    <p className="text-xs text-slate-300 leading-snug">
                      {isEs ? poster.subtitleEs : poster.subtitleEn}
                    </p>

                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => setLightboxIdx(idx)}
                        className="flex-1 min-h-[40px] px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-extrabold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                      >
                        <Expand className="w-3.5 h-3.5 text-amber-300" aria-hidden="true" />
                        {isEs ? 'Pantalla Completa' : 'Full Screen'}
                      </button>

                      {onSelectTier && (
                        <button
                          type="button"
                          onClick={() => onSelectTier(poster.id)}
                          className={`min-h-[40px] px-3 py-1.5 rounded-xl text-xs font-extrabold inline-flex items-center justify-center gap-1 transition-colors cursor-pointer ${
                            isHighlighted
                              ? 'bg-amber-400 text-slate-950'
                              : 'bg-slate-800 hover:bg-slate-700 text-amber-200 border border-slate-600'
                          }`}
                        >
                          <Users className="w-3.5 h-3.5" aria-hidden="true" />
                          {isEs ? 'Filtrar' : 'Filter'}
                        </button>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      )}

      {/* FULL-SCREEN POSTER LIGHTBOX */}
      {activeLightboxPoster && lightboxIdx !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={isEs ? activeLightboxPoster.titleEs : activeLightboxPoster.titleEn}
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
          className="fixed inset-0 z-50 bg-slate-950/95 backdrop-blur-xs flex flex-col p-3 sm:p-5"
        >
          {/* Top Bar */}
          <div className="max-w-5xl w-full mx-auto flex items-center justify-between gap-3 pb-3">
            <div className="flex flex-wrap items-center gap-2 min-w-0">
              <span
                className={`inline-flex items-center rounded-lg px-2.5 py-1 text-xs font-black ${activeLightboxPoster.badgeClass}`}
              >
                {isEs ? activeLightboxPoster.titleEs : activeLightboxPoster.titleEn}
              </span>
              <span className="text-xs font-bold text-slate-300">
                {lightboxIdx + 1} / {totalPosters}
              </span>
            </div>

            <button
              type="button"
              onClick={() => setLightboxIdx(null)}
              aria-label={isEs ? 'Cerrar póster' : 'Close poster viewer'}
              className="min-h-[44px] min-w-[44px] rounded-xl bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>

          {/* Center Poster */}
          <div className="flex-1 min-h-0 max-w-5xl w-full mx-auto flex items-center justify-center gap-2 sm:gap-4">
            <button
              type="button"
              onClick={() =>
                setLightboxIdx((lightboxIdx - 1 + totalPosters) % totalPosters)
              }
              aria-label={isEs ? 'Póster anterior' : 'Previous poster'}
              className="hidden sm:flex min-h-[48px] min-w-[48px] rounded-xl bg-white/10 hover:bg-white/20 text-white items-center justify-center shrink-0 transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-6 h-6" aria-hidden="true" />
            </button>

            <div className="flex-1 h-full flex items-center justify-center overflow-auto py-1">
              <PosterVisual
                poster={activeLightboxPoster}
                lang={lang}
                size="lightbox"
                className="max-h-full max-w-full w-auto h-auto object-contain rounded-xl border-2 border-white/20 shadow-2xl bg-slate-900"
              />
            </div>

            <button
              type="button"
              onClick={() => setLightboxIdx((lightboxIdx + 1) % totalPosters)}
              aria-label={isEs ? 'Siguiente póster' : 'Next poster'}
              className="hidden sm:flex min-h-[48px] min-w-[48px] rounded-xl bg-white/10 hover:bg-white/20 text-white items-center justify-center shrink-0 transition-colors cursor-pointer"
            >
              <ChevronRight className="w-6 h-6" aria-hidden="true" />
            </button>
          </div>

          {/* Bottom Strip */}
          <div className="max-w-5xl w-full mx-auto pt-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <p className="text-xs sm:text-sm font-semibold text-slate-200">
              {isEs ? activeLightboxPoster.subtitleEs : activeLightboxPoster.subtitleEn}
            </p>
            <div className="flex items-center gap-2">
              {OFFICIAL_ROSTER_POSTERS.map((p, idx) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setLightboxIdx(idx)}
                  className={`min-h-[38px] px-3 py-1 rounded-lg text-xs font-extrabold border transition-colors cursor-pointer ${
                    idx === lightboxIdx
                      ? 'bg-amber-400 text-slate-950 border-amber-300'
                      : 'bg-slate-900 text-slate-200 border-slate-700 hover:bg-slate-800'
                  }`}
                >
                  {isEs ? p.titleEs : p.titleEn}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </>
  );
};
