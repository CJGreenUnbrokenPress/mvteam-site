import React, { useCallback, useMemo, useState } from 'react';
import {
  ArrowDownUp,
  Award,
  Brain,
  ChevronDown,
  ChevronUp,
  Eye,
  EyeOff,
  Link2,
  Lock,
  MessageSquareQuote,
  RefreshCw,
  RotateCcw,
  Settings,
  ShieldAlert,
  Sparkles,
  Unlock,
} from 'lucide-react';
import { ParentLang } from '../data/programData';
import { COACH_VAULT_PIN, SURVEY_ROUND_OPTIONS } from '../data/cohesionSurveyData';
import {
  buildCohesionVaultViewModel,
  CohesionVaultRawData,
  DEFAULT_COHESION_SURVEY_WEBHOOK_URL,
  fetchCohesionVaultAnalytics,
  getActiveSurveyRound,
  getCohesionWebhookUrl,
  PlayerCohesionMetrics,
  resetCohesionWebhookUrl,
  setActiveSurveyRound,
  setCohesionWebhookUrl,
} from '../utils/cohesionSurveySync';

interface CoachCohesionVaultProps {
  lang: ParentLang;
}

type SortKey =
  | 'name'
  | 'attitude'
  | 'teamwork'
  | 'execution'
  | 'overall'
  | 'captainVotes'
  | 'avgOrder';

function formatAvg(val: number | null): string {
  return val === null ? '—' : val.toFixed(2);
}

function getScorePillClass(val: number | null): string {
  if (val === null) return 'bg-slate-100 text-slate-400 border-slate-200';
  if (val >= 4.0) return 'bg-emerald-50 text-emerald-900 border-emerald-300';
  if (val >= 3.25) return 'bg-blue-50 text-[#172554] border-blue-200';
  return 'bg-amber-50 text-amber-950 border-amber-300';
}

