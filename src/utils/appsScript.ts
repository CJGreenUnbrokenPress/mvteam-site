import {
  AlbumLayout,
  AlbumSettings,
  APPS_SCRIPT_CONFIG,
  DEFAULT_ALBUM_SETTINGS,
  DEFAULT_APPS_SCRIPT_URL,
  DEFAULT_PUBLIC_STATE,
  Game1DateOption,
  GameScore,
  LiveAnnouncement,
  PhotoCropFocus,
  PhotoFrameStyle,
  PhotoSize,
  PhotoVisibility,
  PublicProgramState,
  TeamPhoto,
} from '../data/programData';
import { getPhoenixNow, safeGetStorage, safeSetStorage } from './helpers';

const PUBLIC_STATE_CACHE_KEY = 'mv_public_state_v3';
const FAMILY_PHOTOS_CACHE_KEY = 'mv_family_photos_v3';
const CUSTOM_ENDPOINT_KEY = 'mv_apps_script_url_v1';
const VALID_APPS_SCRIPT_PREFIX = 'https://script.google.com/macros/s/';

function isValidAppsScriptUrl(url: string): boolean {
  const trimmed = url.trim();
  return trimmed.startsWith(VALID_APPS_SCRIPT_PREFIX) && trimmed.length > VALID_APPS_SCRIPT_PREFIX.length + 10;
}

/**
 * Returns the active Google Apps Script Web App URL.
 * Automatically heals empty, whitespace, or invalid/placeholder localStorage values
 * back to DEFAULT_APPS_SCRIPT_URL so uploads and fetches work immediately everywhere.
 */
export function getAppsScriptUrl(): string {
  const stored = safeGetStorage(CUSTOM_ENDPOINT_KEY, '').trim();
  if (isValidAppsScriptUrl(stored)) {
    return stored;
  }
  const fallback = isValidAppsScriptUrl(APPS_SCRIPT_CONFIG.webAppUrl)
    ? APPS_SCRIPT_CONFIG.webAppUrl
    : DEFAULT_APPS_SCRIPT_URL;
  // Auto-overwrite bad/empty localStorage values with the live production endpoint
  if (stored !== fallback) {
    safeSetStorage(CUSTOM_ENDPOINT_KEY, fallback);
  }
  return fallback;
}

export function setCustomAppsScriptUrl(url: string): { url: string; usedDefault: boolean } {
  const trimmed = url.trim();
  if (isValidAppsScriptUrl(trimmed)) {
    safeSetStorage(CUSTOM_ENDPOINT_KEY, trimmed);
    return { url: trimmed, usedDefault: false };
  }
  safeSetStorage(CUSTOM_ENDPOINT_KEY, DEFAULT_APPS_SCRIPT_URL);
  return { url: DEFAULT_APPS_SCRIPT_URL, usedDefault: true };
}

export function resetAppsScriptUrlToDefault(): string {
  safeSetStorage(CUSTOM_ENDPOINT_KEY, DEFAULT_APPS_SCRIPT_URL);
  return DEFAULT_APPS_SCRIPT_URL;
}

export function normalizePhoto(item: unknown, fallbackIndex = 0): TeamPhoto | null {
  if (!item || typeof item !== 'object') return null;
  const p = item as Record<string, unknown>;
  const rawFileId = String(p.fileId || p.driveFileId || '').trim();
  const rawThumb = typeof p.thumbnailUrl === 'string' ? p.thumbnailUrl.trim() : undefined;
  const rawUrl = typeof p.url === 'string' ? p.url.trim() : undefined;
  if (!rawFileId && !rawThumb && !rawUrl) return null;

  const id = String(p.id || `photo-${rawFileId || fallbackIndex}`);
  const date = String(p.date || p.dateIso || getPhoenixNow().isoDate).slice(0, 10);
  const rawTier = p.tier ?? p.visibility;
  const tier: PhotoVisibility = rawTier === 'family' ? 'family' : 'public';

  const rawSize = p.size;
  const size: PhotoSize =
    rawSize === 'hero' || rawSize === 'wide' ? rawSize : 'normal';

  const rawFrame = p.frameStyle;
  const frameStyle: PhotoFrameStyle =
    rawFrame === 'matte' || rawFrame === 'gold' ? rawFrame : 'polaroid';

  const rawCrop = p.cropFocus;
  const cropFocus: PhotoCropFocus =
    rawCrop === 'top' || rawCrop === 'bottom' ? rawCrop : 'center';

  const sortOrder =
    typeof p.sortOrder === 'number' && Number.isFinite(p.sortOrder)
      ? p.sortOrder
      : typeof p.sortOrder === 'string' && p.sortOrder.trim() !== '' && Number.isFinite(Number(p.sortOrder))
        ? Number(p.sortOrder)
        : fallbackIndex;

  return {
    id,
    fileId: rawFileId,
    driveFileId: rawFileId,
    caption: String(p.caption || 'Practice Highlight'),
    captionEs: typeof p.captionEs === 'string' && p.captionEs.trim() ? p.captionEs.trim() : undefined,
    date,
    dateIso: date,
    chapter:
      typeof p.chapter === 'string' && p.chapter.trim() ? p.chapter.trim() : 'Practice',
    size,
    frameStyle,
    cropFocus,
    tier,
    visibility: tier,
    sortOrder,
    thumbnailUrl: rawThumb || undefined,
    url: rawUrl || undefined,
  };
}

