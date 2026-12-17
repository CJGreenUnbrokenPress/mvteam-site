import { ParentLang } from '../data/programData';
import { isPurgedStudent } from '../data/masterRoster21';
import {
  SIGNOFF_ROSTER_21,
  SignOffDivision,
} from '../data/parentPresentationData';
import { safeGetStorage, safeSetStorage } from './helpers';

// ============================================================================
// DEDICATED PARENT PRESENTATION SIGN-OFF GOOGLE APPS SCRIPT WEB APP URL
// Completely separate from the existing photo gallery / SiteState spreadsheet.
// ============================================================================
export const DEFAULT_PARENT_SIGNOFF_WEBHOOK_URL =
  'https://script.google.com/macros/s/AKfycbwT7641Qz3Jm03Sm7QbzG_C7i3iOXSoLGTBPnEXkdHOquIWHWjwIX8LkJsVdBlbM3A6LQ/exec';

export const PARENT_SIGNOFF_WEBHOOK_STORAGE_KEY = 'mv_parent_signoff_webhook_url';
export const PARENT_ACK_RECORDS_STORAGE_KEY = 'mv_parent_slide_acks_v2';
export const PARENT_ACK_LATEST_STORAGE_KEY = 'mv_parent_ack_latest_v2';

export function isValidHttpsWebhookUrl(url: string): boolean {
  const trimmed = url.trim();
  return trimmed.startsWith('https://') && trimmed.length > 14;
}

/**
 * Returns the active Parent Presentation Sign-Off Apps Script URL.
 * Checks optional localStorage override ('mv_parent_signoff_webhook_url') and
 * falls back automatically to DEFAULT_PARENT_SIGNOFF_WEBHOOK_URL with zero setup.
 */
export function getParentSignOffWebhookUrl(): string {
  const stored = safeGetStorage(PARENT_SIGNOFF_WEBHOOK_STORAGE_KEY, '').trim();
  if (isValidHttpsWebhookUrl(stored)) return stored;
  return DEFAULT_PARENT_SIGNOFF_WEBHOOK_URL;
}

export function setParentSignOffWebhookUrl(rawUrl: string): {
  ok: boolean;
  url: string;
  usedDefault: boolean;
} {
  const trimmed = rawUrl.trim();
  if (!trimmed) {
    safeSetStorage(PARENT_SIGNOFF_WEBHOOK_STORAGE_KEY, '');
    return { ok: true, url: DEFAULT_PARENT_SIGNOFF_WEBHOOK_URL, usedDefault: true };
  }
  if (!isValidHttpsWebhookUrl(trimmed)) {
    return { ok: false, url: getParentSignOffWebhookUrl(), usedDefault: false };
  }
  safeSetStorage(PARENT_SIGNOFF_WEBHOOK_STORAGE_KEY, trimmed);
  return { ok: true, url: trimmed, usedDefault: trimmed === DEFAULT_PARENT_SIGNOFF_WEBHOOK_URL };
}

export function resetParentSignOffWebhookUrl(): string {
  safeSetStorage(PARENT_SIGNOFF_WEBHOOK_STORAGE_KEY, '');
  return DEFAULT_PARENT_SIGNOFF_WEBHOOK_URL;
}

export interface ParentSignOffPayload {
  Submission_Type: 'PARENT_SLIDE_SIGNOFF';
  Concern_Category?: string;
  Requires_Attention: boolean;
  Verification_Code: string;
  Student_Athlete: string;
  Program_Tier: string;
  Parent_Guardian: string;
  Parent_Phone: string;
  Parent_Email: string;
  Aktivate_Physical_Status: string;
  Slides_Viewed: string;
  All_5_Policies_Accepted: string;
  Digital_Signature: string;
  Signed_Timestamp_MST: string;
  Language_Used: string;
}

export function isAktivateHelpRequested(aktivateStatus: string): boolean {
  const lower = String(aktivateStatus || '').toLowerCase();
  return (
    lower.includes('need help') ||
    lower.includes('requesting aktivate') ||
    lower.includes('fee waiver') ||
    lower.includes('necesito ayuda')
  );
}

export interface ParentAckRecord {
  verificationCode: string;
  studentName: string;
  grade: string;
  programTier: string;
  parentGuardian: string;
  parentEmail: string;
  parentPhone: string;
  aktivateStatus: string;
  slidesViewed: string;
  allPoliciesAccepted: string;
  digitalSignature: string;
  signedTimestampMst: string;
  languageUsed: 'EN' | 'ES';
  status?: 'SIGNED' | 'PENDING';
}

