import { ScheduleTeam } from '../data/programData';
import {
  createDefaultGirlsTradingCardSlots,
  createDefaultTradingCardSlots,
  DEFAULT_GIRLS_TRADING_CARDS_STATE,
  DEFAULT_TRADING_CARDS_STATE,
  DivisionTierKey,
  PlayerGrade,
  PlayerRoleKey,
  sanitizeCardDisplayName,
  sanitizeFerpaShoutOut,
  sanitizeJerseyNumber,
  TradingCardImageMap,
  TradingCardsRosterState,
  TradingCardSlot,
} from '../data/tradingCardsData';
import {
  COMMITTED_CARD_CODE_SET,
  isCommittedMember,
  isPurgedStudent,
  loadCommittedCardMetaOverrides,
  loadJerseyOverrides,
  normalizeCardCode,
  saveCommittedCardMetaOverrides,
  saveJerseyOverrides,
} from '../data/masterRoster21';
import { getAppsScriptUrl } from './appsScript';
import { safeGetStorage, safeSetStorage } from './helpers';

export const TRADING_CARDS_ROSTER_KEY_BOYS = 'tradingCardsRoster_v2';
export const TRADING_CARDS_ROSTER_KEY_GIRLS = 'tradingCardsGirlsRoster_v2';
export const TRADING_CARDS_IMG_CHUNK_PREFIX_BOYS = 'tradingCardsImgs_v2_part';
export const TRADING_CARDS_IMG_CHUNK_PREFIX_GIRLS = 'tradingCardsGirlsImgs_part';

const LOCAL_ROSTER_KEY_GIRLS = 'mv_trading_cards_girls_roster_v2';
const LOCAL_IMGS_KEY_BOYS = 'mv_trading_cards_imgs_v21';
const LOCAL_IMGS_KEY_GIRLS = 'mv_trading_cards_girls_imgs_v1';
const MAX_SHEET_CELL_CHARS = 44000;

export interface CompressedCardImage {
  dataUrl: string;
  width: number;
  height: number;
  approxKb: number;
  mimeType: string;
}

function getKeysForTeam(team: ScheduleTeam) {
  if (team === 'girls') {
    return {
      cloudRosterKey: TRADING_CARDS_ROSTER_KEY_GIRLS,
      cloudImgPrefix: TRADING_CARDS_IMG_CHUNK_PREFIX_GIRLS,
      localRosterKey: LOCAL_ROSTER_KEY_GIRLS,
      localImgsKey: LOCAL_IMGS_KEY_GIRLS,
    };
  }
  return {
    cloudRosterKey: TRADING_CARDS_ROSTER_KEY_BOYS,
    cloudImgPrefix: TRADING_CARDS_IMG_CHUNK_PREFIX_BOYS,
    localRosterKey: '',
    localImgsKey: LOCAL_IMGS_KEY_BOYS,
  };
}

function normalizeGrade(val: unknown): PlayerGrade {
  if (val === '6th' || val === '7th' || val === '8th' || val === '7th/6th') return val;
  return '';
}

function normalizeTier(val: unknown, fallback: DivisionTierKey): DivisionTierKey {
  if (val === 'roster' || val === 'reserve' || val === 'ops') return val;
  return fallback;
}

function normalizeRole(val: unknown, fallback: PlayerRoleKey): PlayerRoleKey {
  if (val === 'PG' || val === 'SG' || val === 'SF' || val === 'PF' || val === 'C' || val === 'OPS') {
    return val;
  }
  return fallback;
}