export function sortPhotosByOrder(photos: TeamPhoto[]): TeamPhoto[] {
  return [...photos].sort((a, b) => {
    if (a.sortOrder !== b.sortOrder) return a.sortOrder - b.sortOrder;
    return b.date.localeCompare(a.date);
  });
}

function normalizeAlbumSettings(raw: unknown): AlbumSettings {
  if (!raw || typeof raw !== 'object') return DEFAULT_ALBUM_SETTINGS;
  const r = raw as Record<string, unknown>;
  const layout: AlbumLayout =
    r.layout === 'mosaic' || r.layout === 'grid' || r.layout === 'photobook'
      ? r.layout
      : DEFAULT_ALBUM_SETTINGS.layout;
  return {
    layout,
    title:
      typeof r.title === 'string' && r.title.trim()
        ? r.title.trim()
        : DEFAULT_ALBUM_SETTINGS.title,
    subtitle:
      typeof r.subtitle === 'string' && r.subtitle.trim()
        ? r.subtitle.trim()
        : DEFAULT_ALBUM_SETTINGS.subtitle,
  };
}

function normalizePublicState(
  raw: Partial<PublicProgramState> | Record<string, unknown> | null | undefined
): PublicProgramState {
  if (!raw || typeof raw !== 'object') return DEFAULT_PUBLIC_STATE;
  const r = raw as Record<string, unknown>;

  const game1Date: Game1DateOption =
    r.game1Date === '2027-01-07' ? '2027-01-07' : '2027-01-05';
  const game1Confirmed = Boolean(r.game1Confirmed);

  let announcement: LiveAnnouncement | null = null;
  const rawAnn = r.announcement as Partial<LiveAnnouncement> | undefined;
  if (rawAnn && typeof rawAnn === 'object' && rawAnn.textEn) {
    const tone =
      rawAnn.tone === 'urgent' || rawAnn.tone === 'important' ? rawAnn.tone : 'info';
    announcement = {
      id: String(rawAnn.id || 'alert'),
      textEn: String(rawAnn.textEn),
      textEs: rawAnn.textEs ? String(rawAnn.textEs) : undefined,
      tone,
      expiresIso: rawAnn.expiresIso ? String(rawAnn.expiresIso) : undefined,
      updatedAt: rawAnn.updatedAt ? String(rawAnn.updatedAt) : undefined,
    };
  }

  const scores: Record<string, GameScore> = {};
  if (r.scores && typeof r.scores === 'object') {
    for (const [k, v] of Object.entries(r.scores as Record<string, unknown>)) {
      const sc = v as Partial<GameScore> | null;
      if (
        sc &&
        typeof sc === 'object' &&
        typeof sc.mvScore === 'number' &&
        typeof sc.oppScore === 'number' &&
        Number.isFinite(sc.mvScore) &&
        Number.isFinite(sc.oppScore)
      ) {
        scores[k] = { mvScore: sc.mvScore, oppScore: sc.oppScore };
      }
    }
  }

  const rawPhotos = Array.isArray(r.publicPhotos)
    ? r.publicPhotos
    : Array.isArray(r.photos)
      ? r.photos
      : [];
  const publicPhotos = sortPhotosByOrder(
    rawPhotos
      .map((item, idx) => normalizePhoto(item, idx))
      .filter((p): p is TeamPhoto => Boolean(p) && p!.tier === 'public')
  );

  return {
    announcement,
    game1Date,
    game1Confirmed,
    scores,
    publicPhotos,
    albumSettings: normalizeAlbumSettings(r.albumSettings),
    sharedDriveFolderUrl:
      typeof r.sharedDriveFolderUrl === 'string' && r.sharedDriveFolderUrl.trim()
        ? r.sharedDriveFolderUrl.trim()
        : APPS_SCRIPT_CONFIG.defaultSharedDriveFolderUrl,
    updatedAt: typeof r.updatedAt === 'string' ? r.updatedAt : undefined,
  };
}