export interface LiveChecklistStudentRow {
  studentName: string;
  grade: string;
  programDivision: SignOffDivision | string;
  tierKey: 'roster' | 'reserve' | 'ops';
  isSigned: boolean;
  rawStatus: string;
  lastSignedTimestamp: string;
  parentGuardian: string;
  parentPhone: string;
  aktivateStatus: string;
  verificationCode: string;
}

export function formatPhoenixMstTimestamp(date = new Date()): string {
  try {
    return date.toLocaleString('en-US', {
      timeZone: 'America/Phoenix',
      dateStyle: 'medium',
      timeStyle: 'short',
    });
  } catch {
    return date.toLocaleString('en-US');
  }
}

export function generateVerificationCode(studentName: string, prefix = 'MV27'): string {
  const firstToken =
    (studentName || 'PLAYER')
      .trim()
      .split(/\s+/)[0]
      .toUpperCase()
      .replace(/[^A-Z0-9]/g, '')
      .slice(0, 10) || 'PLAYER';
  const rand = Math.floor(1000 + Math.random() * 9000);
  return `${prefix}-${firstToken}-${rand}`;
}

export function normalizeStudentKey(name: string): string {
  const clean = name.trim().toLowerCase().replace(/\s+/g, ' ');
  // Ensure cross-spelling resilience between Kaden/Kaiden and Troy Krumm/Troy Crum
  if (clean === 'kaiden williams') return 'kaden williams';
  if (clean === 'troy crum') return 'troy krumm';
  return clean;
}

export function loadLocalParentAckRecords(): ParentAckRecord[] {
  const raw = safeGetStorage(PARENT_ACK_RECORDS_STORAGE_KEY, '[]');
  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is ParentAckRecord =>
        Boolean(
          item &&
            typeof item === 'object' &&
            typeof item.studentName === 'string' &&
            !isPurgedStudent(item.studentName)
        )
    );
  } catch {
    return [];
  }
}

export function saveLocalParentAckRecord(record: ParentAckRecord): ParentAckRecord[] {
  const existing = loadLocalParentAckRecords();
  const normTarget = normalizeStudentKey(record.studentName);
  const filtered = existing.filter(
    (r) =>
      r.verificationCode !== record.verificationCode &&
      normalizeStudentKey(r.studentName) !== normTarget
  );
  const next = [record, ...filtered];
  safeSetStorage(PARENT_ACK_RECORDS_STORAGE_KEY, JSON.stringify(next));
  safeSetStorage(PARENT_ACK_LATEST_STORAGE_KEY, JSON.stringify(record));
  return next;
}

export function loadLatestLocalParentAck(): ParentAckRecord | null {
  const raw = safeGetStorage(PARENT_ACK_LATEST_STORAGE_KEY, '');
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as ParentAckRecord;
    return parsed && typeof parsed.studentName === 'string' ? parsed : null;
  } catch {
    return null;
  }
}

export interface SubmitParentSignOffResult {
  syncedToSheet: boolean;
  error?: string;
  record: ParentAckRecord;
}

/**
 * CORS-safe POST directly to the deployed Google Apps Script Web App.
 * Uses Content-Type: text/plain;charset=utf-8 to avoid browser OPTIONS preflight blocks.
 * Does NOT double-send via FormSubmit because the Apps Script calls MailApp.sendEmail directly.
 */
