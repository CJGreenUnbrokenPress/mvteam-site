import {
  createDefaultTradingCardSlots,
  DEFAULT_TRADING_CARDS_STATE,
  formatFerpaSafeDisplayName,
  getSquadMeta,
  OrangeLabelMode,
  PlayerGrade,
  RawGroupFallbackCrop,
  sanitizeFerpaShoutOut,
  SquadKey,
  TradingCardImageMap,
  TradingCardsRosterState,
  TradingCardSlot,
  UnitRoleKey,
} from '../data/tradingCardsData';
import { getAppsScriptUrl } from './appsScript';
import { safeGetStorage, safeSetStorage } from './helpers';

export const TRADING_CARDS_ROSTER_KEY = 'tradingCardsRoster_v1';
export const TRADING_CARDS_IMG_CHUNK_PREFIX = 'tradingCardsImgs_part';

const LOCAL_ROSTER_KEY = 'mv_trading_cards_roster_v1';
const LOCAL_IMGS_KEY = 'mv_trading_cards_imgs_v1';
const MAX_SHEET_CELL_CHARS = 44000; // Safe margin below Google Sheets 50,000-char cell limit

export interface CompressedCardImage {
  dataUrl: string;
  width: number;
  height: number;
  approxKb: number;
  mimeType: string;
}

function normalizeGrade(val: unknown): PlayerGrade {
  if (val === '6th' || val === '7th' || val === '8th') return val;
  return '';
}

function normalizeRole(val: unknown): UnitRoleKey {
  if (val === 'point' || val === 'wing' || val === 'rim' || val === 'anchor') return val;
  return '';
}

function normalizeSquad(val: unknown): SquadKey {
  if (val === 'red' || val === 'blue' || val === 'orange' || val === 'green' || val === 'black') {
    return val;
  }
  return 'blue';
}

export function normalizeTradingCardsState(raw: unknown): TradingCardsRosterState {
  const defaults = createDefaultTradingCardSlots();
  if (!raw || typeof raw !== 'object') {
    return {
      ...DEFAULT_TRADING_CARDS_STATE,
      cards: defaults,
    };
  }

  const r = raw as Record<string, unknown>;
  const orangeLabelMode: OrangeLabelMode = r.orangeLabelMode === 'yellow' ? 'yellow' : 'orange';
  const requireFamilyPinForFaces = Boolean(r.requireFamilyPinForFaces);
  const imageChunkCount =
    typeof r.imageChunkCount === 'number' && Number.isFinite(r.imageChunkCount)
      ? Math.max(0, Math.floor(r.imageChunkCount))
      : undefined;

  const rawCards = Array.isArray(r.cards) ? r.cards : [];
  const byNumber = new Map<number, Record<string, unknown>>();
  const extraSavedNums: number[] = [];

  for (const item of rawCards) {
    if (!item || typeof item !== 'object') continue;
    const obj = item as Record<string, unknown>;
    const num =
      typeof obj.cardNumber === 'number'
        ? obj.cardNumber
        : Number.parseInt(String(obj.cardCode || ''), 10);
    if (Number.isFinite(num) && num >= 1 && num <= 99) {
      byNumber.set(num, obj);
      if (num > defaults.length) {
        extraSavedNums.push(num);
      }
    }
  }

  // Merge all 31 default slots (#01–#31) without losing any previously saved #01–#26 data
  const mergedCards: TradingCardSlot[] = defaults.map((def) => {
    const saved = byNumber.get(def.cardNumber);
    if (!saved) return def;
    return {
      ...def,
      displayName:
        typeof saved.displayName === 'string'
          ? formatFerpaSafeDisplayName(saved.displayName)
          : def.displayName,
      grade: normalizeGrade(saved.grade),
      unitRole: normalizeRole(saved.unitRole),
      shoutOut:
        typeof saved.shoutOut === 'string'
          ? sanitizeFerpaShoutOut(saved.shoutOut)
          : def.shoutOut,
      visible: typeof saved.visible === 'boolean' ? saved.visible : true,
    };
  });

  // Restore any Coach-added extra slots (#32+) saved in SiteState / localStorage
  const uniqueExtraNums = Array.from(new Set(extraSavedNums)).sort((a, b) => a - b);
  for (const num of uniqueExtraNums) {
    const saved = byNumber.get(num);
    if (!saved) continue;
    const cardCode = String(num).padStart(2, '0');
    const squad = normalizeSquad(saved.squad);
    const meta = getSquadMeta(squad);
    const squadCode =
      typeof saved.squadCode === 'string' && saved.squadCode.trim()
        ? saved.squadCode.trim().toUpperCase().slice(0, 8)
        : `${meta.codePrefix}${num}`;
    const filename =
      typeof saved.filename === 'string' && saved.filename.trim()
        ? saved.filename.trim()
        : `mv_card_${cardCode}_${meta.fileSlug}_player_${num}.png`;

    mergedCards.push({
      cardNumber: num,
      cardCode,
      squad,
      squadCode,
      filename,
      assetPath: `./cards/${filename}`,
      bundledDataUrl: '',
      displayName:
        typeof saved.displayName === 'string' ? formatFerpaSafeDisplayName(saved.displayName) : '',
      grade: normalizeGrade(saved.grade),
      unitRole: normalizeRole(saved.unitRole),
      shoutOut: typeof saved.shoutOut === 'string' ? sanitizeFerpaShoutOut(saved.shoutOut) : '',
      visible: typeof saved.visible === 'boolean' ? saved.visible : true,
      isExtra: true,
    });
  }

  return {
    version: 1,
    orangeLabelMode,
    requireFamilyPinForFaces,
    imageChunkCount,
    updatedAt: typeof r.updatedAt === 'string' ? r.updatedAt : undefined,
    cards: mergedCards,
  };
}

