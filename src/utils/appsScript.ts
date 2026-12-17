import {
  AlbumLayout,
  AlbumSettings,
  APPS_SCRIPT_CONFIG,
  DEFAULT_ALBUM_SETTINGS,
  DEFAULT_APPS_SCRIPT_URL,
  DEFAULT_BOYS_SLICE,
  DEFAULT_GIRLS_ALBUM_SETTINGS,
  DEFAULT_GIRLS_SLICE,
  DEFAULT_PUBLIC_STATE,
  Game1DateOption,
  GameScore,
  LiveAnnouncement,
  PhotoCropFocus,
  PhotoFrameStyle,
  PhotoSize,
  PhotoVisibility,
  PublicProgramState,
  ScheduleTeam,
  TeamPhoto,
  TeamProgramSlice,
} from '../data/programData';
import {
  isLegacyOpsPosterRow,
  isPurgedStudent,
  OPS_MANAGERS_POSTER_CAPTION_EN,
  OPS_MANAGERS_POSTER_CAPTION_ES,
  OPS_MANAGERS_POSTER_SRC,
} from '../data/masterRoster21';
import { getPhoenixNow, safeGetStorage, safeSetStorage } from './helpers';

const PUBLIC_STATE_CACHE_KEY = 'mv_public_state_v4';
const FAMILY_PHOTOS_CACHE_PREFIX = 'mv_family_photos_v4_';
const CUSTOM_ENDPOINT_KEY = 'mv_apps_script_url_v1';
const VALID_APPS_SCRIPT_PREFIX = 'https://script.google.com/macros/s/';