export async function submitParentSignOffToAppsScript(
  record: ParentAckRecord
): Promise<SubmitParentSignOffResult> {
  // Always persist locally first so parent immediately keeps their certificate & verification ID
  saveLocalParentAckRecord(record);

  const needsAktivateOrFeeHelp = isAktivateHelpRequested(record.aktivateStatus);

  const payload: ParentSignOffPayload = {
    Submission_Type: 'PARENT_SLIDE_SIGNOFF',
    Concern_Category: needsAktivateOrFeeHelp
      ? 'AKTIVATE/FEE HELP REQUEST'
      : 'SLIDE SIGN-OFF',
    Requires_Attention: needsAktivateOrFeeHelp,
    Verification_Code: record.verificationCode,
    Student_Athlete: record.studentName,
    Program_Tier: record.programTier,
    Parent_Guardian: record.parentGuardian,
    Parent_Phone: record.parentPhone,
    Parent_Email: record.parentEmail,
    Aktivate_Physical_Status: record.aktivateStatus,
    Slides_Viewed: record.slidesViewed,
    All_5_Policies_Accepted: record.allPoliciesAccepted,
    Digital_Signature: record.digitalSignature,
    Signed_Timestamp_MST: record.signedTimestampMst,
    Language_Used: record.languageUsed,
  };

  const webhookUrl = getParentSignOffWebhookUrl();

  try {
    const res = await fetch(webhookUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(payload),
      redirect: 'follow',
    });

    if (!res.ok) {
      return {
        syncedToSheet: false,
        error: `HTTP ${res.status}`,
        record,
      };
    }

    // Attempt to inspect JSON response if readable; treat HTTP 200 as success
    try {
      const text = await res.text();
      if (text.trim().startsWith('{')) {
        const parsed = JSON.parse(text) as { ok?: boolean; error?: string };
        if (parsed.ok === false) {
          return {
            syncedToSheet: false,
            error: parsed.error || 'Apps Script returned ok: false',
            record,
          };
        }
      }
    } catch {
      // Opaque / non-JSON success body still counts as delivered on 2xx
    }

    return { syncedToSheet: true, record };
  } catch (err) {
    return {
      syncedToSheet: false,
      error: err instanceof Error ? err.message : 'Network error',
      record,
    };
  }
}

/**
 * 1-click Coach Manual Override / In-Person Meeting verification POST
 * Saves permanently to the deployed Google Sheet via the same Apps Script endpoint.
 */
export async function submitCoachInPersonOverride(params: {
  studentName: string;
  grade: string;
  programDivision: string;
  lang: ParentLang;
}): Promise<SubmitParentSignOffResult> {
  const mstTimestamp = formatPhoenixMstTimestamp();
  const verificationCode = generateVerificationCode(params.studentName, 'MV27-INP');

  const record: ParentAckRecord = {
    verificationCode,
    studentName: params.studentName,
    grade: params.grade,
    programTier: params.programDivision,
    parentGuardian: 'In-Person Meeting / Coach Verified',
    parentPhone: 'Verified in Room C105',
    parentEmail: 'cjgreen@creightonschools.org',
    aktivateStatus: 'Verified In-Person by Coach',
    slidesViewed: 'Verified by Coach Green',
    allPoliciesAccepted: 'YES — Verified In-Person / Manual Override',
    digitalSignature: 'Verified by Coach Cameron Green',
    signedTimestampMst: mstTimestamp,
    languageUsed: params.lang === 'es' ? 'ES' : 'EN',
    status: 'SIGNED',
  };

  return submitParentSignOffToAppsScript(record);
}

function inferTierKey(division: string): 'roster' | 'reserve' | 'ops' {
  const lower = division.toLowerCase();
  if (lower.includes('roster')) return 'roster';
  if (lower.includes('reserve')) return 'reserve';
  return 'ops';
}

function isSignedStatusString(raw: string): boolean {
  const upper = raw.trim().toUpperCase();
  return upper.includes('SIGNED') || upper.includes('VERIFIED') || upper.includes('✅');
}

export interface FetchLiveChecklistResult {
  ok: boolean;
  fromCloud: boolean;
  checklist: LiveChecklistStudentRow[];
  error?: string;
}

/**
 * Executes GET against the deployed Parent Sign-Off Apps Script (`doGet()`),
 * parsing `{ ok: true, rows: [...], checklist: [...] }` and merging with any
 * freshly saved local browser submissions so Coach Tools always shows live data.
 */
