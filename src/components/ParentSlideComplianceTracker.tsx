import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Check,
  CheckCircle2,
  CheckSquare,
  ChevronDown,
  ChevronUp,
  Clock,
  Link2,
  Printer,
  RefreshCw,
  Search,
  Settings,
  Square,
} from 'lucide-react';
import { ParentLang } from '../data/programData';
import { getTierDisplayLabel } from '../data/parentPresentationData';
import { TradingCardSlot } from '../data/tradingCardsData';
import {
  fetchParentAcksFromWebhook,
  getParentAckWebhookUrl,
  loadLocalParentAckRecords,
  loadManualCoachOverrides,
  ManualParentAckEntry,
  ParentAckRecord,
  printMissingParentsFollowUpList,
  setParentAckWebhookUrl,
  toggleManualCoachOverride,
} from '../utils/parentAckSync';

interface ParentSlideComplianceTrackerProps {
  lang: ParentLang;
  students: TradingCardSlot[];
}

type TrackerFilter = 'all' | 'pending' | 'signed';

interface StudentComplianceRow {
  student: TradingCardSlot;
  isSigned: boolean;
  record?: ParentAckRecord;
  manualOverride?: ManualParentAckEntry;
}

export const ParentSlideComplianceTracker: React.FC<ParentSlideComplianceTrackerProps> = ({
  lang,
  students,
}) => {
  const isEs = lang === 'es';

  const [isOpen, setIsOpen] = useState<boolean>(true);
  const [filter, setFilter] = useState<TrackerFilter>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const [localRecords, setLocalRecords] = useState<ParentAckRecord[]>(() =>
    loadLocalParentAckRecords()
  );
  const [remoteRecords, setRemoteRecords] = useState<ParentAckRecord[]>([]);
  const [manualOverrides, setManualOverrides] = useState<Record<string, ManualParentAckEntry>>(() =>
    loadManualCoachOverrides()
  );

  // Google Sheet Live Sync URL config
  const [webhookInput, setWebhookInput] = useState<string>(() => getParentAckWebhookUrl());
  const [webhookMessage, setWebhookMessage] = useState<{
    tone: 'ok' | 'error' | 'info';
    text: string;
  } | null>(null);
  const [syncing, setSyncing] = useState<boolean>(false);
  const [showWebhookConfig, setShowWebhookConfig] = useState<boolean>(false);

  const syncFromWebhook = useCallback(async () => {
    setLocalRecords(loadLocalParentAckRecords());
    setManualOverrides(loadManualCoachOverrides());

    const activeUrl = getParentAckWebhookUrl();
    if (!activeUrl) {
      setRemoteRecords([]);
      return;
    }

    setSyncing(true);
    try {
      const res = await fetchParentAcksFromWebhook();
      if (res.ok) {
        setRemoteRecords(res.records);
        setWebhookMessage({
          tone: 'ok',
          text: isEs
            ? `Sincronizado con Google Sheets (${res.records.length} registros encontrados).`
            : `Synced with Google Sheet (${res.records.length} remote sign-offs loaded).`,
        });
      } else if (res.configured) {
        setWebhookMessage({
          tone: 'error',
          text: isEs
            ? `No se pudo leer la hoja (${res.error || 'Error de red'}). Mostrando registros locales y manuales.`
            : `Could not fetch Google Sheet (${res.error || 'Network error'}). Showing local & manual records.`,
        });
      }
    } finally {
      setSyncing(false);
    }
  }, [isEs]);

  useEffect(() => {
    void syncFromWebhook();
  }, [syncFromWebhook]);

  const handleSaveWebhookUrl = (e: React.FormEvent) => {
    e.preventDefault();
    const res = setParentAckWebhookUrl(webhookInput);
    if (!res.ok) {
      setWebhookMessage({
        tone: 'error',
        text: isEs
          ? 'Ingresa una URL HTTPS válida (https://script.google.com/macros/s/...).'
          : 'Enter a valid HTTPS URL (e.g., https://script.google.com/macros/s/.../exec).',
      });
      return;
    }
    if (res.cleared) {
      setRemoteRecords([]);
      setWebhookMessage({
        tone: 'info',
        text: isEs
          ? 'URL de Google Sheets eliminada. Seguimiento guardado localmente en este navegador.'
          : 'Google Sheet URL cleared. Tracking remains saved locally in this browser.',
      });
      return;
    }
    setWebhookMessage({
      tone: 'ok',
      text: isEs ? 'URL guardada. Sincronizando registros...' : 'Sync URL saved. Fetching live records...',
    });
    void syncFromWebhook();
  };

  // Match all 29 authoritative Boys students against remote sheet rows, local submissions, and Coach manual check-offs
  const complianceRows = useMemo<StudentComplianceRow[]>(() => {
    const recordByCode = new Map<string, ParentAckRecord>();
    const recordByName = new Map<string, ParentAckRecord>();

    // Remote rows first, then local browser submissions (so newest local submission immediately shows)
    const combined = [...remoteRecords, ...localRecords];
    for (const rec of combined) {
      if (rec.studentCardCode) {
        recordByCode.set(rec.studentCardCode.toUpperCase(), rec);
      }
      const normName = rec.studentName.trim().toLowerCase();
      if (normName) {
        recordByName.set(normName, rec);
      }
    }

    return students.map((student) => {
      const matchedRecord =
        recordByCode.get(student.cardCode.toUpperCase()) ||
        recordByName.get(student.displayName.trim().toLowerCase());
      const manual = manualOverrides[student.cardCode];
      const isSigned = Boolean(matchedRecord || manual?.checked);
      return {
        student,
        isSigned,
        record: matchedRecord,
        manualOverride: manual,
      };
    });
  }, [students, remoteRecords, localRecords, manualOverrides]);

  const signedCount = useMemo(
    () => complianceRows.filter((r) => r.isSigned).length,
    [complianceRows]
  );
  const pendingRows = useMemo(
    () => complianceRows.filter((r) => !r.isSigned),
    [complianceRows]
  );

  const filteredRows = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return complianceRows.filter((row) => {
      if (filter === 'pending' && row.isSigned) return false;
      if (filter === 'signed' && !row.isSigned) return false;
      if (!q) return true;
      return (
        row.student.displayName.toLowerCase().includes(q) ||
        (row.record?.parentName || '').toLowerCase().includes(q) ||
        (row.record?.parentEmail || '').toLowerCase().includes(q)
      );
    });
  }, [complianceRows, filter, searchQuery]);

  const handleToggleManual = (student: TradingCardSlot, currentlyManual: boolean) => {
    const updated = toggleManualCoachOverride(
      student.cardCode,
      student.displayName,
      !currentlyManual
    );
    setManualOverrides(updated);
  };

  const handlePrintMissingList = () => {
    printMissingParentsFollowUpList(
      pendingRows.map((row) => ({
        studentName: row.student.displayName,
        grade: row.student.grade || '—',
        tierLabel: getTierDisplayLabel(row.student.tier, 'en'),
        role: row.student.role,
      })),
      signedCount,
      complianceRows.length
    );
  };

  const pct = complianceRows.length > 0 ? Math.round((signedCount / complianceRows.length) * 100) : 0;

  return (
    <section className="print:hidden rounded-3xl bg-white border-2 border-slate-200 shadow-sm overflow-hidden">
      {/* Collapsible Header */}
      <div className="bg-slate-50 border-b border-slate-200 px-5 py-4 sm:px-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => setIsOpen((v) => !v)}
          className="flex items-start gap-3 text-left min-w-0 flex-1 cursor-pointer"
        >
          <CheckCircle2 className="w-6 h-6 text-emerald-700 shrink-0 mt-0.5" aria-hidden="true" />
          <div className="min-w-0">
            <h3 className="font-athletic text-lg sm:text-xl font-black text-[#0B2351]">
              {isEs
                ? `Control de Firma de Presentación para Padres (${complianceRows.length} Alumnos)`
                : `Parent Presentation Compliance Tracker (${complianceRows.length} Students)`}
            </h3>
            <p className="text-xs sm:text-sm font-semibold text-slate-600 mt-0.5 tabular-nums">
              <span className="font-black text-emerald-700">
                {signedCount} {isEs ? 'Firmados y Verificados' : 'Signed & Verified'}
              </span>{' '}
              ·{' '}
              <span className="font-black text-amber-700">
                {pendingRows.length} {isEs ? 'Pendientes' : 'Pending'}
              </span>{' '}
              · {pct}% {isEs ? 'completo' : 'complete'}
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
            onClick={() => setShowWebhookConfig((v) => !v)}
            className="inline-flex items-center gap-1.5 min-h-[40px] px-3 py-2 rounded-xl bg-white hover:bg-slate-100 border border-slate-300 text-xs font-extrabold text-[#0B2351] cursor-pointer whitespace-nowrap"
          >
            <Settings className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>
              {isEs ? 'Conectar URL Google Sheet' : 'Connect Google Sheet Live Sync URL'}
            </span>
          </button>

          <button
            type="button"
            onClick={handlePrintMissingList}
            className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-2 rounded-xl bg-[#0B2351] hover:bg-[#1D4ED8] text-white text-xs font-extrabold cursor-pointer whitespace-nowrap"
          >
            <Printer className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>
              {isEs ? 'Imprimir Lista de Pendientes' : 'Print Missing-Parent Follow-Up List'}
            </span>
          </button>
        </div>
      </div>

      {isOpen && (
        <div className="p-5 sm:p-6 space-y-4">
          {/* Progress Bar */}
          <div className="h-2.5 w-full rounded-full bg-slate-100 overflow-hidden">
            <div
              className="h-full rounded-full bg-emerald-600 transition-all duration-300"
              style={{ width: `${pct}%` }}
            />
          </div>

          {/* Collapsible Google Sheet Webhook Sync Config */}
          {showWebhookConfig && (
            <form
              onSubmit={handleSaveWebhookUrl}
              className="rounded-2xl bg-slate-50 border border-slate-200 p-4 space-y-3"
            >
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor="mv-ack-webhook-input"
                  className="text-xs font-black text-[#0B2351] flex items-center gap-1.5"
                >
                  <Link2 className="w-4 h-4 text-[#1D4ED8]" aria-hidden="true" />
                  <span>
                    {isEs
                      ? 'URL de Aplicación Web de Google Sheets / Apps Script (mv_ack_webhook_url)'
                      : 'Google Sheet / Apps Script Web App URL (saved in localStorage)'}
                  </span>
                </label>
                {getParentAckWebhookUrl() && (
                  <button
                    type="button"
                    onClick={() => void syncFromWebhook()}
                    disabled={syncing}
                    className="inline-flex items-center gap-1 text-xs font-extrabold text-[#1D4ED8] hover:underline cursor-pointer"
                  >
                    <RefreshCw
                      className={`w-3.5 h-3.5 ${syncing ? 'animate-spin' : ''}`}
                      aria-hidden="true"
                    />
                    <span>{isEs ? 'Actualizar Ahora' : 'Refresh Live Rows'}</span>
                  </button>
                )}
              </div>

              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  id="mv-ack-webhook-input"
                  type="url"
                  value={webhookInput}
                  onChange={(e) => setWebhookInput(e.target.value)}
                  placeholder="https://script.google.com/macros/s/.../exec"
                  className="flex-1 min-h-[42px] rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-mono text-slate-900 focus:border-[#1D4ED8] focus:outline-none"
                />
                <button
                  type="submit"
                  className="min-h-[42px] px-4 py-2 rounded-xl bg-[#0B2351] hover:bg-[#1D4ED8] text-white text-xs font-black cursor-pointer whitespace-nowrap"
                >
                  {isEs ? 'Guardar y Sincronizar' : 'Save & Sync'}
                </button>
              </div>

              {webhookMessage && (
                <p
                  className={`text-xs font-bold ${
                    webhookMessage.tone === 'error'
                      ? 'text-red-700'
                      : webhookMessage.tone === 'ok'
                        ? 'text-emerald-700'
                        : 'text-slate-600'
                  }`}
                >
                  {webhookMessage.text}
                </p>
              )}
            </form>
          )}

          {/* Filter & Search Toolbar */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-xl w-fit">
              {(
                [
                  {
                    id: 'all' as const,
                    label: isEs
                      ? `Todos (${complianceRows.length})`
                      : `All (${complianceRows.length})`,
                  },
                  {
                    id: 'pending' as const,
                    label: isEs
                      ? `Pendientes (${pendingRows.length})`
                      : `Pending (${pendingRows.length})`,
                  },
                  {
                    id: 'signed' as const,
                    label: isEs ? `Firmados (${signedCount})` : `Signed (${signedCount})`,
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

            <div className="relative sm:w-64">
              <Search
                className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={isEs ? 'Buscar alumno o padre...' : 'Filter student or parent...'}
                className="w-full min-h-[40px] pl-9 pr-3 py-1.5 rounded-xl border border-slate-300 bg-white text-xs font-semibold text-slate-900 focus:border-[#1D4ED8] focus:outline-none"
              />
            </div>
          </div>

          {/* 29-Student Compliance Table */}
          <div className="overflow-x-auto rounded-2xl border border-slate-200">
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 font-extrabold">
                  <th className="px-3.5 py-2.5">{isEs ? 'Estudiante' : 'Student-Athlete'}</th>
                  <th className="px-3 py-2.5">{isEs ? 'Estado' : 'Status'}</th>
                  <th className="px-3 py-2.5">
                    {isEs ? 'Padre / Contacto y Aktivate' : 'Parent Contact & Aktivate Status'}
                  </th>
                  <th className="px-3 py-2.5">
                    {isEs ? 'Fecha / Verificación' : 'Timestamp / Code'}
                  </th>
                  <th className="px-3 py-2.5 text-right">
                    {isEs ? 'Junta Presencial / Papel' : 'In-Person / Paper Check'}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 bg-white">
                {filteredRows.map(({ student, isSigned, record, manualOverride }) => (
                  <tr key={student.cardCode} className="hover:bg-slate-50/70">
                    <td className="px-3.5 py-2.5">
                      <div className="font-black text-[#0B2351] text-sm">{student.displayName}</div>
                      <div className="text-[11px] font-semibold text-slate-500">
                        {student.grade || '—'} · {getTierDisplayLabel(student.tier, lang)} ({student.role})
                      </div>
                    </td>

                    <td className="px-3 py-2.5 whitespace-nowrap">
                      {isSigned ? (
                        <span className="inline-flex items-center gap-1 font-extrabold text-emerald-700">
                          <Check className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                          <span>{isEs ? 'Firmado y Verificado' : 'Signed & Verified'}</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 font-bold text-amber-700">
                          <Clock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                          <span>{isEs ? 'Pendiente' : 'Pending'}</span>
                        </span>
                      )}
                    </td>

                    <td className="px-3 py-2.5">
                      {record ? (
                        <div className="space-y-0.5">
                          <div className="font-bold text-slate-900">
                            {record.parentName}
                            {record.relationship ? ` (${record.relationship})` : ''}
                          </div>
                          <div className="text-[11px] text-slate-600">
                            {record.parentPhone}
                            {record.parentEmail ? ` · ${record.parentEmail}` : ''}
                          </div>
                          {record.aktivateStatus && (
                            <div className="text-[11px] font-semibold text-[#1D4ED8]">
                              Aktivate: {record.aktivateStatus}
                            </div>
                          )}
                        </div>
                      ) : manualOverride ? (
                        <div className="text-[11px] font-semibold text-emerald-800">
                          {isEs
                            ? 'Verificado por Coach (junta presencial / hoja en papel)'
                            : manualOverride.note}
                        </div>
                      ) : (
                        <span className="text-slate-400">—</span>
                      )}
                    </td>

                    <td className="px-3 py-2.5 whitespace-nowrap">
                      {record ? (
                        <div className="space-y-0.5">
                          <div className="font-mono text-[11px] font-black text-[#0B2351] tabular-nums">
                            {record.verificationCode}
                          </div>
                          <div className="font-mono text-[10px] text-slate-500 tabular-nums">
                            {record.signedTimestampMst || '—'}
                          </div>
                        </div>
                      ) : manualOverride ? (
                        <div className="font-mono text-[10px] text-slate-500 tabular-nums">
                          {manualOverride.updatedAtMst}
                        </div>
                      ) : (
                        <span className="text-slate-400">—</span>
                      )}
                    </td>

                    <td className="px-3 py-2.5 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => handleToggleManual(student, Boolean(manualOverride?.checked))}
                        className={`inline-flex items-center gap-1.5 min-h-[36px] px-2.5 py-1 rounded-lg border text-[11px] font-extrabold transition-colors cursor-pointer ${
                          manualOverride?.checked
                            ? 'bg-emerald-50 border-emerald-400 text-emerald-800 hover:bg-emerald-100'
                            : 'bg-white border-slate-300 text-slate-700 hover:bg-slate-100'
                        }`}
                      >
                        {manualOverride?.checked ? (
                          <CheckSquare className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        ) : (
                          <Square className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        )}
                        <span>
                          {manualOverride?.checked
                            ? isEs
                              ? 'Marcado Presencial'
                              : 'Verified In-Person'
                            : isEs
                              ? 'Marcar Presencial'
                              : 'Mark In-Person'}
                        </span>
                      </button>
                    </td>
                  </tr>
                ))}

                {filteredRows.length === 0 && (
                  <tr>
                    <td colSpan={5} className="px-4 py-6 text-center text-xs font-bold text-slate-500">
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
