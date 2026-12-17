import {
  canonicalizeCohesionPlayerName,
  COHESION_SQUAD_10,
  CohesionPlayer,
  getCohesionPlayerByName,
  SURVEY_ROUND_OPTIONS,
} from '../data/cohesionSurveyData';
import { isActiveProgramMember } from '../data/masterRoster21';
import { safeGetStorage, safeSetStorage } from './helpers';

/**
 * Dedicated Google Apps Script Web App URL for the Anonymous 10-Player Team Cohesion Survey Vault.
 * Kept strictly separate from BOTH the Photo Gallery / SiteState URL and the Parent Sign-Off URL.
 */
export const DEFAULT_COHESION_SURVEY_WEBHOOK_URL =
  'https://script.google.com/macros/s/AKfycbyiyBC3sxOziGqpBd1_BD1XpC8Mj3z3B-4OSR1ZUTQU96UqQcLXbBGs29U-aGY2EX5a/exec';

const STORAGE_WEBHOOK_KEY = 'mv_cohesion_webhook_url';
const STORAGE_ACTIVE_ROUND_KEY = 'mv_active_survey_round';

export function getCohesionWebhookUrl(): string {
  const custom = safeGetStorage(STORAGE_WEBHOOK_KEY, '').trim();
  if (custom && /^https:\/\/script\.google\.com\//i.test(custom)) {
    return custom;
  }
  return DEFAULT_COHESION_SURVEY_WEBHOOK_URL;
}

export function setCohesionWebhookUrl(url: string): string {
  const cleaned = url.trim();
  if (!cleaned) {
    safeSetStorage(STORAGE_WEBHOOK_KEY, '');
    return DEFAULT_COHESION_SURVEY_WEBHOOK_URL;
  }
  safeSetStorage(STORAGE_WEBHOOK_KEY, cleaned);
  return cleaned;
}

export function resetCohesionWebhookUrl(): string {
  safeSetStorage(STORAGE_WEBHOOK_KEY, '');
  return DEFAULT_COHESION_SURVEY_WEBHOOK_URL;
}

export function getActiveSurveyRound(): string {
  const saved = safeGetStorage(STORAGE_ACTIVE_ROUND_KEY, '').trim();
  return saved || SURVEY_ROUND_OPTIONS[0];
}

export function setActiveSurveyRound(round: string): string {
  const cleaned = round.trim() || SURVEY_ROUND_OPTIONS[0];
  safeSetStorage(STORAGE_ACTIVE_ROUND_KEY, cleaned);
  return cleaned;
}

export interface CohesionRatingPayloadItem {
  name: string;
  position: string;
  orderShown: number;
  attitude: number;
  teamwork: number;
  execution: number;
  comment: string;
}

export interface CohesionSurveySubmissionPayload {
  submissionId: string;
  surveyRound: string;
  durationSec: number;
  captainPick: string;
  teamPulse: string;
  ratings: CohesionRatingPayloadItem[];
}

export interface CohesionSubmitResult {
  ok: boolean;
  submissionId: string;
  syncedToCloud: boolean;
  error?: string;
}

/**
 * STRICTLY ONE-WAY CORS-safe submission to Google Apps Script.
 * Never persists peer ratings, captain picks, or comments to localStorage on student devices.
 */
export async function submitCohesionSurvey(
  payload: CohesionSurveySubmissionPayload
): Promise<CohesionSubmitResult> {
  const url = getCohesionWebhookUrl();

  try {
    const res = await fetch(url, {
      method: 'POST',
      redirect: 'follow',
      headers: {
        'Content-Type': 'text/plain;charset=utf-8',
      },
      body: JSON.stringify(payload),
    });

    if (!res.ok) {
      return {
        ok: false,
        submissionId: payload.submissionId,
        syncedToCloud: false,
        error: `HTTP ${res.status}`,
      };
    }

    const text = await res.text();
    try {
      const parsed = JSON.parse(text) as { ok?: boolean; status?: string; error?: string };
      if (parsed.ok === false || parsed.status === 'error') {
        return {
          ok: false,
          submissionId: payload.submissionId,
          syncedToCloud: false,
          error: parsed.error || 'Apps Script returned an error.',
        };
      }
      return {
        ok: true,
        submissionId: payload.submissionId,
        syncedToCloud: true,
      };
    } catch {
      // Apps Script occasionally returns plain text "OK" on success
      if (res.ok) {
        return {
          ok: true,
          submissionId: payload.submissionId,
          syncedToCloud: true,
        };
      }
      return {
        ok: false,
        submissionId: payload.submissionId,
        syncedToCloud: false,
        error: 'Unexpected response format from Google Sheets.',
      };
    }
  } catch (err) {
    return {
      ok: false,
      submissionId: payload.submissionId,
      syncedToCloud: false,
      error: err instanceof Error ? err.message : 'Network error',
    };
  }
}

