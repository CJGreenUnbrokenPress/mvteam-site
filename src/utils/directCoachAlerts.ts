import { formatPhoenixMstTimestamp } from './parentAckSync';
import { safeGetStorage, safeSetStorage } from './helpers';

// ============================================================================
// ZERO-MIDDLEMAN DIRECT COACH ALERT & RED-FLAG BACKEND (GOOGLE APPS SCRIPT)
// Handles GET (data.alerts + compliance rows) and POST (Direct alerts,
// Slide Sign-Offs, Parent Intake forms, and RESOLVE_ALERT actions).
// ============================================================================
export const DIRECT_COACH_ALERT_WEBHOOK_URL =
  'https://script.google.com/macros/s/AKfycbwT7641Qz3Jm03Sm7QbzG_C7i3iOXSoLGTBPnEXkdHOquIWHWjwIX8LkJsVdBlbM3A6LQ/exec';

const RESOLVED_CACHE_STORAGE_KEY = 'mv_resolved_coach_alert_ids_v1';

export type DirectSubmissionType =
  | 'PARENT_CONCERN'
  | 'ABSENCE_NOTICE'
  | 'COACH_ALERT'
  | 'PARENT_SLIDE_SIGNOFF'
  | 'PARENT_INTAKE';

export interface CoachAlertItem {
  alertId: string;
  timestampMst: string;
  urgency: string;
  isRedFlag: boolean;
  category: string;
  studentName: string;
  parentSender: string;
  phone: string;
  email: string;
  summary: string;
  rawPayloadJson: string;
  parsedPayload: Record<string, unknown>;
  coachStatus: string;
  isReviewed: boolean;
}

export interface CoachAlertFeedSummary {
  alerts: CoachAlertItem[];
  redFlagCount: number;
  totalUnreadCount: number;
  fetchedAt: string;
  fromCloud: boolean;
  error?: string;
}

export interface DirectCoachAlertPayload {
  Tracking_ID: string;
  Submission_Type: 'PARENT_CONCERN' | 'ABSENCE_NOTICE' | 'COACH_ALERT';
  Concern_Category: string;
  Requires_Attention: boolean;
  Private_Coach_Green_Only: boolean;
  Student_Athlete: string;
  Program_Tier: string;
  Parent_Guardian: string;
  Parent_Phone: string;
  Parent_Email: string;
  Affected_Date: string;
  Message: string;
  Signed_Timestamp_MST: string;
  Language_Used?: 'EN' | 'ES';
}

export interface ParentIntakeDirectAlertPayload {
  Tracking_ID: string;
  Submission_Type: 'PARENT_INTAKE';
  Concern_Category: string;
  Requires_Attention: boolean;
  Student_Athlete: string;
  Program_Tier: string;
  Grade: string;
  Jersey_Size: string;
  Parent_Guardian: string;
  Parent_Phone: string;
  Parent_Email: string;
  Preferred_Language: string;
  Dismissal_Plan: string;
  Game_Day_Transport: string;
  Authorized_Pickup_Adults: string;
  Emergency_Contact: string;
  Medical_Notes: string;
  Schedule_Concerns: string;
  Motivation_Notes: string;
  Additional_Coach_Notes: string;
  Photo_Roster_Consent: string;
  Digital_Signature: string;
  Signed_Timestamp_MST: string;
  Language_Used: 'EN' | 'ES';
}

export function generateAlertTrackingId(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let token = '';
  for (let i = 0; i < 6; i += 1) {
    token += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return `MV-${token}`;
}

function loadLocallyResolvedIds(): Set<string> {
  try {
    const raw = safeGetStorage(RESOLVED_CACHE_STORAGE_KEY, '[]');
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return new Set();
    return new Set(parsed.filter((v): v is string => typeof v === 'string' && v.trim().length > 0));
  } catch {
    return new Set();
  }
}

function saveLocallyResolvedId(alertId: string): void {
  try {
    const set = loadLocallyResolvedIds();
    set.add(alertId);
    const trimmed = Array.from(set).slice(-200);
    safeSetStorage(RESOLVED_CACHE_STORAGE_KEY, JSON.stringify(trimmed));
  } catch {
    // Ignore storage quota errors
  }
}

export function safeParseAlertJsonPayload(raw: string): Record<string, unknown> {
  const trimmed = String(raw || '').trim();
  if (!trimmed) return {};
  try {
    const parsed = JSON.parse(trimmed);
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
      return parsed as Record<string, unknown>;
    }
    return {};
  } catch {
    return {};
  }
}

