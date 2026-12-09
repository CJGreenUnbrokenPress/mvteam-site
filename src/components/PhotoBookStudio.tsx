import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Camera,
  Check,
  Edit3,
  Grid2X2,
  ImagePlus,
  LayoutGrid,
  Loader2,
  RefreshCw,
  Save,
  Star,
  Trash2,
  X,
} from 'lucide-react';
import {
  AlbumLayout,
  AlbumSettings,
  DEFAULT_ALBUM_SETTINGS,
  DEFAULT_GIRLS_ALBUM_SETTINGS,
  PHOTO_CHAPTER_PRESETS,
  PhotoCropFocus,
  PhotoFrameStyle,
  PhotoSize,
  PhotoVisibility,
  PublicProgramState,
  ScheduleTeam,
  TeamPhoto,
  updateTeamSlice,
} from '../data/programData';
import {
  compressImageToJpegBase64,
  extractDriveFileId,
  getPhoenixNow,
} from '../utils/helpers';
import {
  deletePhotoInCloud,
  fetchAllCoachPhotos,
  loadCachedFamilyPhotos,
  normalizePhoto,
  publishAlbumSettingsToCloud,
  reorderPhotosInCloud,
  saveCachedFamilyPhotos,
  sortPhotosByOrder,
  updatePhotoInCloud,
  uploadPhotoToCloud,
} from '../utils/appsScript';
import { DrivePhotoImg, primePhotoBase64Cache } from './DrivePhotoImg';

interface PhotoBookStudioProps {
  team: ScheduleTeam;
  coachPin: string;
  publicState: PublicProgramState;
  onUpdatePublicState: (updater: (prev: PublicProgramState) => PublicProgramState) => void;
}

function getCropClass(focus: PhotoCropFocus): string {
  if (focus === 'top') return 'object-top';
  if (focus === 'bottom') return 'object-bottom';
  return 'object-center';
}