export interface PlayerFeedforwardNote {
  text: string;
  round?: string;
  timestamp?: string;
}

export interface PlayerCohesionMetrics {
  player: CohesionPlayer;
  ratingCount: number;
  attitudeAvg: number | null;
  teamworkAvg: number | null;
  executionAvg: number | null;
  overallAvg: number | null;
  captainVotes: number;
  avgOrderShown: number | null;
  comments: PlayerFeedforwardNote[];
  /** Constructive Position Mastery Lab focus areas (never punitive) */
  masteryFocusKeys: Array<'attitude' | 'teamwork' | 'execution'>;
}

export interface CaptainVoteEntry {
  canonicalName: string;
  displayName: string;
  position: string;
  votes: number;
  sharePct: number;
}

export interface TeamPulseEntry {
  id: string;
  text: string;
  round: string;
  timestamp: string;
  durationSec?: number;
}

export interface NormalizedRatingRecord {
  canonicalName: string;
  round: string;
  timestamp: string;
  orderShown: number | null;
  attitude: number | null;
  teamwork: number | null;
  execution: number | null;
  comment: string;
}

export interface NormalizedBallotRecord {
  submissionId: string;
  round: string;
  timestamp: string;
  durationSec?: number;
  captainPick: string;
  teamPulse: string;
}

export interface CohesionVaultRawData {
  ok: boolean;
  error?: string;
  fetchedAt: string;
  ballots: NormalizedBallotRecord[];
  ratings: NormalizedRatingRecord[];
  /** Fallback pre-aggregated metrics when Apps Script returns summary rows instead of raw rows */
  preAggregatedPlayers?: Map<
    string,
    {
      ratingCount: number;
      attitudeAvg: number | null;
      teamworkAvg: number | null;
      executionAvg: number | null;
      overallAvg: number | null;
      captainVotes: number;
      avgOrderShown: number | null;
      comments: PlayerFeedforwardNote[];
    }
  >;
  preAggregatedTotalBallots?: number;
  preAggregatedCaptainVotes?: Map<string, number>;
  preAggregatedPulses?: TeamPulseEntry[];
  availableRounds: string[];
}

export interface CohesionVaultViewModel {
  totalBallots: number;
  playerMetrics: PlayerCohesionMetrics[];
  captainLeaderboard: CaptainVoteEntry[];
  teamPulses: TeamPulseEntry[];
  teamOverallAvg: number | null;
  avgOrderRange: { min: number; max: number } | null;
  availableRounds: string[];
}

function toFiniteNumber(val: unknown): number | null {
  if (typeof val === 'number' && Number.isFinite(val)) return val;
  if (typeof val === 'string') {
    const cleaned = val.trim();
    if (!cleaned) return null;
    const n = Number(cleaned);
    return Number.isFinite(n) ? n : null;
  }
  return null;
}

function toTrimmedString(val: unknown): string {
  if (typeof val === 'string') return val.trim();
  if (typeof val === 'number' && Number.isFinite(val)) return String(val);
  return '';
}

function pickField(obj: Record<string, unknown>, keys: string[]): unknown {
  for (const k of keys) {
    if (obj[k] !== undefined && obj[k] !== null && obj[k] !== '') {
      return obj[k];
    }
  }
  // Case-insensitive & normalized fallback
  const lowerMap = new Map<string, unknown>();
  for (const [k, v] of Object.entries(obj)) {
    lowerMap.set(k.toLowerCase().replace(/[^a-z0-9]/g, ''), v);
  }
  for (const k of keys) {
    const norm = k.toLowerCase().replace(/[^a-z0-9]/g, '');
    const v = lowerMap.get(norm);
    if (v !== undefined && v !== null && v !== '') return v;
  }
  return undefined;
}

function parseMaybeArray(val: unknown): unknown[] {
  if (Array.isArray(val)) return val;
  return [];
}

