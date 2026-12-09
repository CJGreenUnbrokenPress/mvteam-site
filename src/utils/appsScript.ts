import {
  APPS_SCRIPT_CONFIG,
  DEFAULT_PUBLIC_STATE,
  Game1DateOption,
  GameScore,
  LiveAnnouncement,
  PhotoVisibility,
  PublicProgramState,
  TeamPhoto,
} from '../data/programData';
import { safeGetStorage, safeSetStorage } from './helpers';

const PUBLIC_STATE_CACHE_KEY = 'mv_public_state_v2';
const FAMILY_PHOTOS_CACHE_KEY = 'mv_family_photos_v2';
const CUSTOM_ENDPOINT_KEY = 'mv_apps_script_url_v1';

export function getAppsScriptUrl(): string {
  const custom = safeGetStorage(CUSTOM_ENDPOINT_KEY, '').trim();
  if (custom && /^https:\/\/script\.google\.com\//i.test(custom)) {
    return custom;
  }
  return APPS_SCRIPT_CONFIG.webAppUrl;
}

export function setCustomAppsScriptUrl(url: string): void {
  safeSetStorage(CUSTOM_ENDPOINT_KEY, url.trim());
}

export function loadCachedPublicState(): PublicProgramState {
  const raw = safeGetStorage(PUBLIC_STATE_CACHE_KEY, '');
  if (!raw) return DEFAULT_PUBLIC_STATE;
  try {
    const parsed = JSON.parse(raw) as Partial<PublicProgramState>;
    return normalizePublicState(parsed);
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
    return Array.isArray(parsed) ? parsed.filter(isValidPhoto) : [];
  } catch {
    return [];
  }
}

export function saveCachedFamilyPhotos(photos: TeamPhoto[]): void {
  safeSetStorage(FAMILY_PHOTOS_CACHE_KEY, JSON.stringify(photos));
}

function isValidPhoto(item: unknown): item is TeamPhoto {
  if (!item || typeof item !== 'object') return false;
  const p = item as Record<string, unknown>;
  return (
    typeof p.id === 'string' &&
    typeof p.driveFileId === 'string' &&
    typeof p.caption === 'string' &&
    typeof p.dateIso === 'string' &&
    (p.visibility === 'public' || p.visibility === 'family')
  );
}

function normalizePublicState(raw: Partial<PublicProgramState> | null | undefined): PublicProgramState {
  if (!raw || typeof raw !== 'object') return DEFAULT_PUBLIC_STATE;
  const game1Date: Game1DateOption =
    raw.game1Date === '2027-01-07' ? '2027-01-07' : '2027-01-05';
  const game1Confirmed = Boolean(raw.game1Confirmed);

  let announcement: LiveAnnouncement | null = null;
  if (raw.announcement && typeof raw.announcement === 'object' && raw.announcement.textEn) {
    const tone =
      raw.announcement.tone === 'urgent' || raw.announcement.tone === 'important'
        ? raw.announcement.tone
        : 'info';
    announcement = {
      id: String(raw.announcement.id || 'alert'),
      textEn: String(raw.announcement.textEn),
      textEs: raw.announcement.textEs ? String(raw.announcement.textEs) : undefined,
      tone,
      expiresIso: raw.announcement.expiresIso ? String(raw.announcement.expiresIso) : undefined,
      updatedAt: raw.announcement.updatedAt ? String(raw.announcement.updatedAt) : undefined,
    };
  }

  const scores: Record<string, GameScore> = {};
  if (raw.scores && typeof raw.scores === 'object') {
    for (const [k, v] of Object.entries(raw.scores)) {
      if (
        v &&
        typeof v === 'object' &&
        typeof v.mvScore === 'number' &&
        typeof v.oppScore === 'number' &&
        Number.isFinite(v.mvScore) &&
        Number.isFinite(v.oppScore)
      ) {
        scores[k] = { mvScore: v.mvScore, oppScore: v.oppScore };
      }
    }
  }

  const publicPhotos = Array.isArray(raw.publicPhotos)
    ? raw.publicPhotos.filter(isValidPhoto)
    : [];

  return {
    announcement,
    game1Date,
    game1Confirmed,
    scores,
    publicPhotos,
    sharedDriveFolderUrl:
      typeof raw.sharedDriveFolderUrl === 'string' && raw.sharedDriveFolderUrl.trim()
        ? raw.sharedDriveFolderUrl.trim()
        : APPS_SCRIPT_CONFIG.defaultSharedDriveFolderUrl,
    updatedAt: typeof raw.updatedAt === 'string' ? raw.updatedAt : undefined,
  };
}

