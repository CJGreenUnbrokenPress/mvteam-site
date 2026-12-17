import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Clock,
  ExternalLink,
  Flag,
  Inbox,
  Mail,
  Phone,
  RefreshCw,
  ShieldAlert,
  User,
} from 'lucide-react';
import { ParentLang, PROGRAM_INFO } from '../data/programData';
import {
  CoachAlertItem,
  formatAlertPayloadFieldLabel,
  formatAlertPayloadFieldValue,
} from '../utils/directCoachAlerts';
import {
  buildCoachParentReplyOptions,
  buildGmailWebHref,
  buildMailtoHref,
} from '../utils/emailLauncher';

interface CoachActionInboxProps {
  lang: ParentLang;
  alerts: CoachAlertItem[];
  redFlagCount: number;
  totalUnreadCount: number;
  loading: boolean;
  lastCheckedAt: string;
  fetchError: string | null;
  onRefresh: () => void;
  onResolveAlert: (alertId: string) => Promise<void>;
}

type InboxFilter = 'unread' | 'red_flags' | 'all';

function normalizeCategoryBadge(alert: CoachAlertItem): {
  label: string;
  tone: 'red' | 'amber' | 'blue' | 'emerald';
} {
  const combined = `${alert.category} ${String(alert.parsedPayload.Submission_Type || '')} ${String(
    alert.parsedPayload.Concern_Category || ''
  )}`.toUpperCase();

  if (combined.includes('ABSENCE')) {
    return { label: 'ABSENCE NOTICE', tone: 'red' };
  }
  if (combined.includes('MEDICAL')) {
    return { label: 'INTAKE MEDICAL FLAG', tone: 'red' };
  }
  if (combined.includes('AKTIVATE') || combined.includes('WAIVER') || combined.includes('FEE')) {
    return { label: 'AKTIVATE/FEE HELP REQUEST', tone: 'red' };
  }
  if (combined.includes('PARENT_CONCERN') || combined.includes('CONCERN')) {
    return { label: 'PARENT CONCERN', tone: 'red' };
  }
  if (combined.includes('COACH_ALERT') || combined.includes('DISMISSAL') || combined.includes('RIDE')) {
    return { label: 'URGENT DISMISSAL / RIDE ALERT', tone: 'red' };
  }
  if (combined.includes('INTAKE')) {
    return {
      label: alert.isRedFlag ? 'INTAKE MEDICAL FLAG' : 'PARENT INTAKE',
      tone: alert.isRedFlag ? 'red' : 'amber',
    };
  }
  if (combined.includes('SLIDE') || combined.includes('SIGNOFF')) {
    return {
      label: alert.isRedFlag ? 'AKTIVATE/FEE HELP REQUEST' : 'SLIDE SIGN-OFF',
      tone: alert.isRedFlag ? 'red' : 'emerald',
    };
  }
  return {
    label: (alert.category || 'COACH ALERT').toUpperCase(),
    tone: alert.isRedFlag ? 'red' : 'blue',
  };
}

function sanitizeTelHref(phone: string): string {
  const cleaned = phone.replace(/[^0-9+]/g, '');
  return cleaned ? `tel:${cleaned}` : '';
}

