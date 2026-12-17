import React, { useEffect, useState } from 'react';
import { PROGRAM_INFO, TeamPhoto } from '../data/programData';
import {
  isLegacyOpsPosterRow,
  isOfficialOpsManagersPoster,
  OPS_MANAGERS_POSTER_SRC,
} from '../data/masterRoster21';
import { getAppsScriptUrl } from '../utils/appsScript';

const MEMORY_PHOTO_CACHE = new Map<string, string>();
const IN_FLIGHT_REQUESTS = new Map<string, Promise<string | null>>();

function getSessionCacheKey(fileId: string): string {
  return `mv_photo_b64_${fileId}`;
}

function isSafeNonDriveImageUrl(url?: string): boolean {
  if (!url) return false;
  const trimmed = url.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith('data:image/')) return true;
  // Strictly block raw Google Drive image URLs that fail or trigger login prompts on school iPads
  if (/drive\.google\.com|lh3\.googleusercontent\.com/i.test(trimmed)) {
    return false;
  }
  return trimmed.startsWith('/') || trimmed.startsWith('./') || trimmed.startsWith('https://');
}

function readCachedDataUrl(fileId: string): string | null {
  const mem = MEMORY_PHOTO_CACHE.get(fileId);
  if (mem) return mem;

  try {
    if (typeof window !== 'undefined' && window.sessionStorage) {
      const stored = window.sessionStorage.getItem(getSessionCacheKey(fileId));
      if (stored && stored.startsWith('data:')) {
        MEMORY_PHOTO_CACHE.set(fileId, stored);
        return stored;
      }
    }
  } catch {
    // Ignore sessionStorage restrictions in sandboxed Google Sites iframes
  }
  return null;
}

function writeCachedDataUrl(fileId: string, dataUrl: string): void {
  if (!fileId || !dataUrl.startsWith('data:')) return;
  MEMORY_PHOTO_CACHE.set(fileId, dataUrl);
  try {
    if (typeof window !== 'undefined' && window.sessionStorage) {
      window.sessionStorage.setItem(getSessionCacheKey(fileId), dataUrl);
    }
  } catch {
    // Session storage may be full or blocked in private/iframe mode; memory cache still works
  }
}

/**
 * Prime the in-memory + sessionStorage cache immediately after Coach uploads a photo
 * so the new image appears instantaneously without waiting for another Apps Script fetch.
 */
export function primePhotoBase64Cache(fileId: string, dataUrl: string): void {
  writeCachedDataUrl(fileId, dataUrl);
}

async function fetchPhotoBase64FromProxy(
  fileId: string,
  accessPin?: string
): Promise<string | null> {
  const existing = readCachedDataUrl(fileId);
  if (existing) return existing;

  const inflightKey = `${fileId}::${accessPin || ''}`;
  const pending = IN_FLIGHT_REQUESTS.get(inflightKey);
  if (pending) return pending;

  const task = (async (): Promise<string | null> => {
    try {
      const baseUrl = getAppsScriptUrl();
      const sep = baseUrl.includes('?') ? '&' : '?';
      const pinParam = accessPin ? `&familyPin=${encodeURIComponent(accessPin)}` : '&familyPin=';
      const res = await fetch(
        `${baseUrl}${sep}action=photo_image&fileId=${encodeURIComponent(fileId)}${pinParam}`,
        {
          method: 'GET',
          redirect: 'follow',
        }
      );
      if (!res.ok) return null;
      const data = (await res.json()) as {
        ok?: boolean;
        dataUrl?: string;
        base64?: string;
        mimeType?: string;
      };
      if (data.ok === false) return null;
      let resolved: string | null = null;
      if (typeof data.dataUrl === 'string' && data.dataUrl.startsWith('data:')) {
        resolved = data.dataUrl;
      } else if (typeof data.base64 === 'string' && data.base64.trim()) {
        const mime =
          typeof data.mimeType === 'string' && data.mimeType.trim()
            ? data.mimeType.trim()
            : 'image/jpeg';
        resolved = `data:${mime};base64,${data.base64.trim()}`;
      }
      if (resolved) {
        writeCachedDataUrl(fileId, resolved);
      }
      return resolved;
    } catch {
      return null;
    } finally {
      IN_FLIGHT_REQUESTS.delete(inflightKey);
    }
  })();

  IN_FLIGHT_REQUESTS.set(inflightKey, task);
  return task;
}

