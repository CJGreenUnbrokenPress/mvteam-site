import { ParentLang } from '../data/programData';
import { safeGetStorage, safeSetStorage } from './helpers';

// ============================================================================
// CENTRAL CONFIG FOR PARENT ORIENTATION SIGN-OFF SYNC
// Checks localStorage ('mv_ack_webhook_url') first so Coach Green can paste
// or update a Google Sheets Web App URL right inside Coach Tools without code.
// ============================================================================
export const PARENT_ACK_WEBHOOK_STORAGE_KEY = 'mv_ack_webhook_url';
export const PARENT_ACK_RECORDS_STORAGE_KEY = 'mv_parent_slide_acks_v1';
export const PARENT_ACK_MANUAL_STORAGE_KEY = 'mv_parent_ack_manual_v1';
export const PARENT_ACK_LATEST_STORAGE_KEY = 'mv_parent_ack_latest_v1';

export const FORMSUBMIT_COACH_GREEN_URL =
  'https://formsubmit.co/ajax/cjgreen@creightonschools.org';

const ENV_WEBHOOK_URL =
  typeof import.meta !== 'undefined' &&
  (import.meta as unknown as { env?: Record<string, string | undefined> }).env
    ?.VITE_PARENT_ACK_WEBHOOK_URL
    ? String(
        (import.meta as unknown as { env?: Record<string, string | undefined> }).env
          ?.VITE_PARENT_ACK_WEBHOOK_URL || ''
      ).trim()
    : '';

export const PARENT_ACK_WEBHOOK_URL: string = ENV_WEBHOOK_URL;

export function isValidHttpsWebhookUrl(url: string): boolean {
  const trimmed = url.trim();
  return trimmed.startsWith('https://') && trimmed.length > 14;
}

export function getParentAckWebhookUrl(): string {
  const stored = safeGetStorage(PARENT_ACK_WEBHOOK_STORAGE_KEY, '').trim();
  if (isValidHttpsWebhookUrl(stored)) return stored;
  if (isValidHttpsWebhookUrl(PARENT_ACK_WEBHOOK_URL)) return PARENT_ACK_WEBHOOK_URL;
  return '';
}

export function setParentAckWebhookUrl(rawUrl: string): {
  ok: boolean;
  url: string;
  cleared: boolean;
} {
  const trimmed = rawUrl.trim();
  if (!trimmed) {
    safeSetStorage(PARENT_ACK_WEBHOOK_STORAGE_KEY, '');
    return { ok: true, url: '', cleared: true };
  }
  if (!isValidHttpsWebhookUrl(trimmed)) {
    return { ok: false, url: getParentAckWebhookUrl(), cleared: false };
  }
  safeSetStorage(PARENT_ACK_WEBHOOK_STORAGE_KEY, trimmed);
  return { ok: true, url: trimmed, cleared: false };
}

export interface ParentAckRecord {
  verificationCode: string;
  studentName: string;
  studentCardCode?: string;
  grade: string;
  programTier: string;
  parentName: string;
  relationship: string;
  parentEmail: string;
  parentPhone: string;
  aktivateStatus: string;
  slidesViewed: string;
  allPoliciesAccepted: string;
  digitalSignature: string;
  signedTimestampMst: string;
  languageUsed: 'EN' | 'ES';
  source?: 'online' | 'sheet' | 'manual';
}

export interface ManualParentAckEntry {
  cardCode: string;
  studentName: string;
  checked: boolean;
  updatedAtMst: string;
  note?: string;
}

export function formatPhoenixMstTimestamp(date = new Date()): string {
  try {
    return `${date.toLocaleString('en-US', {
      timeZone: 'America/Phoenix',
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
      second: '2-digit',
      hour12: true,
    })} MST`;
  } catch {
    return `${date.toLocaleString('en-US')} MST`;
  }
}

export function generateVerificationCode(studentName: string): string {
  const firstToken = (studentName || 'PLAYER')
    .trim()
    .split(/\s+/)[0]
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, '')
    .slice(0, 10) || 'PLAYER';
  const rand = Math.floor(1000 + Math.random() * 9000);
  return `MV27-${firstToken}-${rand}`;
}

