import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  CheckCircle2,
  HeartHandshake,
  Lock,
  MessageSquareText,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Users,
  X,
} from 'lucide-react';
import { ParentLang } from '../data/programData';
import { getRoleMeta } from '../data/tradingCardsData';
import {
  loadCachedTradingCardImages,
  loadCachedTradingCardsRoster,
} from '../utils/tradingCardsSync';
import {
  COHESION_DIMENSIONS,
  COHESION_SQUAD_13,
  CohesionDimensionKey,
  CohesionPlayer,
  CULTURE_AFFIRMATIONS,
  FEEDFORWARD_QUICK_CHIPS,
  fisherYatesShuffle,
  getPlayerInitials,
  RATING_SCALE_ANCHORS,
  resolveSurveyPlayerPhoto,
  TEAM_SURVEY_PASSCODE,
} from '../data/cohesionSurveyData';
import {
  CohesionSurveySubmissionPayload,
  getActiveSurveyRound,
  submitCohesionSurvey,
} from '../utils/cohesionSurveySync';

interface AnonymousCohesionSurveyProps {
  lang: ParentLang;
}

interface TeammateAnswer {
  attitude?: number;
  teamwork?: number;
  execution?: number;
  comment: string;
}

type SurveyPhase = 'gate' | 'rating' | 'captain' | 'pulse' | 'done';