export const CoachActionInbox: React.FC<CoachActionInboxProps> = ({
  lang,
  alerts,
  redFlagCount,
  totalUnreadCount,
  loading,
  lastCheckedAt,
  fetchError,
  onRefresh,
  onResolveAlert,
}) => {
  const isEs = lang === 'es';
  const [filter, setFilter] = useState<InboxFilter>('unread');
  const [resolvingIds, setResolvingIds] = useState<Set<string>>(() => new Set());

  const filteredAlerts = useMemo(() => {
    if (filter === 'red_flags') {
      return alerts.filter((a) => !a.isReviewed && a.isRedFlag);
    }
    if (filter === 'unread') {
      return alerts.filter((a) => !a.isReviewed);
    }
    return alerts;
  }, [alerts, filter]);

  const handleMarkReviewed = async (alertId: string) => {
    setResolvingIds((prev) => new Set(prev).add(alertId));
    try {
      await onResolveAlert(alertId);
    } finally {
      setResolvingIds((prev) => {
        const next = new Set(prev);
        next.delete(alertId);
        return next;
      });
    }
  };

  return (
    <div className="no-print print:hidden space-y-5">
      {/* HEADER BANNER */}
      <section className="rounded-3xl bg-gradient-to-r from-[#0B2351] via-[#172554] to-[#0f172a] border-2 border-[#F59E0B] text-white p-5 sm:p-6 shadow-sm space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className="w-12 h-14 rounded-2xl bg-white border-2 border-amber-400 p-1 shadow-xs shrink-0 flex items-center justify-center relative">
              <img
                src={PROGRAM_INFO.mascotLogoUrl}
                alt="Monte Vista Blue Devils mascot"
                className="w-full h-full object-contain"
              />
              {redFlagCount > 0 && (
                <span
                  aria-hidden="true"
                  className="absolute -top-2 -right-2 px-1.5 py-0.5 rounded-full bg-red-600 text-white text-[10px] font-black shadow ring-2 ring-white animate-pulse"
                >
                  🚩 {redFlagCount}
                </span>
              )}
            </div>

            <div className="space-y-1">
              <div className="inline-flex flex-wrap items-center gap-2 text-[11px] font-black uppercase tracking-wider text-amber-300">
                <Inbox className="w-3.5 h-3.5" aria-hidden="true" />
                <span>
                  {isEs
                    ? 'Bandeja Directa de Entrenadores · Salón C105 (Sin Intermediarios)'
                    : 'Direct Coach Action Inbox · Room C105 (Zero Middleman)'}
                </span>
              </div>
              <h2 className="font-athletic text-xl sm:text-2xl font-black text-white leading-tight">
                {isEs
                  ? '🚩 Bandeja de Alertas, Ausencias e Inquietudes de Padres'
                  : '🚩 Red-Flag Alerts, Absences & Parent Submissions'}
              </h2>
              <p className="text-xs sm:text-sm text-blue-100 max-w-2xl">
                {isEs
                  ? 'Sincronizado en vivo cada 90 segundos con el Google Sheet oficial. Las alertas críticas (🚩 RED_FLAG) aparecen siempre primero con todos los datos enviados.'
                  : 'Auto-polls every 90 seconds from the live Google Sheet. Urgent 🚩 RED_FLAG items pin to the top with complete submitted details and 1-tap call/reply.'}
              </p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={onRefresh}
              disabled={loading}
              className="inline-flex items-center justify-center gap-2 min-h-[46px] px-4 py-2.5 rounded-2xl bg-[#F59E0B] hover:bg-[#FBBF24] disabled:bg-amber-300 text-slate-950 font-black text-xs sm:text-sm shadow-sm transition-colors cursor-pointer"
            >
              <RefreshCw
                className={`w-4 h-4 shrink-0 ${loading ? 'animate-spin' : ''}`}
                aria-hidden="true"
              />
              <span>
                {loading
                  ? isEs
                    ? 'Revisando...'
                    : 'Checking...'
                  : isEs
                    ? '🔄 Revisar Nuevos Envíos'
                    : '🔄 Check New Submissions'}
              </span>
            </button>
          </div>
        </div>

        {/* LIVE SUMMARY STRIP + FILTER PILLS */}
        <div className="pt-3 border-t border-white/15 flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setFilter('unread')}
              className={`min-h-[40px] px-3.5 py-1.5 rounded-xl text-xs font-black border-2 transition-colors cursor-pointer ${
                filter === 'unread'
                  ? 'bg-white text-[#172554] border-amber-400 shadow-xs'
                  : 'bg-white/10 text-blue-100 border-white/20 hover:bg-white/20'
              }`}
            >
              {isEs
                ? `Sin Leer / Pendientes (${totalUnreadCount})`
                : `Unread / Needs Attention (${totalUnreadCount})`}
            </button>

            <button
              type="button"
              onClick={() => setFilter('red_flags')}
              className={`min-h-[40px] px-3.5 py-1.5 rounded-xl text-xs font-black border-2 transition-colors cursor-pointer inline-flex items-center gap-1.5 ${
                filter === 'red_flags'
                  ? 'bg-red-600 text-white border-red-300 shadow-xs'
                  : 'bg-red-600/25 text-red-100 border-red-400/50 hover:bg-red-600/40'
              }`}
            >
              <span>
                {isEs
                  ? `Solo Banderas Rojas 🚩 (${redFlagCount})`
                  : `Red Flags Only 🚩 (${redFlagCount})`}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setFilter('all')}
              className={`min-h-[40px] px-3.5 py-1.5 rounded-xl text-xs font-black border-2 transition-colors cursor-pointer ${
                filter === 'all'
                  ? 'bg-white text-[#172554] border-amber-400 shadow-xs'
                  : 'bg-white/10 text-blue-100 border-white/20 hover:bg-white/20'
              }`}
            >
              {isEs ? `Todos los Envíos (${alerts.length})` : `All Submissions (${alerts.length})`}
            </button>
          </div>

          <div className="text-[11px] font-bold text-blue-200 inline-flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5 text-amber-300 shrink-0" aria-hidden="true" />
            <span>
              {isEs ? 'Última revisión:' : 'Last checked:'} {lastCheckedAt || '—'}
            </span>
          </div>
        </div>
      </section>

      {fetchError && (
        <div className="rounded-2xl bg-amber-50 border-2 border-amber-400 px-4 py-3 text-xs sm:text-sm font-bold text-amber-950 flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0" aria-hidden="true" />
          <span>
            {isEs
              ? `No se pudo sincronizar en este intento (${fetchError}). Toca "Revisar Nuevos Envíos" para reintentar.`
              : `Could not refresh live alerts (${fetchError}). Tap "Check New Submissions" to retry.`}
          </span>
        </div>
      )}

      {/* EMPTY STATE */}
      {filteredAlerts.length === 0 ? (
        <section className="rounded-2xl bg-white border-2 border-emerald-200 p-8 text-center space-y-2 shadow-xs">
          <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto" aria-hidden="true" />
          <h3 className="font-athletic text-lg font-black text-[#172554]">
            {filter === 'red_flags'
              ? isEs
                ? '¡Sin Banderas Rojas Pendientes!'
                : 'Zero Unread Red Flags!'
              : filter === 'unread'
                ? isEs
                  ? '¡Todo al Día en Salón C105!'
                  : 'All Caught Up in Room C105!'
                : isEs
                  ? 'Aún no hay envíos registrados en el historial.'
                  : 'No submissions recorded in the live alert sheet yet.'}
          </h3>
          <p className="text-xs sm:text-sm text-slate-600 max-w-md mx-auto">
            {isEs
              ? 'Cuando una familia reporte una ausencia, inquietud, firma de diapositivas o ficha médica, aparecerá aquí al instante.'
              : 'Whenever a parent submits an absence notice, concern, slide sign-off, or intake form, it appears here immediately.'}
          </p>
        </section>
      ) : (
        <div className="space-y-4">
          {filteredAlerts.map((alert) => {
            const badge = normalizeCategoryBadge(alert);
            const isBusy = resolvingIds.has(alert.alertId);
            const telHref = sanitizeTelHref(alert.phone);
            const isPrivateToGreen =
              alert.parsedPayload.Private_Coach_Green_Only === true ||
              String(alert.parsedPayload.Private_Coach_Green_Only || '').toLowerCase() === 'true';

            const replyEmailOpts = alert.email
              ? buildCoachParentReplyOptions({
                  parentEmail: alert.email,
                  studentName: alert.studentName || 'Blue Devils',
                  parentName: alert.parentSender,
                  trackingId: alert.alertId,
                  privateOnly: isPrivateToGreen,
                  lang,
                })
              : null;
            const mailtoHref = replyEmailOpts ? buildMailtoHref(replyEmailOpts) : '';
            const gmailReplyHref = replyEmailOpts ? buildGmailWebHref(replyEmailOpts) : '';

            const payloadEntries = Object.entries(alert.parsedPayload)
              .map(([k, v]) => ({
                key: k,
                label: formatAlertPayloadFieldLabel(k),
                value: formatAlertPayloadFieldValue(v),
              }))
              .filter((entry) => entry.value.length > 0);

            const cardBorderClass = alert.isReviewed
              ? 'border-slate-200 border-l-4 border-l-emerald-500 bg-slate-50/70'
              : alert.isRedFlag
                ? 'border-red-300 border-l-8 border-l-red-600 bg-white shadow-md'
                : 'border-blue-200 border-l-4 border-l-[#172554] bg-white shadow-xs';

            return (
              <article
                key={alert.alertId}
                className={`rounded-2xl border-2 overflow-hidden transition-all ${cardBorderClass}`}
              >
                {/* CARD HEADER */}
                <div
                  className={`px-4 py-3.5 sm:px-5 flex flex-col lg:flex-row lg:items-center justify-between gap-3 border-b ${
                    alert.isReviewed
                      ? 'bg-slate-100/80 border-slate-200'
                      : alert.isRedFlag
                        ? 'bg-red-50/80 border-red-200'
                        : 'bg-blue-50/60 border-blue-100'
                  }`}
                >
                  <div className="space-y-1.5 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className="inline-flex items-center justify-center w-6 h-6 rounded-lg bg-[#172554] text-sm shrink-0"
                        title="Monte Vista Blue Devils"
                        aria-hidden="true"
                      >
                        😈
                      </span>

                      {!alert.isReviewed && alert.isRedFlag && (
                        <span className="inline-flex items-center gap-1 rounded-md bg-red-600 text-white px-2.5 py-0.5 text-[11px] font-black uppercase tracking-wider shadow-2xs">
                          <Flag className="w-3 h-3 shrink-0" aria-hidden="true" />
                          {isEs ? '🚩 REQUIERE ATENCIÓN' : '🚩 REQUIRES ATTENTION'}
                        </span>
                      )}

                      <span
                        className={`rounded-md px-2.5 py-0.5 text-[11px] font-black uppercase tracking-wider ${
                          badge.tone === 'red'
                            ? 'bg-red-100 text-red-900 border border-red-300'
                            : badge.tone === 'amber'
                              ? 'bg-amber-100 text-amber-950 border border-amber-300'
                              : badge.tone === 'emerald'
                                ? 'bg-emerald-100 text-emerald-950 border border-emerald-300'
                                : 'bg-blue-100 text-[#172554] border border-blue-300'
                        }`}
                      >
                        {badge.label}
                      </span>

                      {isPrivateToGreen && (
                        <span className="inline-flex items-center gap-1 rounded-md bg-slate-900 text-amber-300 px-2 py-0.5 text-[10px] font-black uppercase">
                          <ShieldAlert className="w-3 h-3 shrink-0" aria-hidden="true" />
                          {isEs ? 'Privado: Solo Coach Green' : 'Private: Coach Green Only'}
                        </span>
                      )}

                      {alert.isReviewed && (
                        <span className="inline-flex items-center gap-1 rounded-md bg-emerald-100 text-emerald-900 border border-emerald-300 px-2 py-0.5 text-[10px] font-black uppercase">
                          <Check className="w-3 h-3" aria-hidden="true" />
                          {isEs ? 'Revisado' : 'Reviewed'}
                        </span>
                      )}

                      <span className="font-mono text-[11px] font-bold text-slate-500">
                        {alert.alertId}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                      <h3 className="font-athletic text-lg sm:text-xl font-black text-[#172554]">
                        {alert.studentName || (isEs ? 'General / Programa' : 'General / Program')}
                      </h3>
                      {alert.parentSender && (
                        <span className="inline-flex items-center gap-1 text-xs sm:text-sm font-bold text-slate-700">
                          <User className="w-3.5 h-3.5 text-slate-500 shrink-0" aria-hidden="true" />
                          <span>{alert.parentSender}</span>
                        </span>
                      )}
                      {alert.timestampMst && (
                        <span className="text-xs font-semibold text-slate-500">
                          · {alert.timestampMst} MST
                        </span>
                      )}
                    </div>
                  </div>

                  {/* 1-CLICK MARK REVIEWED / CLEAR RED FLAG */}
                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    {!alert.isReviewed && (
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => handleMarkReviewed(alert.alertId)}
                        className={`inline-flex items-center justify-center gap-1.5 min-h-[42px] px-4 py-2 rounded-xl font-black text-xs shadow-xs transition-colors cursor-pointer disabled:opacity-60 ${
                          alert.isRedFlag
                            ? 'bg-red-700 hover:bg-red-800 text-white'
                            : 'bg-emerald-700 hover:bg-emerald-800 text-white'
                        }`}
                      >
                        <Check className="w-4 h-4 shrink-0" aria-hidden="true" />
                        <span>
                          {isBusy
                            ? isEs
                              ? 'Guardando...'
                              : 'Clearing...'
                            : isEs
                              ? '✓ Marcar Revisado / Quitar Bandera'
                              : '✓ Mark Reviewed / Clear Red Flag'}
                        </span>
                      </button>
                    )}
                  </div>
                </div>

                {/* BODY: CONTACT BAR + MESSAGE SUMMARY + COMPLETE PARSED JSON TABLE */}
                <div className="p-4 sm:p-5 space-y-4">
                  {/* 1-Tap Contact Links */}
                  {(alert.phone || alert.email) && (
                    <div className="flex flex-wrap items-center gap-2">
                      {telHref && (
                        <a
                          href={telHref}
                          className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-1.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 border border-emerald-300 text-emerald-950 font-black text-xs transition-colors"
                        >
                          <Phone className="w-3.5 h-3.5 text-emerald-700 shrink-0" aria-hidden="true" />
                          <span>{alert.phone}</span>
                        </a>
                      )}
                      {mailtoHref && (
                        <>
                          <a
                            href={mailtoHref}
                            target="_top"
                            className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-1.5 rounded-xl bg-[#172554] hover:bg-[#1e3a8a] text-white font-black text-xs transition-colors"
                          >
                            <Mail className="w-3.5 h-3.5 text-amber-300 shrink-0" aria-hidden="true" />
                            <span>
                              {isEs ? '↩️ Responder por Correo:' : '↩️ Reply via Email:'}{' '}
                              {alert.email}
                            </span>
                          </a>
                          <a
                            href={gmailReplyHref}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 min-h-[40px] px-3 py-1.5 rounded-xl bg-blue-50 hover:bg-blue-100 border border-blue-300 text-[#172554] font-black text-xs transition-colors"
                          >
                            <span>Gmail Web</span>
                            <ExternalLink className="w-3 h-3 shrink-0" aria-hidden="true" />
                          </a>
                        </>
                      )}
                    </div>
                  )}

                  {/* Summary / Message Box */}
                  {alert.summary && (
                    <div
                      className={`rounded-xl border px-4 py-3 text-sm font-semibold leading-relaxed whitespace-pre-wrap ${
                        alert.isRedFlag && !alert.isReviewed
                          ? 'bg-red-50/70 border-red-200 text-red-950'
                          : 'bg-slate-50 border-slate-200 text-slate-900'
                      }`}
                    >
                      {alert.summary}
                    </div>
                  )}

                  {/* COMPLETE SUBMITTED FIELDS TABLE (IMMEDIATELY VISIBLE, ZERO EXTRA CLICKS) */}
                  {payloadEntries.length > 0 && (
                    <div className="rounded-xl border border-slate-200 overflow-hidden">
                      <div className="bg-slate-100 px-3.5 py-2 border-b border-slate-200 text-[11px] font-black uppercase tracking-wider text-[#172554]">
                        {isEs
                          ? 'Detalles Completos del Formulario Enviado'
                          : 'Complete Submitted Details (All Fields)'}
                      </div>
                      <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse text-xs">
                          <tbody className="divide-y divide-slate-200">
                            {payloadEntries.map((entry) => (
                              <tr key={entry.key} className="hover:bg-slate-50/80">
                                <th
                                  scope="row"
                                  className="w-1/3 sm:w-56 px-3.5 py-2 bg-slate-50 font-extrabold text-slate-700 align-top"
                                >
                                  {entry.label}
                                </th>
                                <td className="px-3.5 py-2 font-semibold text-slate-900 break-words whitespace-pre-wrap align-top">
                                  {entry.value}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