export interface DrivePhotoImgProps {
  photo: TeamPhoto;
  alt: string;
  className: string;
  accessPin?: string;
  eager?: boolean;
}

/**
 * School-Filter & Cookie-Safe Photo Renderer:
 * Never loads raw drive.google.com/thumbnail or drive.google.com/uc URLs in <img> tags.
 * Serves only Apps Script Base64 data URLs or safe bundled/non-Drive images, with a clean
 * Blue Devils fallback panel if offline so students never see broken boxes or Google login prompts.
 */
export const DrivePhotoImg: React.FC<DrivePhotoImgProps> = ({
  photo,
  alt,
  className,
  accessPin,
  eager = false,
}) => {
  const forceLocalOpsPoster =
    isOfficialOpsManagersPoster(photo) || isLegacyOpsPosterRow(photo);
  const fileId = forceLocalOpsPoster ? '' : (photo.fileId || photo.driveFileId || '').trim();
  const safeInlineFallback = forceLocalOpsPoster
    ? OPS_MANAGERS_POSTER_SRC
    : isSafeNonDriveImageUrl(photo.thumbnailUrl)
      ? photo.thumbnailUrl!.trim()
      : isSafeNonDriveImageUrl(photo.url)
        ? photo.url!.trim()
        : '';

  const [resolvedSrc, setResolvedSrc] = useState<string | null>(() => {
    if (forceLocalOpsPoster) return OPS_MANAGERS_POSTER_SRC;
    if (safeInlineFallback.startsWith('data:image/')) return safeInlineFallback;
    if (!fileId) return safeInlineFallback || null;
    return readCachedDataUrl(fileId);
  });
  const [loading, setLoading] = useState<boolean>(() =>
    Boolean(
      !forceLocalOpsPoster &&
        fileId &&
        !safeInlineFallback.startsWith('data:image/') &&
        !readCachedDataUrl(fileId)
    )
  );
  const [failed, setFailed] = useState<boolean>(false);

  useEffect(() => {
    let active = true;
    setFailed(false);

    if (forceLocalOpsPoster) {
      setResolvedSrc(OPS_MANAGERS_POSTER_SRC);
      setLoading(false);
      return;
    }

    if (safeInlineFallback.startsWith('data:image/')) {
      setResolvedSrc(safeInlineFallback);
      setLoading(false);
      return;
    }

    if (!fileId) {
      setResolvedSrc(safeInlineFallback || null);
      setLoading(false);
      return;
    }

    const cached = readCachedDataUrl(fileId);
    if (cached) {
      setResolvedSrc(cached);
      setLoading(false);
      return;
    }

    setLoading(true);
    void fetchPhotoBase64FromProxy(fileId, accessPin).then((dataUrl) => {
      if (!active) return;
      if (dataUrl) {
        setResolvedSrc(dataUrl);
      } else {
        setResolvedSrc(safeInlineFallback || null);
      }
      setLoading(false);
    });

    return () => {
      active = false;
    };
  }, [fileId, accessPin, safeInlineFallback]);

  if (loading && !resolvedSrc) {
    return (
      <div
        role="status"
        aria-label={alt || 'Loading team photo'}
        className={`${className} bg-gradient-to-br from-slate-200 via-slate-300 to-slate-200 animate-pulse`}
      />
    );
  }

  if (!resolvedSrc || failed) {
    return (
      <div
        role="img"
        aria-label={alt || 'Monte Vista Blue Devils team photo'}
        className={`${className} bg-gradient-to-br from-[#0f1b3d] to-[#1e3a8a] text-white flex flex-col items-center justify-center p-4 text-center select-none`}
      >
        <img
          src={PROGRAM_INFO.mascotLogoUrl}
          alt=""
          aria-hidden="true"
          className="w-10 h-12 object-contain opacity-90 mb-2"
        />
        <p className="text-xs font-extrabold text-amber-300 leading-tight line-clamp-2 max-w-[220px]">
          {photo.caption || 'Blue Devils Highlight'}
        </p>
      </div>
    );
  }

  return (
    <img
      src={resolvedSrc}
      alt={alt}
      loading={eager ? 'eager' : 'lazy'}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
};