/**
 * Fetches analytics from the PIN-protected Coach Vault Apps Script endpoint.
 * STRICT PRIVACY: Call ONLY after Coach PIN `C105` has been verified in Coach Tools.
 */
export async function fetchCohesionVaultAnalytics(pin: string): Promise<CohesionVaultRawData> {
  const url = getCohesionWebhookUrl();
  const sep = url.includes('?') ? '&' : '?';
  const fetchedAt = new Date().toISOString();

  try {
    const res = await fetch(`${url}${sep}pin=${encodeURIComponent(pin.trim().toUpperCase())}`, {
      method: 'GET',
      redirect: 'follow',
      cache: 'no-store',
    });

    if (!res.ok) {
      return {
        ok: false,
        error: `HTTP ${res.status}`,
        fetchedAt,
        ballots: [],
        ratings: [],
        availableRounds: [],
      };
    }

    const text = await res.text();
    let raw: Record<string, unknown>;
    try {
      const parsed = JSON.parse(text);
      if (!parsed || typeof parsed !== 'object') {
        throw new Error('Invalid JSON payload');
      }
      raw = parsed as Record<string, unknown>;
    } catch {
      return {
        ok: false,
        error: 'Apps Script returned non-JSON data.',
        fetchedAt,
        ballots: [],
        ratings: [],
        availableRounds: [],
      };
    }

    if (raw.ok === false || raw.status === 'error' || raw.authorized === false) {
      return {
        ok: false,
        error: toTrimmedString(raw.error || raw.message) || 'Access denied by Coach Vault.',
        fetchedAt,
        ballots: [],
        ratings: [],
        availableRounds: [],
      };
    }

    const ballots: NormalizedBallotRecord[] = [];
    const ratings: NormalizedRatingRecord[] = [];
    const roundsSet = new Set<string>();

    // 1. Parse raw ballot / submission arrays if present
    const rawBallots = parseMaybeArray(
      raw.ballots ?? raw.submissions ?? raw.ballotRows ?? raw.teamBallots
    );
    rawBallots.forEach((item, idx) => {
      if (!item || typeof item !== 'object') return;
      const rec = item as Record<string, unknown>;
      const round =
        toTrimmedString(pickField(rec, ['surveyRound', 'round', 'Survey_Round', 'Round'])) ||
        SURVEY_ROUND_OPTIONS[0];
      const timestamp = toTrimmedString(
        pickField(rec, ['timestamp', 'Timestamp', 'submittedAt', 'createdAt', 'date'])
      );
      const submissionId =
        toTrimmedString(pickField(rec, ['submissionId', 'Submission_ID', 'id'])) ||
        `BALLOT-${idx + 1}`;
      const captainRaw = toTrimmedString(
        pickField(rec, ['captainPick', 'Captain_Pick', 'captain', 'captainVote'])
      );
      const captainPick =
        captainRaw && isActiveProgramMember(captainRaw)
          ? canonicalizeCohesionPlayerName(captainRaw)
          : '';
      const teamPulse = toTrimmedString(
        pickField(rec, ['teamPulse', 'Team_Pulse', 'pulse', 'response', 'feedback'])
      );
      const durationSec =
        toFiniteNumber(pickField(rec, ['durationSec', 'Duration_Sec', 'duration'])) ?? undefined;

      roundsSet.add(round);
      ballots.push({
        submissionId,
        round,
        timestamp,
        durationSec,
        captainPick,
        teamPulse,
      });

      // Handle nested ratings inside ballot objects if present
      const nestedRatings = parseMaybeArray(rec.ratings);
      nestedRatings.forEach((nr) => {
        if (!nr || typeof nr !== 'object') return;
        const rObj = nr as Record<string, unknown>;
        const playerRaw = toTrimmedString(
          pickField(rObj, ['name', 'playerName', 'Player_Name', 'player', 'teammate'])
        );
        if (!playerRaw || !isActiveProgramMember(playerRaw)) return;
        const canonicalName = canonicalizeCohesionPlayerName(playerRaw);
        if (!canonicalName) return;
        ratings.push({
          canonicalName,
          round,
          timestamp,
          orderShown: toFiniteNumber(pickField(rObj, ['orderShown', 'Order_Shown', 'order'])),
          attitude: toFiniteNumber(
            pickField(rObj, ['attitude', 'Attitude', 'attitudeScore', 'Attitude_Effort'])
          ),
          teamwork: toFiniteNumber(
            pickField(rObj, ['teamwork', 'Teamwork', 'teamworkScore', 'Teamwork_Trust'])
          ),
          execution: toFiniteNumber(
            pickField(rObj, ['execution', 'Execution', 'executionScore', 'Court_Execution'])
          ),
          comment: toTrimmedString(
            pickField(rObj, ['comment', 'Comment', 'note', 'feedforward', 'notes'])
          ),
        });
      });
    });

    // 2. Parse flat raw rating rows if present
    const rawRatings = parseMaybeArray(
      raw.ratings ?? raw.rawRatings ?? raw.ratingRows ?? raw.rows ?? raw.responses
    );
    rawRatings.forEach((item) => {
      if (!item || typeof item !== 'object') return;
      const rec = item as Record<string, unknown>;
      const playerRaw = toTrimmedString(
        pickField(rec, ['name', 'playerName', 'Player_Name', 'player', 'teammate', 'Player'])
      );
      if (!playerRaw || !isActiveProgramMember(playerRaw)) return;
      const canonicalName = canonicalizeCohesionPlayerName(playerRaw);
      if (!canonicalName) return;

      const round =
        toTrimmedString(pickField(rec, ['surveyRound', 'round', 'Survey_Round', 'Round'])) ||
        SURVEY_ROUND_OPTIONS[0];
      const timestamp = toTrimmedString(
        pickField(rec, ['timestamp', 'Timestamp', 'submittedAt', 'createdAt', 'date'])
      );
      roundsSet.add(round);

      ratings.push({
        canonicalName,
        round,
        timestamp,
        orderShown: toFiniteNumber(pickField(rec, ['orderShown', 'Order_Shown', 'order'])),
        attitude: toFiniteNumber(
          pickField(rec, ['attitude', 'Attitude', 'attitudeScore', 'Attitude_Effort'])
        ),
        teamwork: toFiniteNumber(
          pickField(rec, ['teamwork', 'Teamwork', 'teamworkScore', 'Teamwork_Trust'])
        ),
        execution: toFiniteNumber(
          pickField(rec, ['execution', 'Execution', 'executionScore', 'Court_Execution'])
        ),
        comment: toTrimmedString(
          pickField(rec, ['comment', 'Comment', 'note', 'feedforward', 'notes'])
        ),
      });
    });

    // 3. Parse pre-aggregated player summary arrays if provided by Apps Script
    const preAggregatedPlayers = new Map<
      string,
      {
        ratingCount: number;
        attitudeAvg: number | null;
        teamworkAvg: number | null;
        executionAvg: number | null;
        overallAvg: number | null;
        captainVotes: number;
        avgOrderShown: number | null;
        comments: PlayerFeedforwardNote[];
      }
    >();

    const summaryArr = parseMaybeArray(
      raw.players ?? raw.summary ?? raw.playerSummary ?? raw.leaderboard ?? raw.matrix
    );
    summaryArr.forEach((item) => {
      if (!item || typeof item !== 'object') return;
      const rec = item as Record<string, unknown>;
      const rawName = toTrimmedString(
        pickField(rec, ['name', 'playerName', 'Player_Name', 'player', 'Player'])
      );
      if (!rawName || !isActiveProgramMember(rawName)) return;
      const canonicalName = canonicalizeCohesionPlayerName(rawName);
      if (!canonicalName) return;

      const attitudeAvg = toFiniteNumber(
        pickField(rec, ['attitudeAvg', 'avgAttitude', 'Attitude_Avg', 'attitude'])
      );
      const teamworkAvg = toFiniteNumber(
        pickField(rec, ['teamworkAvg', 'avgTeamwork', 'Teamwork_Avg', 'teamwork'])
      );
      const executionAvg = toFiniteNumber(
        pickField(rec, ['executionAvg', 'avgExecution', 'Execution_Avg', 'execution'])
      );
      const overallAvg =
        toFiniteNumber(pickField(rec, ['overallAvg', 'avgOverall', 'Overall_Avg', 'overall'])) ??
        (attitudeAvg !== null && teamworkAvg !== null && executionAvg !== null
          ? Number(((attitudeAvg + teamworkAvg + executionAvg) / 3).toFixed(2))
          : null);
      const captainVotes =
        toFiniteNumber(pickField(rec, ['captainVotes', 'Captain_Votes', 'votes', 'captainCount'])) ??
        0;
      const avgOrderShown = toFiniteNumber(
        pickField(rec, ['avgOrderShown', 'avgOrder', 'Avg_Order_Shown', 'orderAvg'])
      );
      const ratingCount =
        toFiniteNumber(pickField(rec, ['ratingCount', 'responses', 'count', 'ballots', 'n'])) ??
        (overallAvg !== null ? 1 : 0);

      const comments: PlayerFeedforwardNote[] = [];
      const rawComments = rec.comments ?? rec.notes ?? rec.feedforward;
      if (Array.isArray(rawComments)) {
        rawComments.forEach((c) => {
          if (typeof c === 'string' && c.trim()) {
            comments.push({ text: c.trim() });
          } else if (c && typeof c === 'object') {
            const cObj = c as Record<string, unknown>;
            const txt = toTrimmedString(pickField(cObj, ['text', 'comment', 'note']));
            if (txt) {
              comments.push({
                text: txt,
                round: toTrimmedString(pickField(cObj, ['surveyRound', 'round'])),
                timestamp: toTrimmedString(pickField(cObj, ['timestamp', 'date'])),
              });
            }
          }
        });
      }

      preAggregatedPlayers.set(canonicalName, {
        ratingCount,
        attitudeAvg,
        teamworkAvg,
        executionAvg,
        overallAvg,
        captainVotes,
        avgOrderShown,
        comments,
      });
    });

    // 4. Parse pre-aggregated captainVotes (object map or array)
    const preAggregatedCaptainVotes = new Map<string, number>();
    const rawCap = raw.captainVotes ?? raw.captainCounts ?? raw.captains;
    if (Array.isArray(rawCap)) {
      rawCap.forEach((item) => {
        if (!item || typeof item !== 'object') return;
        const rec = item as Record<string, unknown>;
        const rawCapName = toTrimmedString(pickField(rec, ['name', 'player', 'captainPick']));
        if (!rawCapName || !isActiveProgramMember(rawCapName)) return;
        const name = canonicalizeCohesionPlayerName(rawCapName);
        const votes = toFiniteNumber(pickField(rec, ['votes', 'count', 'total'])) ?? 0;
        if (name && votes > 0) {
          preAggregatedCaptainVotes.set(name, (preAggregatedCaptainVotes.get(name) || 0) + votes);
        }
      });
    } else if (rawCap && typeof rawCap === 'object') {
      for (const [k, v] of Object.entries(rawCap as Record<string, unknown>)) {
        if (!isActiveProgramMember(k)) continue;
        const name = canonicalizeCohesionPlayerName(k);
        const votes = toFiniteNumber(v) ?? 0;
        if (name && votes > 0) {
          preAggregatedCaptainVotes.set(name, (preAggregatedCaptainVotes.get(name) || 0) + votes);
        }
      }
    }

    // 5. Parse pre-aggregated teamPulses array
    const preAggregatedPulses: TeamPulseEntry[] = [];
    const rawPulses = parseMaybeArray(
      raw.teamPulses ?? raw.pulseResponses ?? raw.pulses ?? raw.teamPulseFeed
    );
    rawPulses.forEach((item, idx) => {
      if (typeof item === 'string' && item.trim()) {
        preAggregatedPulses.push({
          id: `pulse-${idx}`,
          text: item.trim(),
          round: SURVEY_ROUND_OPTIONS[0],
          timestamp: '',
        });
      } else if (item && typeof item === 'object') {
        const rec = item as Record<string, unknown>;
        const txt = toTrimmedString(
          pickField(rec, ['teamPulse', 'text', 'pulse', 'response', 'feedback', 'comment'])
        );
        if (!txt) return;
        const round =
          toTrimmedString(pickField(rec, ['surveyRound', 'round', 'Survey_Round'])) ||
          SURVEY_ROUND_OPTIONS[0];
        roundsSet.add(round);
        preAggregatedPulses.push({
          id:
            toTrimmedString(pickField(rec, ['submissionId', 'id'])) || `pulse-${idx}`,
          text: txt,
          round,
          timestamp: toTrimmedString(pickField(rec, ['timestamp', 'Timestamp', 'date'])),
          durationSec:
            toFiniteNumber(pickField(rec, ['durationSec', 'Duration_Sec'])) ?? undefined,
        });
      }
    });

    // 6. Available rounds array from Apps Script if explicitly listed
    parseMaybeArray(raw.rounds ?? raw.availableRounds).forEach((r) => {
      const s = toTrimmedString(r);
      if (s) roundsSet.add(s);
    });

    const preAggregatedTotalBallots =
      toFiniteNumber(
        pickField(raw, ['totalBallots', 'ballotCount', 'totalSubmissions', 'submissionsCount'])
      ) ?? undefined;

    return {
      ok: true,
      fetchedAt,
      ballots,
      ratings,
      preAggregatedPlayers: preAggregatedPlayers.size > 0 ? preAggregatedPlayers : undefined,
      preAggregatedTotalBallots,
      preAggregatedCaptainVotes:
        preAggregatedCaptainVotes.size > 0 ? preAggregatedCaptainVotes : undefined,
      preAggregatedPulses: preAggregatedPulses.length > 0 ? preAggregatedPulses : undefined,
      availableRounds: Array.from(roundsSet),
    };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : 'Network error',
      fetchedAt,
      ballots: [],
      ratings: [],
      availableRounds: [],
    };
  }
}