function isValidAppsScriptUrl(url: string): boolean {
  const trimmed = url.trim();
  return (
    trimmed.startsWith(VALID_APPS_SCRIPT_PREFIX) &&
    trimmed.length > VALID_APPS_SCRIPT_PREFIX.length + 10
  );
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
  const size: PhotoSize = rawSize === 'hero' || rawSize === 'wide' ? rawSize : 'normal';

  const rawFrame = p.frameStyle;
  const frameStyle: PhotoFrameStyle =
    rawFrame === 'matte' || rawFrame === 'gold' ? rawFrame : 'polaroid';

  const rawCrop = p.cropFocus;
  const cropFocus: PhotoCropFocus =
    rawCrop === 'top' || rawCrop === 'bottom' ? rawCrop : 'center';

  const sortOrder =
    typeof p.sortOrder === 'number' && Number.isFinite(p.sortOrder)
      ? p.sortOrder
      : typeof p.sortOrder === 'string' &&
          p.sortOrder.trim() !== '' &&
          Number.isFinite(Number(p.sortOrder))
        ? Number(p.sortOrder)
        : fallbackIndex;

  const caption = String(p.caption || 'Practice Highlight');
  const captionEs =
    typeof p.captionEs === 'string' && p.captionEs.trim() ? p.captionEs.trim() : undefined;
  const chapter =
    typeof p.chapter === 'string' && p.chapter.trim() ? p.chapter.trim() : 'Practice';

  // Exclude individual polaroids of the 8 former Ops students who left the program
  if (isPurgedStudent(caption) || (captionEs && isPurgedStudent(captionEs))) {
    return null;
  }

  // Intercept any legacy 12/13-student Ops Crew poster row from the live Google Sheet
  // and replace it cleanly with the new 4-student Official Team Managers poster.
  if (
    isLegacyOpsPosterRow({
      caption,
      captionEs,
      chapter,
      size,
      frameStyle,
      url: rawUrl,
      thumbnailUrl: rawThumb,
    })
  ) {
    return {
      id: 'official-ops-managers-4-poster',
      fileId: '',
      driveFileId: '',
      caption: OPS_MANAGERS_POSTER_CAPTION_EN,
      captionEs: OPS_MANAGERS_POSTER_CAPTION_ES,
      date,
      dateIso: date,
      chapter,
      size: 'wide',
      frameStyle: 'gold',
      cropFocus: 'top',
      tier,
      visibility: tier,
      sortOrder,
      thumbnailUrl: OPS_MANAGERS_POSTER_SRC,
      url: OPS_MANAGERS_POSTER_SRC,
    };
  }

  return {
    id,
    fileId: rawFileId,
    driveFileId: rawFileId,
    caption,
    captionEs,
    date,
    dateIso: date,
    chapter,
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

function normalizeAlbumSettings(
  raw: unknown,
  fallback: AlbumSettings = DEFAULT_ALBUM_SETTINGS
): AlbumSettings {
  if (!raw || typeof raw !== 'object') return fallback;
  const r = raw as Record<string, unknown>;
  const layout: AlbumLayout =
    r.layout === 'mosaic' || r.layout === 'grid' || r.layout === 'photobook'
      ? r.layout
      : fallback.layout;
  return {
    layout,
    title: typeof r.title === 'string' && r.title.trim() ? r.title.trim() : fallback.title,
    subtitle:
      typeof r.subtitle === 'string' && r.subtitle.trim() ? r.subtitle.trim() : fallback.subtitle,
  };
}

function normalizeAnnouncement(raw: unknown): LiveAnnouncement | null {
  if (!raw || typeof raw !== 'object') return null;
  const rawAnn = raw as Partial<LiveAnnouncement>;
  if (!rawAnn.textEn) return null;
  const tone =
    rawAnn.tone === 'urgent' || rawAnn.tone === 'important' ? rawAnn.tone : 'info';
  return {
    id: String(rawAnn.id || 'alert'),
    textEn: String(rawAnn.textEn),
    textEs: rawAnn.textEs ? String(rawAnn.textEs) : undefined,
    tone,
    expiresIso: rawAnn.expiresIso ? String(rawAnn.expiresIso) : undefined,
    updatedAt: rawAnn.updatedAt ? String(rawAnn.updatedAt) : undefined,
    fullScreenTakeover: Boolean(rawAnn.fullScreenTakeover),
  };
}

function normalizeScores(raw: unknown): Record<string, GameScore> {
  const scores: Record<string, GameScore> = {};
  if (!raw || typeof raw !== 'object') return scores;
  for (const [k, v] of Object.entries(raw as Record<string, unknown>)) {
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
  return scores;
}

function normalizeTeamSlice(
  raw: unknown,
  team: ScheduleTeam,
  rootFallback?: Record<string, unknown>
): TeamProgramSlice {
  const fallbackAlbum =
    team === 'girls' ? DEFAULT_GIRLS_ALBUM_SETTINGS : DEFAULT_ALBUM_SETTINGS;
  const src =
    raw && typeof raw === 'object'
      ? (raw as Record<string, unknown>)
      : rootFallback ?? null;
  if (!src) {
    return team === 'girls' ? DEFAULT_GIRLS_SLICE : DEFAULT_BOYS_SLICE;
  }

  const rawPhotos = Array.isArray(src.publicPhotos)
    ? src.publicPhotos
    : Array.isArray(src.photos)
      ? src.photos
      : [];
  const publicPhotos = sortPhotosByOrder(
    rawPhotos
      .map((item, idx) => normalizePhoto(item, idx))
      .filter((p): p is TeamPhoto => Boolean(p) && p!.tier === 'public')
  );

  const sharedUrl =
    typeof src.sharedDriveFolderUrl === 'string' && src.sharedDriveFolderUrl.trim()
      ? src.sharedDriveFolderUrl.trim()
      : rootFallback &&
          typeof rootFallback.sharedDriveFolderUrl === 'string' &&
          rootFallback.sharedDriveFolderUrl.trim()
        ? rootFallback.sharedDriveFolderUrl.trim()
        : APPS_SCRIPT_CONFIG.defaultSharedDriveFolderUrl;

  return {
    announcement: normalizeAnnouncement(src.announcement),
    scores: normalizeScores(src.scores),
    publicPhotos,
    albumSettings: normalizeAlbumSettings(src.albumSettings, fallbackAlbum),
    sharedDriveFolderUrl: sharedUrl,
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

  const rawTeams =
    r.teams && typeof r.teams === 'object' ? (r.teams as Record<string, unknown>) : null;

  const boysSlice = normalizeTeamSlice(rawTeams?.boys, 'boys', r);
  const girlsSlice = normalizeTeamSlice(rawTeams?.girls, 'girls');

  return {
    announcement: boysSlice.announcement,
    game1Date,
    game1Confirmed,
    scores: boysSlice.scores,
    publicPhotos: boysSlice.publicPhotos,
    albumSettings: boysSlice.albumSettings,
    sharedDriveFolderUrl:
      boysSlice.sharedDriveFolderUrl || APPS_SCRIPT_CONFIG.defaultSharedDriveFolderUrl,
    teams: {
      boys: boysSlice,
      girls: girlsSlice,
    },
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

export function loadCachedFamilyPhotos(team: ScheduleTeam = 'boys'): TeamPhoto[] {
  const raw = safeGetStorage(`${FAMILY_PHOTOS_CACHE_PREFIX}${team}`, '[]');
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

export function saveCachedFamilyPhotos(
  photos: TeamPhoto[],
  team: ScheduleTeam = 'boys'
): void {
  safeSetStorage(`${FAMILY_PHOTOS_CACHE_PREFIX}${team}`, JSON.stringify(photos));
}

/**
 * Fetch live public_state (including teams.boys and teams.girls) from Google Apps Script.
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

export interface VerifyCoachPinResult {
  ok: boolean;
  coachRole?: ScheduleTeam;
  coachName?: string;
  error?: string;
  syncedFromCloud: boolean;
}

/**
 * Verify Coach PIN via Apps Script (?action=verify_pin&pin=...) and return coachRole ('boys' | 'girls').
 * Supports offline fallback for C105 (Boys) and MVG27 (Girls) if network is temporarily unreachable.
 */
export async function verifyCoachPin(pin: string): Promise<VerifyCoachPinResult> {
  const cleaned = pin.trim();
  if (cleaned.length < 4) {
    return {
      ok: false,
      error: 'Enter your Coach PIN (at least 4 characters).',
      syncedFromCloud: false,
    };
  }

  const url = getAppsScriptUrl();
  try {
    const sep = url.includes('?') ? '&' : '?';
    const res = await fetch(
      `${url}${sep}action=verify_pin&pin=${encodeURIComponent(cleaned)}`,
      {
        method: 'GET',
        redirect: 'follow',
        cache: 'no-store',
      }
    );
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = (await res.json()) as {
      ok?: boolean;
      coachRole?: string;
      role?: string;
      team?: string;
      coachName?: string;
      error?: string;
    };

    if (data.ok === false) {
      return {
        ok: false,
        error: data.error || 'Invalid Coach PIN. Please check your PIN and try again.',
        syncedFromCloud: true,
      };
    }

    const rawRole = String(data.coachRole || data.role || data.team || '').toLowerCase();
    const coachRole: ScheduleTeam =
      rawRole === 'girls' || (!rawRole && cleaned.toUpperCase() === 'MVG27')
        ? 'girls'
        : 'boys';
    const coachName =
      typeof data.coachName === 'string' && data.coachName.trim()
        ? data.coachName.trim()
        : coachRole === 'girls'
          ? 'Ms. Savana Hoover'
          : 'Mr. Cameron Green';

    return {
      ok: true,
      coachRole,
      coachName,
      syncedFromCloud: true,
    };
  } catch {
    // Graceful offline fallback for known team coach PINs
    const upper = cleaned.toUpperCase();
    if (upper === 'MVG27') {
      return {
        ok: true,
        coachRole: 'girls',
        coachName: 'Ms. Savana Hoover',
        syncedFromCloud: false,
      };
    }
    if (upper === 'C105') {
      return {
        ok: true,
        coachRole: 'boys',
        coachName: 'Mr. Cameron Green',
        syncedFromCloud: false,
      };
    }
    return {
      ok: false,
      error: 'Could not verify Coach PIN right now. Check your internet connection and try again.',
      syncedFromCloud: false,
    };
  }
}

/**
 * Verify the 4-digit Family PIN (2027) or Coach PIN (C105 / MVG27) for optional photo/card face gate.
 */
export async function verifyFamilyPin(pin: string): Promise<{ ok: boolean; fromCloud: boolean }> {
  const cleaned = pin.trim();
  const upper = cleaned.toUpperCase();
  if (!cleaned) return { ok: false, fromCloud: false };
  if (upper === '2027' || upper === 'C105' || upper === 'MVG27') {
    return { ok: true, fromCloud: false };
  }
  const res = await fetchFamilyPhotos(cleaned, 'boys');
  return { ok: res.ok, fromCloud: res.fromCloud };
}

/**
 * Fetch family-tier (and/or all) photos unlocked by a 4-digit Family PIN or Coach PIN, scoped to team.
 */
export async function fetchFamilyPhotos(
  familyPin: string,
  team: ScheduleTeam = 'boys'
): Promise<{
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
      `${url}${sep}action=family_photos&team=${encodeURIComponent(team)}&familyPin=${encodeURIComponent(cleanedPin)}&pin=${encodeURIComponent(cleanedPin)}`,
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
    saveCachedFamilyPhotos(familyOnly.length > 0 ? familyOnly : valid, team);
    return {
      ok: true,
      photos: valid,
      sharedDriveFolderUrl: data.sharedDriveFolderUrl,
      fromCloud: true,
    };
  } catch (err) {
    const localPhotos = loadCachedFamilyPhotos(team);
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
 * Fetch ALL photos (public + family) for Coach Photo Book Studio, scoped to team.
 */
export async function fetchAllCoachPhotos(
  coachPin: string,
  currentPublicPhotos: TeamPhoto[],
  team: ScheduleTeam = 'boys'
): Promise<{
  ok: boolean;
  photos: TeamPhoto[];
  message?: string;
}> {
  const map = new Map<string, TeamPhoto>();
  for (const p of currentPublicPhotos) map.set(p.id, p);
  for (const p of loadCachedFamilyPhotos(team)) map.set(p.id, p);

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
        `${url}${sep}action=family_photos&team=${encodeURIComponent(team)}&familyPin=${encodeURIComponent(coachPin.trim())}&pin=${encodeURIComponent(coachPin.trim())}`,
        { method: 'GET', redirect: 'follow', cache: 'no-store' }
      ).catch(() => null),
    ]);

    if (pubRes && pubRes.ok) {
      const pubData = (await pubRes.json()) as {
        state?: Record<string, unknown>;
      } & Record<string, unknown>;
      const normalized = normalizePublicState(pubData.state ?? pubData);
      for (const p of normalized.teams[team].publicPhotos) map.set(p.id, p);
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
        saveCachedFamilyPhotos(
          normalizedFam.filter((p) => p.tier === 'family'),
          team
        );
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
  announcement: LiveAnnouncement | null,
  team: ScheduleTeam = 'boys'
) {
  return postToAppsScript<{ state?: Partial<PublicProgramState> }>({
    action: 'set_announcement',
    pin: coachPin,
    coachPin,
    team,
    announcement,
  });
}

export async function publishGameScoreToCloud(
  coachPin: string,
  gameId: string,
  score: GameScore | null,
  team: ScheduleTeam = 'boys'
) {
  return postToAppsScript<{ state?: Partial<PublicProgramState> }>({
    action: 'set_game_score',
    pin: coachPin,
    coachPin,
    team,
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
  albumSettings: AlbumSettings,
  team: ScheduleTeam = 'boys'
) {
  return postToAppsScript<{ albumSettings?: AlbumSettings; state?: Partial<PublicProgramState> }>({
    action: 'set_album_settings',
    pin: coachPin,
    coachPin,
    team,
    albumSettings,
    layout: albumSettings.layout,
    title: albumSettings.title,
    subtitle: albumSettings.subtitle,
  });
}

export async function uploadPhotoToCloud(params: {
  coachPin: string;
  team?: ScheduleTeam;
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
    team: params.team || 'boys',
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
  team?: ScheduleTeam;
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
    team: params.team || 'boys',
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

export async function reorderPhotosInCloud(
  coachPin: string,
  orderedIds: string[],
  team: ScheduleTeam = 'boys'
) {
  return postToAppsScript<{ ok?: boolean }>({
    action: 'reorder_photos',
    pin: coachPin,
    coachPin,
    team,
    orderedIds,
  });
}

export async function deletePhotoInCloud(params: {
  coachPin: string;
  team?: ScheduleTeam;
  id: string;
  fileId: string;
  trashDriveFile?: boolean;
}) {
  return postToAppsScript<{ ok?: boolean }>({
    action: 'delete_photo',
    pin: params.coachPin,
    coachPin: params.coachPin,
    team: params.team || 'boys',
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

export interface ParentIntakePayload {
  team: ScheduleTeam;
  studentName: string;
  studentCardCode?: string;
  squadTier?: string;
  grade: string;
  jerseySize: string;
  dismissalMethod: string;
  gameDayTransportNote: string;
  authorizedPickupAdults: string;
  primaryParentName: string;
  primaryRelationship: string;
  primaryPhone: string;
  primaryEmail: string;
  preferredLanguage: 'en' | 'es';
  emergencyContactName: string;
  emergencyRelationship: string;
  emergencyPhone: string;
  medicalFlags: string[];
  medicalDetails: string;
  motivationSupport: string;
  academicOrScheduleNotes: string;
  coachAdditionalNotes: string;
  photoRosterConsent: boolean;
  parentSignature: string;
  signedDate: string;
  submittedLang: 'en' | 'es';
}

export async function submitParentIntakeToCloud(payload: ParentIntakePayload) {
  return postToAppsScript<{ ok?: boolean; message?: string; submissionId?: string }>({
    action: 'submitParentIntake',
    ...payload,
  });
}

