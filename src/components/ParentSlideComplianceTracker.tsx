import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  ExternalLink,
  Link2,
  Mail,
  Printer,
  RefreshCw,
  RotateCcw,
  Search,
  Settings,
  UserCheck,
} from 'lucide-react';
import { ParentLang } from '../data/programData';
import { getDivisionDisplayLabel } from '../data/parentPresentationData';
import {
  DEFAULT_PARENT_SIGNOFF_WEBHOOK_URL,
  fetchLiveSignOffChecklist,
  getParentSignOffWebhookUrl,
  LiveChecklistStudentRow,
  printMissingParentsFollowUpList,
  resetParentSignOffWebhookUrl,
  setParentSignOffWebhookUrl,
  submitCoachInPersonOverride,
} from '../utils/parentAckSync';
import {
  buildCoachParentReplyOptions,
  buildGmailWebHref,
  buildMailtoHref,
} from '../utils/emailLauncher';

interface ParentSlideComplianceTrackerProps {
  lang: ParentLang;
}

type TrackerFilter = 'all' | 'pending' | 'signed' | 'oncourt';

export const ParentSlideComplianceTracker: React.FC<ParentSlideComplianceTrackerProps> = ({
  lang,
}) => {
  const isEs = lang === 'es';

  const [isOpen, setIsOpen] = useState<boolean>(true);
  const [filter, setFilter] = useState<TrackerFilter>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const [checklist, setChecklist] = useState<LiveChecklistStudentRow[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [syncStatus, setSyncStatus] = useState<{
    tone: 'ok' | 'warn' | 'info';
    text: string;
  } | null>(null);
  const [overridingStudent, setOverridingStudent] = useState<string | null>(null);

  // Optional Webhook Override Drawer (defaults automatically to DEFAULT_PARENT_SIGNOFF_WEBHOOK_URL)
  const [showWebhookConfig, setShowWebhookConfig] = useState<boolean>(false);
  const [webhookInput, setWebhookInput] = useState<string>(() => getParentSignOffWebhookUrl());

  const loadLiveSheet = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetchLiveSignOffChecklist();
      setChecklist(res.checklist);
      if (res.fromCloud) {
        const signedNow = res.checklist.filter((r) => r.isSigned).length;
        setSyncStatus({
          tone: 'ok',
          text: isEs
            ? `Conectado en vivo a Google Sheets · ${signedNow} de ${res.checklist.length} familias firmadas.`
            : `Live Google Sheet synced · ${signedNow} of ${res.checklist.length} families signed.`,
        });
      } else {
        setSyncStatus({
          tone: 'warn',
          text: isEs
            ? `No se pudo leer la hoja en vivo (${res.error || 'Sin conexión'}). Mostrando registros guardados en este dispositivo.`
            : `Live Sheet temporarily unreachable (${res.error || 'Offline'}). Showing locally saved records.`,
        });
      }
    } finally {
      setLoading(false);
    }
  }, [isEs]);

  useEffect(() => {
    void loadLiveSheet();
  }, [loadLiveSheet]);

  const stats = useMemo(() => {
    const total = checklist.length || 15;
    const signedTotal = checklist.filter((r) => r.isSigned).length;

    const rosterRows = checklist.filter((r) => r.tierKey === 'roster');
    const opsRows = checklist.filter((r) => r.tierKey === 'ops');

    return {
      total,
      signedTotal,
      pendingTotal: checklist.filter((r) => !r.isSigned).length,
      rosterSigned: rosterRows.filter((r) => r.isSigned).length,
      rosterTotal: rosterRows.length || 11,
      opsSigned: opsRows.filter((r) => r.isSigned).length,
      opsTotal: opsRows.length || 4,
      onCourtTotal: rosterRows.length || 11,
    };
  }, [checklist]);

  const filteredRows = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return checklist.filter((row) => {
      if (filter === 'pending' && row.isSigned) return false;
      if (filter === 'signed' && !row.isSigned) return false;
      if (filter === 'oncourt' && row.tierKey === 'ops') return false;
      if (!q) return true;
      return (
        row.studentName.toLowerCase().includes(q) ||
        row.parentGuardian.toLowerCase().includes(q) ||
        row.parentPhone.toLowerCase().includes(q) ||
        row.parentEmail.toLowerCase().includes(q) ||
        row.aktivateStatus.toLowerCase().includes(q)
      );
    });
  }, [checklist, filter, searchQuery]);

  const pendingRows = useMemo(() => checklist.filter((r) => !r.isSigned), [checklist]);

  const handleMarkAttendedInPerson = async (row: LiveChecklistStudentRow) => {
    setOverridingStudent(row.studentName);
    try {
      const res = await submitCoachInPersonOverride({
        studentName: row.studentName,
        grade: row.grade,
        programDivision: String(row.programDivision),
        lang,
      });

      // Optimistically update row immediately
      setChecklist((prev) =>
        prev.map((item) =>
          item.studentName === row.studentName
            ? {
                ...item,
                isSigned: true,
                rawStatus: '✅ SIGNED',
                lastSignedTimestamp: res.record.signedTimestampMst,
                parentGuardian: res.record.parentGuardian,
                parentPhone: res.record.parentPhone,
                parentEmail: res.record.parentEmail,
                aktivateStatus: res.record.aktivateStatus,
                verificationCode: res.record.verificationCode,
              }
            : item
        )
      );

      setSyncStatus({
        tone: res.syncedToSheet ? 'ok' : 'warn',
        text: res.syncedToSheet
          ? isEs
            ? `✅ ${row.studentName} marcado como verificado en persona y guardado permanentemente en Google Sheets.`
            : `✅ ${row.studentName} marked Attended In-Person and saved permanently to Google Sheets.`
          : isEs
            ? `${row.studentName} guardado localmente (la hoja en vivo no respondió: ${res.error || 'Error de red'}).`
            : `${row.studentName} saved locally (Google Sheet sync error: ${res.error || 'Network error'}).`,
      });

      if (res.syncedToSheet) {
        // Re-pull live sheet after a short beat to confirm canonical row state
        window.setTimeout(() => {
          void loadLiveSheet();
        }, 700);
      }
    } finally {
      setOverridingStudent(null);
    }
  };

  const handleSaveWebhook = (e: React.FormEvent) => {
    e.preventDefault();
    const res = setParentSignOffWebhookUrl(webhookInput);
    if (!res.ok) {
      setSyncStatus({
        tone: 'warn',
        text: isEs
          ? 'Ingresa una URL HTTPS válida (https://script.google.com/macros/s/.../exec).'
          : 'Enter a valid HTTPS URL (https://script.google.com/macros/s/.../exec).',
      });
      return;
    }
    setWebhookInput(res.url);
    void loadLiveSheet();
  };

  const handleResetWebhook = () => {
    const def = resetParentSignOffWebhookUrl();
    setWebhookInput(def);
    void loadLiveSheet();
  };

  const handlePrintMissingList = () => {
    printMissingParentsFollowUpList(
      pendingRows.map((row) => ({
        studentName: row.studentName,
        grade: row.grade || '—',
        division: String(row.programDivision),
      })),
      stats.signedTotal,
      stats.total
    );
  };

  const pct = stats.total > 0 ? Math.round((stats.signedTotal / stats.total) * 100) : 0;

  return (
    <section className="print:hidden rounded-3xl bg-white border-2 border-slate-200 shadow-sm overflow-hidden">
      {/* Header Bar */}
      <div className="bg-slate-50 border-b border-slate-200 px-5 py-4 sm:px-6 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => setIsOpen((v) => !v)}
          className="flex items-start gap-3 text-left min-w-0 flex-1 cursor-pointer"
        >
          <CheckCircle2 className="w-6 h-6 text-emerald-700 shrink-0 mt-0.5" aria-hidden="true" />
          <div className="min-w-0">
            <h3 className="font-athletic text-lg sm:text-xl font-black text-[#0B2351]">
              {isEs
                ? `Control en Vivo de Firma de Padres (${stats.total} Alumnos)`
                : `Parent Slide Sign-Off Live Tracker (${stats.total} Students)`}
            </h3>
            <p className="text-xs sm:text-sm font-semibold text-slate-600 mt-0.5 tabular-nums">
              <span className="font-black text-emerald-700">
                {stats.signedTotal} / {stats.total} {isEs ? 'Firmados' : 'Signed'}
              </span>{' '}
              ·{' '}
              <span className="font-black text-amber-700">
                {stats.pendingTotal} {isEs ? 'Pendientes' : 'Pending'}
              </span>{' '}
              · {pct}%
            </p>
          </div>
          <span className="ml-auto p-1 text-slate-500 shrink-0">
            {isOpen ? (
              <ChevronUp className="w-5 h-5" aria-hidden="true" />
            ) : (
              <ChevronDown className="w-5 h-5" aria-hidden="true" />
            )}
          </span>
        </button>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => void loadLiveSheet()}
            disabled={loading}
            className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 disabled:opacity-60 text-white text-xs font-extrabold cursor-pointer whitespace-nowrap"
          >
            <RefreshCw
              className={`w-3.5 h-3.5 shrink-0 ${loading ? 'animate-spin' : ''}`}
              aria-hidden="true"
            />
            <span>{isEs ? 'Actualizar Hoja en Vivo' : 'Refresh Live Sheet Data'}</span>
          </button>

          <button
            type="button"
            onClick={handlePrintMissingList}
            className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-2 rounded-xl bg-[#0B2351] hover:bg-[#1D4ED8] text-white text-xs font-extrabold cursor-pointer whitespace-nowrap"
          >
            <Printer className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>
              {isEs ? 'Imprimir Pendientes' : 'Print Missing-Parent List'}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setShowWebhookConfig((v) => !v)}
            className="inline-flex items-center gap-1.5 min-h-[40px] px-3 py-2 rounded-xl bg-white hover:bg-slate-100 border border-slate-300 text-xs font-extrabold text-[#0B2351] cursor-pointer whitespace-nowrap"
          >
            <Settings className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>{isEs ? 'URL Hoja' : 'Sheet URL'}</span>
          </button>
        </div>
      </div>

      {isOpen && (
        <div className="p-5 sm:p-6 space-y-5">
          {/* 3 Summary KPI Counters */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="rounded-2xl bg-slate-50 border border-slate-200 p-3.5">
              <div className="text-xs font-bold text-slate-500">
                {isEs ? 'Total del Programa' : 'Total Program Signed'}
              </div>
              <div className="font-athletic text-2xl font-black text-[#0B2351] mt-0.5 tabular-nums">
                {stats.signedTotal} / {stats.total}
              </div>
            </div>
            <div className="rounded-2xl bg-slate-50 border border-slate-200 p-3.5">
              <div className="text-xs font-bold text-slate-500">
                {isEs ? 'Plantel Oficial' : 'Official Roster'}
              </div>
              <div className="font-athletic text-2xl font-black text-emerald-700 mt-0.5 tabular-nums">
                {stats.rosterSigned} / {stats.rosterTotal}
              </div>
            </div>
            <div className="rounded-2xl bg-slate-50 border border-slate-200 p-3.5">
              <div className="text-xs font-bold text-slate-500">
                {isEs ? 'Managers / Ops' : 'Team Managers / Ops'}
              </div>
              <div className="font-athletic text-2xl font-black text-slate-800 mt-0.5 tabular-nums">
                {stats.opsSigned} / {stats.opsTotal}
              </div>
            </div>
          </div>

          {/* Progress Bar + Live Sync Status */}
          <div className="space-y-2">
            <div className="h-2.5 w-full rounded-full bg-slate-100 overflow-hidden">
              <div
                className="h-full rounded-full bg-emerald-600 transition-all duration-300"
                style={{ width: `${pct}%` }}
              />
            </div>
            {syncStatus && (
              <p
                className={`text-xs font-bold ${
                  syncStatus.tone === 'ok'
                    ? 'text-emerald-700'
                    : syncStatus.tone === 'warn'
                      ? 'text-amber-700'
                      : 'text-slate-600'
                }`}
              >
                {syncStatus.text}
              </p>
            )}
          </div>

          {/* Optional Custom Webhook Override Panel */}
          {showWebhookConfig && (
            <form
              onSubmit={handleSaveWebhook}
              className="rounded-2xl bg-slate-50 border border-slate-200 p-4 space-y-2.5"
            >
              <label
                htmlFor="mv-parent-signoff-webhook-input"
                className="text-xs font-black text-[#0B2351] flex items-center gap-1.5"
              >
                <Link2 className="w-4 h-4 text-[#1D4ED8]" aria-hidden="true" />
                <span>
                  {isEs
                    ? 'URL de Apps Script para Firma de Padres (preconfigurada por defecto)'
                    : 'Parent Sign-Off Apps Script URL (pre-connected by default)'}
                </span>
              </label>
              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  id="mv-parent-signoff-webhook-input"
                  type="url"
                  value={webhookInput}
                  onChange={(e) => setWebhookInput(e.target.value)}
                  placeholder={DEFAULT_PARENT_SIGNOFF_WEBHOOK_URL}
                  className="flex-1 min-h-[42px] rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-mono text-slate-900 focus:border-[#1D4ED8] focus:outline-none"
                />
                <button
                  type="submit"
                  className="min-h-[42px] px-4 py-2 rounded-xl bg-[#0B2351] hover:bg-[#1D4ED8] text-white text-xs font-black cursor-pointer whitespace-nowrap"
                >
                  {isEs ? 'Guardar y Sincronizar' : 'Save & Sync'}
                </button>
                <button
                  type="button"
                  onClick={handleResetWebhook}
                  className="inline-flex items-center justify-center gap-1 min-h-[42px] px-3 py-2 rounded-xl bg-white hover:bg-slate-100 border border-slate-300 text-slate-700 text-xs font-bold cursor-pointer whitespace-nowrap"
                >
                  <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{isEs ? 'Predeterminada' : 'Reset Default'}</span>
                </button>
              </div>
            </form>
          )}

          {/* Filter Pills + Search */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-1.5 p-1 bg-slate-100 rounded-xl w-fit">
              {(
                [
                  {
                    id: 'all' as const,
                    label: isEs ? `Todos (${stats.total})` : `All ${stats.total}`,
                  },
                  {
                    id: 'pending' as const,
                    label: isEs
                      ? `Solo Pendientes (${stats.pendingTotal})`
                      : `Missing / Pending Only (${stats.pendingTotal})`,
                  },
                  {
                    id: 'signed' as const,
                    label: isEs
                      ? `Solo Firmados (${stats.signedTotal})`
                      : `Signed Only (${stats.signedTotal})`,
                  },
                  {
                    id: 'oncourt' as const,
                    label: isEs
                      ? `${stats.rosterTotal} Plantel Oficial`
                      : `${stats.rosterTotal} Official Roster`,
                  },
                ]
              ).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setFilter(item.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-extrabold transition-colors cursor-pointer whitespace-nowrap ${
                    filter === item.id
                      ? 'bg-white text-[#0B2351] shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>

            <div className="relative lg:w-64">
              <Search
                className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={isEs ? 'Buscar alumno o padre...' : 'Search student or parent...'}
                className="w-full min-h-[40px] pl-9 pr-3 py-1.5 rounded-xl border border-slate-300 bg-white text-xs font-semibold text-slate-900 focus:border-[#1D4ED8] focus:outline-none"
              />
            </div>
          </div>

          {/* Live 17-Student Table */}
          <div className="overflow-x-auto rounded-2xl border border-slate-200">
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 font-extrabold">
                  <th className="px-3.5 py-2.5">{isEs ? 'Estudiante' : 'Student Name'}</th>
                  <th className="px-3.5 py-2.5">{isEs ? 'Estado' : 'Status'}</th>
                  <th className="px-3.5 py-2.5">
                    {isEs ? 'Padre / Teléfono' : 'Parent / Phone'}
                  </th>
                  <th className="px-3.5 py-2.5">
                    {isEs ? 'Estado Aktivate' : 'Aktivate Status'}
                  </th>
                  <th className="px-3.5 py-2.5">
                    {isEs ? 'Fecha / Código' : 'Timestamp / Code'}
                  </th>
                  <th className="px-3.5 py-2.5 text-right">
                    {isEs ? 'Acción del Coach' : 'Coach Override'}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 bg-white">
                {filteredRows.map((row) => {
                  const isUpdating = overridingStudent === row.studentName;
                  return (
                    <tr key={row.studentName} className="hover:bg-slate-50/70">
                      <td className="px-3.5 py-2.5">
                        <div className="font-black text-[#0B2351] text-sm">{row.studentName}</div>
                        <div className="text-[11px] font-semibold text-slate-500">
                          {row.grade || '—'} ·{' '}
                          {getDivisionDisplayLabel(String(row.programDivision), lang)}
                        </div>
                      </td>

                      <td className="px-3.5 py-2.5 whitespace-nowrap">
                        {row.isSigned ? (
                          <span className="inline-flex items-center gap-1 font-black text-emerald-700">
                            <Check className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                            <span>{isEs ? 'FIRMADO' : 'SIGNED'}</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 font-black text-amber-700">
                            <Clock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                            <span>{isEs ? 'PENDIENTE' : 'PENDING'}</span>
                          </span>
                        )}
                      </td>

                      <td className="px-3.5 py-2.5">
                        {row.parentGuardian || row.parentEmail ? (
                          <div className="space-y-1">
                            {row.parentGuardian && (
                              <div className="font-bold text-slate-900">{row.parentGuardian}</div>
                            )}
                            {row.parentPhone && (
                              <div className="text-[11px] text-slate-600 tabular-nums">
                                {row.parentPhone}
                              </div>
                            )}
                            {row.parentEmail && row.parentEmail.includes('@') && (
                              <div className="flex flex-wrap items-center gap-1 pt-0.5">
                                <a
                                  href={buildMailtoHref(
                                    buildCoachParentReplyOptions({
                                      parentEmail: row.parentEmail,
                                      studentName: row.studentName,
                                      parentName: row.parentGuardian,
                                      trackingId: row.verificationCode,
                                      lang,
                                    })
                                  )}
                                  target="_top"
                                  className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-blue-50 hover:bg-[#172554] hover:text-white border border-blue-300 text-[#172554] font-extrabold text-[10.5px] transition-colors"
                                >
                                  <Mail className="w-3 h-3 shrink-0" aria-hidden="true" />
                                  <span>
                                    {isEs ? '↩️ Responder por Correo' : '↩️ Reply via Email'}
                                  </span>
                                </a>
                                <a
                                  href={buildGmailWebHref(
                                    buildCoachParentReplyOptions({
                                      parentEmail: row.parentEmail,
                                      studentName: row.studentName,
                                      parentName: row.parentGuardian,
                                      trackingId: row.verificationCode,
                                      lang,
                                    })
                                  )}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  title={row.parentEmail}
                                  className="inline-flex items-center gap-0.5 px-1.5 py-1 rounded-md bg-white hover:bg-blue-50 border border-slate-300 text-slate-700 font-bold text-[10px] transition-colors"
                                >
                                  <span>Gmail</span>
                                  <ExternalLink className="w-2.5 h-2.5 shrink-0" aria-hidden="true" />
                                </a>
                              </div>
                            )}
                          </div>
                        ) : (
                          <span className="text-slate-400">—</span>
                        )}
                      </td>

                      <td className="px-3.5 py-2.5 max-w-[200px]">
                        {row.aktivateStatus ? (
                          <span className="font-semibold text-slate-700 leading-snug block">
                            {row.aktivateStatus}
                          </span>
                        ) : (
                          <span className="text-slate-400">—</span>
                        )}
                      </td>

                      <td className="px-3.5 py-2.5 whitespace-nowrap">
                        {row.lastSignedTimestamp || row.verificationCode ? (
                          <div className="space-y-0.5">
                            {row.lastSignedTimestamp && (
                              <div className="font-mono text-[10.5px] font-bold text-slate-700 tabular-nums">
                                {row.lastSignedTimestamp}
                              </div>
                            )}
                            {row.verificationCode && (
                              <div className="font-mono text-[10px] font-black text-[#0B2351] tabular-nums">
                                {row.verificationCode}
                              </div>
                            )}
                          </div>
                        ) : (
                          <span className="text-slate-400">—</span>
                        )}
                      </td>

                      <td className="px-3.5 py-2.5 text-right whitespace-nowrap">
                        {row.isSigned ? (
                          <span className="text-[11px] font-bold text-emerald-700">
                            {isEs ? 'Registrado en Hoja' : 'Logged in Sheet'}
                          </span>
                        ) : (
                          <button
                            type="button"
                            disabled={isUpdating}
                            onClick={() => void handleMarkAttendedInPerson(row)}
                            className="inline-flex items-center gap-1.5 min-h-[36px] px-3 py-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-600 hover:text-white border border-emerald-400 text-emerald-900 text-[11px] font-extrabold transition-colors cursor-pointer disabled:opacity-50"
                          >
                            <UserCheck className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                            <span>
                              {isUpdating
                                ? isEs
                                  ? 'Guardando...'
                                  : 'Saving...'
                                : isEs
                                  ? 'Marcar Asistencia Presencial'
                                  : 'Mark Attended In-Person / Override'}
                            </span>
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}

                {!loading && filteredRows.length === 0 && (
                  <tr>
                    <td colSpan={6} className="px-4 py-6 text-center text-xs font-bold text-slate-500">
                      {isEs
                        ? 'No hay alumnos que coincidan con este filtro.'
                        : 'No students match this filter.'}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </section>
  );
};