export function normalizeTradingCardsState(
  raw: unknown,
  team: ScheduleTeam = 'boys'
): TradingCardsRosterState {
  const defaults =
    team === 'girls' ? createDefaultGirlsTradingCardSlots() : createDefaultTradingCardSlots();
  const defaultState =
    team === 'girls' ? DEFAULT_GIRLS_TRADING_CARDS_STATE : DEFAULT_TRADING_CARDS_STATE;

  if (!raw || typeof raw !== 'object') {
    return { ...defaultState, cards: defaults };
  }

  const r = raw as Record<string, unknown>;
  const requireFamilyPinForFaces = Boolean(r.requireFamilyPinForFaces);
  const imageChunkCount =
    typeof r.imageChunkCount === 'number' && Number.isFinite(r.imageChunkCount)
      ? Math.max(0, Math.floor(r.imageChunkCount))
      : undefined;

  const rawCards = Array.isArray(r.cards) ? r.cards : [];
  const defaultByCode = new Map<string, TradingCardSlot>(defaults.map((d) => [d.cardCode, d]));
  const savedByCode = new Map<string, Record<string, unknown>>();
  const extraSavedCodes: string[] = [];

  for (const item of rawCards) {
    if (!item || typeof item !== 'object') continue;
    const obj = item as Record<string, unknown>;
    const rawCode =
      typeof obj.cardCode === 'string' && obj.cardCode.trim()
        ? obj.cardCode.trim().toUpperCase()
        : typeof obj.cardNumber === 'number'
          ? (team === 'girls' ? 'G' : '') + String(obj.cardNumber).padStart(2, '0')
          : '';
    const code = team === 'boys' ? normalizeCardCode(rawCode) : rawCode;
    if (!code) continue;
    const rawName = typeof obj.displayName === 'string' ? obj.displayName : '';
    // Boys roster is strictly allowlisted to the 21 committed members in MASTER_PROGRAM_21
    if (team === 'boys') {
      if (isPurgedStudent(rawName, code) || !COMMITTED_CARD_CODE_SET.has(code)) {
        continue;
      }
      if (rawName && !isCommittedMember(rawName, code)) {
        continue;
      }
    }
    savedByCode.set(code, obj);
    if (team === 'girls' && !defaultByCode.has(code)) {
      extraSavedCodes.push(code);
    }
  }

  const localJerseys = team === 'boys' ? loadJerseyOverrides() : {};

  const mergedCards: TradingCardSlot[] = defaults.map((def) => {
    const saved = savedByCode.get(def.cardCode);
    const localJersey = team === 'boys' ? localJerseys[def.displayName] : undefined;
    if (!saved) {
      return localJersey ? { ...def, jerseyNumber: sanitizeJerseyNumber(localJersey) } : def;
    }

    if (team === 'boys') {
      // Boys roster tier, role, grade, and displayName are ALWAYS authoritative from MASTER_PROGRAM_21.
      // Only jersey numbers, coach shout-outs, and visibility flags merge from cloud/local overrides.
      const savedJersey =
        typeof saved.jerseyNumber === 'string' ? sanitizeJerseyNumber(saved.jerseyNumber) : 'TBD';
      const resolvedJersey =
        savedJersey !== 'TBD' ? savedJersey : localJersey ? sanitizeJerseyNumber(localJersey) : 'TBD';
      return {
        ...def,
        jerseyNumber: resolvedJersey,
        shoutOut:
          typeof saved.shoutOut === 'string'
            ? sanitizeFerpaShoutOut(saved.shoutOut)
            : def.shoutOut,
        visible: typeof saved.visible === 'boolean' ? saved.visible : true,
        isTemplatePlaceholder: false,
      };
    }

    const tier = normalizeTier(saved.tier, def.tier);
    const role = tier === 'ops' ? 'OPS' : normalizeRole(saved.role, def.role);
    const savedNameRaw =
      typeof saved.displayName === 'string' ? sanitizeCardDisplayName(saved.displayName) : '';
    return {
      ...def,
      tier,
      role,
      jerseyNumber:
        typeof saved.jerseyNumber === 'string'
          ? sanitizeJerseyNumber(saved.jerseyNumber)
          : def.jerseyNumber,
      displayName: savedNameRaw || def.displayName,
      grade: normalizeGrade(saved.grade) || def.grade,
      shoutOut:
        typeof saved.shoutOut === 'string'
          ? sanitizeFerpaShoutOut(saved.shoutOut)
          : def.shoutOut,
      visible: typeof saved.visible === 'boolean' ? saved.visible : true,
      isTemplatePlaceholder: !savedNameRaw,
    };
  });

  // Only Girls template supports coach-added extra slots; Boys is locked to MASTER_PROGRAM_21
  if (team === 'girls') {
    for (const code of Array.from(new Set(extraSavedCodes))) {
      const saved = savedByCode.get(code);
      if (!saved) continue;
      const num =
        typeof saved.cardNumber === 'number'
          ? saved.cardNumber
          : Number.parseInt(code.replace(/[^0-9]/g, ''), 10) || 32;
      const tier = normalizeTier(saved.tier, 'roster');
      const role = tier === 'ops' ? 'OPS' : normalizeRole(saved.role, 'SG');
      mergedCards.push({
        cardNumber: num,
        cardCode: code,
        team,
        tier,
        role,
        jerseyNumber:
          typeof saved.jerseyNumber === 'string' ? sanitizeJerseyNumber(saved.jerseyNumber) : 'TBD',
        filename:
          typeof saved.filename === 'string' && saved.filename.trim()
            ? saved.filename.trim()
            : `mv_${team}_card_${code}.png`,
        assetPath: '',
        bundledDataUrl: '',
        displayName:
          typeof saved.displayName === 'string' ? sanitizeCardDisplayName(saved.displayName) : '',
        grade: normalizeGrade(saved.grade),
        shoutOut: typeof saved.shoutOut === 'string' ? sanitizeFerpaShoutOut(saved.shoutOut) : '',
        visible: typeof saved.visible === 'boolean' ? saved.visible : true,
        isExtra: true,
      });
    }
  }

  return {
    version: 2,
    requireFamilyPinForFaces,
    imageChunkCount,
    updatedAt: typeof r.updatedAt === 'string' ? r.updatedAt : undefined,
    cards: mergedCards,
  };
}

