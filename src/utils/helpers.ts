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
    // Ignore storage restrictions in private mode or iframes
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

export type PrintDocId = 'eligibility' | 'family-rules';

export function triggerPrintDocument(docId: PrintDocId): void {
  document.body.setAttribute('data-print-doc', docId);
  window.print();
  window.setTimeout(() => {
    document.body.removeAttribute('data-print-doc');
  }, 600);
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
    const now = new Date();
    d = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  }

  const dow = d.getDay(); // 0=Sun, 1=Mon, ..., 6=Sat
  // On Saturday or Sunday, roll forward to upcoming Monday so students printing on weekend get next school week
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
