export function safeGetStorage(key: string, fallback: string): string {
  try {
    const val = window.localStorage.getItem(key);
    return val !== null ? val : fallback;
  } catch {
    return fallback;
  }
}

export function safeSetStorage(key: string, value: string): void {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // Ignore storage restrictions in private mode or sandboxed iframes
  }
}

export async function copyTextSafely(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fallback below
  }
  try {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.focus();
    ta.select();
    document.execCommand('copy');
    document.body.removeChild(ta);
    return true;
  } catch {
    return false;
  }
}

export type PrintDocId = 'eligibility' | 'family-rules' | 'player-tools' | 'parent-intake';

export function triggerPrintDocument(docId: PrintDocId): void {
  document.body.setAttribute('data-print-doc', docId);
  window.print();
  window.setTimeout(() => {
    document.body.removeAttribute('data-print-doc');
  }, 600);
}

/**
 * Compute exact America/Phoenix (MST, UTC-07:00 year-round, no DST) date parts.
 */
export function getPhoenixNow(nowMs: number = Date.now()) {
  const phoenixMs = nowMs - 7 * 60 * 60 * 1000;
  const d = new Date(phoenixMs);
  const year = d.getUTCFullYear();
  const month = d.getUTCMonth() + 1;
  const day = d.getUTCDate();
  const dow = d.getUTCDay(); // 0=Sun, 1=Mon, ..., 6=Sat
  const isoDate = `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
  const weekdayEn = [
    'Sunday',
    'Monday',
    'Tuesday',
    'Wednesday',
    'Thursday',
    'Friday',
    'Saturday',
  ][dow];
  const weekdayEs = [
    'Domingo',
    'Lunes',
    'Martes',
    'Miércoles',
    'Jueves',
    'Viernes',
    'Sábado',
  ][dow];
  const monthEn = [
    'Jan',
    'Feb',
    'Mar',
    'Apr',
    'May',
    'Jun',
    'Jul',
    'Aug',
    'Sep',
    'Oct',
    'Nov',
    'Dec',
  ][month - 1];
  const monthEs = [
    'ene',
    'feb',
    'mar',
    'abr',
    'may',
    'jun',
    'jul',
    'ago',
    'sep',
    'oct',
    'nov',
    'dic',
  ][month - 1];

  return {
    isoDate,
    dow,
    friendlyEn: `${weekdayEn}, ${monthEn} ${day}, ${year}`,
    friendlyEs: `${weekdayEs}, ${day} de ${monthEs} de ${year}`,
  };
}

/**
 * Given any YYYY-MM-DD date string (or Date), returns the school week's
 * Monday and Friday dates plus formatted English & Spanish range strings.
 */
export function getSchoolWeekBounds(dateInput: Date | string): {
  mondayIso: string;
  fridayIso: string;
  rangeEn: string;
  rangeEs: string;
} {
  let d: Date;
  if (typeof dateInput === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(dateInput)) {
    const [y, m, day] = dateInput.split('-').map(Number);
    d = new Date(y, m - 1, day);
  } else if (dateInput instanceof Date) {
    d = new Date(dateInput.getFullYear(), dateInput.getMonth(), dateInput.getDate());
  } else {
    const phoenix = getPhoenixNow();
    const [y, m, day] = phoenix.isoDate.split('-').map(Number);
    d = new Date(y, m - 1, day);
  }

  const dow = d.getDay(); // 0=Sun, 1=Mon, ..., 6=Sat
  const offsetToMonday = dow === 0 ? 1 : dow === 6 ? 2 : 1 - dow;
  const mon = new Date(d);
  mon.setDate(d.getDate() + offsetToMonday);

  const fri = new Date(mon);
  fri.setDate(mon.getDate() + 4);

  const toIso = (dt: Date) =>
    `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(
      dt.getDate()
    ).padStart(2, '0')}`;

  const fmtEn = (dt: Date) =>
    dt.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  const fmtEs = (dt: Date) =>
    dt.toLocaleDateString('es-MX', { day: 'numeric', month: 'short', year: 'numeric' });

  return {
    mondayIso: toIso(mon),
    fridayIso: toIso(fri),
    rangeEn: `Mon, ${fmtEn(mon)} – Fri, ${fmtEn(fri)}`,
    rangeEs: `Lun ${fmtEs(mon)} – Vie ${fmtEs(fri)}`,
  };
}

export function buildGoogleMapsUrl(address: string): string {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`;
}

/**
 * Extract a Google Drive file ID from common share links or bare IDs.
 */
export function extractDriveFileId(input: string): string | null {
  const trimmed = input.trim();
  if (!trimmed) return null;

  // Match /file/d/<ID> or /d/<ID>
  const pathMatch = trimmed.match(/\/(?:file\/)?d\/([a-zA-Z0-9_-]{10,})/);
  if (pathMatch) return pathMatch[1];

  // Match ?id=<ID> or &id=<ID>
  const queryMatch = trimmed.match(/[?&]id=([a-zA-Z0-9_-]{10,})/);
  if (queryMatch) return queryMatch[1];

  // Bare ID (Google Drive IDs are alphanumeric + _/-, typically 20–60 chars)
  if (/^[a-zA-Z0-9_-]{15,80}$/.test(trimmed)) {
    return trimmed;
  }

  return null;
}

/**
 * School-iPad & mvteam.win safe Google Drive image thumbnail URL.
 */
export function buildDriveThumbnailUrl(fileId: string): string {
  return `https://drive.google.com/thumbnail?id=${encodeURIComponent(fileId)}&sz=w1000`;
}

/**
 * Resize and compress a local image file on an HTML5 <canvas> (max 1280px, JPEG 0.78).
 */
export function compressImageToJpegBase64(
  file: File,
  maxDimension = 1280,
  quality = 0.78
): Promise<{ dataUrl: string; base64: string; width: number; height: number; approxKb: number }> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Unable to read image file.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Unsupported or corrupted image.'));
      img.onload = () => {
        let width = img.naturalWidth || img.width;
        let height = img.naturalHeight || img.height;

        if (width > maxDimension || height > maxDimension) {
          if (width >= height) {
            height = Math.round((height * maxDimension) / width);
            width = maxDimension;
          } else {
            width = Math.round((width * maxDimension) / height);
            height = maxDimension;
          }
        }

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Canvas 2D context unavailable.'));
          return;
        }
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, width, height);
        ctx.drawImage(img, 0, 0, width, height);

        const dataUrl = canvas.toDataURL('image/jpeg', quality);
        const base64 = dataUrl.split(',')[1] || '';
        const approxKb = Math.max(1, Math.round((base64.length * 3) / 4 / 1024));
        resolve({ dataUrl, base64, width, height, approxKb });
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}