export const PhotoBookStudio: React.FC<PhotoBookStudioProps> = ({
  team,
  coachPin,
  publicState,
  onUpdatePublicState,
}) => {
  const isGirls = team === 'girls';
  const fallbackAlbum = isGirls ? DEFAULT_GIRLS_ALBUM_SETTINGS : DEFAULT_ALBUM_SETTINGS;
  const teamSlice = publicState.teams?.[team];
  const teamPublicPhotos =
    teamSlice?.publicPhotos ?? (team === 'boys' ? publicState.publicPhotos : []);

  /* =========================================================================
     SUB-PANEL A: ALBUM LOOK & FEEL BAR (set_album_settings)
     ========================================================================= */
  const currentAlbum = teamSlice?.albumSettings || fallbackAlbum;
  const [albumLayout, setAlbumLayout] = useState<AlbumLayout>(currentAlbum.layout);
  const [albumTitle, setAlbumTitle] = useState<string>(currentAlbum.title);
  const [albumSubtitle, setAlbumSubtitle] = useState<string>(currentAlbum.subtitle);
  const [albumSaving, setAlbumSaving] = useState<boolean>(false);
  const [albumStatus, setAlbumStatus] = useState<string | null>(null);

  useEffect(() => {
    setAlbumLayout(currentAlbum.layout);
    setAlbumTitle(currentAlbum.title);
    setAlbumSubtitle(currentAlbum.subtitle);
  }, [currentAlbum.layout, currentAlbum.title, currentAlbum.subtitle, team]);

  const handleSaveAlbumStyle = async (e: React.FormEvent) => {
    e.preventDefault();
    const nextSettings: AlbumSettings = {
      layout: albumLayout,
      title: albumTitle.trim() || fallbackAlbum.title,
      subtitle: albumSubtitle.trim() || fallbackAlbum.subtitle,
    };
    setAlbumSaving(true);
    setAlbumStatus(null);
    const res = await publishAlbumSettingsToCloud(coachPin.trim(), nextSettings, team);
    setAlbumSaving(false);
    if (!res.ok && res.syncedToCloud) {
      setAlbumStatus(res.error || 'Apps Script rejected album update (check Coach PIN).');
      return;
    }
    onUpdatePublicState((prev) =>
      updateTeamSlice(prev, team, (slice) => ({
        ...slice,
        albumSettings: nextSettings,
      }))
    );
    setAlbumStatus(
      res.syncedToCloud
        ? `${isGirls ? 'Girls' : 'Boys'} album style saved live for all families!`
        : res.error || 'Album style saved locally.'
    );
  };

  /* =========================================================================
     SUB-PANEL B: UPLOAD / ADD NEW PHOTO POST (upload_photo)
     ========================================================================= */
  const [caption, setCaption] = useState<string>('');
  const [date, setDate] = useState<string>(() => getPhoenixNow().isoDate);
  const [chapter, setChapter] = useState<string>('Practice');
  const [size, setSize] = useState<PhotoSize>('normal');
  const [frameStyle, setFrameStyle] = useState<PhotoFrameStyle>('polaroid');
  const [cropFocus, setCropFocus] = useState<PhotoCropFocus>('center');
  const [tier, setTier] = useState<PhotoVisibility>('public');
  const [driveInput, setDriveInput] = useState<string>('');
  const [uploadStage, setUploadStage] = useState<
    'idle' | 'compressing' | 'uploading' | 'posted'
  >('idle');
  const [uploadMsg, setUploadMsg] = useState<string | null>(null);
  const [preview, setPreview] = useState<{
    dataUrl: string;
    base64: string;
    width: number;
    height: number;
    approxKb: number;
  } | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const parsedDriveId = extractDriveFileId(driveInput);

  /* =========================================================================
     SUB-PANEL C: MANAGE, ARRANGE & DELETE POSTED PHOTOS
     ========================================================================= */
  const [allPhotos, setAllPhotos] = useState<TeamPhoto[]>(() => {
    const map = new Map<string, TeamPhoto>();
    for (const p of teamPublicPhotos) map.set(p.id, p);
    for (const p of loadCachedFamilyPhotos(team)) map.set(p.id, p);
    return sortPhotosByOrder(Array.from(map.values()));
  });
  const [loadingPhotos, setLoadingPhotos] = useState<boolean>(false);
  const [managerMsg, setManagerMsg] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editDraft, setEditDraft] = useState<{
    caption: string;
    date: string;
    chapter: string;
    size: PhotoSize;
    frameStyle: PhotoFrameStyle;
    cropFocus: PhotoCropFocus;
    tier: PhotoVisibility;
  } | null>(null);
  const [savingEdit, setSavingEdit] = useState<boolean>(false);

  // Two-Tap Delete Protection (3-second timeout)
  const [armedDeleteId, setArmedDeleteId] = useState<string | null>(null);
  const deleteTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (deleteTimerRef.current !== null) window.clearTimeout(deleteTimerRef.current);
    };
  }, []);

  const syncAllPhotosIntoCaches = useCallback(
    (orderedList: TeamPhoto[]) => {
      const normalizedOrder = orderedList.map((p, idx) => ({ ...p, sortOrder: idx }));
      setAllPhotos(normalizedOrder);
      const pubOnly = normalizedOrder.filter((p) => p.tier === 'public');
      const famOnly = normalizedOrder.filter((p) => p.tier === 'family');
      saveCachedFamilyPhotos(famOnly, team);
      onUpdatePublicState((prev) =>
        updateTeamSlice(prev, team, (slice) => ({
          ...slice,
          publicPhotos: pubOnly,
        }))
      );
    },
    [onUpdatePublicState, team]
  );

  const refreshAllPhotos = useCallback(async () => {
    setLoadingPhotos(true);
    setManagerMsg(null);
    const res = await fetchAllCoachPhotos(coachPin, teamPublicPhotos, team);
    setLoadingPhotos(false);
    setAllPhotos(res.photos);
    if (res.message) setManagerMsg(res.message);
  }, [coachPin, teamPublicPhotos, team]);

  // Automatically fetch ALL posted photos (public + family) on mount or team change
  useEffect(() => {
    void refreshAllPhotos();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [coachPin, team]);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadMsg(null);
    setUploadStage('compressing');
    try {
      const compressed = await compressImageToJpegBase64(file, 1280, 0.76);
      setPreview(compressed);
      setUploadStage('idle');
    } catch (err) {
      setPreview(null);
      setUploadStage('idle');
      setUploadMsg(err instanceof Error ? err.message : 'Unable to read or compress image.');
    }
  };

  const handleUploadPost = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!caption.trim()) {
      setUploadMsg('Please enter a short caption before posting.');
      return;
    }
    if (!preview && !parsedDriveId) {
      setUploadMsg('Pick a photo from your device OR paste a Google Drive link / File ID.');
      return;
    }

    setUploadStage('uploading');
    setUploadMsg('Saving to Google Drive...');

    const res = await uploadPhotoToCloud({
      coachPin: coachPin.trim(),
      team,
      caption: caption.trim(),
      date: date || getPhoenixNow().isoDate,
      chapter: chapter.trim() || 'Practice',
      size,
      frameStyle,
      cropFocus,
      tier,
      imageBase64: preview?.base64,
      dataUrl: preview?.dataUrl,
      mimeType: preview ? 'image/jpeg' : undefined,
      fileId: parsedDriveId || undefined,
    });

    if (!res.ok && res.syncedToCloud) {
      setUploadStage('idle');
      setUploadMsg(res.error || 'Upload rejected by Apps Script (check Coach PIN).');
      return;
    }

    const returnedId =
      res.data?.fileId ||
      res.data?.driveFileId ||
      (res.data?.photo ? String(res.data.photo.fileId || res.data.photo.driveFileId || '') : '') ||
      parsedDriveId ||
      '';

    if (!returnedId) {
      setUploadStage('idle');
      setUploadMsg(
        res.error ||
          'Upload failed: Apps Script did not return a Google Drive fileId. Verify your Apps Script deployment and Coach PIN.'
      );
      return;
    }

    if (preview?.dataUrl) {
      primePhotoBase64Cache(returnedId, preview.dataUrl);
    }

    const normalizedReturned = res.data?.photo ? normalizePhoto(res.data.photo, 0) : null;
    const newPhoto: TeamPhoto = normalizedReturned ?? {
      id: `photo-${Date.now()}`,
      fileId: returnedId,
      driveFileId: returnedId,
      caption: caption.trim(),
      date: date || getPhoenixNow().isoDate,
      dateIso: date || getPhoenixNow().isoDate,
      chapter: chapter.trim() || 'Practice',
      size,
      frameStyle,
      cropFocus,
      tier,
      visibility: tier,
      sortOrder: 0,
    };

    // Place newly uploaded post at the top of the Photo Book
    syncAllPhotosIntoCaches([newPhoto, ...allPhotos.filter((p) => p.id !== newPhoto.id)]);

    setCaption('');
    setDriveInput('');
    setPreview(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
    setUploadStage('posted');
    setUploadMsg(
      res.syncedToCloud
        ? `Posted! Your photo is now live in the ${isGirls ? 'Girls' : 'Boys'} Team Photo Book.`
        : res.error || 'Posted locally on this device.'
    );
    window.setTimeout(() => {
      setUploadStage((cur) => (cur === 'posted' ? 'idle' : cur));
    }, 3000);
  };

  // Reorder Handlers
  const persistReorder = async (nextList: TeamPhoto[], label: string) => {
    syncAllPhotosIntoCaches(nextList);
    setManagerMsg(`Saving order (${label})...`);
    const orderedIds = nextList.map((p) => p.id);
    const res = await reorderPhotosInCloud(coachPin.trim(), orderedIds, team);
    if (!res.ok && res.syncedToCloud) {
      setManagerMsg(res.error || 'Apps Script rejected reorder (check Coach PIN).');
      return;
    }
    setManagerMsg(
      res.syncedToCloud ? `Order saved (${label})!` : res.error || `Updated locally (${label}).`
    );
  };

  const handleMovePhoto = (idx: number, delta: -1 | 1) => {
    const targetIdx = idx + delta;
    if (targetIdx < 0 || targetIdx >= allPhotos.length) return;
    const copy = [...allPhotos];
    const [moved] = copy.splice(idx, 1);
    copy.splice(targetIdx, 0, moved);
    void persistReorder(copy, delta === -1 ? 'moved earlier' : 'moved later');
  };

  const handleMakeCover = (idx: number) => {
    if (idx <= 0 || idx >= allPhotos.length) return;
    const copy = [...allPhotos];
    const [moved] = copy.splice(idx, 1);
    copy.unshift(moved);
    void persistReorder(copy, 'set as Cover #1');
  };

  // Edit Drawer Handlers
  const openEditDrawer = (photo: TeamPhoto) => {
    setEditingId(photo.id);
    setEditDraft({
      caption: photo.caption,
      date: photo.date,
      chapter: photo.chapter,
      size: photo.size,
      frameStyle: photo.frameStyle,
      cropFocus: photo.cropFocus,
      tier: photo.tier,
    });
  };

  const handleSaveEdit = async (photo: TeamPhoto) => {
    if (!editDraft || !editDraft.caption.trim()) return;
    setSavingEdit(true);
    setManagerMsg(null);
    const res = await updatePhotoInCloud({
      coachPin: coachPin.trim(),
      team,
      id: photo.id,
      caption: editDraft.caption.trim(),
      date: editDraft.date,
      chapter: editDraft.chapter.trim() || 'Practice',
      size: editDraft.size,
      frameStyle: editDraft.frameStyle,
      cropFocus: editDraft.cropFocus,
      tier: editDraft.tier,
    });
    setSavingEdit(false);

    if (!res.ok && res.syncedToCloud) {
      setManagerMsg(res.error || 'Apps Script rejected post edit (check Coach PIN).');
      return;
    }

    const updatedList = allPhotos.map((p) =>
      p.id === photo.id
        ? {
            ...p,
            caption: editDraft.caption.trim(),
            date: editDraft.date,
            dateIso: editDraft.date,
            chapter: editDraft.chapter.trim() || 'Practice',
            size: editDraft.size,
            frameStyle: editDraft.frameStyle,
            cropFocus: editDraft.cropFocus,
            tier: editDraft.tier,
            visibility: editDraft.tier,
          }
        : p
    );
    syncAllPhotosIntoCaches(updatedList);
    setEditingId(null);
    setEditDraft(null);
    setManagerMsg(res.syncedToCloud ? 'Post updated live!' : res.error || 'Post updated locally.');
  };

  // Safe Two-Tap Delete Handler (3 seconds)
  const handleTwoTapDelete = async (photo: TeamPhoto) => {
    if (armedDeleteId !== photo.id) {
      if (deleteTimerRef.current !== null) window.clearTimeout(deleteTimerRef.current);
      setArmedDeleteId(photo.id);
      deleteTimerRef.current = window.setTimeout(() => {
        setArmedDeleteId(null);
        deleteTimerRef.current = null;
      }, 3000);
      return;
    }

    if (deleteTimerRef.current !== null) {
      window.clearTimeout(deleteTimerRef.current);
      deleteTimerRef.current = null;
    }
    setArmedDeleteId(null);

    // Immediately remove from screen
    const remaining = allPhotos.filter((p) => p.id !== photo.id);
    syncAllPhotosIntoCaches(remaining);
    if (editingId === photo.id) {
      setEditingId(null);
      setEditDraft(null);
    }

    const res = await deletePhotoInCloud({
      coachPin: coachPin.trim(),
      team,
      id: photo.id,
      fileId: photo.fileId || photo.driveFileId,
      trashDriveFile: true,
    });

    if (!res.ok && res.syncedToCloud) {
      setManagerMsg(res.error || 'Could not delete from Apps Script (check Coach PIN).');
      return;
    }
    setManagerMsg(
      res.syncedToCloud
        ? 'Photo deleted and moved to Google Drive Trash.'
        : res.error || 'Removed locally on this device.'
    );
  };

  return (
    <div className="lg:col-span-2 space-y-5">
      {/* =====================================================================
          SUB-PANEL A: ALBUM LOOK & FEEL BAR (set_album_settings)
          ===================================================================== */}
      <form
        onSubmit={handleSaveAlbumStyle}
        className="rounded-xl bg-slate-50 border-2 border-[#1e3a8a]/40 p-4 space-y-3.5"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-[#172554]">
            <BookOpen className="w-5 h-5 text-[#1e3a8a]" aria-hidden="true" />
            <h3 className="font-athletic text-lg font-black">
              Photo Book Studio — A. Album Look &amp; Feel
            </h3>
          </div>
          <span className="rounded-md bg-blue-50 border border-blue-200 px-2.5 py-1 text-xs font-extrabold text-[#1e3a8a]">
            Active Preview:{' '}
            {albumLayout === 'photobook'
              ? 'Photo Book Spread'
              : albumLayout === 'mosaic'
                ? 'Magazine Mosaic'
                : 'Classic Grid'}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          {(
            [
              {
                id: 'photobook' as const,
                label: 'Photo Book Spread',
                desc: 'Warm scrapbook pages, chapter dividers & frames',
                icon: BookOpen,
              },
              {
                id: 'mosaic' as const,
                label: 'Magazine Mosaic',
                desc: 'Editorial bento grid with 2x Hero & Wide spans',
                icon: LayoutGrid,
              },
              {
                id: 'grid' as const,
                label: 'Classic Grid',
                desc: 'Clean, uniform 2-to-3 column album cards',
                icon: Grid2X2,
              },
            ]
          ).map((opt) => {
            const Icon = opt.icon;
            const selected = albumLayout === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                aria-pressed={selected}
                onClick={() => setAlbumLayout(opt.id)}
                className={`p-3 rounded-xl border-2 text-left transition-colors ${
                  selected
                    ? 'bg-[#172554] text-white border-[#172554]'
                    : 'bg-white text-slate-900 border-slate-300 hover:bg-blue-50'
                }`}
              >
                <div className="flex items-center gap-2 font-extrabold text-sm">
                  <Icon
                    className={`w-4 h-4 shrink-0 ${selected ? 'text-amber-300' : 'text-[#1e3a8a]'}`}
                    aria-hidden="true"
                  />
                  <span>{opt.label}</span>
                </div>
                <p
                  className={`text-xs mt-1 ${selected ? 'text-blue-200' : 'text-slate-600'}`}
                >
                  {opt.desc}
                </p>
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <label className="block text-xs font-extrabold uppercase text-slate-700">
            Album Title
            <input
              type="text"
              value={albumTitle}
              onChange={(e) => setAlbumTitle(e.target.value)}
              className="mt-1 w-full min-h-[44px] px-3 py-2 rounded-lg bg-white border border-slate-300 text-sm font-bold text-slate-900"
            />
          </label>
          <label className="block text-xs font-extrabold uppercase text-slate-700">
            Album Subtitle
            <input
              type="text"
              value={albumSubtitle}
              onChange={(e) => setAlbumSubtitle(e.target.value)}
              className="mt-1 w-full min-h-[44px] px-3 py-2 rounded-lg bg-white border border-slate-300 text-sm text-slate-900"
            />
          </label>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="submit"
            disabled={albumSaving}
            className="inline-flex items-center gap-1.5 min-h-[44px] px-4 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-extrabold text-sm"
          >
            <Save className="w-4 h-4" aria-hidden="true" />
            {albumSaving ? 'Saving Style...' : 'Save Album Style'}
          </button>
          {albumStatus && <p className="text-xs font-bold text-[#172554]">{albumStatus}</p>}
        </div>
      </form>

      {/* =====================================================================
          SUB-PANEL B: UPLOAD / ADD NEW PHOTO POST (upload_photo)
          ===================================================================== */}
      <form
        onSubmit={handleUploadPost}
        className="rounded-xl bg-slate-50 border border-slate-300 p-4 space-y-4"
      >
        <div className="flex items-center gap-2 text-[#172554]">
          <Camera className="w-5 h-5 text-[#1e3a8a]" aria-hidden="true" />
          <h3 className="font-athletic text-lg font-black">
            B. Upload / Add New Photo Post (Auto-Resizes to 1280px JPEG)
          </h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Left: File Picker, Drive URL, Live Frame & Crop Preview */}
          <div className="space-y-3">
            <label className="block text-xs font-extrabold uppercase text-slate-700">
              Option 1: Choose Photo from Phone / Computer
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="mt-1 block w-full text-sm text-slate-700 file:mr-3 file:min-h-[44px] file:px-4 file:py-2 file:rounded-lg file:border-0 file:bg-[#172554] file:text-white file:font-bold hover:file:bg-[#1e3a8a]"
              />
            </label>

            <label className="block text-xs font-extrabold uppercase text-slate-700">
              Option 2: Or Paste Google Drive Share Link / File ID
              <input
                type="text"
                value={driveInput}
                onChange={(e) => setDriveInput(e.target.value)}
                placeholder="https://drive.google.com/file/d/<ID>/view or file ID"
                className="mt-1 w-full min-h-[44px] px-3 py-2 rounded-lg bg-white border border-slate-300 text-sm text-slate-900"
              />
            </label>

            {parsedDriveId && (
              <p className="text-xs font-bold text-emerald-800">
                Detected Drive ID: <span className="font-mono">{parsedDriveId}</span>
              </p>
            )}

            {/* Instant Thumbnail Preview with live frame & cropFocus */}
            {(preview || parsedDriveId) && (
              <div
                className={`rounded-xl p-3 ${
                  frameStyle === 'matte'
                    ? 'bg-[#172554] text-white border-2 border-[#1e3a8a]'
                    : frameStyle === 'gold'
                      ? 'bg-amber-50 text-slate-950 border-2 border-amber-500'
                      : 'bg-white text-slate-950 border border-slate-300 shadow-sm'
                }`}
              >
                <div className="aspect-[16/10] w-full overflow-hidden rounded bg-slate-200">
                  {preview ? (
                    <img
                      src={preview.dataUrl}
                      alt="Pre-upload preview"
                      className={`w-full h-full object-cover ${getCropClass(cropFocus)}`}
                    />
                  ) : (
                    <DrivePhotoImg
                      photo={{
                        id: parsedDriveId!,
                        fileId: parsedDriveId!,
                        driveFileId: parsedDriveId!,
                        caption: caption || 'Google Drive Preview',
                        date,
                        dateIso: date,
                        chapter: chapter || 'Practice',
                        size,
                        frameStyle,
                        cropFocus,
                        tier,
                        visibility: tier,
                        sortOrder: 0,
                      }}
                      accessPin={coachPin || undefined}
                      alt="Pre-upload preview"
                      className={`w-full h-full object-cover ${getCropClass(cropFocus)}`}
                    />
                  )}
                </div>
                <div className="mt-2 flex items-center justify-between text-xs font-bold opacity-85">
                  <span>
                    {preview
                      ? `${preview.width}×${preview.height}px · ${preview.approxKb} KB (JPEG 0.76)`
                      : 'Google Drive Preview'}
                  </span>
                  <span>
                    {chapter || 'Practice'} · {frameStyle}
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* Right: Metadata & Styling Controls */}
          <div className="space-y-3">
            <label className="block text-xs font-extrabold uppercase text-slate-700">
              Short Caption
              <input
                type="text"
                required
                value={caption}
                onChange={(e) => setCaption(e.target.value)}
                placeholder="e.g., 5-Out spacing scrimmage — Blue vs. Red Squad"
                className="mt-1 w-full min-h-[44px] px-3 py-2 rounded-lg bg-white border border-slate-300 text-sm text-slate-900"
              />
            </label>

            <div className="grid grid-cols-2 gap-2.5">
              <label className="block text-xs font-extrabold uppercase text-slate-700">
                Date (Phoenix)
                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="mt-1 w-full min-h-[44px] px-3 py-2 rounded-lg bg-white border border-slate-300 text-sm font-bold text-slate-900"
                />
              </label>
              <label className="block text-xs font-extrabold uppercase text-slate-700">
                Privacy Tier
                <select
                  value={tier}
                  onChange={(e) => setTier(e.target.value as PhotoVisibility)}
                  className="mt-1 w-full min-h-[44px] px-3 py-2 rounded-lg bg-white border border-slate-300 text-sm font-bold text-slate-900"
                >
                  <option value="public">Public / FERPA-Safe</option>
                  <option value="family">Family PIN Protected</option>
                </select>
              </label>
            </div>

            {/* Chapter Quick-Pick Pills + Custom Text */}
            <div className="space-y-1.5">
              <span className="block text-xs font-extrabold uppercase text-slate-700">
                Chapter (Quick-Pick or Custom)
              </span>
              <div className="flex flex-wrap gap-1.5">
                {PHOTO_CHAPTER_PRESETS.map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setChapter(preset)}
                    className={`min-h-[34px] px-2.5 py-1 rounded-lg text-xs font-extrabold border transition-colors ${
                      chapter === preset
                        ? 'bg-[#172554] text-white border-[#172554]'
                        : 'bg-white text-slate-800 border-slate-300 hover:bg-blue-50'
                    }`}
                  >
                    {preset}
                  </button>
                ))}
              </div>
              <input
                type="text"
                value={chapter}
                onChange={(e) => setChapter(e.target.value)}
                placeholder="Custom chapter name..."
                aria-label="Chapter name"
                className="w-full min-h-[40px] px-3 py-1.5 rounded-lg bg-white border border-slate-300 text-sm text-slate-900"
              />
            </div>

            {/* Size, Frame Style, Crop Focus */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <label className="block text-xs font-extrabold uppercase text-slate-700">
                Card Size
                <select
                  value={size}
                  onChange={(e) => setSize(e.target.value as PhotoSize)}
                  className="mt-1 w-full min-h-[42px] px-2.5 py-1.5 rounded-lg bg-white border border-slate-300 text-xs font-bold text-slate-900"
                >
                  <option value="normal">Standard 1x</option>
                  <option value="hero">Hero Spotlight 2x</option>
                  <option value="wide">Wide Panorama</option>
                </select>
              </label>

              <label className="block text-xs font-extrabold uppercase text-slate-700">
                Frame Style
                <select
                  value={frameStyle}
                  onChange={(e) => setFrameStyle(e.target.value as PhotoFrameStyle)}
                  className="mt-1 w-full min-h-[42px] px-2.5 py-1.5 rounded-lg bg-white border border-slate-300 text-xs font-bold text-slate-900"
                >
                  <option value="polaroid">Polaroid Scrapbook</option>
                  <option value="matte">Navy Matte</option>
                  <option value="gold">Gold Highlight</option>
                </select>
              </label>

              <label className="block text-xs font-extrabold uppercase text-slate-700">
                Crop Focus
                <select
                  value={cropFocus}
                  onChange={(e) => setCropFocus(e.target.value as PhotoCropFocus)}
                  className="mt-1 w-full min-h-[42px] px-2.5 py-1.5 rounded-lg bg-white border border-slate-300 text-xs font-bold text-slate-900"
                >
                  <option value="top">Top - Heads/Rim</option>
                  <option value="center">Center</option>
                  <option value="bottom">Bottom</option>
                </select>
              </label>
            </div>

            <button
              type="submit"
              disabled={uploadStage === 'compressing' || uploadStage === 'uploading'}
              className="w-full inline-flex items-center justify-center gap-2 min-h-[48px] px-4 py-2.5 rounded-xl bg-[#1e3a8a] hover:bg-[#172554] disabled:opacity-60 text-white font-extrabold text-sm transition-colors"
            >
              {uploadStage === 'compressing' ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                  Compressing...
                </>
              ) : uploadStage === 'uploading' ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                  Saving to Google Drive...
                </>
              ) : uploadStage === 'posted' ? (
                <>
                  <Check className="w-4 h-4 text-emerald-300" aria-hidden="true" />
                  Posted!
                </>
              ) : (
                <>
                  <ImagePlus className="w-4 h-4" aria-hidden="true" />
                  Post Photo to Team Photo Book
                </>
              )}
            </button>
          </div>
        </div>

        {uploadMsg && <p className="text-xs font-bold text-[#172554]">{uploadMsg}</p>}
      </form>

      {/* =====================================================================
          SUB-PANEL C: MANAGE, ARRANGE & DELETE POSTED PHOTOS
          ===================================================================== */}
      <div className="rounded-xl bg-slate-50 border border-slate-300 p-4 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="font-athletic text-lg font-black text-[#172554]">
              C. Manage, Arrange &amp; Delete Posted Photos ({allPhotos.length})
            </h3>
            <p className="text-xs text-slate-600">
              Shows both Public FERPA-Safe &amp; Family PIN photos together. Reorder, edit framing, or two-tap delete.
            </p>
          </div>
          <button
            type="button"
            onClick={() => void refreshAllPhotos()}
            disabled={loadingPhotos}
            className="inline-flex items-center gap-1.5 min-h-[42px] px-3 py-1.5 rounded-lg bg-white hover:bg-slate-100 border border-slate-300 text-xs font-bold text-slate-900"
          >
            <RefreshCw
              className={`w-3.5 h-3.5 ${loadingPhotos ? 'animate-spin' : ''}`}
              aria-hidden="true"
            />
            {loadingPhotos ? 'Syncing...' : 'Refresh All Photos'}
          </button>
        </div>

        {managerMsg && (
          <p className="rounded-lg bg-blue-50 border border-blue-200 px-3 py-2 text-xs font-bold text-[#172554]">
            {managerMsg}
          </p>
        )}

        {allPhotos.length === 0 ? (
          <p className="rounded-xl bg-white border border-dashed border-slate-300 p-5 text-center text-sm text-slate-600">
            No posted photos yet. Upload your first photo above to build the Team Photo Book!
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 items-start">
            {allPhotos.map((photo, idx) => {
              const isEditing = editingId === photo.id && editDraft !== null;
              const isDeleteArmed = armedDeleteId === photo.id;

              return (
                <div
                  key={photo.id}
                  className="rounded-xl bg-white border border-slate-300 p-3 shadow-xs space-y-3"
                >
                  {/* Card Top Preview Row */}
                  <div className="flex gap-3">
                    <div className="w-24 h-20 rounded-lg overflow-hidden bg-slate-200 border border-slate-200 shrink-0 relative">
                      <DrivePhotoImg
                        photo={photo}
                        alt={photo.caption}
                        accessPin={coachPin.trim()}
                        className={`w-full h-full object-cover ${getCropClass(photo.cropFocus)}`}
                      />
                      <span className="absolute top-1 left-1 rounded bg-[#172554]/90 text-amber-300 px-1.5 py-0.5 text-[10px] font-black">
                        #{idx + 1}
                      </span>
                    </div>

                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex flex-wrap items-center gap-1">
                        <span
                          className={`rounded px-1.5 py-0.5 text-[10px] font-extrabold uppercase ${
                            photo.tier === 'family'
                              ? 'bg-amber-100 text-amber-950 border border-amber-300'
                              : 'bg-emerald-100 text-emerald-950 border border-emerald-300'
                          }`}
                        >
                          {photo.tier === 'family' ? 'Family PIN' : 'Public'}
                        </span>
                        <span className="rounded bg-slate-100 text-slate-800 px-1.5 py-0.5 text-[10px] font-bold">
                          {photo.chapter}
                        </span>
                        <span className="rounded bg-blue-50 text-[#1e3a8a] px-1.5 py-0.5 text-[10px] font-bold">
                          {photo.size} · {photo.frameStyle} · {photo.cropFocus}
                        </span>
                      </div>
                      <p className="font-bold text-sm text-slate-950 line-clamp-2 leading-snug">
                        {photo.caption}
                      </p>
                      <p className="text-[11px] font-semibold text-slate-600">{photo.date}</p>
                    </div>
                  </div>

                  {/* Arrange / Reorder Bar */}
                  <div className="flex flex-wrap gap-1.5">
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => handleMovePhoto(idx, -1)}
                      className="inline-flex items-center gap-1 min-h-[38px] px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 disabled:opacity-40 text-xs font-bold text-slate-900 border border-slate-300"
                    >
                      <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                      Move Earlier
                    </button>
                    <button
                      type="button"
                      disabled={idx === allPhotos.length - 1}
                      onClick={() => handleMovePhoto(idx, 1)}
                      className="inline-flex items-center gap-1 min-h-[38px] px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 disabled:opacity-40 text-xs font-bold text-slate-900 border border-slate-300"
                    >
                      Move Later
                      <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                    {idx > 0 && (
                      <button
                        type="button"
                        onClick={() => handleMakeCover(idx)}
                        className="inline-flex items-center gap-1 min-h-[38px] px-2.5 py-1 rounded-lg bg-amber-100 hover:bg-amber-200 text-xs font-extrabold text-amber-950 border border-amber-400"
                      >
                        <Star className="w-3.5 h-3.5" aria-hidden="true" />
                        Make Cover (#1)
                      </button>
                    )}
                  </div>

                  {/* Edit & Safe Two-Tap Delete Bar */}
                  <div className="flex flex-wrap gap-2 pt-1 border-t border-slate-100">
                    <button
                      type="button"
                      onClick={() =>
                        isEditing ? (setEditingId(null), setEditDraft(null)) : openEditDrawer(photo)
                      }
                      className="flex-1 inline-flex items-center justify-center gap-1.5 min-h-[40px] px-3 py-1.5 rounded-lg bg-blue-50 hover:bg-blue-100 text-[#172554] border border-blue-200 text-xs font-extrabold"
                    >
                      {isEditing ? (
                        <>
                          <X className="w-3.5 h-3.5" aria-hidden="true" />
                          Close Editor
                        </>
                      ) : (
                        <>
                          <Edit3 className="w-3.5 h-3.5" aria-hidden="true" />
                          Edit Post
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => void handleTwoTapDelete(photo)}
                      className={`inline-flex items-center justify-center gap-1.5 min-h-[40px] px-3 py-1.5 rounded-lg text-xs font-extrabold border transition-colors ${
                        isDeleteArmed
                          ? 'bg-red-600 hover:bg-red-700 text-white border-red-800'
                          : 'bg-white hover:bg-red-50 text-red-700 border-red-300'
                      }`}
                    >
                      <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                      {isDeleteArmed ? 'Tap Again to Delete' : 'Delete'}
                    </button>
                  </div>

                  {/* Inline Quick Style & Edit Drawer */}
                  {isEditing && editDraft && (
                    <div className="rounded-xl bg-slate-50 border border-slate-300 p-3 space-y-2.5">
                      <label className="block text-[11px] font-extrabold uppercase text-slate-700">
                        Caption
                        <input
                          type="text"
                          value={editDraft.caption}
                          onChange={(e) =>
                            setEditDraft({ ...editDraft, caption: e.target.value })
                          }
                          className="mt-1 w-full min-h-[40px] px-2.5 py-1.5 rounded-lg bg-white border border-slate-300 text-xs text-slate-900"
                        />
                      </label>

                      <div className="grid grid-cols-2 gap-2">
                        <label className="block text-[11px] font-extrabold uppercase text-slate-700">
                          Date
                          <input
                            type="date"
                            value={editDraft.date}
                            onChange={(e) =>
                              setEditDraft({ ...editDraft, date: e.target.value })
                            }
                            className="mt-1 w-full min-h-[40px] px-2 py-1 rounded-lg bg-white border border-slate-300 text-xs font-bold text-slate-900"
                          />
                        </label>
                        <label className="block text-[11px] font-extrabold uppercase text-slate-700">
                          Chapter
                          <input
                            type="text"
                            value={editDraft.chapter}
                            onChange={(e) =>
                              setEditDraft({ ...editDraft, chapter: e.target.value })
                            }
                            className="mt-1 w-full min-h-[40px] px-2 py-1 rounded-lg bg-white border border-slate-300 text-xs text-slate-900"
                          />
                        </label>
                      </div>

                      <div className="grid grid-cols-2 gap-2">
                        <label className="block text-[11px] font-extrabold uppercase text-slate-700">
                          Size
                          <select
                            value={editDraft.size}
                            onChange={(e) =>
                              setEditDraft({ ...editDraft, size: e.target.value as PhotoSize })
                            }
                            className="mt-1 w-full min-h-[40px] px-2 py-1 rounded-lg bg-white border border-slate-300 text-xs font-bold text-slate-900"
                          >
                            <option value="normal">Standard 1x</option>
                            <option value="hero">Hero Spotlight 2x</option>
                            <option value="wide">Wide Panorama</option>
                          </select>
                        </label>

                        <label className="block text-[11px] font-extrabold uppercase text-slate-700">
                          Frame
                          <select
                            value={editDraft.frameStyle}
                            onChange={(e) =>
                              setEditDraft({
                                ...editDraft,
                                frameStyle: e.target.value as PhotoFrameStyle,
                              })
                            }
                            className="mt-1 w-full min-h-[40px] px-2 py-1 rounded-lg bg-white border border-slate-300 text-xs font-bold text-slate-900"
                          >
                            <option value="polaroid">Polaroid</option>
                            <option value="matte">Navy Matte</option>
                            <option value="gold">Gold Highlight</option>
                          </select>
                        </label>
                      </div>

                      <div className="grid grid-cols-2 gap-2">
                        <label className="block text-[11px] font-extrabold uppercase text-slate-700">
                          Crop Focus
                          <select
                            value={editDraft.cropFocus}
                            onChange={(e) =>
                              setEditDraft({
                                ...editDraft,
                                cropFocus: e.target.value as PhotoCropFocus,
                              })
                            }
                            className="mt-1 w-full min-h-[40px] px-2 py-1 rounded-lg bg-white border border-slate-300 text-xs font-bold text-slate-900"
                          >
                            <option value="top">Top - Heads/Rim</option>
                            <option value="center">Center</option>
                            <option value="bottom">Bottom</option>
                          </select>
                        </label>

                        <label className="block text-[11px] font-extrabold uppercase text-slate-700">
                          Privacy Tier
                          <select
                            value={editDraft.tier}
                            onChange={(e) =>
                              setEditDraft({
                                ...editDraft,
                                tier: e.target.value as PhotoVisibility,
                              })
                            }
                            className="mt-1 w-full min-h-[40px] px-2 py-1 rounded-lg bg-white border border-slate-300 text-xs font-bold text-slate-900"
                          >
                            <option value="public">Public / FERPA-Safe</option>
                            <option value="family">Family PIN</option>
                          </select>
                        </label>
                      </div>

                      <button
                        type="button"
                        disabled={savingEdit}
                        onClick={() => void handleSaveEdit(photo)}
                        className="w-full inline-flex items-center justify-center gap-1.5 min-h-[42px] px-3 py-2 rounded-lg bg-[#172554] hover:bg-[#1e3a8a] text-white text-xs font-extrabold"
                      >
                        <Save className="w-3.5 h-3.5" aria-hidden="true" />
                        {savingEdit ? 'Saving Changes...' : 'Save Post Changes'}
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