/**
 * ALWAYS derives the Boys roster directly from MASTER_PROGRAM_21 merged with
 * jersey number overrides (`{ [studentName]: jerseyNumber }`) — NEVER loads a
 * cached roster array from localStorage.
 */
export function loadCachedTradingCardsRoster(team: ScheduleTeam = 'boys'): TradingCardsRosterState {
  if (team === 'boys') {
    const jerseyOverrides = loadJerseyOverrides();
    const meta = loadCommittedCardMetaOverrides();
    const hiddenSet = new Set(meta.hiddenCardCodes || []);
    const cards = createDefaultTradingCardSlots().map((slot) => ({
      ...slot,
      jerseyNumber: jerseyOverrides[slot.displayName]
        ? sanitizeJerseyNumber(jerseyOverrides[slot.displayName])
        : slot.jerseyNumber,
      shoutOut: meta.shoutOuts?.[slot.cardCode] || slot.shoutOut,
      visible: !hiddenSet.has(slot.cardCode),
    }));
    return {
      ...DEFAULT_TRADING_CARDS_STATE,
      requireFamilyPinForFaces: Boolean(meta.requireFamilyPinForFaces),
      cards,
    };
  }

  const { localRosterKey } = getKeysForTeam(team);
  const raw = safeGetStorage(localRosterKey, '');
  if (!raw) {
    return DEFAULT_GIRLS_TRADING_CARDS_STATE;
  }
  try {
    return normalizeTradingCardsState(JSON.parse(raw), team);
  } catch {
    return DEFAULT_GIRLS_TRADING_CARDS_STATE;
  }
}

function serializeRosterForStorage(state: TradingCardsRosterState): string {
  const safeCards =
    state.cards.filter((c) => c.team !== 'boys' || COMMITTED_CARD_CODE_SET.has(c.cardCode));
  const compact = {
    version: 2,
    requireFamilyPinForFaces: state.requireFamilyPinForFaces,
    imageChunkCount: state.imageChunkCount,
    updatedAt: state.updatedAt,
    cards: safeCards.map((c) => ({
      cardNumber: c.cardNumber,
      cardCode: c.cardCode,
      team: c.team,
      tier: c.tier,
      role: c.role,
      jerseyNumber: sanitizeJerseyNumber(c.jerseyNumber),
      filename: c.filename,
      displayName: sanitizeCardDisplayName(c.displayName),
      grade: c.grade,
      shoutOut: sanitizeFerpaShoutOut(c.shoutOut),
      visible: c.visible,
      ...(c.isExtra ? { isExtra: true } : {}),
    })),
  };
  return JSON.stringify(compact);
}