export async function fetchLiveSignOffChecklist(): Promise<FetchLiveChecklistResult> {
  const webhookUrl = getParentSignOffWebhookUrl();
  const localRecords = loadLocalParentAckRecords();
  const localByNormName = new Map<string, ParentAckRecord>();
  for (const rec of localRecords) {
    localByNormName.set(normalizeStudentKey(rec.studentName), rec);
  }

  // Fallback baseline from authoritative 21 committed students merged with local submissions
  const buildLocalFallback = (): LiveChecklistStudentRow[] =>
    SIGNOFF_ROSTER_21.map((s) => {
      const local = localByNormName.get(normalizeStudentKey(s.name));
      return {
        studentName: s.displayName,
        grade: s.grade,
        programDivision: s.division,
        tierKey: s.tierKey,
        isSigned: Boolean(local),
        rawStatus: local ? '✅ SIGNED' : '⏳ PENDING',
        lastSignedTimestamp: local?.signedTimestampMst || '',
        parentGuardian: local?.parentGuardian || '',
        parentPhone: local?.parentPhone || '',
        aktivateStatus: local?.aktivateStatus || '',
        verificationCode: local?.verificationCode || '',
      };
    });

  try {
    const res = await fetch(webhookUrl, {
      method: 'GET',
      redirect: 'follow',
      cache: 'no-store',
    });

    if (!res.ok) {
      return {
        ok: false,
        fromCloud: false,
        checklist: buildLocalFallback(),
        error: `HTTP ${res.status}`,
      };
    }

    const data = (await res.json()) as {
      ok?: boolean;
      rows?: unknown[];
      checklist?: unknown[][];
      error?: string;
    };

    if (data.ok === false) {
      return {
        ok: false,
        fromCloud: false,
        checklist: buildLocalFallback(),
        error: data.error || 'Apps Script returned ok: false',
      };
    }

    const rawChecklist = Array.isArray(data.checklist) ? data.checklist : [];

    // Filter out purged former Ops students first, then project strictly onto MASTER_PROGRAM_21
    if (rawChecklist.length > 1) {
      const sheetByNormName = new Map<string, unknown[]>();
      for (const rawRow of rawChecklist.slice(1)) {
        if (!Array.isArray(rawRow)) continue;
        const studentName = String(rawRow[0] ?? '').trim();
        if (!studentName || isPurgedStudent(studentName)) continue;
        sheetByNormName.set(normalizeStudentKey(studentName), rawRow);
      }

      const parsed: LiveChecklistStudentRow[] = SIGNOFF_ROSTER_21.map((s) => {
        const key = normalizeStudentKey(s.name);
        const rawRow = sheetByNormName.get(key);
        const local = localByNormName.get(key);

        const rawStatus = rawRow ? String(rawRow[3] ?? '').trim() : '';
        const lastSignedTimestamp = rawRow ? String(rawRow[4] ?? '').trim() : '';
        const parentGuardian = rawRow ? String(rawRow[5] ?? '').trim() : '';
        const parentPhone = rawRow ? String(rawRow[6] ?? '').trim() : '';
        const aktivateStatus = rawRow ? String(rawRow[7] ?? '').trim() : '';
        const verificationCode = rawRow ? String(rawRow[8] ?? '').trim() : '';
        const cloudSigned = isSignedStatusString(rawStatus) || Boolean(verificationCode);

        return {
          studentName: s.displayName,
          grade: s.grade,
          programDivision: s.division,
          tierKey: s.tierKey,
          isSigned: cloudSigned || Boolean(local),
          rawStatus: cloudSigned
            ? rawStatus || '✅ SIGNED'
            : local
              ? '✅ SIGNED'
              : rawStatus || '⏳ PENDING',
          lastSignedTimestamp: lastSignedTimestamp || local?.signedTimestampMst || '',
          parentGuardian: parentGuardian || local?.parentGuardian || '',
          parentPhone: parentPhone || local?.parentPhone || '',
          aktivateStatus: aktivateStatus || local?.aktivateStatus || '',
          verificationCode: verificationCode || local?.verificationCode || '',
        };
      });

      return { ok: true, fromCloud: true, checklist: parsed };
    }

    // Fallback if checklist array wasn't populated yet, inspect `rows`
    const rawRows = Array.isArray(data.rows) ? data.rows : [];
    const cloudByNormName = new Map<string, Record<string, unknown>>();
    for (const item of rawRows) {
      if (!item || typeof item !== 'object') continue;
      const obj = item as Record<string, unknown>;
      const name = String(obj.Student_Athlete ?? obj.studentName ?? '').trim();
      if (name && !isPurgedStudent(name)) {
        cloudByNormName.set(normalizeStudentKey(name), obj);
      }
    }

    const merged = SIGNOFF_ROSTER_21.map((s) => {
      const key = normalizeStudentKey(s.name);
      const cloud = cloudByNormName.get(key);
      const local = localByNormName.get(key);
      const isSigned = Boolean(cloud || local);
      return {
        studentName: s.displayName,
        grade: s.grade,
        programDivision: s.division,
        tierKey: s.tierKey,
        isSigned,
        rawStatus: isSigned ? '✅ SIGNED' : '⏳ PENDING',
        lastSignedTimestamp:
          String(cloud?.Signed_Timestamp_MST ?? '') || local?.signedTimestampMst || '',
        parentGuardian: String(cloud?.Parent_Guardian ?? '') || local?.parentGuardian || '',
        parentPhone: String(cloud?.Parent_Phone ?? '') || local?.parentPhone || '',
        aktivateStatus:
          String(cloud?.Aktivate_Physical_Status ?? '') || local?.aktivateStatus || '',
        verificationCode:
          String(cloud?.Verification_Code ?? '') || local?.verificationCode || '',
      };
    });

    return { ok: true, fromCloud: true, checklist: merged };
  } catch (err) {
    return {
      ok: false,
      fromCloud: false,
      checklist: buildLocalFallback(),
      error: err instanceof Error ? err.message : 'Network error',
    };
  }
}