export const CoachCohesionVault: React.FC<CoachCohesionVaultProps> = ({ lang }) => {
  const isEs = lang === 'es';

  // STRICT PRIVACY: Locked by default. Never fetches or renders cohesion analytics until PIN `C105` unlocks.
  const [unlocked, setUnlocked] = useState(false);
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState('');
  const [verifiedPin, setVerifiedPin] = useState('');

  const [loading, setLoading] = useState(false);
  const [rawData, setRawData] = useState<CohesionVaultRawData | null>(null);
  const [syncError, setSyncError] = useState('');

  // Active round pushed to student survey devices on this browser + view filter
  const [activeRound, setActiveRoundState] = useState<string>(() => getActiveSurveyRound());
  const [roundFilter, setRoundFilter] = useState<string>('ALL');

  // Table sort & expanded peer feedforward rows
  const [sortKey, setSortKey] = useState<SortKey>('overall');
  const [sortDesc, setSortDesc] = useState<boolean>(true);
  const [expandedPlayers, setExpandedPlayers] = useState<Set<string>>(() => new Set());

  // Optional webhook config drawer
  const [showUrlConfig, setShowUrlConfig] = useState(false);
  const [urlInput, setUrlInput] = useState(() => getCohesionWebhookUrl());

  const loadVaultData = useCallback(
    async (pinToUse: string) => {
      setLoading(true);
      setSyncError('');
      try {
        const res = await fetchCohesionVaultAnalytics(pinToUse);
        if (!res.ok) {
          setSyncError(
            res.error ||
              (isEs
                ? 'No se pudo conectar con la Bóveda de Google Sheets.'
                : 'Could not reach the Cohesion Vault Google Sheet.')
          );
        }
        setRawData(res);
      } finally {
        setLoading(false);
      }
    },
    [isEs]
  );

  const handleUnlockSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = pinInput.trim().toUpperCase();
    if (cleaned !== COACH_VAULT_PIN) {
      setPinError(
        isEs
          ? 'PIN de Entrenador incorrecto. Acceso restringido a los Entrenadores Green y Nair (Salón C105).'
          : 'Incorrect Coach PIN. Access restricted to Coaches Green & Nair (Room C105).'
      );
      return;
    }
    setPinError('');
    setPinInput('');
    setVerifiedPin(cleaned);
    setUnlocked(true);
    void loadVaultData(cleaned);
  };

  const handleLockVault = () => {
    // Wipe all sensitive cohesion data from memory immediately upon lock
    setUnlocked(false);
    setVerifiedPin('');
    setRawData(null);
    setSyncError('');
    setExpandedPlayers(new Set());
  };

  const handleActiveRoundChange = (nextRound: string) => {
    const saved = setActiveSurveyRound(nextRound);
    setActiveRoundState(saved);
  };

  const handleSaveWebhookUrl = (e: React.FormEvent) => {
    e.preventDefault();
    const saved = setCohesionWebhookUrl(urlInput);
    setUrlInput(saved);
    setShowUrlConfig(false);
    if (unlocked && verifiedPin) {
      void loadVaultData(verifiedPin);
    }
  };

  const handleResetWebhookUrl = () => {
    const def = resetCohesionWebhookUrl();
    setUrlInput(def);
    if (unlocked && verifiedPin) {
      void loadVaultData(verifiedPin);
    }
  };

  const viewModel = useMemo(() => {
    if (!rawData) return null;
    return buildCohesionVaultViewModel(rawData, roundFilter);
  }, [rawData, roundFilter]);

  const sortedPlayers = useMemo<PlayerCohesionMetrics[]>(() => {
    if (!viewModel) return [];
    const list = viewModel.playerMetrics.slice();
    const dir = sortDesc ? -1 : 1;

    list.sort((a, b) => {
      if (sortKey === 'name') {
        return a.player.displayName.localeCompare(b.player.displayName) * (sortDesc ? -1 : 1);
      }
      const getNum = (m: PlayerCohesionMetrics): number => {
        if (sortKey === 'attitude') return m.attitudeAvg ?? -1;
        if (sortKey === 'teamwork') return m.teamworkAvg ?? -1;
        if (sortKey === 'execution') return m.executionAvg ?? -1;
        if (sortKey === 'overall') return m.overallAvg ?? -1;
        if (sortKey === 'captainVotes') return m.captainVotes;
        return m.avgOrderShown ?? -1;
      };
      const diff = (getNum(a) - getNum(b)) * dir;
      if (diff !== 0) return diff;
      return a.player.displayName.localeCompare(b.player.displayName);
    });
    return list;
  }, [viewModel, sortKey, sortDesc]);

  const handleSortClick = (key: SortKey) => {
    if (sortKey === key) {
      setSortDesc((d) => !d);
    } else {
      setSortKey(key);
      setSortDesc(key !== 'name');
    }
  };

  const toggleExpandPlayer = (canonicalName: string) => {
    setExpandedPlayers((prev) => {
      const next = new Set(prev);
      if (next.has(canonicalName)) next.delete(canonicalName);
      else next.add(canonicalName);
      return next;
    });
  };

  const allRoundsForFilter = useMemo(() => {
    const set = new Set<string>(SURVEY_ROUND_OPTIONS);
    (viewModel?.availableRounds || []).forEach((r) => set.add(r));
    return Array.from(set);
  }, [viewModel]);

  const maxCaptainVotes = useMemo(() => {
    if (!viewModel || viewModel.captainLeaderboard.length === 0) return 1;
    return Math.max(1, viewModel.captainLeaderboard[0].votes);
  }, [viewModel]);

  return (
    <section className="print:hidden no-print rounded-3xl bg-white border-2 border-[#1e3a8a]/30 shadow-sm overflow-hidden">
      {/* HEADER BANNER */}
      <div className="bg-gradient-to-r from-[#0f172a] via-[#172554] to-[#0B2351] text-white px-5 py-5 sm:px-6 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 text-[11px] font-black uppercase tracking-wider text-amber-300">
            <Brain className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>
              {isEs
                ? 'Bóveda Privada · Psicología y Cohesión del Equipo (Solo Entrenadores)'
                : 'PIN-Protected Vault · Youth Sports Psychology & Cohesion Analytics'}
            </span>
          </div>
          <h2 className="text-xl sm:text-2xl font-black tracking-tight text-white flex items-center gap-2">
            {unlocked ? (
              <Unlock className="w-5 h-5 text-emerald-400 shrink-0" aria-hidden="true" />
            ) : (
              <Lock className="w-5 h-5 text-amber-300 shrink-0" aria-hidden="true" />
            )}
            <span>
              {isEs
                ? 'Bóveda de Cohesión y Psicología del Equipo (Con PIN)'
                : 'Team Cohesion & Psychology Vault (PIN Protected)'}
            </span>
          </h2>
          <p className="text-xs sm:text-sm text-blue-100 max-w-2xl">
            {isEs
              ? 'Resultados en vivo de la encuesta anónima de 11 jugadores: votos de Capitán, Pulso del Equipo, matriz de cohesión, verificación de orden aleatorio y oportunidades de entrenamiento.'
              : 'Live Coach-only dashboard for the anonymous 11-player cohesion survey: Captain vote totals, Team Pulse feed, sortable 11-player matrix, randomization bias check, and Position Mastery Lab reps.'}
          </p>
        </div>

        {unlocked && (
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => void loadVaultData(verifiedPin)}
              disabled={loading}
              className="min-h-[42px] px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs inline-flex items-center gap-1.5 shadow-xs cursor-pointer disabled:opacity-60"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
              <span>{isEs ? 'Actualizar Bóveda' : 'Refresh Vault Data'}</span>
            </button>
            <button
              type="button"
              onClick={() => setShowUrlConfig((v) => !v)}
              className="min-h-[42px] px-3 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold text-xs inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Settings className="w-4 h-4" />
              <span>{isEs ? 'URL' : 'Sheet URL'}</span>
            </button>
            <button
              type="button"
              onClick={handleLockVault}
              className="min-h-[42px] px-3.5 py-2 rounded-xl bg-red-600/90 hover:bg-red-600 text-white font-black text-xs inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Lock className="w-3.5 h-3.5" />
              <span>{isEs ? 'Bloquear' : 'Lock Vault'}</span>
            </button>
          </div>
        )}
      </div>

      {/* ================= LOCKED STATE ================= */}
      {!unlocked && (
        <div className="p-6 sm:p-8 bg-slate-50">
          <div className="max-w-lg mx-auto rounded-2xl bg-white border-2 border-slate-200 p-5 sm:p-6 shadow-xs space-y-4">
            <div className="flex items-start gap-3">
              <div className="w-11 h-11 rounded-xl bg-[#172554] text-amber-300 flex items-center justify-center shrink-0">
                <Lock className="w-5 h-5" />
              </div>
              <div className="space-y-1">
                <h3 className="font-athletic text-lg font-black text-[#172554]">
                  {isEs ? 'Acceso Protegido con PIN del Entrenador' : 'Coach PIN Required to Unlock'}
                </h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  {isEs
                    ? 'Por privacidad estudiantil, ninguna calificación se descarga ni se muestra hasta desbloquear la bóveda con el PIN del Salón C105.'
                    : 'For student privacy, zero cohesion scores are fetched or displayed until unlocked by Coaches Green & Nair.'}
                </p>
              </div>
            </div>

            <form onSubmit={handleUnlockSubmit} className="flex flex-col sm:flex-row gap-2.5">
              <input
                type="password"
                autoComplete="off"
                value={pinInput}
                onChange={(e) => {
                  setPinInput(e.target.value);
                  if (pinError) setPinError('');
                }}
                placeholder={isEs ? 'Ingresa PIN del Entrenador' : 'Enter Coach PIN'}
                aria-label={isEs ? 'PIN del Entrenador' : 'Enter Coach PIN'}
                className="flex-1 min-h-[46px] px-4 py-2 rounded-xl border-2 border-slate-300 focus:border-[#1e3a8a] focus:outline-none text-sm font-black tracking-widest text-slate-950 bg-slate-50"
              />
              <button
                type="submit"
                className="min-h-[46px] px-5 py-2.5 rounded-xl bg-[#172554] hover:bg-[#1e3a8a] text-amber-300 font-black text-sm inline-flex items-center justify-center gap-2 shadow-xs cursor-pointer"
              >
                <Unlock className="w-4 h-4" />
                <span>{isEs ? 'Desbloquear Bóveda' : 'Unlock Cohesion Vault'}</span>
              </button>
            </form>

            {pinError && (
              <p className="text-xs font-bold text-red-700 bg-red-50 border border-red-200 rounded-xl px-3 py-2 flex items-center gap-1.5">
                <ShieldAlert className="w-4 h-4 shrink-0" />
                <span>{pinError}</span>
              </p>
            )}
          </div>
        </div>
      )}

      {/* ================= UNLOCKED ANALYTICS WORKSPACE ================= */}
      {unlocked && (
        <div className="p-5 sm:p-6 space-y-6 bg-slate-50/60">
          {/* Optional Custom Webhook Config Drawer */}
          {showUrlConfig && (
            <form
              onSubmit={handleSaveWebhookUrl}
              className="rounded-2xl bg-white border border-blue-200 p-4 space-y-3"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-black uppercase tracking-wider text-[#172554] flex items-center gap-1.5">
                  <Link2 className="w-3.5 h-3.5 text-blue-700" />
                  {isEs
                    ? 'URL Dedicada de Google Apps Script (Encuesta de Cohesión)'
                    : 'Dedicated Cohesion Survey Apps Script URL'}
                </span>
                <button
                  type="button"
                  onClick={handleResetWebhookUrl}
                  className="text-[11px] font-extrabold text-blue-700 hover:underline inline-flex items-center gap-1 cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" />
                  {isEs ? 'Restaurar Oficial' : 'Reset Default'}
                </button>
              </div>
              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  type="url"
                  value={urlInput}
                  onChange={(e) => setUrlInput(e.target.value)}
                  placeholder={DEFAULT_COHESION_SURVEY_WEBHOOK_URL}
                  className="flex-1 rounded-xl border border-slate-300 px-3 py-2 text-xs font-mono text-slate-800"
                />
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-[#172554] text-white font-black text-xs cursor-pointer"
                >
                  {isEs ? 'Guardar y Sincronizar' : 'Save & Sync'}
                </button>
              </div>
            </form>
          )}

          {/* Round Controls Strip */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div className="rounded-2xl bg-white border border-slate-200 p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <div className="text-[11px] font-black uppercase tracking-wider text-[#172554]">
                  {isEs ? 'Ronda Activa (Para Nuevos Envíos)' : 'Active Survey Round (New Ballots)'}
                </div>
                <p className="text-[11px] text-slate-500">
                  {isEs
                    ? 'Etiqueta automáticamente los envíos hechos en este navegador.'
                    : 'Tags new student submissions made on this browser.'}
                </p>
              </div>
              <select
                value={activeRound}
                onChange={(e) => handleActiveRoundChange(e.target.value)}
                aria-label={isEs ? 'Ronda activa de encuesta' : 'Active survey round'}
                className="min-h-[40px] px-3 py-1.5 rounded-xl border-2 border-[#1e3a8a] bg-blue-50/60 text-xs font-black text-[#172554] focus:outline-none"
              >
                {SURVEY_ROUND_OPTIONS.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
            </div>

            <div className="rounded-2xl bg-white border border-slate-200 p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <div className="text-[11px] font-black uppercase tracking-wider text-[#172554]">
                  {isEs ? 'Filtrar Resultados por Ronda' : 'Filter Analytics by Round'}
                </div>
                <p className="text-[11px] text-slate-500">
                  {isEs
                    ? 'Compara el pulso invernal, medio torneo y playoffs.'
                    : 'Compare Winter Round 1, Mid-Season, and Playoff Push.'}
                </p>
              </div>
              <select
                value={roundFilter}
                onChange={(e) => setRoundFilter(e.target.value)}
                aria-label={isEs ? 'Filtrar por ronda' : 'Filter results by round'}
                className="min-h-[40px] px-3 py-1.5 rounded-xl border border-slate-300 bg-white text-xs font-black text-slate-900 focus:border-[#1e3a8a] focus:outline-none"
              >
                <option value="ALL">
                  {isEs ? 'Todas las Rondas' : 'All Rounds Combined'}
                </option>
                {allRoundsForFilter.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {syncError && (
            <div className="rounded-xl bg-amber-50 border border-amber-300 px-4 py-3 text-xs font-bold text-amber-950 flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 text-amber-700 shrink-0" />
              <span>{syncError}</span>
            </div>
          )}

          {loading && !viewModel && (
            <div className="rounded-2xl bg-white border border-slate-200 p-8 text-center text-sm font-bold text-slate-600">
              {isEs ? 'Cargando datos en vivo de la bóveda...' : 'Loading live Cohesion Vault analytics...'}
            </div>
          )}

          {viewModel && (
            <>
              {/* 4 KPI SUMMARY CARDS */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                <div className="rounded-2xl bg-white border border-slate-200 p-4">
                  <div className="text-[11px] font-black uppercase tracking-wider text-slate-500">
                    {isEs ? 'Boletas Totales' : 'Total Ballots Cast'}
                  </div>
                  <div className="font-athletic text-3xl font-black text-[#172554] mt-1 tabular-nums">
                    {viewModel.totalBallots}
                  </div>
                  <div className="text-[11px] font-semibold text-slate-500 mt-0.5">
                    {roundFilter === 'ALL'
                      ? isEs
                        ? 'Todas las rondas'
                        : 'All rounds'
                      : roundFilter}
                  </div>
                </div>

                <div className="rounded-2xl bg-white border border-slate-200 p-4">
                  <div className="text-[11px] font-black uppercase tracking-wider text-slate-500">
                    {isEs ? 'Líder en Votos Capitán' : 'Top Captain Leader'}
                  </div>
                  <div className="font-athletic text-lg sm:text-xl font-black text-[#172554] mt-1 truncate">
                    {viewModel.captainLeaderboard[0]?.displayName || '—'}
                  </div>
                  <div className="text-[11px] font-bold text-amber-700 mt-0.5 tabular-nums">
                    {viewModel.captainLeaderboard[0]
                      ? `${viewModel.captainLeaderboard[0].votes} ${
                          isEs ? 'votos' : viewModel.captainLeaderboard[0].votes === 1 ? 'vote' : 'votes'
                        } (${viewModel.captainLeaderboard[0].sharePct}%)`
                      : isEs
                        ? 'Sin votos aún'
                        : 'Awaiting ballots'}
                  </div>
                </div>

                <div className="rounded-2xl bg-white border border-slate-200 p-4">
                  <div className="text-[11px] font-black uppercase tracking-wider text-slate-500">
                    {isEs ? 'Promedio General Equipo' : 'Squad Overall Cohesion'}
                  </div>
                  <div className="font-athletic text-3xl font-black text-emerald-700 mt-1 tabular-nums">
                    {viewModel.teamOverallAvg !== null ? viewModel.teamOverallAvg.toFixed(2) : '—'}
                    <span className="text-sm font-bold text-slate-400"> / 5.0</span>
                  </div>
                  <div className="text-[11px] font-semibold text-slate-500 mt-0.5">
                    {isEs ? '3.00 = Estándar Blue Devil' : '3.00 = Solid Blue Devil Std.'}
                  </div>
                </div>

                <div className="rounded-2xl bg-white border border-slate-200 p-4">
                  <div className="text-[11px] font-black uppercase tracking-wider text-slate-500">
                    {isEs ? 'Balance de Orden Aleatorio' : 'Avg Order Shown Spread'}
                  </div>
                  <div className="font-athletic text-2xl sm:text-3xl font-black text-[#1e3a8a] mt-1 tabular-nums">
                    {viewModel.avgOrderRange
                      ? `${viewModel.avgOrderRange.min}–${viewModel.avgOrderRange.max}`
                      : '—'}
                  </div>
                  <div className="text-[11px] font-semibold text-slate-500 mt-0.5">
                    {isEs
                      ? 'Ideal ~6.0 (cero fatiga al final)'
                      : 'Target ~6.0 (zero list fatigue)'}
                  </div>
                </div>
              </div>

              {/* CAPTAIN VOTE BAR CHART + TEAM PULSE RESPONSES FEED */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {/* Captain Vote Bar Chart */}
                <div className="rounded-2xl bg-white border border-slate-200 p-4 sm:p-5 space-y-3">
                  <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-2.5">
                    <h3 className="font-athletic text-base sm:text-lg font-black text-[#172554] flex items-center gap-2">
                      <Award className="w-5 h-5 text-amber-600 shrink-0" />
                      <span>
                        {isEs ? 'Votos para Capitán del Equipo' : 'Captain Vote Bar Chart'}
                      </span>
                    </h3>
                    <span className="text-[11px] font-black text-slate-500 tabular-nums">
                      {viewModel.captainLeaderboard.reduce((s, c) => s + c.votes, 0)}{' '}
                      {isEs ? 'votos' : 'votes'}
                    </span>
                  </div>

                  {viewModel.captainLeaderboard.length === 0 ? (
                    <p className="text-xs text-slate-500 py-6 text-center">
                      {isEs
                        ? 'Aún no hay boletas registradas para esta ronda.'
                        : 'No captain votes recorded for this round yet.'}
                    </p>
                  ) : (
                    <div className="space-y-2.5 max-h-72 overflow-y-auto pr-1">
                      {viewModel.captainLeaderboard.map((entry, idx) => {
                        const widthPct = Math.max(8, Math.round((entry.votes / maxCaptainVotes) * 100));
                        return (
                          <div key={entry.canonicalName} className="space-y-1">
                            <div className="flex items-baseline justify-between gap-2 text-xs">
                              <div className="font-extrabold text-slate-900 truncate">
                                <span className="text-slate-400 mr-1.5 tabular-nums">#{idx + 1}</span>
                                {entry.displayName}{' '}
                                <span className="text-[10px] font-bold text-slate-500">
                                  ({entry.position})
                                </span>
                              </div>
                              <span className="font-black text-[#172554] shrink-0 tabular-nums">
                                {entry.votes} ({entry.sharePct}%)
                              </span>
                            </div>
                            <div className="h-3 w-full rounded-full bg-slate-100 overflow-hidden">
                              <div
                                className={`h-full rounded-full transition-all ${
                                  idx === 0
                                    ? 'bg-gradient-to-r from-amber-500 to-amber-400'
                                    : 'bg-gradient-to-r from-[#172554] to-[#2563eb]'
                                }`}
                                style={{ width: `${widthPct}%` }}
                              />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Team Pulse Feed */}
                <div className="rounded-2xl bg-white border border-slate-200 p-4 sm:p-5 space-y-3">
                  <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-2.5">
                    <h3 className="font-athletic text-base sm:text-lg font-black text-[#172554] flex items-center gap-2">
                      <MessageSquareQuote className="w-5 h-5 text-blue-700 shrink-0" />
                      <span>
                        {isEs ? 'Respuestas del Pulso del Equipo' : 'Team Pulse Responses Feed'}
                      </span>
                    </h3>
                    <span className="text-[11px] font-black text-slate-500 tabular-nums">
                      {viewModel.teamPulses.length} {isEs ? 'notas' : 'responses'}
                    </span>
                  </div>

                  {viewModel.teamPulses.length === 0 ? (
                    <p className="text-xs text-slate-500 py-6 text-center">
                      {isEs
                        ? 'Las respuestas anónimas del Paso 13 aparecerán aquí en vivo.'
                        : 'Anonymous Step 13 squad improvement responses will appear here live.'}
                    </p>
                  ) : (
                    <div className="space-y-2.5 max-h-72 overflow-y-auto pr-1">
                      {viewModel.teamPulses.map((pulse) => (
                        <blockquote
                          key={pulse.id}
                          className="rounded-xl bg-slate-50 border border-slate-200 p-3 space-y-1"
                        >
                          <p className="text-xs sm:text-sm font-semibold text-slate-900 leading-relaxed">
                            “{pulse.text}”
                          </p>
                          <div className="flex flex-wrap items-center justify-between gap-2 text-[10px] font-bold text-slate-500">
                            <span>{pulse.round}</span>
                            {pulse.timestamp && <span>{pulse.timestamp}</span>}
                          </div>
                        </blockquote>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* SORTABLE 11-PLAYER COHESION MATRIX + EXPANDABLE PEER FEEDFORWARD NOTES */}
              <div className="rounded-2xl bg-white border border-slate-200 overflow-hidden shadow-2xs">
                <div className="px-4 sm:px-5 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h3 className="font-athletic text-lg font-black text-[#172554]">
                      {isEs
                        ? 'Matriz de Cohesión — 11 Jugadores del Plantel Oficial'
                        : 'Sortable 11-Player Cohesion Matrix'}
                    </h3>
                    <p className="text-xs text-slate-600 mt-0.5">
                      {isEs
                        ? 'Toca cualquier encabezado para ordenar. Las alertas < 3.25 señalan oportunidades positivas en el Laboratorio de Posición (nunca castigo).'
                        : 'Click any column header to sort. Flags below 3.25 highlight constructive Position Mastery Lab opportunities—never punishment.'}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      if (expandedPlayers.size > 0) {
                        setExpandedPlayers(new Set());
                      } else {
                        setExpandedPlayers(
                          new Set(
                            sortedPlayers
                              .filter((m) => m.comments.length > 0)
                              .map((m) => m.player.name)
                          )
                        );
                      }
                    }}
                    className="px-3 py-1.5 rounded-xl bg-blue-50 hover:bg-blue-100 text-[#172554] border border-blue-200 text-xs font-black inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    {expandedPlayers.size > 0 ? (
                      <>
                        <EyeOff className="w-3.5 h-3.5" />
                        <span>{isEs ? 'Ocultar Notas' : 'Collapse All Notes'}</span>
                      </>
                    ) : (
                      <>
                        <Eye className="w-3.5 h-3.5" />
                        <span>{isEs ? 'Expandir Notas Anónimas' : 'Expand Peer Notes'}</span>
                      </>
                    )}
                  </button>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse min-w-[780px]">
                    <thead>
                      <tr className="bg-slate-100 border-b border-slate-200 text-[11px] font-black uppercase tracking-wider text-slate-700">
                        {(
                          [
                            { key: 'name' as const, label: isEs ? 'Jugador' : 'Player', align: 'left' },
                            { key: 'attitude' as const, label: isEs ? 'Actitud' : 'Attitude Avg', align: 'center' },
                            { key: 'teamwork' as const, label: isEs ? 'Equipo' : 'Teamwork Avg', align: 'center' },
                            { key: 'execution' as const, label: isEs ? 'Ejecución' : 'Execution Avg', align: 'center' },
                            { key: 'overall' as const, label: isEs ? 'Promedio' : 'Overall Avg', align: 'center' },
                            { key: 'captainVotes' as const, label: isEs ? 'Votos Cap.' : 'Captain Votes', align: 'center' },
                            { key: 'avgOrder' as const, label: isEs ? 'Orden Prom.' : 'Avg Order Shown', align: 'center' },
                          ]
                        ).map((col) => (
                          <th
                            key={col.key}
                            className={`px-3 py-3 ${col.align === 'center' ? 'text-center' : 'text-left'}`}
                          >
                            <button
                              type="button"
                              onClick={() => handleSortClick(col.key)}
                              className={`inline-flex items-center gap-1 hover:text-[#172554] cursor-pointer ${
                                sortKey === col.key ? 'text-[#172554] underline' : ''
                              }`}
                            >
                              <span>{col.label}</span>
                              <ArrowDownUp className="w-3 h-3 opacity-70" />
                            </button>
                          </th>
                        ))}
                        <th className="px-3 py-3 text-left">
                          {isEs ? 'Enfoque / Notas' : 'Coaching Lab & Notes'}
                        </th>
                      </tr>
                    </thead>

                    <tbody className="divide-y divide-slate-200 text-xs">
                      {sortedPlayers.map((m) => {
                        const isExpanded = expandedPlayers.has(m.player.name);
                        const hasNotes = m.comments.length > 0;
                        return (
                          <React.Fragment key={m.player.name}>
                            <tr className="hover:bg-blue-50/40 transition-colors">
                              <td className="px-3 py-2.5">
                                <div className="font-black text-[#172554]">
                                  {m.player.displayName}
                                </div>
                                <div className="text-[11px] font-semibold text-slate-500">
                                  {isEs ? m.player.positionEs : m.player.position}
                                  {m.ratingCount > 0 && (
                                    <span className="ml-1.5 text-slate-400 tabular-nums">
                                      · n={m.ratingCount}
                                    </span>
                                  )}
                                </div>
                              </td>

                              <td className="px-2 py-2.5 text-center">
                                <span
                                  className={`inline-block min-w-[46px] px-2 py-1 rounded-lg border font-black tabular-nums ${getScorePillClass(
                                    m.attitudeAvg
                                  )}`}
                                >
                                  {formatAvg(m.attitudeAvg)}
                                </span>
                              </td>

                              <td className="px-2 py-2.5 text-center">
                                <span
                                  className={`inline-block min-w-[46px] px-2 py-1 rounded-lg border font-black tabular-nums ${getScorePillClass(
                                    m.teamworkAvg
                                  )}`}
                                >
                                  {formatAvg(m.teamworkAvg)}
                                </span>
                              </td>

                              <td className="px-2 py-2.5 text-center">
                                <span
                                  className={`inline-block min-w-[46px] px-2 py-1 rounded-lg border font-black tabular-nums ${getScorePillClass(
                                    m.executionAvg
                                  )}`}
                                >
                                  {formatAvg(m.executionAvg)}
                                </span>
                              </td>

                              <td className="px-2 py-2.5 text-center">
                                <span
                                  className={`inline-block min-w-[50px] px-2 py-1 rounded-lg border font-black tabular-nums ${getScorePillClass(
                                    m.overallAvg
                                  )}`}
                                >
                                  {formatAvg(m.overallAvg)}
                                </span>
                              </td>

                              <td className="px-2 py-2.5 text-center font-black text-[#172554] tabular-nums">
                                {m.captainVotes > 0 ? (
                                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-amber-100 border border-amber-300 text-amber-950">
                                    <Award className="w-3 h-3" />
                                    {m.captainVotes}
                                  </span>
                                ) : (
                                  <span className="text-slate-300">0</span>
                                )}
                              </td>

                              <td className="px-2 py-2.5 text-center font-bold text-slate-600 tabular-nums">
                                {m.avgOrderShown !== null ? m.avgOrderShown.toFixed(1) : '—'}
                              </td>

                              <td className="px-3 py-2.5">
                                <div className="flex flex-wrap items-center gap-1.5">
                                  {m.masteryFocusKeys.map((fk) => (
                                    <span
                                      key={fk}
                                      className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-amber-50 border border-amber-300 text-amber-950 text-[10px] font-black"
                                    >
                                      <Sparkles className="w-2.5 h-2.5 text-amber-600" />
                                      {fk === 'execution'
                                        ? isEs
                                          ? 'Lab Posición: Ejecución'
                                          : 'Mastery Lab: Execution'
                                        : fk === 'attitude'
                                          ? isEs
                                            ? 'Apoyo: Actitud/Esfuerzo'
                                            : 'Lab: Hustle Check-In'
                                          : isEs
                                            ? 'Apoyo: Comunicación'
                                            : 'Lab: Trust & Voice'}
                                    </span>
                                  ))}

                                  {hasNotes ? (
                                    <button
                                      type="button"
                                      onClick={() => toggleExpandPlayer(m.player.name)}
                                      className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-slate-100 hover:bg-blue-100 text-[#172554] text-[11px] font-extrabold cursor-pointer"
                                    >
                                      <span>
                                        {m.comments.length}{' '}
                                        {isEs
                                          ? m.comments.length === 1
                                            ? 'nota'
                                            : 'notas'
                                          : m.comments.length === 1
                                            ? 'note'
                                            : 'notes'}
                                      </span>
                                      {isExpanded ? (
                                        <ChevronUp className="w-3.5 h-3.5" />
                                      ) : (
                                        <ChevronDown className="w-3.5 h-3.5" />
                                      )}
                                    </button>
                                  ) : (
                                    m.masteryFocusKeys.length === 0 && (
                                      <span className="text-[11px] text-slate-400">—</span>
                                    )
                                  )}
                                </div>
                              </td>
                            </tr>

                            {/* Expandable Anonymous Peer Feedforward Notes */}
                            {isExpanded && hasNotes && (
                              <tr className="bg-blue-50/40">
                                <td colSpan={8} className="px-4 py-3">
                                  <div className="space-y-1.5">
                                    <div className="text-[11px] font-black uppercase tracking-wider text-[#172554]">
                                      {isEs
                                        ? `Comentarios Anónimos de Compañeros para ${m.player.displayName}:`
                                        : `Anonymous Peer Feedforward Notes for ${m.player.displayName}:`}
                                    </div>
                                    <ul className="grid grid-cols-1 md:grid-cols-2 gap-2">
                                      {m.comments.map((c, idx) => (
                                        <li
                                          key={`${m.player.name}-note-${idx}`}
                                          className="rounded-xl bg-white border border-blue-200 px-3 py-2 text-xs text-slate-800"
                                        >
                                          <p className="font-semibold">“{c.text}”</p>
                                          {(c.round || c.timestamp) && (
                                            <p className="text-[10px] text-slate-400 mt-0.5">
                                              {[c.round, c.timestamp].filter(Boolean).join(' · ')}
                                            </p>
                                          )}
                                        </li>
                                      ))}
                                    </ul>
                                  </div>
                                </td>
                              </tr>
                            )}
                          </React.Fragment>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          )}
        </div>
      )}
    </section>
  );
};
