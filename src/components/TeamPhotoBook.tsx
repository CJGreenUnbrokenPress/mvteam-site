import React, { useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  Calendar,
  ChevronLeft,
  ChevronRight,
  FolderOpen,
  Grid2X2,
  LayoutGrid,
  Lock,
  Sparkles,
  Unlock,
  X,
} from 'lucide-react';
import {
  DEFAULT_ALBUM_SETTINGS,
  DEFAULT_GIRLS_ALBUM_SETTINGS,
  ParentLang,
  PhotoCropFocus,
  PublicProgramState,
  ScheduleTeam,
  SHELL_COPY,
  TeamPhoto,
} from '../data/programData';
import {
  isLegacyOpsPosterRow,
  isLegacyReservesOrOldRosterPosterRow,
  isOfficialOpsManagersPoster,
  isPurgedStudent,
  OPS_MANAGERS_POSTER_CAPTION_EN,
  OPS_MANAGERS_POSTER_CAPTION_ES,
  OPS_MANAGERS_POSTER_SRC,
} from '../data/masterRoster21';
import { fetchFamilyPhotos, sortPhotosByOrder } from '../utils/appsScript';
import { DrivePhotoImg } from './DrivePhotoImg';

interface TeamPhotoBookProps {
  lang: ParentLang;
  activeTeam: ScheduleTeam;
  publicState: PublicProgramState;
}

function getCropClass(focus: PhotoCropFocus): string {
  if (focus === 'top') return 'object-top';
  if (focus === 'bottom') return 'object-bottom';
  return 'object-center';
}