export function buildBackupMailtoHref(record: ParentAckRecord): string {
  const subject = `[MV Winter Sports] Parent Slide Sign-Off: ${record.studentName} (${record.verificationCode})`;
  const bodyLines = [
    'Monte Vista Blue Devils Boys Basketball — Required Parent Presentation Sign-Off (Backup Copy)',
    '----------------------------------------------------------------',
    `Verification Code: ${record.verificationCode}`,
    `Student-Athlete: ${record.studentName}${record.grade ? ` (${record.grade})` : ''}`,
    `Program Tier: ${record.programTier}`,
    `Parent / Guardian: ${record.parentGuardian}`,
    `Parent Phone: ${record.parentPhone}`,
    `Parent Email: ${record.parentEmail}`,
    `Aktivate & Physical Status: ${record.aktivateStatus}`,
    `Slides Viewed: ${record.slidesViewed}`,
    `All 5 Required Policies Accepted: ${record.allPoliciesAccepted}`,
    `Typed Electronic Signature: ${record.digitalSignature}`,
    `Timestamp (Phoenix MST): ${record.signedTimestampMst}`,
    `Language Used: ${record.languageUsed}`,
  ];
  return `mailto:cjgreen@creightonschools.org?cc=dnair@creightonschools.org&subject=${encodeURIComponent(
    subject
  )}&body=${encodeURIComponent(bodyLines.join('\n'))}`;
}

export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function printHtmlInHiddenIframe(frameId: string, html: string): void {
  const existing = document.getElementById(frameId);
  if (existing) existing.remove();

  const iframe = document.createElement('iframe');
  iframe.id = frameId;
  iframe.setAttribute('aria-hidden', 'true');
  iframe.style.position = 'fixed';
  iframe.style.right = '0';
  iframe.style.bottom = '0';
  iframe.style.width = '0';
  iframe.style.height = '0';
  iframe.style.border = '0';
  iframe.style.visibility = 'hidden';
  document.body.appendChild(iframe);

  const doc = iframe.contentDocument || iframe.contentWindow?.document;
  const win = iframe.contentWindow;
  if (!doc || !win) {
    iframe.remove();
    window.print();
    return;
  }

  doc.open();
  doc.write(html);
  doc.close();

  const cleanup = () => {
    window.setTimeout(() => {
      const f = document.getElementById(frameId);
      if (f) f.remove();
    }, 1500);
  };
  win.onafterprint = cleanup;
  window.setTimeout(() => {
    try {
      win.focus();
      win.print();
    } catch {
      window.print();
    }
  }, 160);
}