export function loadCachedPublicState(): PublicProgramState {
  const raw = safeGetStorage(PUBLIC_STATE_CACHE_KEY, '');
  if (!raw) return DEFAULT_PUBLIC_STATE;
  try {
    return normalizePublicState(JSON.parse(raw));
  } catch {
    return DEFAULT_PUBLIC_STATE;
  }
}

export function saveCachedPublicState(state: PublicProgramState): void {
  safeSetStorage(PUBLIC_STATE_CACHE_KEY, JSON.stringify(state));
}

export function loadCachedFamilyPhotos(): TeamPhoto[] {
  const raw = safeGetStorage(FAMILY_PHOTOS_CACHE_KEY, '[]');
  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return sortPhotosByOrder(
      parsed
        .map((item, idx) => normalizePhoto(item, idx))
        .filter((p): p is TeamPhoto => Boolean(p))
    );
  } catch {
    return [];
  }
}

export function saveCachedFamilyPhotos(photos: TeamPhoto[]): void {
  safeSetStorage(FAMILY_PHOTOS_CACHE_KEY, JSON.stringify(photos));
}

/**
 * Fetch live public_state from Google Apps Script.
 * Gracefully falls back to localStorage / defaults if offline or blocked.
 */
export async function fetchPublicState(): Promise<{
  state: PublicProgramState;
  syncedFromCloud: boolean;
}> {
  const cached = loadCachedPublicState();
  const url = getAppsScriptUrl();

  try {
    const sep = url.includes('?') ? '&' : '?';
    const res = await fetch(`${url}${sep}action=public_state`, {
      method: 'GET',
      redirect: 'follow',
      cache: 'no-store',
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = (await res.json()) as {
      ok?: boolean;
      state?: Record<string, unknown>;
    } & Record<string, unknown>;
    const normalized = normalizePublicState(data.state ?? data);
    saveCachedPublicState(normalized);
    return { state: normalized, syncedFromCloud: true };
  } catch {
    return { state: cached, syncedFromCloud: false };
  }
}

/**
 * Fetch family-tier (and/or all) photos unlocked by a 4-digit Family PIN or Coach PIN.
 */
export async function fetchFamilyPhotos(familyPin: string): Promise<{
  ok: boolean;
  photos: TeamPhoto[];
  sharedDriveFolderUrl?: string;
  message?: string;
  fromCloud: boolean;
}> {
  const cleanedPin = familyPin.trim();
  if (!cleanedPin) {
    return { ok: false, photos: [], message: 'Enter the 4-digit Family PIN.', fromCloud: false };
  }

  const url = getAppsScriptUrl();
  try {
    const sep = url.includes('?') ? '&' : '?';
    const res = await fetch(
      `${url}${sep}action=family_photos&familyPin=${encodeURIComponent(cleanedPin)}&pin=${encodeURIComponent(cleanedPin)}`,
      { method: 'GET', redirect: 'follow', cache: 'no-store' }
    );
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = (await res.json()) as {
      ok?: boolean;
      error?: string;
      photos?: unknown[];
      familyPhotos?: unknown[];
      sharedDriveFolderUrl?: string;
    };
    if (data.ok === false) {
      return {
        ok: false,
        photos: [],
        message: data.error || 'Incorrect PIN.',
        fromCloud: true,
      };
    }
    const rawList = Array.isArray(data.photos)
      ? data.photos
      : Array.isArray(data.familyPhotos)
        ? data.familyPhotos
        : [];
    const valid = sortPhotosByOrder(
      rawList
        .map((item, idx) => normalizePhoto(item, idx))
        .filter((p): p is TeamPhoto => Boolean(p))
    );
    const familyOnly = valid.filter((p) => p.tier === 'family');
    saveCachedFamilyPhotos(familyOnly.length > 0 ? familyOnly : valid);
    return {
      ok: true,
      photos: valid,
      sharedDriveFolderUrl: data.sharedDriveFolderUrl,
      fromCloud: true,
    };
  } catch (err) {
    const localPhotos = loadCachedFamilyPhotos();
    const detail = err instanceof Error ? err.message : 'Network error';
    return {
      ok: localPhotos.length > 0,
      photos: localPhotos,
      fromCloud: false,
      message:
        localPhotos.length > 0
          ? 'Offline mode: showing cached family photos.'
          : `Could not reach Apps Script (${detail}). Check your internet connection and try again.`,
    };
  }
}

/**
 * Fetch ALL photos (public + family) for Coach Photo Book Studio.
 */
export async function fetchAllCoachPhotos(
  coachPin: string,
  currentPublicPhotos: TeamPhoto[]
): Promise<{
  ok: boolean;
  photos: TeamPhoto[];
  message?: string;
}> {
  const map = new Map<string, TeamPhoto>();
  for (const p of currentPublicPhotos) map.set(p.id, p);
  for (const p of loadCachedFamilyPhotos()) map.set(p.id, p);

  const url = getAppsScriptUrl();
  try {
    const sep = url.includes('?') ? '&' : '?';
    const [pubRes, famRes] = await Promise.all([
      fetch(`${url}${sep}action=public_state`, {
        method: 'GET',
        redirect: 'follow',
        cache: 'no-store',
      }).catch(() => null),
      fetch(
        `${url}${sep}action=family_photos&familyPin=${encodeURIComponent(coachPin.trim())}&pin=${encodeURIComponent(coachPin.trim())}`,
        { method: 'GET', redirect: 'follow', cache: 'no-store' }
      ).catch(() => null),
    ]);

    if (pubRes && pubRes.ok) {
      const pubData = (await pubRes.json()) as { state?: Record<string, unknown> } & Record<string, unknown>;
      const normalized = normalizePublicState(pubData.state ?? pubData);
      for (const p of normalized.publicPhotos) map.set(p.id, p);
    }

    if (famRes && famRes.ok) {
      const famData = (await famRes.json()) as {
        ok?: boolean;
        error?: string;
        photos?: unknown[];
        familyPhotos?: unknown[];
      };
      if (famData.ok !== false) {
        const list = Array.isArray(famData.photos)
          ? famData.photos
          : Array.isArray(famData.familyPhotos)
            ? famData.familyPhotos
            : [];
        const normalizedFam = list
          .map((item, idx) => normalizePhoto(item, idx))
          .filter((p): p is TeamPhoto => Boolean(p));
        for (const p of normalizedFam) map.set(p.id, p);
        saveCachedFamilyPhotos(normalizedFam.filter((p) => p.tier === 'family'));
      }
    }

    return { ok: true, photos: sortPhotosByOrder(Array.from(map.values())) };
  } catch {
    return {
      ok: true,
      photos: sortPhotosByOrder(Array.from(map.values())),
      message: 'Showing locally cached photos (cloud sync temporarily unreachable).',
    };
  }
}

/**
 * CORS-safe POST helper for Google Apps Script Web App endpoints.
 * Uses Content-Type: text/plain;charset=utf-8 and redirect: "follow" to avoid preflight blocks.
 */
async function postToAppsScript<T extends Record<string, unknown>>(
  payload: Record<string, unknown>
): Promise<{ ok: boolean; data?: T; error?: string; syncedToCloud: boolean }> {
  const url = getAppsScriptUrl();
  try {
    const res = await fetch(url, {
      method: 'POST',
      redirect: 'follow',
      headers: {
        'Content-Type': 'text/plain;charset=utf-8',
      },
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      return {
        ok: false,
        error: `Google Apps Script returned HTTP ${res.status}. Verify the Web App is deployed with access set to "Anyone".`,
        syncedToCloud: false,
      };
    }
    const text = await res.text();
    let data: (T & { ok?: boolean; error?: string }) | null = null;
    try {
      data = JSON.parse(text) as T & { ok?: boolean; error?: string };
    } catch {
      return {
        ok: false,
        error:
          'Apps Script returned a non-JSON response (often caused by missing Web App deployment permissions).',
        syncedToCloud: false,
      };
    }
    if (data.ok === false) {
      return {
        ok: false,
        error: data.error || 'Request rejected by Apps Script (check Coach PIN).',
        syncedToCloud: true,
      };
    }
    return { ok: true, data, syncedToCloud: true };
  } catch (err) {
    const detail = err instanceof Error ? err.message : 'Network unavailable';
    return {
      ok: false,
      error: `Could not reach Apps Script (${detail}) — saved locally on this device.`,
      syncedToCloud: false,
    };
  }
}

export async function publishAnnouncementToCloud(
  coachPin: string,
  announcement: LiveAnnouncement | null
) {
  return postToAppsScript<{ state?: Partial<PublicProgramState> }>({
    action: 'set_announcement',
    pin: coachPin,
    coachPin,
    announcement,
  });
}

export async function publishGameScoreToCloud(
  coachPin: string,
  gameId: string,
  score: GameScore | null
) {
  return postToAppsScript<{ state?: Partial<PublicProgramState> }>({
    action: 'set_game_score',
    pin: coachPin,
    coachPin,
    gameId,
    mvScore: score ? score.mvScore : null,
    oppScore: score ? score.oppScore : null,
  });
}

export async function publishGame1DateToCloud(
  coachPin: string,
  game1Date: Game1DateOption,
  game1Confirmed: boolean
) {
  return postToAppsScript<{ state?: Partial<PublicProgramState> }>({
    action: 'set_game1_date',
    pin: coachPin,
    coachPin,
    game1Date,
    game1Confirmed,
  });
}

export async function publishAlbumSettingsToCloud(
  coachPin: string,
  albumSettings: AlbumSettings
) {
  return postToAppsScript<{ albumSettings?: AlbumSettings; state?: Partial<PublicProgramState> }>({
    action: 'set_album_settings',
    pin: coachPin,
    coachPin,
    albumSettings,
    layout: albumSettings.layout,
    title: albumSettings.title,
    subtitle: albumSettings.subtitle,
  });
}

export async function uploadPhotoToCloud(params: {
  coachPin: string;
  caption: string;
  captionEs?: string;
  date: string;
  chapter: string;
  size: PhotoSize;
  frameStyle: PhotoFrameStyle;
  cropFocus: PhotoCropFocus;
  tier: PhotoVisibility;
  imageBase64?: string;
  dataUrl?: string;
  mimeType?: string;
  fileId?: string;
}) {
  return postToAppsScript<{ photo?: Record<string, unknown>; fileId?: string; driveFileId?: string }>({
    action: 'upload_photo',
    pin: params.coachPin,
    coachPin: params.coachPin,
    caption: params.caption,
    captionEs: params.captionEs,
    date: params.date,
    dateIso: params.date,
    chapter: params.chapter,
    size: params.size,
    frameStyle: params.frameStyle,
    cropFocus: params.cropFocus,
    tier: params.tier,
    visibility: params.tier,
    imageBase64: params.imageBase64,
    dataUrl: params.dataUrl,
    mimeType: params.mimeType,
    fileId: params.fileId,
    driveFileId: params.fileId,
  });
}

export async function updatePhotoInCloud(params: {
  coachPin: string;
  id: string;
  caption: string;
  captionEs?: string;
  date: string;
  chapter: string;
  size: PhotoSize;
  frameStyle: PhotoFrameStyle;
  cropFocus: PhotoCropFocus;
  tier: PhotoVisibility;
}) {
  return postToAppsScript<{ photo?: Record<string, unknown> }>({
    action: 'update_photo',
    pin: params.coachPin,
    coachPin: params.coachPin,
    id: params.id,
    caption: params.caption,
    captionEs: params.captionEs,
    date: params.date,
    dateIso: params.date,
    chapter: params.chapter,
    size: params.size,
    frameStyle: params.frameStyle,
    cropFocus: params.cropFocus,
    tier: params.tier,
    visibility: params.tier,
  });
}

export async function reorderPhotosInCloud(coachPin: string, orderedIds: string[]) {
  return postToAppsScript<{ ok?: boolean }>({
    action: 'reorder_photos',
    pin: coachPin,
    coachPin,
    orderedIds,
  });
}

export async function deletePhotoInCloud(params: {
  coachPin: string;
  id: string;
  fileId: string;
  trashDriveFile?: boolean;
}) {
  return postToAppsScript<{ ok?: boolean }>({
    action: 'delete_photo',
    pin: params.coachPin,
    coachPin: params.coachPin,
    id: params.id,
    fileId: params.fileId,
    driveFileId: params.fileId,
    trashDriveFile: params.trashDriveFile ?? true,
  });
}

export interface MediaPreferencePayload {
  requestType: 'OPT_IN' | 'OPT_OUT';
  studentName: string;
  squadOrGrade: string;
  parentName: string;
  parentPhone: string;
  parentEmail: string;
  signature?: string;
  consentText?: string;
  signedDate?: string;
  photoNotes?: string;
}

export async function submitMediaPreferenceToCloud(params: MediaPreferencePayload) {
  return postToAppsScript<{ ok?: boolean; message?: string }>({
    action: 'submitMediaPreference',
    requestType: params.requestType,
    studentName: params.studentName,
    squadOrGrade: params.squadOrGrade,
    parentName: params.parentName,
    parentPhone: params.parentPhone,
    parentEmail: params.parentEmail,
    ...(params.requestType === 'OPT_IN'
      ? {
          signature: params.signature || '',
          consentText: params.consentText || '',
          signedDate: params.signedDate || '',
        }
      : {
          photoNotes: params.photoNotes || '',
        }),
  });
}