/**
 * Parses `data.alerts` returned from `GET DIRECT_COACH_ALERT_WEBHOOK_URL`.
 * Row 0 is headers:
 * ["Alert ID", "Timestamp (MST)", "Urgency", "Category", "Student Name",
 *  "Parent / Sender", "Phone", "Email", "Summary / Message",
 *  "Full JSON Payload", "Coach Status"]
 */
export function parseCoachAlertsMatrix(
  rawAlerts: unknown,
  locallyResolvedIds: Set<string> = new Set()
): { alerts: CoachAlertItem[]; redFlagCount: number; totalUnreadCount: number } {
  if (!Array.isArray(rawAlerts) || rawAlerts.length <= 1) {
    return { alerts: [], redFlagCount: 0, totalUnreadCount: 0 };
  }

  const items: CoachAlertItem[] = [];

  for (let i = 1; i < rawAlerts.length; i += 1) {
    const row = rawAlerts[i];
    if (!Array.isArray(row)) continue;

    const alertId = String(row[0] ?? '').trim();
    const timestampMst = String(row[1] ?? '').trim();
    const urgency = String(row[2] ?? '').trim();
    const category = String(row[3] ?? '').trim();
    const studentName = String(row[4] ?? '').trim();
    const parentSender = String(row[5] ?? '').trim();
    const phone = String(row[6] ?? '').trim();
    const email = String(row[7] ?? '').trim();
    const summary = String(row[8] ?? '').trim();
    const rawPayloadJson = String(row[9] ?? '').trim();
    const coachStatus = String(row[10] ?? '').trim();

    // Skip completely empty rows
    if (!alertId && !studentName && !parentSender && !summary) continue;

    const effectiveId = alertId || `ROW-${i}`;
    const parsedPayload = safeParseAlertJsonPayload(rawPayloadJson);
    const isRedFlag =
      urgency.toUpperCase().includes('RED_FLAG') ||
      parsedPayload.Requires_Attention === true ||
      String(parsedPayload.Requires_Attention || '').toLowerCase() === 'true';

    const statusUpper = coachStatus.toUpperCase();
    const isReviewed =
      statusUpper.includes('REVIEWED') ||
      coachStatus === '✅ REVIEWED' ||
      locallyResolvedIds.has(effectiveId);

    items.push({
      alertId: effectiveId,
      timestampMst,
      urgency,
      isRedFlag,
      category: category || String(parsedPayload.Concern_Category || parsedPayload.Submission_Type || 'ALERT'),
      studentName,
      parentSender,
      phone,
      email,
      summary,
      rawPayloadJson,
      parsedPayload,
      coachStatus: isReviewed ? '✅ REVIEWED' : coachStatus || '🆕 UNREAD',
      isReviewed,
    });
  }

  // Newest sheet rows come last in append-only sheets — reverse first, then sort:
  // 1) Unread RED_FLAG first
  // 2) Other unread items second
  // 3) Reviewed items last
  const reversed = items.slice().reverse();
  reversed.sort((a, b) => {
    const rank = (item: CoachAlertItem): number => {
      if (!item.isReviewed && item.isRedFlag) return 0;
      if (!item.isReviewed) return 1;
      return 2;
    };
    return rank(a) - rank(b);
  });

  let redFlagCount = 0;
  let totalUnreadCount = 0;
  for (const item of reversed) {
    if (!item.isReviewed) {
      totalUnreadCount += 1;
      if (item.isRedFlag) {
        redFlagCount += 1;
      }
    }
  }

  return {
    alerts: reversed,
    redFlagCount,
    totalUnreadCount,
  };
}