export function printOrientationReceipt(record: ParentAckRecord, lang: ParentLang): void {
  const isEs = lang === 'es';
  const html = `<!DOCTYPE html>
<html lang="${isEs ? 'es' : 'en'}">
<head>
  <meta charset="UTF-8" />
  <title>Blue Devils Parent Orientation Certificate — ${escapeHtml(record.studentName)}</title>
  <style>
    @page { size: letter portrait; margin: 0.5in; }
    * { box-sizing: border-box; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
    body { margin: 0; font-family: Arial, Helvetica, sans-serif; color: #0f172a; background: #fff; }
    .cert { border: 2.5pt solid #0B2351; padding: 24pt; border-radius: 8pt; }
    .hdr { border-bottom: 2pt solid #0B2351; padding-bottom: 12pt; margin-bottom: 16pt; display: flex; justify-content: space-between; align-items: baseline; }
    .school { font-size: 9pt; font-weight: 800; letter-spacing: 0.8pt; text-transform: uppercase; color: #1e3a8a; }
    h1 { font-size: 18pt; margin: 4pt 0 2pt 0; color: #0B2351; }
    .code { font-family: monospace; font-size: 12pt; font-weight: 900; border: 1.5pt solid #0B2351; padding: 4pt 8pt; background: #f1f5f9; }
    .verified { background: #ecfdf5; border: 1.5pt solid #047857; color: #065f46; padding: 8pt 12pt; font-weight: 800; font-size: 10.5pt; margin-bottom: 16pt; }
    table { width: 100%; border-collapse: collapse; margin-bottom: 16pt; }
    th, td { border: 1pt solid #cbd5e1; padding: 8pt 10pt; font-size: 10pt; text-align: left; }
    th { width: 34%; background: #f8fafc; font-weight: 800; color: #0B2351; }
    .policies { border: 1pt solid #0B2351; padding: 10pt 12pt; font-size: 9pt; line-height: 1.45; margin-bottom: 16pt; }
    .policies h2 { margin: 0 0 6pt 0; font-size: 10pt; text-transform: uppercase; color: #0B2351; }
    .policies ul { margin: 0; padding-left: 16pt; }
    .footer { font-size: 8.5pt; color: #475569; border-top: 1pt solid #cbd5e1; padding-top: 10pt; display: flex; justify-content: space-between; }
  </style>
</head>
<body>
  <div class="cert">
    <div class="hdr">
      <div>
        <div class="school">Monte Vista School · Creighton School District · mvteam.win</div>
        <h1>${isEs ? 'Certificado de Orientación para Padres Blue Devils' : 'Blue Devils Parent Orientation Completion Certificate'}</h1>
      </div>
      <div class="code">${escapeHtml(record.verificationCode)}</div>
    </div>
    <div class="verified">
      &#10003; ${isEs ? '17 de 17 Diapositivas Obligatorias Verificadas y Firmado Digitalmente' : '17 of 17 Required Winter Sports Slides Verified & Digitally Signed'}
    </div>
    <table>
      <tr><th>${isEs ? 'Estudiante-Atleta' : 'Student-Athlete'}</th><td><strong>${escapeHtml(record.studentName)}</strong>${record.grade ? ` · ${escapeHtml(record.grade)}` : ''}</td></tr>
      <tr><th>${isEs ? 'División del Programa' : 'Program Tier'}</th><td>${escapeHtml(record.programTier)}</td></tr>
      <tr><th>${isEs ? 'Padre / Madre / Tutor' : 'Parent / Legal Guardian'}</th><td>${escapeHtml(record.parentGuardian)}</td></tr>
      <tr><th>${isEs ? 'Correo y Teléfono' : 'Email & Cell Phone'}</th><td>${escapeHtml(record.parentEmail)} · ${escapeHtml(record.parentPhone)}</td></tr>
      <tr><th>${isEs ? 'Estado Aktivate / Examen Físico' : 'Aktivate & Physical Status'}</th><td>${escapeHtml(record.aktivateStatus)}</td></tr>
      <tr><th>${isEs ? 'Firma Electrónica Escrita' : 'Typed Electronic Signature'}</th><td><strong>${escapeHtml(record.digitalSignature)}</strong></td></tr>
      <tr><th>${isEs ? 'Fecha y Hora (Phoenix MST)' : 'Signed Timestamp (Phoenix MST)'}</th><td>${escapeHtml(record.signedTimestampMst)}</td></tr>
    </table>
    <div class="policies">
      <h2>${isEs ? '5 Políticas Obligatorias Confirmadas' : 'All 5 Mandatory Policies Accepted'}</h2>
      <ul>
        <li>${isEs ? 'Las 17 diapositivas de la Presentación para Padres 2026–2027 revisadas.' : 'All 17 slides of the 2026–2027 Monte Vista Winter Sports Parent Presentation reviewed.'}</li>
        <li>${isEs ? 'Examen Físico 2026–2027 en Aktivate y cuota de $25 (o apoyo con Sra. Arroyo).' : '2026–2027 Sports Physical on Aktivate & $25 Tax-Credit Fee (or Assistant Principal waiver) accepted.'}</li>
        <li>${isEs ? 'Prácticas lun/mar/jue/vie 3:00–4:00 PM, regla de 3 faltas injustificadas y aviso previo.' : 'Mon/Tue/Thu/Fri 3:00–4:00 PM practices, 3-unexcused-practice rule & prior communication accepted.'}</li>
        <li>${isEs ? 'Revisiones académicas cada jueves en práctica y salida autorizada únicamente por el entrenador.' : 'Thursday grade checks & coach-only parent dismissal safety rule accepted.'}</li>
        <li>${isEs ? 'Código de conducta estudiantil y código de espectadores “FANATIC”.' : 'Student Code of Conduct & “FANATIC” Spectator Sportsmanship Code accepted.'}</li>
      </ul>
    </div>
    <div class="footer">
      <span>Co-Coaches: Mr. Cameron Green (Room C105 · cjgreen@creightonschools.org) &amp; Mr. Dhruv Nair (dnair@creightonschools.org)</span>
      <span>2026–2027 Boys Basketball</span>
    </div>
  </div>
</body>
</html>`;

  printHtmlInHiddenIframe('mv-parent-receipt-print-frame', html);
}