/**
 * Fetch live public_state from Google Apps Script.
 * Gracefully falls back to localStorage / defaults on offline or iframe network errors.
 */
export async function fetchPublicState(): Promise<{
  state: PublicProgramState;
  syncedFromCloud: boolean;
}> {
  const cached = loadCachedPublicState();
  const url = getAppsScriptUrl();
  if (!url) {
    return { state: cached, syncedFromCloud: false };
  }

  try {
    const sep = url.includes('?') ? '&' : '?';
    const res = await fetch(`${url}${sep}action=public_state`, {
      method: 'GET',
      cache: 'no-store',
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = (await res.json()) as { ok?: boolean; state?: Partial<PublicProgramState> } & Partial<PublicProgramState>;
    const normalized = normalizePublicState(data.state ?? data);
    saveCachedPublicState(normalized);
    return { state: normalized, syncedFromCloud: true };
  } catch {
    return { state: cached, syncedFromCloud: false };
  }
}

/**
 * Fetch family-tier photos unlocked by the 4-digit Family PIN.
 * Falls back gracefully to locally stored family photos if Apps Script URL is not configured.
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
  if (!url) {
    // Offline / local mode fallback
    const localPhotos = loadCachedFamilyPhotos();
    return {
      ok: true,
      photos: localPhotos,
      fromCloud: false,
      message:
        localPhotos.length > 0
          ? 'Showing locally cached family photos.'
          : 'Family PIN unlocked (connect Apps Script Web App URL to load shared Drive photos).',
    };
  }

  try {
    const sep = url.includes('?') ? '&' : '?';
    const res = await fetch(
      `${url}${sep}action=family_photos&familyPin=${encodeURIComponent(cleanedPin)}`,
      { method: 'GET', cache: 'no-store' }
    );
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = (await res.json()) as {
      ok?: boolean;
      error?: string;
      photos?: unknown[];
      sharedDriveFolderUrl?: string;
    };
    if (data.ok === false) {
      return {
        ok: false,
        photos: [],
        message: data.error || 'Incorrect Family PIN.',
        fromCloud: true,
      };
    }
    const valid = Array.isArray(data.photos) ? data.photos.filter(isValidPhoto) : [];
    saveCachedFamilyPhotos(valid);
    return {
      ok: true,
      photos: valid,
      sharedDriveFolderUrl: data.sharedDriveFolderUrl,
      fromCloud: true,
    };
  } catch {
    const localPhotos = loadCachedFamilyPhotos();
    return {
      ok: localPhotos.length > 0,
      photos: localPhotos,
      fromCloud: false,
      message:
        localPhotos.length > 0
          ? 'Offline mode: showing cached family photos.'
          : 'Could not reach Apps Script right now. Try again in a moment.',
    };
  }
}

/**
 * CORS-safe POST helper for Google Apps Script Web App endpoints.
 * Always uses Content-Type: text/plain;charset=utf-8 to prevent CORS preflight failures.
 */
async function postToAppsScript<T extends Record<string, unknown>>(
  payload: Record<string, unknown>
): Promise<{ ok: boolean; data?: T; error?: string; syncedToCloud: boolean }> {
  const url = getAppsScriptUrl();
  if (!url) {
    return { ok: true, syncedToCloud: false };
  }

  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'text/plain;charset=utf-8',
      },
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      return { ok: false, error: `Server returned HTTP ${res.status}`, syncedToCloud: false };
    }
    const data = (await res.json()) as T & { ok?: boolean; error?: string };
    if (data.ok === false) {
      return { ok: false, error: data.error || 'Request rejected by Apps Script.', syncedToCloud: true };
    }
    return { ok: true, data, syncedToCloud: true };
  } catch {
    return {
      ok: false,
      error: 'Network unreachable — saved locally on this device.',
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
    coachPin,
    game1Date,
    game1Confirmed,
  });
}

export async function uploadPhotoToCloud(params: {
  coachPin: string;
  caption: string;
  captionEs?: string;
  dateIso: string;
  visibility: PhotoVisibility;
  imageBase64?: string;
  mimeType?: string;
  driveFileId?: string;
}) {
  return postToAppsScript<{ photo?: TeamPhoto; driveFileId?: string }>({
    action: 'upload_photo',
    ...params,
  });
}