export function loadCachedTradingCardsRoster(): TradingCardsRosterState {
  const raw = safeGetStorage(LOCAL_ROSTER_KEY, '');
  if (!raw) return DEFAULT_TRADING_CARDS_STATE;
  try {
    return normalizeTradingCardsState(JSON.parse(raw));
  } catch {
    return DEFAULT_TRADING_CARDS_STATE;
  }
}

function serializeRosterForStorage(state: TradingCardsRosterState): string {
  // Strip bundledDataUrl / assetPath when persisting metadata so SiteState stays tiny (~4 KB)
  const compact = {
    version: state.version,
    orangeLabelMode: state.orangeLabelMode,
    requireFamilyPinForFaces: state.requireFamilyPinForFaces,
    imageChunkCount: state.imageChunkCount,
    updatedAt: state.updatedAt,
    cards: state.cards.map((c) => ({
      cardNumber: c.cardNumber,
      cardCode: c.cardCode,
      squad: c.squad,
      squadCode: c.squadCode,
      filename: c.filename,
      displayName: formatFerpaSafeDisplayName(c.displayName),
      grade: c.grade,
      unitRole: c.unitRole,
      shoutOut: sanitizeFerpaShoutOut(c.shoutOut),
      visible: c.visible,
      ...(c.isExtra ? { isExtra: true } : {}),
    })),
  };
  return JSON.stringify(compact);
}

export function saveCachedTradingCardsRoster(state: TradingCardsRosterState): void {
  safeSetStorage(LOCAL_ROSTER_KEY, serializeRosterForStorage(state));
}

export function loadCachedTradingCardImages(): TradingCardImageMap {
  const raw = safeGetStorage(LOCAL_IMGS_KEY, '');
  if (!raw) return {};
  try {
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return {};
    const clean: TradingCardImageMap = {};
    for (const [k, v] of Object.entries(parsed as Record<string, unknown>)) {
      if (typeof v === 'string' && v.startsWith('data:image/')) {
        clean[k] = v;
      }
    }
    return clean;
  } catch {
    return {};
  }
}

export function saveCachedTradingCardImages(images: TradingCardImageMap): void {
  safeSetStorage(LOCAL_IMGS_KEY, JSON.stringify(images));
}

/**
 * Compresses an uploaded trading card PNG/JPG client-side via <canvas> to fit
 * cleanly inside 600x840 (5:7) with zero cropping. Prefers WebP 0.82 and
 * automatically falls back to JPEG 0.84 if the browser cannot encode WebP.
 */
export function compressTradingCardImage(file: File): Promise<CompressedCardImage> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read selected image file.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Invalid or unsupported image file.'));
      img.onload = () => {
        const maxW = 600;
        const maxH = 840;
        const scale = Math.min(1, maxW / img.width, maxH / img.height);
        const width = Math.max(1, Math.round(img.width * scale));
        const height = Math.max(1, Math.round(img.height * scale));

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Canvas context unavailable.'));
          return;
        }
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
        ctx.drawImage(img, 0, 0, width, height);

        let dataUrl = '';
        let mimeType = 'image/webp';
        try {
          const webpAttempt = canvas.toDataURL('image/webp', 0.82);
          if (webpAttempt.startsWith('data:image/webp')) {
            dataUrl = webpAttempt;
            mimeType = 'image/webp';
          }
        } catch {
          // Fall through to JPEG
        }

        if (!dataUrl) {
          dataUrl = canvas.toDataURL('image/jpeg', 0.84);
          mimeType = 'image/jpeg';
        }

        const approxKb = Math.max(1, Math.round((dataUrl.length * 0.75) / 1024));
        resolve({ dataUrl, width, height, approxKb, mimeType });
      };
      img.src = String(reader.result || '');
    };
    reader.readAsDataURL(file);
  });
}