function avgOrNull(sum: number, count: number): number | null {
  if (count <= 0) return null;
  return Number((sum / count).toFixed(2));
}

function computeMasteryFocusKeys(
  attitudeAvg: number | null,
  teamworkAvg: number | null,
  executionAvg: number | null
): Array<'attitude' | 'teamwork' | 'execution'> {
  const keys: Array<'attitude' | 'teamwork' | 'execution'> = [];
  if (executionAvg !== null && executionAvg < 3.25) keys.push('execution');
  if (attitudeAvg !== null && attitudeAvg < 3.25) keys.push('attitude');
  if (teamworkAvg !== null && teamworkAvg < 3.25) keys.push('teamwork');
  return keys;
}

/**
 * Builds the Coach Cohesion Vault view model, filtering by round when raw rows exist
 * or gracefully rendering pre-aggregated Google Sheets summary metrics.
 */
export function buildCohesionVaultViewModel(
  raw: CohesionVaultRawData,
  roundFilter: string
): CohesionVaultViewModel {
  const filterAll = !roundFilter || roundFilter === 'ALL';

  const filteredBallots = filterAll
    ? raw.ballots
    : raw.ballots.filter((b) => b.round === roundFilter);
  const filteredRatings = filterAll
    ? raw.ratings
    : raw.ratings.filter((r) => r.round === roundFilter);

  const hasRawRatings = raw.ratings.length > 0;
  const hasRawBallots = raw.ballots.length > 0;

  // Captain counts
  const captainCountMap = new Map<string, number>();
  if (hasRawBallots) {
    filteredBallots.forEach((b) => {
      if (b.captainPick) {
        captainCountMap.set(b.captainPick, (captainCountMap.get(b.captainPick) || 0) + 1);
      }
    });
  } else if (raw.preAggregatedCaptainVotes) {
    raw.preAggregatedCaptainVotes.forEach((votes, name) => {
      captainCountMap.set(name, votes);
    });
  } else if (raw.preAggregatedPlayers) {
    raw.preAggregatedPlayers.forEach((m, name) => {
      if (m.captainVotes > 0) captainCountMap.set(name, m.captainVotes);
    });
  }

  // Player metrics across all 10 Active Official Roster members
  const playerMetrics: PlayerCohesionMetrics[] = COHESION_SQUAD_10.map((player) => {
    if (hasRawRatings) {
      const mine = filteredRatings.filter((r) => r.canonicalName === player.name);
      let attSum = 0;
      let attN = 0;
      let twSum = 0;
      let twN = 0;
      let exSum = 0;
      let exN = 0;
      let ordSum = 0;
      let ordN = 0;
      const comments: PlayerFeedforwardNote[] = [];

      mine.forEach((r) => {
        if (r.attitude !== null) {
          attSum += r.attitude;
          attN += 1;
        }
        if (r.teamwork !== null) {
          twSum += r.teamwork;
          twN += 1;
        }
        if (r.execution !== null) {
          exSum += r.execution;
          exN += 1;
        }
        if (r.orderShown !== null) {
          ordSum += r.orderShown;
          ordN += 1;
        }
        if (r.comment) {
          comments.push({
            text: r.comment,
            round: r.round,
            timestamp: r.timestamp,
          });
        }
      });

      const attitudeAvg = avgOrNull(attSum, attN);
      const teamworkAvg = avgOrNull(twSum, twN);
      const executionAvg = avgOrNull(exSum, exN);
      const validAvgs = [attitudeAvg, teamworkAvg, executionAvg].filter(
        (v): v is number => v !== null
      );
      const overallAvg =
        validAvgs.length > 0
          ? Number((validAvgs.reduce((a, b) => a + b, 0) / validAvgs.length).toFixed(2))
          : null;
      const avgOrderShown = avgOrNull(ordSum, ordN);
      const captainVotes = captainCountMap.get(player.name) || 0;

      return {
        player,
        ratingCount: mine.length,
        attitudeAvg,
        teamworkAvg,
        executionAvg,
        overallAvg,
        captainVotes,
        avgOrderShown,
        comments,
        masteryFocusKeys: computeMasteryFocusKeys(attitudeAvg, teamworkAvg, executionAvg),
      };
    }

    const pre = raw.preAggregatedPlayers?.get(player.name);
    if (pre) {
      const captainVotes = captainCountMap.get(player.name) ?? pre.captainVotes;
      return {
        player,
        ratingCount: pre.ratingCount,
        attitudeAvg: pre.attitudeAvg,
        teamworkAvg: pre.teamworkAvg,
        executionAvg: pre.executionAvg,
        overallAvg: pre.overallAvg,
        captainVotes,
        avgOrderShown: pre.avgOrderShown,
        comments: pre.comments,
        masteryFocusKeys: computeMasteryFocusKeys(
          pre.attitudeAvg,
          pre.teamworkAvg,
          pre.executionAvg
        ),
      };
    }

    return {
      player,
      ratingCount: 0,
      attitudeAvg: null,
      teamworkAvg: null,
      executionAvg: null,
      overallAvg: null,
      captainVotes: captainCountMap.get(player.name) || 0,
      avgOrderShown: null,
      comments: [],
      masteryFocusKeys: [],
    };
  });

  // Total ballots
  const inferredBallotsFromRatings =
    playerMetrics.reduce((max, m) => Math.max(max, m.ratingCount), 0);
  const totalBallots = hasRawBallots
    ? filteredBallots.length
    : raw.preAggregatedTotalBallots !== undefined
      ? raw.preAggregatedTotalBallots
      : inferredBallotsFromRatings;

  // Captain leaderboard sorted desc (active 10 Official Roster only)
  const activeCaptainEntries = Array.from(captainCountMap.entries()).filter(
    ([canonicalName, votes]) =>
      votes > 0 && isActiveProgramMember(canonicalName) && Boolean(getCohesionPlayerByName(canonicalName))
  );
  const totalCaptainVotes = activeCaptainEntries.reduce((sum, [, votes]) => sum + votes, 0);
  const captainLeaderboard: CaptainVoteEntry[] = activeCaptainEntries
    .map(([canonicalName, votes]) => {
      const p = getCohesionPlayerByName(canonicalName);
      return {
        canonicalName,
        displayName: p?.displayName || canonicalName,
        position: p?.position || '',
        votes,
        sharePct: totalCaptainVotes > 0 ? Math.round((votes / totalCaptainVotes) * 100) : 0,
      };
    })
    .sort((a, b) => b.votes - a.votes || a.displayName.localeCompare(b.displayName));

  // Team pulse responses feed
  const teamPulses: TeamPulseEntry[] = hasRawBallots
    ? filteredBallots
        .filter((b) => b.teamPulse.length > 0)
        .map((b) => ({
          id: b.submissionId,
          text: b.teamPulse,
          round: b.round,
          timestamp: b.timestamp,
          durationSec: b.durationSec,
        }))
        .reverse()
    : (raw.preAggregatedPulses || []).filter((p) => filterAll || p.round === roundFilter);

  // Team overall average
  const validOveralls = playerMetrics
    .map((m) => m.overallAvg)
    .filter((v): v is number => v !== null);
  const teamOverallAvg =
    validOveralls.length > 0
      ? Number((validOveralls.reduce((a, b) => a + b, 0) / validOveralls.length).toFixed(2))
      : null;

  const validOrders = playerMetrics
    .map((m) => m.avgOrderShown)
    .filter((v): v is number => v !== null);
  const avgOrderRange =
    validOrders.length > 0
      ? {
          min: Number(Math.min(...validOrders).toFixed(1)),
          max: Number(Math.max(...validOrders).toFixed(1)),
        }
      : null;

  return {
    totalBallots,
    playerMetrics,
    captainLeaderboard,
    teamPulses,
    teamOverallAvg,
    avgOrderRange,
    availableRounds: raw.availableRounds,
  };
}
