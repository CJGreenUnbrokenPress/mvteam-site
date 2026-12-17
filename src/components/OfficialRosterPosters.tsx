import React, { useEffect, useState } from 'react';
import { Award, ChevronLeft, ChevronRight, Expand, Filter, Images, X } from 'lucide-react';
import { ParentLang } from '../data/programData';
import {
  BUNDLED_CARD_ASSET_PATHS,
  DivisionTierKey,
  OFFICIAL_ROSTER_POSTERS,
  OfficialRosterPoster,
} from '../data/tradingCardsData';
import { BUNDLED_CARD_DATA_URLS } from '../data/bundledCardDataUrls';
import { MASTER_PROGRAM_21, MASTER_TEAM_MANAGERS_4 } from '../data/masterRoster21';

interface PosterImageProps {
  poster: OfficialRosterPoster;
  alt: string;
  preferHighRes?: boolean;
  className?: string;
}

const PosterImage: React.FC<PosterImageProps> = ({
  poster,
  alt,
  preferHighRes = false,
  className = '',
}) => {
  const [src, setSrc] = useState<string>(
    preferHighRes ? poster.fullAssetPath : poster.bundledDataUrl || poster.fullAssetPath
  );
  const [imgFailed, setImgFailed] = useState<boolean>(false);

  useEffect(() => {
    setImgFailed(false);
    setSrc(preferHighRes ? poster.fullAssetPath : poster.bundledDataUrl || poster.fullAssetPath);
  }, [poster.id, poster.fullAssetPath, poster.bundledDataUrl, preferHighRes]);

  // Fallback 4-Manager grid only if the official poster image fails to load
  if ((poster.id === 'ops' && imgFailed) || (!poster.fullAssetPath && !poster.bundledDataUrl)) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`bg-gradient-to-br from-[#042F2E] via-[#0F766E] to-[#172554] p-3 sm:p-4 flex flex-col justify-between text-white ${
          preferHighRes ? 'w-[min(90vw,540px)] aspect-[3/4]' : ''
        } ${className}`}
      >
        <div className="text-center pt-5 pb-2 space-y-1">
          <div className="inline-flex items-center gap-1 rounded-full bg-amber-400/20 border border-amber-300/60 px-2.5 py-0.5 text-[10px] font-black uppercase tracking-wider text-amber-200">
            <Award className="w-3 h-3 shrink-0" aria-hidden="true" />
            Official Team Managers · Blue Devils Ops
          </div>
          <p className="font-athletic text-sm sm:text-base font-black text-white leading-tight">
            2026–27 Committed Ops Leadership ({MASTER_TEAM_MANAGERS_4.length})
          </p>
        </div>

        <div className="grid grid-cols-2 gap-2 flex-1 min-h-0 my-1">
          {MASTER_TEAM_MANAGERS_4.map((mgr) => {
            const portrait =
              BUNDLED_CARD_DATA_URLS[mgr.cardCode] || BUNDLED_CARD_ASSET_PATHS[mgr.cardCode] || '';
            return (
              <div
                key={mgr.cardCode}
                className="relative rounded-xl overflow-hidden border-2 border-amber-400/80 bg-slate-950 flex flex-col"
              >
                {portrait && (
                  <img
                    src={portrait}
                    alt={`${mgr.name} — Official Team Manager`}
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover object-top"
                  />
                )}
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950 via-slate-950/85 to-transparent px-2 pt-4 pb-1.5 text-left">
                  <p className="font-athletic text-[11px] sm:text-xs font-black text-white leading-tight truncate">
                    {mgr.name}
                  </p>
                  <p className="text-[9px] font-extrabold text-amber-300 leading-tight">
                    #{mgr.cardCode} · {mgr.grade}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        <p className="text-center text-[10px] font-extrabold uppercase tracking-wider text-teal-100/90 pt-1">
          Stats · Scorebook · Clock · Video · Bench Ops
        </p>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      decoding="async"
      onError={() => {
        if (src !== poster.bundledDataUrl && poster.bundledDataUrl) {
          setSrc(poster.bundledDataUrl);
        } else {
          setImgFailed(true);
        }
      }}
      className={className}
    />
  );
};

interface OfficialRosterPostersProps {
  lang: ParentLang;
  /** 'grid' renders all 3 posters side-by-side; 'single' renders one specific poster card */
  variant?: 'grid' | 'single';
  posterId?: DivisionTierKey;
  /** Optional active tier highlight & filter callback (used on PlayerCardsTab) */
  activeTier?: 'all' | DivisionTierKey;
  onSelectTier?: (tier: DivisionTierKey) => void;
  /** Optional CTA button (e.g. jump to Player Cards tab from TodayScheduleTab) */
  onOpenPlayerCards?: () => void;
  compactHeader?: boolean;
}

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

  useEffect(() => {
    if (lightboxIdx === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxIdx(null);
      else if (e.key === 'ArrowRight') {
        setLightboxIdx((prev) =>
          prev === null ? null : (prev + 1) % OFFICIAL_ROSTER_POSTERS.length
        );
      } else if (e.key === 'ArrowLeft') {
        setLightboxIdx((prev) =>
          prev === null
            ? null
            : (prev - 1 + OFFICIAL_ROSTER_POSTERS.length) % OFFICIAL_ROSTER_POSTERS.length
        );
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightboxIdx]);

  const openPosterById = (id: DivisionTierKey) => {
    const idx = OFFICIAL_ROSTER_POSTERS.findIndex((p) => p.id === id);
    setLightboxIdx(idx >= 0 ? idx : 0);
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
                  className="group relative w-full sm:w-44 md:w-52 shrink-0 rounded-xl overflow-hidden border border-white/20 bg-slate-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
                >
                  <PosterImage
                    poster={poster}
                    alt={isEs ? poster.titleEs : poster.titleEn}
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
                      className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-extrabold text-xs sm:text-sm transition-colors"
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
                  ? `Pósteres Oficiales 2026–27 · ${MASTER_PROGRAM_21.length} Estudiantes`
                  : `Official 2026–27 Boys Roster Posters · ${MASTER_PROGRAM_21.length} Students`}
              </div>
              {!compactHeader && (
                <h2 className="font-athletic text-xl sm:text-2xl font-black text-white mt-0.5">
                  {isEs
                    ? 'Plantel Oficial, Reservas Activas y Managers / Ops'
                    : 'Official Roster, Active Reserves & Team Managers / Ops'}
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
                className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-4 py-2 rounded-xl bg-yellow-400 hover:bg-yellow-300 text-slate-950 font-extrabold text-xs sm:text-sm shrink-0 transition-colors"
              >
                {isEs
                  ? `Ver las ${MASTER_PROGRAM_21.length} Tarjetas Interactivas`
                  : `Open ${MASTER_PROGRAM_21.length} Interactive Cards`}
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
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
                    className="relative w-full text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
                  >
                    <PosterImage
                      poster={poster}
                      alt={isEs ? poster.titleEs : poster.titleEn}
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
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => setLightboxIdx(idx)}
                        className="flex-1 inline-flex items-center justify-center gap-1 min-h-[44px] px-2.5 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold text-xs transition-colors"
                      >
                        <Expand className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        {isEs ? 'Ver Póster' : 'View Poster'}
                      </button>
                      {onSelectTier && (
                        <button
                          type="button"
                          onClick={() => onSelectTier(poster.id)}
                          className={`flex-1 inline-flex items-center justify-center gap-1 min-h-[44px] px-2.5 py-1.5 rounded-xl font-extrabold text-xs transition-colors ${
                            isHighlighted
                              ? poster.badgeClass
                              : 'bg-amber-400/90 hover:bg-amber-300 text-slate-950'
                          }`}
                        >
                          <Filter className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                          {isEs ? 'Filtrar' : 'Filter Cards'}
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

      {/* FULL-SCREEN TOUCH-FRIENDLY POSTER LIGHTBOX */}
      {activeLightboxPoster && lightboxIdx !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={isEs ? activeLightboxPoster.titleEs : activeLightboxPoster.titleEn}
          onClick={() => setLightboxIdx(null)}
          className="fixed inset-0 z-50 bg-slate-950/95 backdrop-blur-xs flex flex-col p-3 sm:p-5 overflow-y-auto"
        >
          {/* Top Bar */}
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-w-4xl w-full mx-auto flex items-center justify-between gap-3 pb-3 text-white shrink-0"
          >
            <div className="min-w-0">
              <span
                className={`inline-flex items-center rounded-lg px-2.5 py-0.5 text-xs font-black ${activeLightboxPoster.badgeClass}`}
              >
                {lightboxIdx + 1} / {OFFICIAL_ROSTER_POSTERS.length} ·{' '}
                {isEs ? activeLightboxPoster.titleEs : activeLightboxPoster.titleEn}
              </span>
              <p className="text-xs sm:text-sm text-slate-300 mt-1 truncate">
                {isEs ? activeLightboxPoster.subtitleEs : activeLightboxPoster.subtitleEn}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setLightboxIdx(null)}
              aria-label={isEs ? 'Cerrar póster' : 'Close poster'}
              className="inline-flex items-center justify-center min-w-[44px] min-h-[44px] rounded-xl bg-white/15 hover:bg-white/25 text-white border border-white/25 shrink-0"
            >
              <X className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>

          {/* Poster Image Container */}
          <div
            onClick={(e) => e.stopPropagation()}
            className="flex-1 max-w-4xl w-full mx-auto flex items-center justify-center min-h-0"
          >
            <PosterImage
              poster={activeLightboxPoster}
              alt={isEs ? activeLightboxPoster.titleEs : activeLightboxPoster.titleEn}
              preferHighRes={true}
              className="max-h-[78vh] w-auto max-w-full rounded-xl border-2 border-white/20 shadow-2xl object-contain"
            />
          </div>

          {/* Bottom Prev / Next + Poster Switcher Pills */}
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-w-4xl w-full mx-auto pt-3 flex flex-wrap items-center justify-between gap-2 shrink-0"
          >
            <button
              type="button"
              onClick={() =>
                setLightboxIdx(
                  (lightboxIdx - 1 + OFFICIAL_ROSTER_POSTERS.length) %
                    OFFICIAL_ROSTER_POSTERS.length
                )
              }
              className="inline-flex items-center gap-1.5 min-h-[44px] px-4 py-2 rounded-xl bg-white/15 hover:bg-white/25 text-white font-extrabold text-xs sm:text-sm"
            >
              <ChevronLeft className="w-4 h-4" aria-hidden="true" />
              {isEs ? 'Anterior' : 'Previous'}
            </button>

            <div className="flex flex-wrap justify-center gap-1.5">
              {OFFICIAL_ROSTER_POSTERS.map((p, i) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setLightboxIdx(i)}
                  className={`min-h-[44px] px-3 py-1.5 rounded-xl text-xs font-extrabold transition-colors ${
                    i === lightboxIdx
                      ? p.badgeClass
                      : 'bg-white/10 hover:bg-white/20 text-slate-200'
                  }`}
                >
                  {isEs ? p.titleEs : p.titleEn}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() =>
                setLightboxIdx((lightboxIdx + 1) % OFFICIAL_ROSTER_POSTERS.length)
              }
              className="inline-flex items-center gap-1.5 min-h-[44px] px-4 py-2 rounded-xl bg-white/15 hover:bg-white/25 text-white font-extrabold text-xs sm:text-sm"
            >
              {isEs ? 'Siguiente' : 'Next'}
              <ChevronRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}
    </>
  );
};