export const TeamPhotoBook: React.FC<TeamPhotoBookProps> = ({
  lang,
  activeTeam,
  publicState,
}) => {
  const copy = SHELL_COPY[lang].today;
  const teamSlice = publicState.teams?.[activeTeam];
  const fallbackAlbum =
    activeTeam === 'girls' ? DEFAULT_GIRLS_ALBUM_SETTINGS : DEFAULT_ALBUM_SETTINGS;
  const album = teamSlice?.albumSettings || fallbackAlbum;
  const teamPublicPhotos = teamSlice?.publicPhotos ?? (activeTeam === 'boys' ? publicState.publicPhotos : []);

  // Family PIN Unlock State
  const [familyPinInput, setFamilyPinInput] = useState<string>('');
  const [unlockedPin, setUnlockedPin] = useState<string>('');
  const [familyUnlocked, setFamilyUnlocked] = useState<boolean>(false);
  const [familyPhotos, setFamilyPhotos] = useState<TeamPhoto[]>([]);
  const [familyFolderOverride, setFamilyFolderOverride] = useState<string | undefined>(undefined);
  const [familyPinMsg, setFamilyPinMsg] = useState<string | null>(null);
  const [familyLoading, setFamilyLoading] = useState<boolean>(false);

  // Full-Screen Photo Book Lightbox (index into visiblePhotos)
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);

  // Reset team-scoped family photos whenever the user switches Boys <-> Girls hub
  useEffect(() => {
    setFamilyUnlocked(false);
    setUnlockedPin('');
    setFamilyPhotos([]);
    setFamilyFolderOverride(undefined);
    setFamilyPinMsg(null);
    setLightboxIdx(null);
  }, [activeTeam]);

  const handleUnlockFamilyPhotos = async (e: React.FormEvent) => {
    e.preventDefault();
    setFamilyLoading(true);
    setFamilyPinMsg(null);
    const pinTrimmed = familyPinInput.trim();
    const res = await fetchFamilyPhotos(pinTrimmed, activeTeam);
    setFamilyLoading(false);
    if (res.ok) {
      setFamilyUnlocked(true);
      setUnlockedPin(pinTrimmed);
      setFamilyPhotos(res.photos);
      if (res.sharedDriveFolderUrl) setFamilyFolderOverride(res.sharedDriveFolderUrl);
      if (res.message) setFamilyPinMsg(res.message);
    } else {
      setFamilyUnlocked(false);
      setUnlockedPin('');
      setFamilyPinMsg(
        res.message ||
          (lang === 'es' ? 'PIN familiar incorrecto.' : 'Incorrect Family PIN.')
      );
    }
  };

  // Merge public + unlocked family photos in exact sortOrder:
  // 1. Exclude individual polaroids of the 8 former Ops students who quit.
  // 2. Intercept & replace any legacy 12/13-student Ops Crew poster row with `/ops-managers-poster.jpg?v=ops4`.
  // 3. Guarantee our wide gold-framed 4-Manager poster is always visible for Boys (never duplicated).
  const visiblePhotos = useMemo(() => {
    const map = new Map<string, TeamPhoto>();
    let hasOpsPoster = false;

    const addSafePhoto = (p: TeamPhoto) => {
      if (isPurgedStudent(p.caption) || isPurgedStudent(p.captionEs)) return;
      if (activeTeam === 'boys' && isLegacyReservesOrOldRosterPosterRow(p)) return;

      if (activeTeam === 'boys' && (isOfficialOpsManagersPoster(p) || isLegacyOpsPosterRow(p))) {
        if (hasOpsPoster) return;
        hasOpsPoster = true;
        map.set('official-ops-managers-4-poster', {
          ...p,
          id: 'official-ops-managers-4-poster',
          fileId: '',
          driveFileId: '',
          url: OPS_MANAGERS_POSTER_SRC,
          thumbnailUrl: OPS_MANAGERS_POSTER_SRC,
          caption: OPS_MANAGERS_POSTER_CAPTION_EN,
          captionEs: OPS_MANAGERS_POSTER_CAPTION_ES,
          size: 'wide',
          frameStyle: 'gold',
          cropFocus: 'top',
        });
        return;
      }

      map.set(p.id, p);
    };

    for (const p of teamPublicPhotos) {
      addSafePhoto(p);
    }
    if (familyUnlocked) {
      for (const p of familyPhotos) {
        addSafePhoto(p);
      }
    }

    if (activeTeam === 'boys' && !hasOpsPoster) {
      map.set('official-ops-managers-4-poster', {
        id: 'official-ops-managers-4-poster',
        fileId: '',
        driveFileId: '',
        caption: OPS_MANAGERS_POSTER_CAPTION_EN,
        captionEs: OPS_MANAGERS_POSTER_CAPTION_ES,
        date: '2026-12-16',
        dateIso: '2026-12-16',
        chapter: 'Official Team Posters',
        size: 'wide',
        frameStyle: 'gold',
        cropFocus: 'top',
        tier: 'public',
        visibility: 'public',
        sortOrder: 0,
        thumbnailUrl: OPS_MANAGERS_POSTER_SRC,
        url: OPS_MANAGERS_POSTER_SRC,
      });
    }

    return sortPhotosByOrder(Array.from(map.values()));
  }, [teamPublicPhotos, familyUnlocked, familyPhotos, activeTeam]);

  // Group into ordered chapters for the 'photobook' scrapbook spread
  const chapterGroups = useMemo(() => {
    const groups: { chapter: string; items: { photo: TeamPhoto; globalIdx: number }[] }[] = [];
    const byChapter = new Map<string, { photo: TeamPhoto; globalIdx: number }[]>();

    visiblePhotos.forEach((photo, globalIdx) => {
      const ch = photo.chapter?.trim() || 'Practice';
      if (!byChapter.has(ch)) {
        const list: { photo: TeamPhoto; globalIdx: number }[] = [];
        byChapter.set(ch, list);
        groups.push({ chapter: ch, items: list });
      }
      byChapter.get(ch)!.push({ photo, globalIdx });
    });

    return groups;
  }, [visiblePhotos]);

  // Keyboard navigation in Full-Screen Photo Book Lightbox
  useEffect(() => {
    if (lightboxIdx === null || visiblePhotos.length === 0) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setLightboxIdx(null);
      } else if (e.key === 'ArrowRight') {
        setLightboxIdx((prev) =>
          prev === null ? null : (prev + 1) % visiblePhotos.length
        );
      } else if (e.key === 'ArrowLeft') {
        setLightboxIdx((prev) =>
          prev === null ? null : (prev - 1 + visiblePhotos.length) % visiblePhotos.length
        );
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightboxIdx, visiblePhotos.length]);

  // Clamp lightbox index if visiblePhotos shrinks (e.g., hiding family photos)
  useEffect(() => {
    if (lightboxIdx !== null && lightboxIdx >= visiblePhotos.length) {
      setLightboxIdx(visiblePhotos.length > 0 ? visiblePhotos.length - 1 : null);
    }
  }, [lightboxIdx, visiblePhotos.length]);

  const effectiveSharedFolderUrl =
    familyFolderOverride || teamSlice?.sharedDriveFolderUrl || publicState.sharedDriveFolderUrl || '';

  const activeLightboxPhoto =
    lightboxIdx !== null && visiblePhotos[lightboxIdx] ? visiblePhotos[lightboxIdx] : null;

  const layoutLabel =
    album.layout === 'photobook'
      ? lang === 'es'
        ? 'Álbum Scrapbook'
        : 'Photo Book Spread'
      : album.layout === 'mosaic'
        ? lang === 'es'
          ? 'Mosaico Editorial'
          : 'Magazine Mosaic'
        : lang === 'es'
          ? 'Cuadrícula Clásica'
          : 'Classic Grid';

  return (
    <section
      aria-label={album.title || copy.highlightsTitle}
      className={`rounded-2xl border-2 p-5 sm:p-6 shadow-sm space-y-5 ${
        album.layout === 'photobook'
          ? 'bg-[#faf6ee] border-[#1e3a8a]/30'
          : 'bg-white border-slate-300'
      }`}
    >
      {/* Album Header */}
      <div className="flex flex-col md:flex-row md:items-start justify-between gap-4 border-b border-slate-200/90 pb-4">
        <div>
          <div className="flex flex-wrap items-center gap-2 mb-1">
            <span className="inline-flex items-center gap-1.5 rounded-md bg-[#172554] text-amber-300 px-2.5 py-1 text-xs font-extrabold uppercase tracking-wider">
              {album.layout === 'photobook' ? (
                <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
              ) : album.layout === 'mosaic' ? (
                <LayoutGrid className="w-3.5 h-3.5" aria-hidden="true" />
              ) : (
                <Grid2X2 className="w-3.5 h-3.5" aria-hidden="true" />
              )}
              {layoutLabel}
            </span>
            {visiblePhotos.length > 0 && (
              <span className="text-xs font-bold text-slate-600">
                {visiblePhotos.length}{' '}
                {visiblePhotos.length === 1
                  ? lang === 'es'
                    ? 'foto'
                    : 'photo'
                  : lang === 'es'
                    ? 'fotos'
                    : 'photos'}
              </span>
            )}
          </div>
          <h2 className="font-athletic text-2xl sm:text-3xl font-black text-[#172554]">
            {album.title || copy.highlightsTitle}
          </h2>
          <p className="text-sm sm:text-base text-slate-700 mt-0.5">
            {album.subtitle || copy.highlightsSub}
          </p>
        </div>

        {effectiveSharedFolderUrl && (
          <a
            href={effectiveSharedFolderUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="shrink-0 inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2 rounded-xl bg-[#1e3a8a] hover:bg-[#172554] text-white font-bold text-sm transition-colors"
          >
            <FolderOpen className="w-4 h-4 shrink-0" aria-hidden="true" />
            {copy.openFolderBtn}
          </a>
        )}
      </div>

      {/* 4-Digit Family PIN Unlock Bar */}
      <div className="rounded-xl bg-white/90 border border-slate-300 p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        {!familyUnlocked ? (
          <form
            onSubmit={handleUnlockFamilyPhotos}
            className="flex flex-wrap items-center gap-2 w-full"
          >
            <label className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#172554] mr-1">
              <Lock className="w-4 h-4 text-[#1e3a8a]" aria-hidden="true" />
              {copy.unlockFamilyLabel}:
            </label>
            <input
              type="password"
              inputMode="numeric"
              maxLength={8}
              value={familyPinInput}
              onChange={(e) => setFamilyPinInput(e.target.value)}
              placeholder={copy.unlockFamilyPlaceholder}
              aria-label={copy.unlockFamilyLabel}
              className="w-36 min-h-[44px] px-3 py-2 rounded-lg bg-white border border-slate-300 text-sm font-bold text-slate-900 focus:outline-none focus:border-[#1e3a8a]"
            />
            <button
              type="submit"
              disabled={familyLoading || !familyPinInput.trim()}
              className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-4 py-2 rounded-lg bg-[#172554] hover:bg-[#1e3a8a] disabled:opacity-50 text-white font-bold text-sm transition-colors"
            >
              <Unlock className="w-4 h-4 shrink-0" aria-hidden="true" />
              {familyLoading
                ? lang === 'es'
                  ? 'Abriendo...'
                  : 'Unlocking...'
                : copy.unlockFamilyBtn}
            </button>
            {familyPinMsg && (
              <span className="text-xs font-bold text-amber-900">{familyPinMsg}</span>
            )}
          </form>
        ) : (
          <div className="flex flex-wrap items-center justify-between gap-2 w-full">
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-md bg-emerald-100 border border-emerald-300 px-2.5 py-1 text-xs font-extrabold text-emerald-900">
                <Unlock className="w-3.5 h-3.5" aria-hidden="true" />
                {copy.familyUnlockedBadge}
              </span>
              {familyPinMsg && (
                <span className="text-xs font-semibold text-slate-700">{familyPinMsg}</span>
              )}
            </div>
            <button
              type="button"
              onClick={() => {
                setFamilyUnlocked(false);
                setFamilyPinInput('');
                setFamilyPinMsg(null);
              }}
              className="min-h-[44px] px-3 py-1.5 rounded-lg bg-white hover:bg-slate-100 border border-slate-300 text-xs font-bold text-slate-800"
            >
              {copy.lockFamilyBtn}
            </button>
          </div>
        )}
      </div>

      {/* EMPTY STATE */}
      {visiblePhotos.length === 0 ? (
        <div className="rounded-xl bg-white/80 border border-dashed border-slate-300 p-8 text-center text-sm text-slate-700 space-y-1">
          <p className="font-bold text-[#172554]">
            {activeTeam === 'girls'
              ? lang === 'es'
                ? 'Aún no hay fotos femeniles publicadas — la Entrenadora Ms. Savana Hoover puede subir momentos desde el Panel del Coach.'
                : 'No Girls highlight photos posted yet — Coach Ms. Savana Hoover can upload practice & game moments from Coach Toolkit.'
              : copy.publicEmpty}
          </p>
        </div>
      ) : album.layout === 'photobook' ? (
        /* =====================================================================
           LAYOUT 1: SCRAPBOOK / PHOTO BOOK SPREAD (CHAPTER DIVIDERS + FRAMES)
           ===================================================================== */
        <div className="space-y-7">
          {chapterGroups.map((group) => (
            <div key={group.chapter} className="space-y-4">
              {/* Chapter Divider */}
              <div className="flex items-center gap-3">
                <span className="inline-flex items-center gap-1.5 rounded-lg bg-[#172554] text-white px-3 py-1 text-xs font-extrabold uppercase tracking-wider shadow-xs">
                  <Sparkles className="w-3.5 h-3.5 text-amber-300" aria-hidden="true" />
                  {group.chapter}
                </span>
                <div className="h-px flex-1 bg-amber-400/60" />
                <span className="text-xs font-bold text-slate-600">
                  {group.items.length}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 items-start">
                {group.items.map(({ photo, globalIdx }, idxInChapter) => {
                  const captionText =
                    lang === 'es' && photo.captionEs ? photo.captionEs : photo.caption;
                  const tiltClass =
                    photo.frameStyle === 'polaroid'
                      ? idxInChapter % 2 === 0
                        ? '-rotate-1 hover:rotate-0'
                        : 'rotate-1 hover:rotate-0'
                      : '';
                  const spanClass =
                    photo.size === 'hero'
                      ? 'sm:col-span-2'
                      : photo.size === 'wide'
                        ? 'sm:col-span-2'
                        : '';
                  const aspectClass =
                    photo.size === 'wide'
                      ? 'aspect-video'
                      : photo.size === 'hero'
                        ? 'aspect-[16/10]'
                        : 'aspect-[4/3]';

                  const frameWrapperClass =
                    photo.frameStyle === 'matte'
                      ? 'bg-[#172554] text-white p-3 rounded-xl border-2 border-[#1e3a8a] shadow-md'
                      : photo.frameStyle === 'gold'
                        ? 'bg-gradient-to-br from-amber-100 via-amber-50 to-white text-slate-950 p-3 rounded-xl border-2 border-amber-500 shadow-md'
                        : 'bg-white text-slate-950 p-2.5 pb-4 rounded-md border border-slate-200 shadow-md';

                  return (
                    <button
                      key={photo.id}
                      type="button"
                      onClick={() => setLightboxIdx(globalIdx)}
                      className={`group text-left transition-transform duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1e3a8a] ${spanClass} ${tiltClass} ${frameWrapperClass}`}
                    >
                      <div
                        className={`${
                          isOfficialOpsManagersPoster(photo) ? 'aspect-[4/5] sm:aspect-[16/11] bg-[#0B1E3D]' : `${aspectClass} bg-slate-200`
                        } w-full overflow-hidden rounded-sm relative ${
                          photo.frameStyle === 'matte' ? 'ring-2 ring-white/80' : ''
                        }`}
                      >
                        <DrivePhotoImg
                          photo={photo}
                          alt={captionText}
                          accessPin={unlockedPin || undefined}
                          className={`w-full h-full ${
                            isOfficialOpsManagersPoster(photo)
                              ? 'object-contain bg-[#0B1E3D]'
                              : `object-cover ${getCropClass(photo.cropFocus)}`
                          } group-hover:scale-[1.03] transition-transform duration-300`}
                        />
                        <span
                          className={`absolute top-2 left-2 rounded-md px-2 py-0.5 text-[11px] font-extrabold uppercase ${
                            photo.tier === 'family'
                              ? 'bg-amber-500 text-slate-950'
                              : 'bg-[#172554]/90 text-white'
                          }`}
                        >
                          {photo.tier === 'family'
                            ? lang === 'es'
                              ? 'Familia'
                              : 'Family'
                            : lang === 'es'
                              ? 'Público · FERPA'
                              : 'Public · FERPA'}
                        </span>
                      </div>

                      <div className="pt-3 px-1">
                        <div className="flex items-center justify-between gap-2 text-[11px] font-bold uppercase tracking-wider opacity-75">
                          <span className="inline-flex items-center gap-1">
                            <Calendar className="w-3 h-3" aria-hidden="true" />
                            {photo.date}
                          </span>
                          <span>{photo.chapter}</span>
                        </div>
                        <p className="font-bold text-sm sm:text-base leading-snug mt-1 line-clamp-2">
                          {captionText}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      ) : album.layout === 'mosaic' ? (
        /* =====================================================================
           LAYOUT 2: SPORTS MAGAZINE BENTO GRID (HERO 2x2, WIDE 16:9, NORMAL)
           ===================================================================== */
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 grid-flow-dense gap-4">
          {visiblePhotos.map((photo, globalIdx) => {
            const captionText =
              lang === 'es' && photo.captionEs ? photo.captionEs : photo.caption;
            const spanClass =
              photo.size === 'hero'
                ? 'sm:col-span-2 sm:row-span-2'
                : photo.size === 'wide'
                  ? 'sm:col-span-2'
                  : '';
            const heightClass =
              photo.size === 'hero'
                ? 'min-h-[300px] sm:min-h-[420px]'
                : photo.size === 'wide'
                  ? 'aspect-video'
                  : 'aspect-[4/3]';
            const borderAccent =
              photo.frameStyle === 'gold'
                ? 'border-2 border-amber-500'
                : photo.frameStyle === 'matte'
                  ? 'border-2 border-[#172554]'
                  : 'border border-slate-300';

            return (
              <button
                key={photo.id}
                type="button"
                onClick={() => setLightboxIdx(globalIdx)}
                className={`group relative overflow-hidden rounded-2xl bg-slate-900 text-left shadow-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 ${spanClass} ${heightClass} ${borderAccent}`}
              >
                <DrivePhotoImg
                  photo={photo}
                  alt={captionText}
                  accessPin={unlockedPin || undefined}
                  className={`w-full h-full ${
                    isOfficialOpsManagersPoster(photo)
                      ? 'object-contain bg-[#0B1E3D]'
                      : `object-cover ${getCropClass(photo.cropFocus)}`
                  } group-hover:scale-[1.04] transition-transform duration-300`}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/25 to-transparent" />
                <div className="absolute top-2.5 left-2.5 flex flex-wrap gap-1.5">
                  <span className="rounded-md bg-[#172554]/90 text-amber-300 px-2 py-0.5 text-[11px] font-extrabold uppercase">
                    {photo.chapter}
                  </span>
                  {photo.tier === 'family' && (
                    <span className="rounded-md bg-amber-500 text-slate-950 px-2 py-0.5 text-[11px] font-extrabold uppercase">
                      {lang === 'es' ? 'Familia' : 'Family'}
                    </span>
                  )}
                </div>
                <div className="absolute bottom-0 inset-x-0 p-3.5 text-white">
                  <p className="text-[11px] font-bold text-blue-200">{photo.date}</p>
                  <p
                    className={`font-athletic font-black leading-snug mt-0.5 ${
                      photo.size === 'hero' ? 'text-lg sm:text-2xl' : 'text-sm sm:text-base'
                    }`}
                  >
                    {captionText}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      ) : (
        /* =====================================================================
           LAYOUT 3: CLASSIC UNIFORM ALBUM GRID
           ===================================================================== */
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {visiblePhotos.map((photo, globalIdx) => {
            const captionText =
              lang === 'es' && photo.captionEs ? photo.captionEs : photo.caption;
            const borderAccent =
              photo.frameStyle === 'gold'
                ? 'border-2 border-amber-500'
                : photo.frameStyle === 'matte'
                  ? 'border-2 border-[#172554]'
                  : 'border border-slate-300';

            return (
              <button
                key={photo.id}
                type="button"
                onClick={() => setLightboxIdx(globalIdx)}
                className={`group text-left rounded-xl overflow-hidden bg-white shadow-xs hover:shadow-md transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1e3a8a] ${borderAccent}`}
              >
                <div className="aspect-[16/10] w-full bg-slate-200 overflow-hidden relative">
                  <DrivePhotoImg
                    photo={photo}
                    alt={captionText}
                    accessPin={unlockedPin || undefined}
                    className={`w-full h-full ${
                      isOfficialOpsManagersPoster(photo)
                        ? 'object-contain bg-[#0B1E3D]'
                        : `object-cover ${getCropClass(photo.cropFocus)}`
                    } group-hover:scale-[1.03] transition-transform duration-300`}
                  />
                  <span
                    className={`absolute top-2 left-2 rounded-md px-2 py-0.5 text-[11px] font-extrabold uppercase ${
                      photo.tier === 'family'
                        ? 'bg-amber-500 text-slate-950'
                        : 'bg-[#172554]/90 text-white'
                    }`}
                  >
                    {photo.tier === 'family'
                      ? lang === 'es'
                        ? 'Familia'
                        : 'Family'
                      : photo.chapter}
                  </span>
                </div>
                <div className="p-3.5">
                  <div className="flex items-center justify-between text-xs font-bold text-slate-600">
                    <span>{photo.date}</span>
                    <span>{photo.chapter}</span>
                  </div>
                  <p className="font-bold text-sm sm:text-base text-slate-950 line-clamp-2 mt-1">
                    {captionText}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      )}

      {/* FULL-SCREEN PHOTO BOOK LIGHTBOX WITH NEXT / PREV & KEYBOARD ARROWS */}
      {activeLightboxPhoto && lightboxIdx !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Team Photo Book Lightbox"
          onClick={() => setLightboxIdx(null)}
          className="fixed inset-0 z-50 bg-slate-950/90 flex items-center justify-center p-3 sm:p-6"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-2xl overflow-hidden max-w-4xl w-full shadow-2xl border-2 border-amber-400 flex flex-col max-h-[92vh]"
          >
            {/* Lightbox Top Bar */}
            <div className="bg-[#172554] text-white px-4 py-2.5 flex items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-md bg-amber-500 text-slate-950 px-2.5 py-0.5 text-xs font-extrabold uppercase">
                  {activeLightboxPhoto.chapter}
                </span>
                <span className="text-xs font-bold text-blue-200 tabular-nums">
                  {lang === 'es'
                    ? `Página ${lightboxIdx + 1} de ${visiblePhotos.length}`
                    : `Page ${lightboxIdx + 1} of ${visiblePhotos.length}`}
                </span>
              </div>
              <button
                type="button"
                aria-label="Close lightbox"
                onClick={() => setLightboxIdx(null)}
                className="min-h-[40px] min-w-[40px] rounded-lg bg-white/15 hover:bg-white/25 text-white flex items-center justify-center"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>

            {/* High-Res Photo Stage */}
            <div className="relative bg-slate-950 flex-1 flex items-center justify-center min-h-[260px] overflow-hidden">
              <DrivePhotoImg
                photo={activeLightboxPhoto}
                alt={activeLightboxPhoto.caption}
                accessPin={unlockedPin || undefined}
                eager
                className="max-h-[65vh] w-full object-contain"
              />

              {visiblePhotos.length > 1 && (
                <>
                  <button
                    type="button"
                    aria-label={lang === 'es' ? 'Foto anterior' : 'Previous photo'}
                    onClick={() =>
                      setLightboxIdx(
                        (lightboxIdx - 1 + visiblePhotos.length) % visiblePhotos.length
                      )
                    }
                    className="absolute left-2 sm:left-4 top-1/2 -translate-y-1/2 min-h-[48px] min-w-[48px] rounded-full bg-slate-900/80 hover:bg-amber-500 hover:text-slate-950 text-white border border-white/25 flex items-center justify-center transition-colors shadow-lg"
                  >
                    <ChevronLeft className="w-6 h-6" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    aria-label={lang === 'es' ? 'Siguiente foto' : 'Next photo'}
                    onClick={() => setLightboxIdx((lightboxIdx + 1) % visiblePhotos.length)}
                    className="absolute right-2 sm:right-4 top-1/2 -translate-y-1/2 min-h-[48px] min-w-[48px] rounded-full bg-slate-900/80 hover:bg-amber-500 hover:text-slate-950 text-white border border-white/25 flex items-center justify-center transition-colors shadow-lg"
                  >
                    <ChevronRight className="w-6 h-6" aria-hidden="true" />
                  </button>
                </>
              )}
            </div>

            {/* Caption & Controls Footer */}
            <div className="p-4 sm:p-5 bg-white flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <p className="text-xs font-extrabold uppercase tracking-wider text-slate-600">
                  {activeLightboxPhoto.date} · {activeLightboxPhoto.chapter}
                </p>
                <p className="font-bold text-base sm:text-lg text-slate-950 mt-0.5">
                  {lang === 'es' && activeLightboxPhoto.captionEs
                    ? activeLightboxPhoto.captionEs
                    : activeLightboxPhoto.caption}
                </p>
              </div>
              {visiblePhotos.length > 1 && (
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() =>
                      setLightboxIdx(
                        (lightboxIdx - 1 + visiblePhotos.length) % visiblePhotos.length
                      )
                    }
                    className="min-h-[44px] px-3.5 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 border border-slate-300 text-sm font-bold text-slate-900"
                  >
                    ← {lang === 'es' ? 'Anterior' : 'Prev'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setLightboxIdx((lightboxIdx + 1) % visiblePhotos.length)}
                    className="min-h-[44px] px-3.5 py-2 rounded-lg bg-[#172554] hover:bg-[#1e3a8a] text-sm font-bold text-white"
                  >
                    {lang === 'es' ? 'Siguiente' : 'Next'} →
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