/**
 * Crops a single 5:7 portrait from one of the raw outdoor squad group photos
 * (e.g. 05EBB08D...jpg, 6A7A9E0C...jpg, 49F5BBA8...jpg, 133271F3...jpg)
 * using normalized (cx, cy, width) coordinates and compresses to 600x840 WebP/JPEG.
 */
export function cropRawGroupPhotoForSlot(
  file: File,
  crop: RawGroupFallbackCrop
): Promise<CompressedCardImage> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read group photo file.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Invalid or unsupported group photo file.'));
      img.onload = () => {
        const cropW = Math.max(80, Math.min(img.width, img.width * crop.width));
        const cropH = Math.min(img.height, cropW * (7 / 5));
        const sx = Math.max(0, Math.min(img.width - cropW, img.width * crop.cx - cropW / 2));
        const sy = Math.max(0, Math.min(img.height - cropH, img.height * crop.cy - cropH / 2));

        const outW = 600;
        const outH = 840;
        const canvas = document.createElement('canvas');
        canvas.width = outW;
        canvas.height = outH;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Canvas context unavailable.'));
          return;
        }
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
        ctx.drawImage(img, sx, sy, cropW, cropH, 0, 0, outW, outH);

        let dataUrl = '';
        let mimeType = 'image/webp';
        try {
          const webpAttempt = canvas.toDataURL('image/webp', 0.8);
          if (webpAttempt.startsWith('data:image/webp')) {
            dataUrl = webpAttempt;
            mimeType = 'image/webp';
          }
        } catch {
          // Fall through to JPEG
        }
        if (!dataUrl) {
          dataUrl = canvas.toDataURL('image/jpeg', 0.82);
          mimeType = 'image/jpeg';
        }

        const approxKb = Math.max(1, Math.round((dataUrl.length * 0.75) / 1024));
        resolve({ dataUrl, width: outW, height: outH, approxKb, mimeType });
      };
      img.src = String(reader.result || '');
    };
    reader.readAsDataURL(file);
  });
}

/**
 * Packs a TradingCardImageMap into JSON-string chunks strictly under 44,000 chars
 * so every chunk fits safely inside a single Google Sheet SiteState cell (<50k limit).
 */
export function chunkTradingCardImages(images: TradingCardImageMap): string[] {
  const entries = Object.entries(images)
    .filter(([, val]) => typeof val === 'string' && val.startsWith('data:image/'))
    .sort(([a], [b]) => a.localeCompare(b));

  const chunks: string[] = [];
  let currentObj: Record<string, string> = {};

  for (const [cardCode, dataUrl] of entries) {
    const candidate = { ...currentObj, [cardCode]: dataUrl };
    const serialized = JSON.stringify(candidate);
    if (serialized.length > MAX_SHEET_CELL_CHARS && Object.keys(currentObj).length > 0) {
      chunks.push(JSON.stringify(currentObj));
      currentObj = { [cardCode]: dataUrl };
    } else {
      currentObj = candidate;
    }
  }

  if (Object.keys(currentObj).length > 0) {
    chunks.push(JSON.stringify(currentObj));
  }

  return chunks;
}

function parseMaybeJson(val: unknown): unknown {
  if (typeof val === 'string') {
    const trimmed = val.trim();
    if (!trimmed) return null;
    try {
      return JSON.parse(trimmed);
    } catch {
      return null;
    }
  }
  return val;
}

function extractImageMapFromRecords(records: Record<string, unknown>): TradingCardImageMap {
  const result: TradingCardImageMap = {};
  for (const [k, v] of Object.entries(records)) {
    if (!k.startsWith(TRADING_CARDS_IMG_CHUNK_PREFIX)) continue;
    const parsed = parseMaybeJson(v);
    if (parsed && typeof parsed === 'object') {
      for (const [cardCode, dataUrl] of Object.entries(parsed as Record<string, unknown>)) {
        if (typeof dataUrl === 'string' && dataUrl.startsWith('data:image/')) {
          result[cardCode] = dataUrl;
        }
      }
    }
  }
  return result;
}