/**
 * For Boys, NEVER persists a roster array in localStorage — only saves the
 * lightweight `{ [studentName]: jerseyNumber }` override map & card display metadata.
 */
export function saveCachedTradingCardsRoster(
  state: TradingCardsRosterState,
  team: ScheduleTeam = 'boys'
): void {
  if (team === 'boys') {
    const jerseyMap: Record<string, string> = {};
    const shoutOuts: Record<string, string> = {};
    const hiddenCardCodes: string[] = [];
    for (const card of state.cards) {
      if (!COMMITTED_CARD_CODE_SET.has(card.cardCode)) continue;
      const cleanJersey = sanitizeJerseyNumber(card.jerseyNumber);
      if (cleanJersey !== 'TBD') {
        jerseyMap[card.displayName] = cleanJersey;
      }
      const cleanNote = sanitizeFerpaShoutOut(card.shoutOut);
      if (cleanNote) {
        shoutOuts[card.cardCode] = cleanNote;
      }
      if (!card.visible) {
        hiddenCardCodes.push(card.cardCode);
      }
    }
    saveJerseyOverrides(jerseyMap);
    saveCommittedCardMetaOverrides({
      requireFamilyPinForFaces: state.requireFamilyPinForFaces,
      shoutOuts,
      hiddenCardCodes,
    });
    return;
  }

  const { localRosterKey } = getKeysForTeam(team);
  safeSetStorage(localRosterKey, serializeRosterForStorage(state));
}

export function loadCachedTradingCardImages(team: ScheduleTeam = 'boys'): TradingCardImageMap {
  const { localImgsKey } = getKeysForTeam(team);
  const raw = safeGetStorage(localImgsKey, '');
  if (!raw) return {};
  try {
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return {};
    const clean: TradingCardImageMap = {};
    for (const [k, v] of Object.entries(parsed as Record<string, unknown>)) {
      if (team === 'boys' && !COMMITTED_CARD_CODE_SET.has(normalizeCardCode(k))) continue;
      if (typeof v === 'string' && v.startsWith('data:image/')) {
        clean[k] = v;
      }
    }
    return clean;
  } catch {
    return {};
  }
}

export function saveCachedTradingCardImages(
  images: TradingCardImageMap,
  team: ScheduleTeam = 'boys'
): void {
  const { localImgsKey } = getKeysForTeam(team);
  const filtered: TradingCardImageMap = {};
  for (const [k, v] of Object.entries(images)) {
    if (team === 'boys' && !COMMITTED_CARD_CODE_SET.has(normalizeCardCode(k))) continue;
    filtered[k] = v;
  }
  safeSetStorage(localImgsKey, JSON.stringify(filtered));
}