export async function fetchDirectCoachAlerts(): Promise<CoachAlertFeedSummary> {
  const fetchedAt = formatPhoenixMstTimestamp();
  const locallyResolved = loadLocallyResolvedIds();

  try {
    const res = await fetch(DIRECT_COACH_ALERT_WEBHOOK_URL, {
      method: 'GET',
      redirect: 'follow',
      cache: 'no-store',
    });

    if (!res.ok) {
      return {
        alerts: [],
        redFlagCount: 0,
        totalUnreadCount: 0,
        fetchedAt,
        fromCloud: false,
        error: `HTTP ${res.status}`,
      };
    }

    const data = (await res.json()) as {
      ok?: boolean;
      alerts?: unknown;
      error?: string;
    };

    if (data.ok === false) {
      return {
        alerts: [],
        redFlagCount: 0,
        totalUnreadCount: 0,
        fetchedAt,
        fromCloud: false,
        error: data.error || 'Apps Script returned ok: false',
      };
    }

    const parsed = parseCoachAlertsMatrix(data.alerts, locallyResolved);
    return {
      ...parsed,
      fetchedAt,
      fromCloud: true,
    };
  } catch (err) {
    return {
      alerts: [],
      redFlagCount: 0,
      totalUnreadCount: 0,
      fetchedAt,
      fromCloud: false,
      error: err instanceof Error ? err.message : 'Network error',
    };
  }
}

async function postToDirectCoachWebhook(
  payload: Record<string, unknown>
): Promise<{ ok: boolean; trackingId?: string; error?: string }> {
  try {
    const res = await fetch(DIRECT_COACH_ALERT_WEBHOOK_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(payload),
      redirect: 'follow',
    });

    if (!res.ok) {
      return { ok: false, error: `HTTP ${res.status}` };
    }

    try {
      const text = await res.text();
      if (text.trim().startsWith('{')) {
        const parsed = JSON.parse(text) as {
          ok?: boolean;
          alertId?: string;
          trackingId?: string;
          error?: string;
        };
        if (parsed.ok === false) {
          return { ok: false, error: parsed.error || 'Apps Script returned ok: false' };
        }
        return {
          ok: true,
          trackingId: parsed.alertId || parsed.trackingId,
        };
      }
    } catch {
      // Non-JSON 2xx response still indicates successful delivery
    }

    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : 'Network error',
    };
  }
}

export async function submitDirectCoachAlert(
  payload: DirectCoachAlertPayload
): Promise<{ ok: boolean; trackingId: string; error?: string }> {
  const res = await postToDirectCoachWebhook(payload as unknown as Record<string, unknown>);
  return {
    ok: res.ok,
    trackingId: res.trackingId || payload.Tracking_ID,
    error: res.error,
  };
}

export async function submitParentIntakeDirectAlert(
  payload: ParentIntakeDirectAlertPayload
): Promise<{ ok: boolean; trackingId: string; error?: string }> {
  const res = await postToDirectCoachWebhook(payload as unknown as Record<string, unknown>);
  return {
    ok: res.ok,
    trackingId: res.trackingId || payload.Tracking_ID,
    error: res.error,
  };
}

export async function resolveCoachAlert(
  alertId: string
): Promise<{ ok: boolean; error?: string }> {
  saveLocallyResolvedId(alertId);
  const res = await postToDirectCoachWebhook({
    action: 'RESOLVE_ALERT',
    alertId,
  });
  return { ok: res.ok, error: res.error };
}

export function formatAlertPayloadFieldLabel(key: string): string {
  return key
    .replace(/_/g, ' ')
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .replace(/\s+/g, ' ')
    .trim();
}

export function formatAlertPayloadFieldValue(val: unknown): string {
  if (val === null || val === undefined) return '';
  if (typeof val === 'boolean') return val ? 'YES' : 'No';
  if (Array.isArray(val)) return val.map((v) => String(v)).filter(Boolean).join(', ');
  if (typeof val === 'object') {
    try {
      return JSON.stringify(val);
    } catch {
      return '';
    }
  }
  return String(val).trim();
}