export function loadLocalParentAckRecords(): ParentAckRecord[] {
  const raw = safeGetStorage(PARENT_ACK_RECORDS_STORAGE_KEY, '[]');
  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is ParentAckRecord =>
        Boolean(item && typeof item === 'object' && typeof item.studentName === 'string')
    );
  } catch {
    return [];
  }
}

export function saveLocalParentAckRecord(record: ParentAckRecord): ParentAckRecord[] {
  const existing = loadLocalParentAckRecords();
  const filtered = existing.filter(
    (r) =>
      r.verificationCode !== record.verificationCode &&
      r.studentName.trim().toLowerCase() !== record.studentName.trim().toLowerCase()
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

export function loadManualCoachOverrides(): Record<string, ManualParentAckEntry> {
  const raw = safeGetStorage(PARENT_ACK_MANUAL_STORAGE_KEY, '{}');
  try {
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {};
    return parsed as Record<string, ManualParentAckEntry>;
  } catch {
    return {};
  }
}

export function toggleManualCoachOverride(
  cardCode: string,
  studentName: string,
  checked: boolean,
  note = 'In-person meeting / paper slip verified by Coach'
): Record<string, ManualParentAckEntry> {
  const current = loadManualCoachOverrides();
  const next = { ...current };
  if (checked) {
    next[cardCode] = {
      cardCode,
      studentName,
      checked: true,
      updatedAtMst: formatPhoenixMstTimestamp(),
      note,
    };
  } else {
    delete next[cardCode];
  }
  safeSetStorage(PARENT_ACK_MANUAL_STORAGE_KEY, JSON.stringify(next));
  return next;
}

export interface SubmitParentAckResult {
  formSubmitOk: boolean;
  webhookAttempted: boolean;
  webhookOk: boolean;
  record: ParentAckRecord;
}

export async function submitParentOrientationAck(
  record: ParentAckRecord
): Promise<SubmitParentAckResult> {
  // Always persist locally first so parent never loses their verification receipt
  saveLocalParentAckRecord(record);

  const gradePart = record.grade ? ` (${record.grade})` : '';
  const formSubmitPayload = {
    _subject: `✅ [MV Winter Sports] Parent Slide Sign-Off: ${record.studentName}${gradePart}`,
    _cc: 'dnair@creightonschools.org',
    _replyto: record.parentEmail,
    _template: 'table',
    Verification_Code: record.verificationCode,
    Student_Athlete: record.studentName,
    Program_Tier: record.programTier,
    Parent_Guardian: `${record.parentName} (${record.relationship})`,
    Parent_Phone: record.parentPhone,
    Parent_Email: record.parentEmail,
    Aktivate_Physical_Status: record.aktivateStatus,
    Slides_Viewed: record.slidesViewed,
    All_5_Policies_Accepted: record.allPoliciesAccepted,
    Digital_Signature: record.digitalSignature,
    Signed_Timestamp_MST: record.signedTimestampMst,
    Language_Used: record.languageUsed,
  };

  const formSubmitPromise = fetch(FORMSUBMIT_COACH_GREEN_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify(formSubmitPayload),
  })
    .then((res) => res.ok)
    .catch(() => false);

  const webhookUrl = getParentAckWebhookUrl();
  let webhookPromise: Promise<boolean> = Promise.resolve(false);
  if (webhookUrl) {
    const webhookBody = JSON.stringify({
      action: 'submitParentOrientationAck',
      ...formSubmitPayload,
      studentCardCode: record.studentCardCode || '',
      grade: record.grade,
      parentName: record.parentName,
      relationship: record.relationship,
    });

    webhookPromise = fetch(webhookUrl, {
      method: 'POST',
      redirect: 'follow',
      headers: {
        'Content-Type': 'text/plain;charset=utf-8',
      },
      body: webhookBody,
    })
      .then((res) => res.ok)
      .catch(async () => {
        try {
          await fetch(webhookUrl, {
            method: 'POST',
            mode: 'no-cors',
            headers: {
              'Content-Type': 'text/plain;charset=utf-8',
            },
            body: webhookBody,
          });
          return true;
        } catch {
          return false;
        }
      });
  }

  const [formSubmitOk, webhookOk] = await Promise.all([formSubmitPromise, webhookPromise]);

  return {
    formSubmitOk,
    webhookAttempted: Boolean(webhookUrl),
    webhookOk,
    record,
  };
}

function normalizeRemoteRow(raw: unknown): ParentAckRecord | null {
  if (!raw || typeof raw !== 'object') return null;
  const r = raw as Record<string, unknown>;
  const studentName = String(
    r.Student_Athlete ?? r.studentName ?? r.student_name ?? r.student ?? ''
  ).trim();
  if (!studentName) return null;

  const rawParent = String(
    r.Parent_Guardian ?? r.parentName ?? r.parent_guardian ?? r.parent ?? ''
  ).trim();

  return {
    verificationCode: String(
      r.Verification_Code ?? r.verificationCode ?? r.verification_code ?? 'SHEET-VERIFIED'
    ).trim(),
    studentName,
    studentCardCode: String(r.studentCardCode ?? r.cardCode ?? '').trim() || undefined,
    grade: String(r.grade ?? r.Grade ?? '').trim(),
    programTier: String(r.Program_Tier ?? r.programTier ?? '').trim(),
    parentName: rawParent || 'Parent on file',
    relationship: String(r.relationship ?? r.Relationship ?? '').trim(),
    parentEmail: String(r.Parent_Email ?? r.parentEmail ?? r.email ?? '').trim(),
    parentPhone: String(r.Parent_Phone ?? r.parentPhone ?? r.phone ?? '').trim(),
    aktivateStatus: String(
      r.Aktivate_Physical_Status ?? r.aktivateStatus ?? r.aktivate_status ?? ''
    ).trim(),
    slidesViewed: String(r.Slides_Viewed ?? r.slidesViewed ?? '17 of 17 Verified').trim(),
    allPoliciesAccepted: String(
      r.All_5_Policies_Accepted ?? r.allPoliciesAccepted ?? 'YES — Digitally Signed'
    ).trim(),
    digitalSignature: String(
      r.Digital_Signature ?? r.digitalSignature ?? rawParent
    ).trim(),
    signedTimestampMst: String(
      r.Signed_Timestamp_MST ?? r.signedTimestampMst ?? r.timestamp ?? ''
    ).trim(),
    languageUsed: String(r.Language_Used ?? r.languageUsed ?? 'EN').toUpperCase() === 'ES' ? 'ES' : 'EN',
    source: 'sheet',
  };
}

export async function fetchParentAcksFromWebhook(): Promise<{
  ok: boolean;
  configured: boolean;
  records: ParentAckRecord[];
  error?: string;
}> {
  const url = getParentAckWebhookUrl();
  if (!url) {
    return { ok: false, configured: false, records: [] };
  }

  try {
    const sep = url.includes('?') ? '&' : '?';
    const res = await fetch(`${url}${sep}action=listParentOrientationAcks&t=${Date.now()}`, {
      method: 'GET',
      redirect: 'follow',
      cache: 'no-store',
    });
    if (!res.ok) {
      return {
        ok: false,
        configured: true,
        records: [],
        error: `HTTP ${res.status}`,
      };
    }
    const json = (await res.json()) as unknown;
    let rawArray: unknown[] = [];
    if (Array.isArray(json)) {
      rawArray = json;
    } else if (json && typeof json === 'object') {
      const obj = json as Record<string, unknown>;
      if (Array.isArray(obj.rows)) rawArray = obj.rows;
      else if (Array.isArray(obj.records)) rawArray = obj.records;
      else if (Array.isArray(obj.data)) rawArray = obj.data;
      else if (Array.isArray(obj.submissions)) rawArray = obj.submissions;
    }

    const normalized = rawArray
      .map(normalizeRemoteRow)
      .filter((item): item is ParentAckRecord => Boolean(item));

    return { ok: true, configured: true, records: normalized };
  } catch (err) {
    return {
      ok: false,
      configured: true,
      records: [],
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
    `Parent / Guardian: ${record.parentName} (${record.relationship})`,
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
  <title>Monte Vista Parent Orientation Receipt — ${escapeHtml(record.studentName)}</title>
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
        <h1>${isEs ? 'Comprobante Oficial de Orientación para Padres' : 'Official Parent Orientation Completion Receipt'}</h1>
      </div>
      <div class="code">${escapeHtml(record.verificationCode)}</div>
    </div>
    <div class="verified">
      &#10003; ${isEs ? '17 de 17 Diapositivas Obligatorias Verificadas y Firmado Digitalmente' : '17 of 17 Required Winter Sports Slides Verified & Digitally Signed'}
    </div>
    <table>
      <tr><th>${isEs ? 'Estudiante-Atleta' : 'Student-Athlete'}</th><td><strong>${escapeHtml(record.studentName)}</strong>${record.grade ? ` · ${escapeHtml(record.grade)}` : ''}</td></tr>
      <tr><th>${isEs ? 'Nivel del Programa' : 'Program Tier'}</th><td>${escapeHtml(record.programTier)}</td></tr>
      <tr><th>${isEs ? 'Padre / Madre / Tutor' : 'Parent / Legal Guardian'}</th><td>${escapeHtml(record.parentName)} (${escapeHtml(record.relationship)})</td></tr>
      <tr><th>${isEs ? 'Correo y Teléfono' : 'Email & Cell Phone'}</th><td>${escapeHtml(record.parentEmail)} · ${escapeHtml(record.parentPhone)}</td></tr>
      <tr><th>${isEs ? 'Estado Aktivate / Examen Físico' : 'Aktivate & Physical Status'}</th><td>${escapeHtml(record.aktivateStatus)}</td></tr>
      <tr><th>${isEs ? 'Firma Digital Escrita' : 'Typed Electronic Signature'}</th><td><strong>${escapeHtml(record.digitalSignature)}</strong></td></tr>
      <tr><th>${isEs ? 'Fecha y Hora (Phoenix MST)' : 'Signed Timestamp (Phoenix MST)'}</th><td>${escapeHtml(record.signedTimestampMst)}</td></tr>
    </table>
    <div class="policies">
      <h2>${isEs ? '5 Políticas Obligatorias Confirmadas' : 'All 5 Mandatory Policies Accepted'}</h2>
      <ul>
        <li>${isEs ? 'Presentación completa de 17 diapositivas revisada.' : 'Full 17-slide 2026–2027 Monte Vista Winter Sports Parent Presentation reviewed.'}</li>
        <li>${isEs ? 'Examen Físico 2026–2027 en Aktivate y cuota de $25 (o apoyo con Sra. Arroyo).' : '2026–2027 Sports Physical on Aktivate & $25 Tax-Credit Fee (or Assistant Principal waiver) understood.'}</li>
        <li>${isEs ? 'Prácticas lun/mar/jue/vie 3:00–4:00 PM, regla de 3 faltas injustificadas y aviso previo.' : 'Mon/Tue/Thu/Fri 3:00–4:00 PM practices, 3-unexcused-practice rule & advance communication accepted.'}</li>
        <li>${isEs ? 'Boletas académicas cada jueves en práctica y salida autorizada únicamente por el entrenador.' : 'Thursday grade checks & coach-only parent dismissal sign-out accepted.'}</li>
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
  tierLabel: string;
  role: string;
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
            <td>${escapeHtml(r.tierLabel)} (${escapeHtml(r.role)})</td>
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
      <div class="sub">Printed ${escapeHtml(stamped)} · Room C105 (Co-Coaches Cameron Green &amp; Dhruv Nair) · Direct link: mvteam.win/?tab=slides</div>
    </div>
    <div class="stats">${signedCount} / ${totalCount} Signed · ${missingRows.length} Pending</div>
  </div>
  <table>
    <thead>
      <tr>
        <th style="width: 6%; text-align:center;">#</th>
        <th style="width: 28%;">Student-Athlete</th>
        <th style="width: 10%; text-align:center;">Grade</th>
        <th style="width: 20%;">Tier / Pos</th>
        <th style="width: 36%;">Parent Contacted / Follow-Up Notes (Call / Text / Paper Slip)</th>
      </tr>
    </thead>
    <tbody>
      ${bodyRows}
    </tbody>
  </table>
  <p class="note"><strong>Parent Direct Link:</strong> Send families to <strong>mvteam.win</strong> &rarr; tap <em>Required Parent Slides &amp; Sign-Off</em> (17 slides + 1-minute digital signature).</p>
</body>
</html>`;

  printHtmlInHiddenIframe('mv-missing-parents-print-frame', html);
}