/**
 * Compresses an uploaded trading card PNG/JPG client-side via <canvas> to fit
 * cleanly inside 600x840 (5:7) with zero cropping.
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

function extractImageMapFromRecords(
  records: Record<string, unknown>,
  prefix: string
): TradingCardImageMap {
  const result: TradingCardImageMap = {};
  for (const [k, v] of Object.entries(records)) {
    if (!k.startsWith(prefix)) continue;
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

export async function fetchTradingCardsFromCloud(team: ScheduleTeam = 'boys'): Promise<{
  roster: TradingCardsRosterState;
  images: TradingCardImageMap;
  syncedFromCloud: boolean;
}> {
  const { cloudRosterKey, cloudImgPrefix } = getKeysForTeam(team);
  const cachedRoster = loadCachedTradingCardsRoster(team);
  const cachedImages = loadCachedTradingCardImages(team);
  const url = getAppsScriptUrl();

  try {
    const sep = url.includes('?') ? '&' : '?';
    const baseKeys = [
      cloudRosterKey,
      `${cloudImgPrefix}1`,
      `${cloudImgPrefix}2`,
      `${cloudImgPrefix}3`,
      `${cloudImgPrefix}4`,
      `${cloudImgPrefix}5`,
      `${cloudImgPrefix}6`,
      `${cloudImgPrefix}7`,
      `${cloudImgPrefix}8`,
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

    const rawRoster = parseMaybeJson(container[cloudRosterKey]);
    const images: TradingCardImageMap = extractImageMapFromRecords(container, cloudImgPrefix);

    if (!rawRoster || typeof rawRoster !== 'object') {
      if (Object.keys(images).length > 0) {
        saveCachedTradingCardImages(images, team);
      }
      return {
        roster: cachedRoster,
        images: Object.keys(images).length > 0 ? images : cachedImages,
        syncedFromCloud: false,
      };
    }

    const roster = normalizeTradingCardsState(rawRoster, team);
    const totalChunks = roster.imageChunkCount ?? 0;
    if (totalChunks > 8) {
      const extraKeys: string[] = [];
      for (let i = 9; i <= Math.min(totalChunks, 40); i += 1) {
        extraKeys.push(`${cloudImgPrefix}${i}`);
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
          Object.assign(images, extractImageMapFromRecords(extraContainer, cloudImgPrefix));
        }
      }
    }

    saveCachedTradingCardsRoster(roster, team);
    if (Object.keys(images).length > 0) {
      saveCachedTradingCardImages(images, team);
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
  value: string,
  team: ScheduleTeam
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
        team,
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

export async function saveTradingCardsToCloud(
  coachPin: string,
  roster: TradingCardsRosterState,
  images: TradingCardImageMap,
  team: ScheduleTeam = 'boys',
  onProgress?: (stepText: string) => void
): Promise<{
  ok: boolean;
  syncedToCloud: boolean;
  chunkCount: number;
  message: string;
}> {
  const { cloudRosterKey, cloudImgPrefix } = getKeysForTeam(team);
  const chunks = chunkTradingCardImages(images);
  const previousChunkCount = roster.imageChunkCount ?? 0;

  const sanitizedCards = roster.cards.map((c) => ({
    ...c,
    displayName: sanitizeCardDisplayName(c.displayName),
    jerseyNumber: sanitizeJerseyNumber(c.jerseyNumber),
    shoutOut: sanitizeFerpaShoutOut(c.shoutOut),
  }));

  const nextRoster: TradingCardsRosterState = {
    ...roster,
    version: 2,
    cards: sanitizedCards,
    imageChunkCount: chunks.length,
    updatedAt: new Date().toISOString(),
  };

  saveCachedTradingCardsRoster(nextRoster, team);
  saveCachedTradingCardImages(images, team);

  const totalSlots = nextRoster.cards.length;
  onProgress?.(`Syncing ${totalSlots}-card roster metadata...`);
  const metaRes = await postSiteStateKey(
    coachPin.trim(),
    cloudRosterKey,
    serializeRosterForStorage(nextRoster),
    team
  );

  if (!metaRes.ok) {
    if (metaRes.syncedToCloud) {
      return {
        ok: false,
        syncedToCloud: true,
        chunkCount: chunks.length,
        message:
          metaRes.error ||
          'Apps Script rejected save (check Coach PIN). Saved locally on this device.',
      };
    }
    return {
      ok: true,
      syncedToCloud: false,
      chunkCount: chunks.length,
      message: 'Saved locally on this device (cloud endpoint offline — will remain cached here).',
    };
  }

  let cloudChunksSynced = 0;
  for (let i = 0; i < chunks.length; i += 1) {
    onProgress?.(`Syncing card portraits (${i + 1} of ${chunks.length})...`);
    const chunkRes = await postSiteStateKey(
      coachPin.trim(),
      `${cloudImgPrefix}${i + 1}`,
      chunks[i],
      team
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

  if (previousChunkCount > chunks.length) {
    for (let i = chunks.length + 1; i <= previousChunkCount; i += 1) {
      await postSiteStateKey(coachPin.trim(), `${cloudImgPrefix}${i}`, '{}', team);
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