export interface MissingParentPrintRow {
  studentName: string;
  grade: string;
  division: string;
}

export function printMissingParentsFollowUpList(
  missingRows: MissingParentPrintRow[],
  signedCount: number,
  totalCount: number
): void {
  const stamped = formatPhoenixMstTimestamp();
  const bodyRows =
    missingRows.length === 0
      ? `<tr><td colspan="5" style="text-align:center;font-weight:700;padding:16pt;">All ${totalCount} families are verified complete!</td></tr>`
      : missingRows
          .map(
            (r, idx) => `
          <tr>
            <td style="text-align:center;font-weight:700;">${idx + 1}</td>
            <td><strong>${escapeHtml(r.studentName)}</strong></td>
            <td style="text-align:center;">${escapeHtml(r.grade || '—')}</td>
            <td>${escapeHtml(r.division)}</td>
            <td>&nbsp;</td>
          </tr>
        `
          )
          .join('');

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>Missing Parent Presentation Sign-Off Follow-Up List</title>
  <style>
    @page { size: letter portrait; margin: 0.45in; }
    * { box-sizing: border-box; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
    body { margin: 0; font-family: Arial, Helvetica, sans-serif; color: #000; background: #fff; }
    .hdr { border-bottom: 2pt solid #000; padding-bottom: 8pt; margin-bottom: 12pt; display: flex; justify-content: space-between; align-items: baseline; }
    h1 { font-size: 15pt; margin: 0 0 2pt 0; }
    .sub { font-size: 9pt; }
    .stats { font-size: 10pt; font-weight: 800; border: 1.5pt solid #000; padding: 4pt 8pt; }
    table { width: 100%; border-collapse: collapse; }
    th, td { border: 1pt solid #000; padding: 6pt 7pt; font-size: 9.5pt; text-align: left; }
    th { background: #f3f4f6; font-weight: 800; text-transform: uppercase; font-size: 8.5pt; }
    td { height: 24pt; }
    .note { margin-top: 10pt; font-size: 8.5pt; }
  </style>
</head>
<body>
  <div class="hdr">
    <div>
      <h1>Monte Vista Blue Devils — Missing Parent Orientation Sign-Offs</h1>
      <div class="sub">Printed ${escapeHtml(stamped)} MST · Room C105 (Co-Coaches Cameron Green &amp; Dhruv Nair) · Direct link: mvteam.win/?tab=slides</div>
    </div>
    <div class="stats">${signedCount} / ${totalCount} Signed · ${missingRows.length} Pending</div>
  </div>
  <table>
    <thead>
      <tr>
        <th style="width: 6%; text-align:center;">#</th>
        <th style="width: 28%;">Student-Athlete</th>
        <th style="width: 12%; text-align:center;">Grade</th>
        <th style="width: 22%;">Program Division</th>
        <th style="width: 32%;">Parent Contacted / Follow-Up Notes</th>
      </tr>
    </thead>
    <tbody>
      ${bodyRows}
    </tbody>
  </table>
  <p class="note"><strong>Parent Direct Link:</strong> Send families to <strong>mvteam.win/?tab=slides</strong> &rarr; view all 17 slides and submit the 1-minute digital sign-off.</p>
</body>
</html>`;

  printHtmlInHiddenIframe('mv-missing-parents-print-frame', html);
}