export const AnonymousCohesionSurvey: React.FC<AnonymousCohesionSurveyProps> = ({ lang }) => {
  const isEs = lang === 'es';

  const [isOpen, setIsOpen] = useState(false);
  const [phase, setPhase] = useState<SurveyPhase>('gate');

  // Step 0 passcode gate
  const [passcodeInput, setPasscodeInput] = useState('');
  const [passcodeError, setPasscodeError] = useState('');

  // Randomized per-session player lists (strictly in-memory; never persisted to localStorage)
  const [shuffledPlayers, setShuffledPlayers] = useState<CohesionPlayer[]>([]);
  const [shuffledCaptainList, setShuffledCaptainList] = useState<CohesionPlayer[]>([]);
  const [currentIdx, setCurrentIdx] = useState(0);

  // Answers in memory only
  const [answers, setAnswers] = useState<Record<string, TeammateAnswer>>({});
  const [captainPick, setCaptainPick] = useState('');
  const [teamPulse, setTeamPulse] = useState('');

  // Submission state
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [confirmedId, setConfirmedId] = useState('');
  const [activeRoundLabel, setActiveRoundLabel] = useState(() => getActiveSurveyRound());

  const sessionStartRef = useRef<number>(Date.now());
  const modalTopRef = useRef<HTMLDivElement | null>(null);

  // Load existing player photos from trading card cache (read-only)
  const photoLookup = useMemo(() => {
    const roster = loadCachedTradingCardsRoster('boys');
    const customImgs = loadCachedTradingCardImages('boys');
    const map = new Map<string, string>();
    COHESION_SQUAD_13.forEach((player) => {
      const src = resolveSurveyPlayerPhoto(player, roster.cards, customImgs);
      if (src) map.set(player.name, src);
    });
    return map;
  }, []);

  // Scroll modal content back to top whenever step/teammate changes
  useEffect(() => {
    if (isOpen && modalTopRef.current) {
      modalTopRef.current.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [isOpen, phase, currentIdx]);

  // Allow Escape key to close ONLY on Step 0 (gate) or Done so players don't lose work mid-survey
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && (phase === 'gate' || phase === 'done')) {
        handleWipeAndClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, phase]);

  const wipeAllSessionState = () => {
    setPhase('gate');
    setPasscodeInput('');
    setPasscodeError('');
    setShuffledPlayers([]);
    setShuffledCaptainList([]);
    setCurrentIdx(0);
    setAnswers({});
    setCaptainPick('');
    setTeamPulse('');
    setSubmitting(false);
    setSubmitError('');
    setConfirmedId('');
    setActiveRoundLabel(getActiveSurveyRound());
  };

  const handleOpenModal = () => {
    wipeAllSessionState();
    setIsOpen(true);
  };

  const handleWipeAndClose = () => {
    wipeAllSessionState();
    setIsOpen(false);
  };

  const handleResetForNextTeammate = () => {
    wipeAllSessionState();
  };

  const handleStartSurvey = (e: React.FormEvent) => {
    e.preventDefault();
    if (passcodeInput.trim().toUpperCase() !== TEAM_SURVEY_PASSCODE) {
      setPasscodeError(
        isEs
          ? 'Código incorrecto. Pregunta a los Entrenadores Green o Nair por el código del equipo.'
          : 'Incorrect team passcode. Ask Coach Green or Coach Nair for the squad passcode.'
      );
      return;
    }
    setPasscodeError('');
    setActiveRoundLabel(getActiveSurveyRound());
    setShuffledPlayers(fisherYatesShuffle(COHESION_SQUAD_13));
    setShuffledCaptainList(fisherYatesShuffle(COHESION_SQUAD_13));
    setAnswers({});
    setCaptainPick('');
    setTeamPulse('');
    setCurrentIdx(0);
    sessionStartRef.current = Date.now();
    setPhase('rating');
  };

  const currentPlayer = shuffledPlayers[currentIdx];
  const currentAnswer: TeammateAnswer = currentPlayer
    ? answers[currentPlayer.name] || { comment: '' }
    : { comment: '' };

  const currentCardComplete = Boolean(
    currentAnswer.attitude && currentAnswer.teamwork && currentAnswer.execution
  );

  const setDimensionScore = (dim: CohesionDimensionKey, score: number) => {
    if (!currentPlayer) return;
    setAnswers((prev) => ({
      ...prev,
      [currentPlayer.name]: {
        ...(prev[currentPlayer.name] || { comment: '' }),
        [dim]: score,
      },
    }));
  };

  const setCommentText = (val: string) => {
    if (!currentPlayer) return;
    const clipped = val.slice(0, 220);
    setAnswers((prev) => ({
      ...prev,
      [currentPlayer.name]: {
        ...(prev[currentPlayer.name] || { comment: '' }),
        comment: clipped,
      },
    }));
  };

  const appendQuickChip = (chipText: string) => {
    if (!currentPlayer) return;
    const existing = (answers[currentPlayer.name]?.comment || '').trim();
    if (existing.toLowerCase().includes(chipText.toLowerCase())) return;
    const next = existing ? `${existing}; ${chipText}` : chipText;
    setCommentText(next);
  };

  const handleNextFromRating = () => {
    if (!currentCardComplete) return;
    if (currentIdx < shuffledPlayers.length - 1) {
      setCurrentIdx((i) => i + 1);
    } else {
      setPhase('captain');
    }
  };

  const handleBackFromRating = () => {
    if (currentIdx > 0) {
      setCurrentIdx((i) => i - 1);
    } else {
      setPhase('gate');
    }
  };

  const handleSubmitAnonymousSurvey = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!captainPick || teamPulse.trim().length < 3 || submitting) return;

    setSubmitting(true);
    setSubmitError('');

    const elapsedSeconds = Math.max(
      1,
      Math.round((Date.now() - sessionStartRef.current) / 1000)
    );
    const submissionId = `SURV-${Date.now().toString().slice(-6)}`;
    const surveyRound = getActiveSurveyRound();

    const payload: CohesionSurveySubmissionPayload = {
      submissionId,
      surveyRound,
      durationSec: elapsedSeconds,
      captainPick,
      teamPulse: teamPulse.trim(),
      ratings: shuffledPlayers.map((p, idx) => {
        const a = answers[p.name] || { comment: '' };
        return {
          name: p.name,
          position: p.position,
          orderShown: idx + 1,
          attitude: a.attitude ?? 3,
          teamwork: a.teamwork ?? 3,
          execution: a.execution ?? 3,
          comment: (a.comment || '').trim(),
        };
      }),
    };

    const res = await submitCohesionSurvey(payload);
    setSubmitting(false);

    if (!res.ok) {
      setSubmitError(
        isEs
          ? `No se pudo enviar (${res.error || 'Sin señal'}). Verifica el Wi-Fi y vuelve a tocar Enviar.`
          : `Could not submit (${res.error || 'Network error'}). Check Wi-Fi and tap Submit again.`
      );
      return;
    }

    // Immediately wipe sensitive in-memory rating responses after confirmed cloud write
    setAnswers({});
    setCaptainPick('');
    setTeamPulse('');
    setConfirmedId(submissionId);
    setPhase('done');
  };

  const squadCount = shuffledPlayers.length || COHESION_SQUAD_13.length;
  const captainStepNumber = squadCount + 1; // Step 14
  const pulseStepNumber = squadCount + 2; // Step 15
  const totalSteps = squadCount + 2; // 13 teammates + 1 captain + 1 team pulse
  const currentStepNumber =
    phase === 'rating'
      ? currentIdx + 1
      : phase === 'captain'
        ? captainStepNumber
        : phase === 'pulse'
          ? pulseStepNumber
          : 0;
  const progressPct =
    phase === 'done'
      ? 100
      : currentStepNumber > 0
        ? Math.round((currentStepNumber / totalSteps) * 100)
        : 0;

  return (
    <>
      {/* LAUNCH CARD INSIDE PLAYER TOOLS (HIDDEN WHEN PRINTING) */}
      <section className="print:hidden no-print rounded-2xl border-2 border-[#1e3a8a] bg-gradient-to-br from-[#0B2351] via-[#172554] to-[#0f172a] text-white shadow-sm overflow-hidden">
        <div className="p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-2 text-[11px] font-black uppercase tracking-wider text-amber-300">
              <Lock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>
                {isEs
                  ? `100% Anónimo · Orden Aleatorio · ${COHESION_SQUAD_13.length} Jugadores del Plantel Oficial`
                  : `100% Anonymous · Randomized Order · ${COHESION_SQUAD_13.length} Official Roster Teammates`}
              </span>
            </div>
            <h2 className="font-athletic text-xl sm:text-2xl font-black text-white leading-tight">
              {isEs
                ? '🏀 Encuesta Anónima de Cohesión del Equipo'
                : '🏀 Anonymous Team Pulse & Cohesion Check'}
            </h2>
            <p className="text-xs sm:text-sm text-blue-100 leading-relaxed">
              {isEs
                ? `La claridad es bondad. Evalúa a los ${COHESION_SQUAD_13.length} compañeros en orden aleatorio (sin guardar tu nombre), emite 1 voto para Capitán y comparte cómo podemos mejorar como equipo.`
                : `Clarity is kindness. Rate all ${COHESION_SQUAD_13.length} teammates in a fresh random order (your name is never asked), cast 1 Captain ballot, and share one way our whole squad can level up together.`}
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={handleOpenModal}
              className="min-h-[48px] px-5 py-3 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-sm inline-flex items-center justify-center gap-2 shadow-md transition-colors cursor-pointer"
            >
              <HeartHandshake className="w-5 h-5 shrink-0" aria-hidden="true" />
              <span>
                {isEs ? 'Abrir Encuesta Anónima' : 'Start Team Cohesion Check'}
              </span>
              <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
            </button>
          </div>
        </div>
      </section>

      {/* FULL-FOCUS ANONYMOUS SURVEY MODAL */}
      {isOpen && (
        <div
          className="print:hidden no-print fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-2 sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="mv-cohesion-modal-title"
        >
          <div className="w-full max-w-2xl max-h-[94vh] bg-white rounded-3xl border-2 border-[#1e3a8a] shadow-2xl flex flex-col overflow-hidden">
            {/* STICKY MODAL HEADER */}
            <header className="bg-gradient-to-r from-[#0B2351] via-[#172554] to-[#1e3a8a] text-white px-4 sm:px-6 py-4 shrink-0">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2 text-[11px] font-black uppercase tracking-wider text-amber-300">
                    <span className="inline-flex items-center gap-1">
                      <Lock className="w-3.5 h-3.5" aria-hidden="true" />
                      {isEs ? '100% Anónimo' : '100% Anonymous'}
                    </span>
                    <span className="text-blue-300">·</span>
                    <span>{activeRoundLabel}</span>
                  </div>
                  <h2
                    id="mv-cohesion-modal-title"
                    className="font-athletic text-lg sm:text-xl font-black text-white mt-0.5 truncate"
                  >
                    {isEs
                      ? 'Pulso y Cohesión — Blue Devils Varonil'
                      : 'Blue Devils Team Pulse & Cohesion Check'}
                  </h2>
                </div>

                <button
                  type="button"
                  onClick={handleWipeAndClose}
                  aria-label={isEs ? 'Cerrar encuesta' : 'Close survey'}
                  className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer shrink-0"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* PROGRESS BAR (Steps 1–15) */}
              {phase !== 'gate' && (
                <div className="mt-3 space-y-1.5">
                  <div className="flex items-center justify-between text-xs font-extrabold">
                    <span className="text-amber-300 tabular-nums">
                      {phase === 'rating' &&
                        (isEs
                          ? `Tarjeta ${currentIdx + 1} de ${shuffledPlayers.length}`
                          : `Card ${currentIdx + 1} of ${shuffledPlayers.length}`)}
                      {phase === 'captain' &&
                        (isEs
                          ? `Paso ${captainStepNumber} de ${totalSteps} · Voto para Capitán`
                          : `Step ${captainStepNumber} of ${totalSteps} · Captain Ballot`)}
                      {phase === 'pulse' &&
                        (isEs
                          ? `Paso ${pulseStepNumber} de ${totalSteps} · Pulso del Equipo`
                          : `Step ${pulseStepNumber} of ${totalSteps} · Team Pulse`)}
                      {phase === 'done' &&
                        (isEs ? '¡Encuesta Completada!' : 'Survey Complete!')}
                    </span>
                    <span className="text-blue-200 tabular-nums">{progressPct}%</span>
                  </div>
                  <div className="h-2.5 w-full rounded-full bg-slate-950/60 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-amber-400 to-yellow-300 transition-all duration-300"
                      style={{ width: `${progressPct}%` }}
                    />
                  </div>
                </div>
              )}
            </header>

            {/* SCROLLABLE BODY */}
            <div ref={modalTopRef} className="flex-1 overflow-y-auto p-4 sm:p-6 bg-slate-50">
              {/* ================= STEP 0: PASSCODE & CULTURE AFFIRMATIONS ================= */}
              {phase === 'gate' && (
                <div className="space-y-5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {CULTURE_AFFIRMATIONS.map((aff, index) => (
                      <div
                        key={aff.id}
                        className="rounded-2xl bg-white border border-slate-200 p-4 shadow-2xs space-y-1.5"
                      >
                        <div className="flex items-center gap-2">
                          <span className="w-6 h-6 rounded-lg bg-[#172554] text-amber-300 text-xs font-black flex items-center justify-center shrink-0 tabular-nums">
                            {index + 1}
                          </span>
                          <h3 className="font-athletic text-sm font-black text-[#172554]">
                            {isEs ? aff.titleEs : aff.titleEn}
                          </h3>
                        </div>
                        <p className="text-xs text-slate-700 leading-relaxed">
                          {isEs ? aff.bodyEs : aff.bodyEn}
                        </p>
                      </div>
                    ))}
                  </div>

                  <form
                    onSubmit={handleStartSurvey}
                    className="rounded-2xl bg-white border-2 border-[#1e3a8a] p-4 sm:p-5 space-y-4 shadow-xs"
                  >
                    <div className="space-y-1">
                      <label
                        htmlFor="mv-survey-passcode"
                        className="text-xs font-black uppercase tracking-wider text-[#172554] flex items-center gap-1.5"
                      >
                        <ShieldCheck className="w-4 h-4 text-[#1e3a8a]" aria-hidden="true" />
                        <span>
                          {isEs ? 'Código del Equipo para Comenzar' : 'Enter Team Passcode to Begin'}
                        </span>
                      </label>
                      <p className="text-xs text-slate-600">
                        {isEs
                          ? 'Escribe el código compartido por el Entrenador Green o el Entrenador Nair en el gimnasio.'
                          : 'Enter the squad passcode shared by Coach Green or Coach Nair at practice.'}
                      </p>
                    </div>

                    <div className="flex flex-col sm:flex-row gap-2.5">
                      <input
                        id="mv-survey-passcode"
                        type="text"
                        autoComplete="off"
                        autoCapitalize="characters"
                        spellCheck={false}
                        value={passcodeInput}
                        onChange={(e) => {
                          setPasscodeInput(e.target.value);
                          if (passcodeError) setPasscodeError('');
                        }}
                        placeholder={isEs ? 'Ej. DEVILS27' : 'e.g. DEVILS27'}
                        className="flex-1 min-h-[48px] px-4 py-2.5 rounded-xl border-2 border-slate-300 focus:border-[#1e3a8a] focus:outline-none text-base font-black tracking-wider uppercase text-slate-950 bg-slate-50"
                      />
                      <button
                        type="submit"
                        className="min-h-[48px] px-5 py-2.5 rounded-xl bg-[#172554] hover:bg-[#1e3a8a] text-amber-300 font-black text-sm inline-flex items-center justify-center gap-2 shadow-xs transition-colors cursor-pointer"
                      >
                        <span>{isEs ? 'Iniciar Encuesta' : 'Start Anonymous Survey'}</span>
                        <ArrowRight className="w-4 h-4 shrink-0" />
                      </button>
                    </div>

                    {passcodeError && (
                      <p className="text-xs font-bold text-red-700 bg-red-50 border border-red-200 rounded-xl px-3 py-2">
                        {passcodeError}
                      </p>
                    )}
                  </form>
                </div>
              )}

              {/* ================= STEPS 1–17: SINGLE TEAMMATE RATING CARD ================= */}
              {phase === 'rating' && currentPlayer && (
                <div className="space-y-4">
                  {/* Teammate Identity Card (NO 01-17 numbers, NO Roster/Reserve labels) */}
                  <div className="rounded-2xl bg-white border-2 border-[#1e3a8a]/25 p-4 flex items-center gap-4 shadow-xs">
                    {photoLookup.get(currentPlayer.name) ? (
                      <div className="w-16 h-20 sm:w-20 sm:h-24 rounded-xl overflow-hidden border-2 border-[#172554] bg-slate-950 shrink-0 shadow-xs">
                        <img
                          src={photoLookup.get(currentPlayer.name)}
                          alt={currentPlayer.displayName}
                          className="w-full h-full object-cover object-top"
                        />
                      </div>
                    ) : (
                      <div className="w-16 h-20 sm:w-20 sm:h-24 rounded-xl bg-gradient-to-br from-[#172554] to-[#1e3a8a] text-amber-300 font-athletic text-2xl font-black flex items-center justify-center border-2 border-amber-400 shrink-0">
                        {getPlayerInitials(currentPlayer.displayName)}
                      </div>
                    )}

                    <div className="min-w-0 space-y-1.5">
                      <span
                        className={`inline-block px-2.5 py-0.5 rounded-md text-xs font-black uppercase ${
                          getRoleMeta(currentPlayer.roleKey).badgeClass
                        }`}
                      >
                        {isEs ? currentPlayer.positionEs : currentPlayer.position}
                      </span>
                      <h3 className="font-athletic text-2xl sm:text-3xl font-black text-[#172554] leading-tight">
                        {currentPlayer.displayName}
                      </h3>
                      <p className="text-[11px] font-bold text-slate-500">
                        {isEs
                          ? 'Evalúa con honestidad y respeto · Orden aleatorio único'
                          : 'Rate honestly & respectfully · Randomized order'}
                      </p>
                    </div>
                  </div>

                  {/* 1–5 Rating Scale Legend */}
                  <div className="rounded-xl bg-[#172554] text-white px-3 py-2.5 grid grid-cols-5 gap-1.5 text-center">
                    {RATING_SCALE_ANCHORS.map((anchor) => (
                      <div
                        key={anchor.score}
                        className={`rounded-lg px-1 py-1.5 ${
                          anchor.score === 3
                            ? 'bg-amber-400/20 border border-amber-300/70'
                            : 'bg-white/5'
                        }`}
                      >
                        <div className="text-xs font-black text-amber-300 tabular-nums">
                          {anchor.score}
                        </div>
                        <div className="text-[10px] font-bold leading-tight text-blue-100">
                          {isEs ? anchor.shortEs : anchor.shortEn}
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* 3 Tap-Friendly 1–5 Rating Rows */}
                  <div className="space-y-3">
                    {COHESION_DIMENSIONS.map((dim) => {
                      const selectedVal = currentAnswer[dim.key];
                      return (
                        <div
                          key={dim.key}
                          className="rounded-2xl bg-white border border-slate-200 p-3.5 sm:p-4 space-y-2.5 shadow-2xs"
                        >
                          <div className="flex flex-wrap items-baseline justify-between gap-1">
                            <div>
                              <h4 className="font-athletic text-base font-black text-[#172554]">
                                {isEs ? dim.titleEs : dim.titleEn}
                              </h4>
                              <p className="text-xs font-semibold text-slate-600">
                                {isEs ? dim.subtitleEs : dim.subtitleEn}
                              </p>
                            </div>
                            {selectedVal && (
                              <span className="text-xs font-black text-[#1e3a8a] bg-blue-50 border border-blue-200 px-2 py-0.5 rounded-md tabular-nums">
                                {isEs
                                  ? RATING_SCALE_ANCHORS[selectedVal - 1].labelEs
                                  : RATING_SCALE_ANCHORS[selectedVal - 1].labelEn}
                              </span>
                            )}
                          </div>

                          <div
                            className="grid grid-cols-5 gap-2"
                            role="radiogroup"
                            aria-label={isEs ? dim.titleEs : dim.titleEn}
                          >
                            {RATING_SCALE_ANCHORS.map((anchor) => {
                              const active = selectedVal === anchor.score;
                              return (
                                <button
                                  key={anchor.score}
                                  type="button"
                                  role="radio"
                                  aria-checked={active}
                                  onClick={() => setDimensionScore(dim.key, anchor.score)}
                                  className={`min-h-[50px] rounded-xl font-black text-lg tabular-nums border-2 transition-all cursor-pointer flex flex-col items-center justify-center ${
                                    active
                                      ? 'bg-[#172554] text-amber-300 border-[#172554] shadow-md scale-[1.02]'
                                      : 'bg-slate-50 hover:bg-blue-50 text-slate-900 border-slate-300'
                                  }`}
                                >
                                  <span>{anchor.score}</span>
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Optional Constructive Feedforward Note + Quick-Tap Chips */}
                  <div className="rounded-2xl bg-white border border-slate-200 p-3.5 sm:p-4 space-y-2.5">
                    <label
                      htmlFor="mv-teammate-feedforward"
                      className="text-xs font-extrabold text-slate-800 flex items-center gap-1.5"
                    >
                      <Sparkles className="w-3.5 h-3.5 text-amber-600 shrink-0" aria-hidden="true" />
                      <span>
                        {isEs
                          ? 'Opcional: 1 fortaleza para mantener O 1 ajuste que le ayude a ser mejor compañero (sin insultos):'
                          : 'Optional: 1 strength to keep OR 1 adjustment that helps him be a better teammate (no insults):'}
                      </span>
                    </label>

                    <div className="flex flex-wrap gap-1.5">
                      {FEEDFORWARD_QUICK_CHIPS.map((chip) => {
                        const label = isEs ? chip.es : chip.en;
                        return (
                          <button
                            key={chip.id}
                            type="button"
                            onClick={() => appendQuickChip(label)}
                            className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold border transition-colors cursor-pointer ${
                              chip.kind === 'strength'
                                ? 'bg-emerald-50 hover:bg-emerald-100 text-emerald-900 border-emerald-300'
                                : 'bg-blue-50 hover:bg-blue-100 text-[#172554] border-blue-200'
                            }`}
                          >
                            + {label}
                          </button>
                        );
                      })}
                    </div>

                    <textarea
                      id="mv-teammate-feedforward"
                      rows={2}
                      value={currentAnswer.comment}
                      onChange={(e) => setCommentText(e.target.value)}
                      placeholder={
                        isEs
                          ? 'Escribe un comentario breve y constructivo (opcional)...'
                          : 'Write a short, respectful feedforward note (optional)...'
                      }
                      className="w-full rounded-xl border border-slate-300 focus:border-[#1e3a8a] focus:outline-none px-3 py-2 text-sm text-slate-900 bg-slate-50 resize-none"
                    />
                  </div>
                </div>
              )}

              {/* ================= STEP 18: DEDICATED SINGLE-VOTE CAPTAIN BALLOT ================= */}
              {phase === 'captain' && (
                <div className="space-y-4">
                  <div className="rounded-2xl bg-gradient-to-r from-[#172554] to-[#1e3a8a] text-white p-4 sm:p-5 space-y-1">
                    <div className="inline-flex items-center gap-1.5 text-[11px] font-black uppercase tracking-wider text-amber-300">
                      <Award className="w-4 h-4" aria-hidden="true" />
                      <span>
                        {isEs
                          ? 'Boleta Oficial · 1 Solo Voto'
                          : 'Official Captain Ballot · 1 Vote Only'}
                      </span>
                    </div>
                    <h3 className="font-athletic text-xl sm:text-2xl font-black text-white">
                      {isEs
                        ? '¿A quién eliges como Capitán de los Blue Devils?'
                        : 'Who do you vote for as Blue Devils Team Captain?'}
                    </h3>
                    <p className="text-xs sm:text-sm text-blue-100">
                      {isEs
                        ? 'Elige a UN compañero que lidere con esfuerzo, respeto, actitud positiva y ejemplo dentro y fuera de la cancha. Lista en orden aleatorio.'
                        : 'Pick ONE teammate who leads with hustle, respect, steady composure, and lifts up the entire squad. Names are shuffled randomly.'}
                    </p>
                  </div>

                  <div
                    role="radiogroup"
                    aria-label={isEs ? 'Voto para capitán' : 'Captain ballot'}
                    className="grid grid-cols-1 sm:grid-cols-2 gap-2.5"
                  >
                    {shuffledCaptainList.map((player) => {
                      const selected = captainPick === player.name;
                      const photo = photoLookup.get(player.name);
                      return (
                        <button
                          key={player.name}
                          type="button"
                          role="radio"
                          aria-checked={selected}
                          onClick={() => setCaptainPick(player.name)}
                          className={`min-h-[60px] p-2.5 rounded-xl border-2 text-left flex items-center gap-3 transition-all cursor-pointer ${
                            selected
                              ? 'bg-[#172554] text-white border-amber-400 shadow-md ring-2 ring-amber-300/60'
                              : 'bg-white hover:bg-blue-50/70 text-slate-900 border-slate-200'
                          }`}
                        >
                          {photo ? (
                            <img
                              src={photo}
                              alt={player.displayName}
                              className="w-11 h-12 rounded-lg object-cover object-top border border-slate-300 shrink-0 bg-slate-900"
                            />
                          ) : (
                            <div className="w-11 h-12 rounded-lg bg-[#1e3a8a] text-amber-300 font-athletic font-black text-sm flex items-center justify-center shrink-0">
                              {getPlayerInitials(player.displayName)}
                            </div>
                          )}

                          <div className="min-w-0 flex-1">
                            <div
                              className={`font-extrabold text-sm truncate ${
                                selected ? 'text-white' : 'text-[#172554]'
                              }`}
                            >
                              {player.displayName}
                            </div>
                            <div
                              className={`text-[11px] font-bold ${
                                selected ? 'text-amber-300' : 'text-slate-500'
                              }`}
                            >
                              {isEs ? player.positionEs : player.position}
                            </div>
                          </div>

                          <div
                            className={`w-6 h-6 rounded-full border-2 flex items-center justify-center shrink-0 ${
                              selected
                                ? 'bg-amber-400 border-amber-300 text-slate-950'
                                : 'border-slate-300 bg-slate-50'
                            }`}
                          >
                            {selected && <CheckCircle2 className="w-4 h-4" />}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* ================= STEP 19: TEAM PULSE QUESTION & SUBMIT ================= */}
              {phase === 'pulse' && (
                <form
                  id="mv-cohesion-pulse-form"
                  onSubmit={handleSubmitAnonymousSurvey}
                  className="space-y-4"
                >
                  <div className="rounded-2xl bg-white border-2 border-[#1e3a8a] p-4 sm:p-5 space-y-3 shadow-xs">
                    <div className="inline-flex items-center gap-1.5 text-[11px] font-black uppercase tracking-wider text-[#1e3a8a]">
                      <MessageSquareText className="w-4 h-4" aria-hidden="true" />
                      <span>
                        {isEs ? 'Última Pregunta · Pulso del Equipo' : 'Final Question · Team Pulse'}
                      </span>
                    </div>
                    <label
                      htmlFor="mv-team-pulse-input"
                      className="block font-athletic text-lg sm:text-xl font-black text-[#172554]"
                    >
                      {isEs
                        ? 'Pulso del Equipo: ¿Qué es UNA cosa que todo el equipo puede hacer mejor juntos en las prácticas o juegos?'
                        : 'Team Pulse: What is ONE thing our whole squad can do better together in practice or games?'}
                    </label>
                    <textarea
                      id="mv-team-pulse-input"
                      required
                      rows={4}
                      value={teamPulse}
                      onChange={(e) => setTeamPulse(e.target.value.slice(0, 500))}
                      placeholder={
                        isEs
                          ? 'Ej. Hablar más fuerte en defensa, llegar listos para el calentamiento, apoyarnos cuando alguien falla un tiro...'
                          : 'e.g. Talk louder on help defense, hustle through every drill, keep lifting each other up after a missed shot...'
                      }
                      className="w-full rounded-xl border-2 border-slate-300 focus:border-[#1e3a8a] focus:outline-none px-3.5 py-2.5 text-sm text-slate-900 bg-slate-50"
                    />
                    <p className="text-[11px] font-semibold text-slate-500">
                      {isEs
                        ? 'Respuesta obligatoria (mínimo 3 caracteres). Totalmente anónima.'
                        : 'Required response (at least 3 characters). 100% anonymous.'}
                    </p>
                  </div>

                  <div className="rounded-2xl bg-emerald-50 border border-emerald-300 p-3.5 flex items-start gap-2.5 text-xs text-emerald-950">
                    <Lock className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" aria-hidden="true" />
                    <p className="font-semibold leading-relaxed">
                      {isEs
                        ? 'Privacidad garantizada: Tu nombre nunca se guarda y tus calificaciones jamás se muestran en este dispositivo después de enviar.'
                        : 'Privacy guaranteed: Your name is never recorded, and all ratings are wiped immediately from this device the moment you submit.'}
                    </p>
                  </div>

                  {submitError && (
                    <div className="rounded-xl bg-red-50 border border-red-300 px-3.5 py-2.5 text-xs font-bold text-red-800">
                      {submitError}
                    </div>
                  )}
                </form>
              )}

              {/* ================= STEP 20: CONFIRMATION & SHARED DEVICE RESET ================= */}
              {phase === 'done' && (
                <div className="py-4 text-center space-y-5">
                  <div className="w-16 h-16 rounded-2xl bg-emerald-100 border-2 border-emerald-400 text-emerald-700 flex items-center justify-center mx-auto">
                    <CheckCircle2 className="w-9 h-9" />
                  </div>

                  <div className="space-y-1.5 max-w-md mx-auto">
                    <span className="inline-block px-3 py-1 rounded-md bg-[#172554] text-amber-300 text-xs font-black tracking-wider tabular-nums">
                      {confirmedId}
                    </span>
                    <h3 className="font-athletic text-2xl sm:text-3xl font-black text-[#172554]">
                      {isEs
                        ? '¡Encuesta Anónima Enviada!'
                        : '100% Anonymous Survey Submitted!'}
                    </h3>
                    <p className="text-sm text-slate-700 leading-relaxed">
                      {isEs
                        ? 'Gracias por ser honesto y ayudar a los Blue Devils a crecer. Todas tus respuestas ya se borraron de esta pantalla.'
                        : 'Thank you for leading with honesty and helping the Monte Vista Blue Devils level up. All answers have been wiped from this screen.'}
                    </p>
                  </div>

                  <div className="rounded-2xl bg-amber-50 border-2 border-amber-300 p-4 max-w-md mx-auto space-y-3">
                    <p className="text-xs font-bold text-amber-950 flex items-center justify-center gap-1.5">
                      <Users className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span>
                        {isEs
                          ? '¿Usando un iPad o tableta compartida en la práctica?'
                          : 'Passing a shared practice iPad or tablet to a teammate?'}
                      </span>
                    </p>
                    <button
                      type="button"
                      onClick={handleResetForNextTeammate}
                      className="w-full min-h-[50px] px-4 py-3 rounded-xl bg-[#172554] hover:bg-[#1e3a8a] text-amber-300 font-black text-sm inline-flex items-center justify-center gap-2 shadow-sm transition-colors cursor-pointer"
                    >
                      <RefreshCw className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span>
                        {isEs
                          ? '🔄 Limpiar y Reiniciar para el Siguiente Compañero'
                          : '🔄 Clear & Reset for Next Teammate (Shared Practice Device)'}
                      </span>
                    </button>
                  </div>

                  <div>
                    <button
                      type="button"
                      onClick={handleWipeAndClose}
                      className="min-h-[44px] px-5 py-2 rounded-xl bg-slate-200 hover:bg-slate-300 text-slate-900 font-extrabold text-xs sm:text-sm cursor-pointer"
                    >
                      {isEs ? 'Volver a Herramientas del Jugador' : 'Return to Player Tools'}
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* STICKY FOOTER NAVIGATION (Steps 1–19) */}
            {(phase === 'rating' || phase === 'captain' || phase === 'pulse') && (
              <footer className="bg-white border-t border-slate-200 px-4 sm:px-6 py-3.5 flex items-center justify-between gap-3 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    if (phase === 'rating') handleBackFromRating();
                    else if (phase === 'captain') {
                      setCurrentIdx(Math.max(0, shuffledPlayers.length - 1));
                      setPhase('rating');
                    } else if (phase === 'pulse') {
                      setPhase('captain');
                    }
                  }}
                  disabled={submitting}
                  className="min-h-[46px] px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-extrabold text-sm inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>{isEs ? 'Atrás' : 'Back'}</span>
                </button>

                {phase === 'rating' && (
                  <button
                    type="button"
                    disabled={!currentCardComplete}
                    onClick={handleNextFromRating}
                    className="min-h-[46px] px-5 py-2.5 rounded-xl bg-[#172554] hover:bg-[#1e3a8a] disabled:bg-slate-300 disabled:text-slate-500 text-amber-300 font-black text-sm inline-flex items-center gap-2 shadow-xs transition-colors cursor-pointer disabled:cursor-not-allowed"
                  >
                    <span>
                      {currentIdx < shuffledPlayers.length - 1
                        ? isEs
                          ? 'Siguiente Compañero'
                          : 'Next Teammate'
                        : isEs
                          ? 'Ir al Voto de Capitán'
                          : 'Continue to Captain Ballot'}
                    </span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                )}

                {phase === 'captain' && (
                  <button
                    type="button"
                    disabled={!captainPick}
                    onClick={() => setPhase('pulse')}
                    className="min-h-[46px] px-5 py-2.5 rounded-xl bg-[#172554] hover:bg-[#1e3a8a] disabled:bg-slate-300 disabled:text-slate-500 text-amber-300 font-black text-sm inline-flex items-center gap-2 shadow-xs transition-colors cursor-pointer disabled:cursor-not-allowed"
                  >
                    <span>{isEs ? 'Continuar al Pulso' : 'Continue to Team Pulse'}</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                )}

                {phase === 'pulse' && (
                  <button
                    type="submit"
                    form="mv-cohesion-pulse-form"
                    disabled={submitting || teamPulse.trim().length < 3}
                    className="min-h-[46px] px-5 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 disabled:bg-slate-300 disabled:text-slate-500 text-white font-black text-sm inline-flex items-center gap-2 shadow-sm transition-colors cursor-pointer disabled:cursor-not-allowed"
                  >
                    <Lock className="w-4 h-4 shrink-0" />
                    <span>
                      {submitting
                        ? isEs
                          ? 'Enviando...'
                          : 'Submitting...'
                        : isEs
                          ? '🔒 Enviar Encuesta 100% Anónima'
                          : '🔒 Submit 100% Anonymous Survey'}
                    </span>
                  </button>
                )}
              </footer>
            )}
          </div>
        </div>
      )}
    </>
  );
};