/**
 * Fetches tradingCardsRoster_v1 and chunked tradingCardsImgs_part* from Apps Script SiteState.
 * Gracefully falls back to localStorage / default 26-slot roster if offline or backend action is not yet added.
 */
export async function fetchTradingCardsFromCloud(): Promise<{
  roster: TradingCardsRosterState;
  images: TradingCardImageMap;
  syncedFromCloud: boolean;
}> {
  const cachedRoster = loadCachedTradingCardsRoster();
  const cachedImages = loadCachedTradingCardImages();
  const url = getAppsScriptUrl();

  try {
    const sep = url.includes('?') ? '&' : '?';
    // Request roster + up to 40 possible chunk keys (or backend can return all matching prefix)
    const baseKeys = [
      TRADING_CARDS_ROSTER_KEY,
      `${TRADING_CARDS_IMG_CHUNK_PREFIX}1`,
      `${TRADING_CARDS_IMG_CHUNK_PREFIX}2`,
      `${TRADING_CARDS_IMG_CHUNK_PREFIX}3`,
      `${TRADING_CARDS_IMG_CHUNK_PREFIX}4`,
      `${TRADING_CARDS_IMG_CHUNK_PREFIX}5`,
      `${TRADING_CARDS_IMG_CHUNK_PREFIX}6`,
      `${TRADING_CARDS_IMG_CHUNK_PREFIX}7`,
      `${TRADING_CARDS_IMG_CHUNK_PREFIX}8`,
    ];

    const res = await fetch(
      `${url}${sep}action=get_site_state&prefix=tradingCards&keys=${encodeURIComponent(baseKeys.join(','))}`,
      { method: 'GET', redirect: 'follow', cache: 'no-store' }
    );

    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = (await res.json()) as {
      ok?: boolean;
      siteState?: Record<string, unknown>;
      state?: Record<string, unknown>;
      values?: Record<string, unknown>;
    } & Record<string, unknown>;

    const container: Record<string, unknown> =
      (data.siteState && typeof data.siteState === 'object' ? data.siteState : null) ??
      (data.values && typeof data.values === 'object' ? data.values : null) ??
      (data.state && typeof data.state === 'object' ? data.state : null) ??
      data;

    const rawRoster = parseMaybeJson(container[TRADING_CARDS_ROSTER_KEY]);
    if (!rawRoster || typeof rawRoster !== 'object') {
      // Backend might not have tradingCardsRoster_v1 yet; keep local cache without wiping it
      return { roster: cachedRoster, images: cachedImages, syncedFromCloud: false };
    }

    const roster = normalizeTradingCardsState(rawRoster);
    const images: TradingCardImageMap = extractImageMapFromRecords(container);

    // If roster indicates more chunks than we fetched in the initial request, fetch the remaining chunks
    const totalChunks = roster.imageChunkCount ?? 0;
    if (totalChunks > 8) {
      const extraKeys: string[] = [];
      for (let i = 9; i <= Math.min(totalChunks, 40); i += 1) {
        extraKeys.push(`${TRADING_CARDS_IMG_CHUNK_PREFIX}${i}`);
      }
      if (extraKeys.length > 0) {
        const extraRes = await fetch(
          `${url}${sep}action=get_site_state&keys=${encodeURIComponent(extraKeys.join(','))}`,
          { method: 'GET', redirect: 'follow', cache: 'no-store' }
        ).catch(() => null);
        if (extraRes && extraRes.ok) {
          const extraData = (await extraRes.json()) as Record<string, unknown>;
          const extraContainer =
            (extraData.siteState as Record<string, unknown> | undefined) ??
            (extraData.values as Record<string, unknown> | undefined) ??
            (extraData.state as Record<string, unknown> | undefined) ??
            extraData;
          Object.assign(images, extractImageMapFromRecords(extraContainer));
        }
      }
    }

    saveCachedTradingCardsRoster(roster);
    if (Object.keys(images).length > 0) {
      saveCachedTradingCardImages(images);
    }

    return {
      roster,
      images: Object.keys(images).length > 0 ? images : cachedImages,
      syncedFromCloud: true,
    };
  } catch {
    return { roster: cachedRoster, images: cachedImages, syncedFromCloud: false };
  }
}

