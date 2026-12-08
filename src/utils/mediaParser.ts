export type ParsedMediaKind = 'drive-photo' | 'direct-photo' | 'drive-video' | 'direct-video' | 'none';

export interface ParsedMediaResult {
  kind: ParsedMediaKind;
  embedUrl: string | null;
  openUrl: string | null;
  driveFileId: string | null;
}

/**
 * Safely validates that a URL uses http(s) or a local root-relative /media/... path.
 * Blocks javascript:, data:, vbscript:, or malformed strings.
 */
function isSafeUrl(raw: string): boolean {
  const trimmed = raw.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith('/')) {
    return !trimmed.startsWith('//');
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

/**
 * Extracts a Google Drive FILE_ID from common share links:
 * - https://drive.google.com/file/d/FILE_ID/view?usp=sharing
 * - https://drive.google.com/open?id=FILE_ID
 * - https://drive.google.com/uc?id=FILE_ID&export=view
 * - https://drive.google.com/thumbnail?id=FILE_ID
 */
export function extractGoogleDriveId(url: string): string | null {
  const trimmed = url.trim();
  if (!trimmed.includes('drive.google.com')) return null;

  const filePathMatch = trimmed.match(/\/file\/d\/([a-zA-Z0-9_-]{10,})/);
  if (filePathMatch && filePathMatch[1]) {
    return filePathMatch[1];
  }

  try {
    const u = new URL(trimmed);
    const idParam = u.searchParams.get('id');
    if (idParam && /^[a-zA-Z0-9_-]{10,}$/.test(idParam)) {
      return idParam;
    }
  } catch {
    return null;
  }

  return null;
}

/**
 * Smart Google Drive & Direct Media Parser for mvteam.win Board & Film posts.
 * - Photo + Drive link -> https://drive.google.com/thumbnail?id=FILE_ID&sz=w1200
 * - Photo + direct/local URL (.jpg/.png/.webp or /media/...) -> direct src
 * - Film + Drive link -> https://drive.google.com/file/d/FILE_ID/preview + openUrl fallback
 * - Film + direct video (.mp4/.webm/.mov) -> native HTML5 <video> src
 */
export function parseMediaUrl(
  rawUrl: string | undefined | null,
  postType: 'message' | 'photo' | 'film'
): ParsedMediaResult {
  const empty: ParsedMediaResult = {
    kind: 'none',
    embedUrl: null,
    openUrl: null,
    driveFileId: null,
  };

  if (!rawUrl || postType === 'message') return empty;
  const trimmed = rawUrl.trim();
  if (!isSafeUrl(trimmed)) return empty;

  const driveId = extractGoogleDriveId(trimmed);

  if (postType === 'photo') {
    if (driveId) {
      return {
        kind: 'drive-photo',
        embedUrl: `https://drive.google.com/thumbnail?id=${driveId}&sz=w1200`,
        openUrl: `https://drive.google.com/file/d/${driveId}/view`,
        driveFileId: driveId,
      };
    }
    return {
      kind: 'direct-photo',
      embedUrl: trimmed,
      openUrl: trimmed,
      driveFileId: null,
    };
  }

  if (postType === 'film') {
    if (driveId) {
      return {
        kind: 'drive-video',
        embedUrl: `https://drive.google.com/file/d/${driveId}/preview`,
        openUrl: `https://drive.google.com/file/d/${driveId}/view`,
        driveFileId: driveId,
      };
    }
    return {
      kind: 'direct-video',
      embedUrl: trimmed,
      openUrl: trimmed,
      driveFileId: null,
    };
  }

  return empty;
}
