import React, { useEffect, useState } from 'react';
import { TeamPhoto } from '../data/programData';
import { getAppsScriptUrl } from '../utils/appsScript';
import { buildDriveThumbnailUrl } from '../utils/helpers';

const MEMORY_PHOTO_CACHE = new Map<string, string>();
const IN_FLIGHT_REQUESTS = new Map<string, Promise<string | null>>();

function getSessionCacheKey(fileId: string): string {
  return `mv_photo_b64_${fileId}`;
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
    // Ignore sessionStorage restrictions in sandboxed iframes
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

export const DrivePhotoImg: React.FC<DrivePhotoImgProps> = ({
  photo,
  alt,
  className,
  accessPin,
  eager = false,
}) => {
  const fileId = (photo.fileId || photo.driveFileId || '').trim();
  const fallbackDirect =
    photo.thumbnailUrl || photo.url || (fileId ? buildDriveThumbnailUrl(fileId) : '');

  const [resolvedSrc, setResolvedSrc] = useState<string | null>(() => {
    if (!fileId) return fallbackDirect || null;
    return readCachedDataUrl(fileId);
  });
  const [loading, setLoading] = useState<boolean>(() => Boolean(fileId && !readCachedDataUrl(fileId)));

  useEffect(() => {
    let active = true;

    if (!fileId) {
      setResolvedSrc(fallbackDirect || null);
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
        setResolvedSrc(fallbackDirect || null);
      }
      setLoading(false);
    });

    return () => {
      active = false;
    };
  }, [fileId, accessPin, fallbackDirect]);

  if (loading && !resolvedSrc) {
    return (
      <div
        role="status"
        aria-label={alt || 'Loading team photo'}
        className={`${className} bg-gradient-to-br from-slate-200 via-slate-300 to-slate-200 animate-pulse`}
      />
    );
  }

  return (
    <img
      src={resolvedSrc || fallbackDirect}
      alt={alt}
      loading={eager ? 'eager' : 'lazy'}
      onError={() => {
        if (fallbackDirect && resolvedSrc !== fallbackDirect) {
          setResolvedSrc(fallbackDirect);
        }
      }}
      className={className}
    />
  );
};