async function postSiteStateKey(
  coachPin: string,
  key: string,
  value: string
): Promise<{ ok: boolean; error?: string; syncedToCloud: boolean }> {
  const url = getAppsScriptUrl();
  try {
    const res = await fetch(url, {
      method: 'POST',
      redirect: 'follow',
      headers: {
        'Content-Type': 'text/plain;charset=utf-8',
      },
      body: JSON.stringify({
        action: 'set_site_state',
        pin: coachPin,
        coachPin,
        key,
        value,
      }),
    });
    if (!res.ok) {
      return { ok: false, error: `HTTP ${res.status}`, syncedToCloud: false };
    }
    const text = await res.text();
    try {
      const parsed = JSON.parse(text) as { ok?: boolean; error?: string };
      if (parsed.ok === false) {
        return {
          ok: false,
          error: parsed.error || 'Apps Script rejected SiteState save.',
          syncedToCloud: true,
        };
      }
      return { ok: true, syncedToCloud: true };
    } catch {
      return { ok: false, error: 'Non-JSON response from Apps Script.', syncedToCloud: false };
    }
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : 'Network error',
      syncedToCloud: false,
    };
  }
}

/**
 * Saves roster metadata under `tradingCardsRoster_v1` and chunks compressed images
 * into `tradingCardsImgs_part1`..`partN` (<44,000 chars per Google Sheet cell).
 * Always mirrors immediately to localStorage so updates are never lost offline.
 */
export async function saveTradingCardsToCloud(
  coachPin: string,
  roster: TradingCardsRosterState,
  images: TradingCardImageMap,
  onProgress?: (stepText: string) => void
): Promise<{
  ok: boolean;
  syncedToCloud: boolean;
  chunkCount: number;
  message: string;
}> {
  const chunks = chunkTradingCardImages(images);
  const previousChunkCount = roster.imageChunkCount ?? 0;

  const sanitizedCards = roster.cards.map((c) => ({
    ...c,
    displayName: formatFerpaSafeDisplayName(c.displayName),
    shoutOut: sanitizeFerpaShoutOut(c.shoutOut),
  }));

  const nextRoster: TradingCardsRosterState = {
    ...roster,
    cards: sanitizedCards,
    imageChunkCount: chunks.length,
    updatedAt: new Date().toISOString(),
  };

  // Mirror immediately to localStorage
  saveCachedTradingCardsRoster(nextRoster);
  saveCachedTradingCardImages(images);

  // Save compact FERPA-safe metadata first
  const totalSlots = nextRoster.cards.length;
  onProgress?.(`Syncing ${totalSlots}-card roster metadata...`);
  const metaRes = await postSiteStateKey(
    coachPin.trim(),
    TRADING_CARDS_ROSTER_KEY,
    serializeRosterForStorage(nextRoster)
  );

  if (!metaRes.ok) {
    if (metaRes.syncedToCloud) {
      // Apps Script reachable, check if rejected due to PIN or unsupported action
      return {
        ok: false,
        syncedToCloud: true,
        chunkCount: chunks.length,
        message:
          metaRes.error ||
          'Apps Script rejected save (check Coach PIN or set_site_state handler). Saved locally on this device.',
      };
    }
    return {
      ok: true,
      syncedToCloud: false,
      chunkCount: chunks.length,
      message: 'Saved locally on this device (cloud endpoint offline — will remain cached here).',
    };
  }

  // Save each compressed image chunk (<44k chars/cell)
  let cloudChunksSynced = 0;
  for (let i = 0; i < chunks.length; i += 1) {
    onProgress?.(`Syncing card portraits (${i + 1} of ${chunks.length})...`);
    const chunkRes = await postSiteStateKey(
      coachPin.trim(),
      `${TRADING_CARDS_IMG_CHUNK_PREFIX}${i + 1}`,
      chunks[i]
    );
    if (!chunkRes.ok) {
      return {
        ok: true,
        syncedToCloud: false,
        chunkCount: chunks.length,
        message: `Roster saved! Local cache updated (${cloudChunksSynced}/${chunks.length} image batches synced to cloud).`,
      };
    }
    cloudChunksSynced += 1;
  }

  // Clear any leftover trailing chunk cells if image count shrank
  if (previousChunkCount > chunks.length) {
    for (let i = chunks.length + 1; i <= previousChunkCount; i += 1) {
      await postSiteStateKey(coachPin.trim(), `${TRADING_CARDS_IMG_CHUNK_PREFIX}${i}`, '{}');
    }
  }

  return {
    ok: true,
    syncedToCloud: true,
    chunkCount: chunks.length,
    message:
      chunks.length > 0
        ? `Saved & Live! Synced ${totalSlots} roster slots and ${Object.keys(images).length} portraits (${chunks.length} cloud batch${chunks.length === 1 ? '' : 'es'}).`
        : `Saved & Live! Synced ${totalSlots}-card roster settings to all devices.`,
  };
}
