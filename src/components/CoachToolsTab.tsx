import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  CheckSquare,
  ChevronDown,
  ChevronUp,
  ClipboardCheck,
  Calendar,
  Hash,
  Languages,
  Printer,
  Scissors,
  Square,
  Users,
} from 'lucide-react';
import { ParentLang } from '../data/programData';
import {
  DivisionTierKey,
  getRoleMeta,
  PlayerGrade,
  sanitizeJerseyNumber,
  TradingCardsRosterState,
  TradingCardSlot,
} from '../data/tradingCardsData';
import { isCommittedMember } from '../data/masterRoster21';
import {
  fetchTradingCardsFromCloud,
  loadCachedTradingCardsRoster,
  saveCachedTradingCardsRoster,
} from '../utils/tradingCardsSync';
import { getPhoenixNow } from '../utils/helpers';

interface CoachToolsTabProps {
  lang: ParentLang;
}

type SquadPreset = 'all' | 'active' | 'managers';
type SlipPrintLang = 'en' | 'bilingual';

interface SlipSubjectRow {
  num: number;
  en: string;
  es: string;
}

const SLIP_SUBJECT_ROWS: SlipSubjectRow[] = [
  { num: 1, en: 'ELA / Reading', es: 'Lectura / Inglés' },
  { num: 2, en: 'Math', es: 'Matemáticas' },
  { num: 3, en: 'Science', es: 'Ciencias' },
  { num: 4, en: 'Social Studies', es: 'Estudios Sociales' },
  { num: 5, en: 'Specials / PE / Elective', es: 'Electiva / Ed. Física' },
  { num: 6, en: 'Homeroom / Other', es: 'Salón Base / Otra' },
];

function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

function toIsoDate(date: Date): string {
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;
}

function parseIsoDateLocal(iso: string): Date | null {
  const m = iso.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!m) return null;
  const year = Number.parseInt(m[1], 10);
  const month = Number.parseInt(m[2], 10) - 1;
  const day = Number.parseInt(m[3], 10);
  const d = new Date(year, month, day, 12, 0, 0);
  return Number.isNaN(d.getTime()) ? null : d;
}

function shiftIsoDate(iso: string, deltaDays: number): string {
  const d = parseIsoDateLocal(iso);
  if (!d) return iso;
  d.setDate(d.getDate() + deltaDays);
  return toIsoDate(d);
}

/**
 * Computes the upcoming Friday from Phoenix MST today.
 * Mon..Fri -> that week's Friday (0..4 days ahead).
 * Sat -> next Friday (+6 days). Sun -> coming Friday (+5 days).
 */
function getUpcomingFridayIso(): string {
  const { isoDate, dow } = getPhoenixNow(); // 0 Sun .. 6 Sat
  let addDays = 0;
  if (dow === 6) {
    addDays = 6;
  } else if (dow === 0) {
    addDays = 5;
  } else {
    addDays = 5 - dow;
  }
  return shiftIsoDate(isoDate, addDays);
}

function formatSlipDate(iso: string, mode: 'en' | 'es' = 'en'): string {
  const d = parseIsoDateLocal(iso);
  if (!d) return iso || '____________';
  const locale = mode === 'es' ? 'es-US' : 'en-US';
  return new Intl.DateTimeFormat(locale, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(d);
}

function formatSlipGrade(grade: PlayerGrade, slipLang: SlipPrintLang): string {
  if (grade === '8th') return slipLang === 'bilingual' ? '8th Grade / 8.°' : '8th Grade';
  if (grade === '7th') return slipLang === 'bilingual' ? '7th Grade / 7.°' : '7th Grade';
  if (grade === '6th') return slipLang === 'bilingual' ? '6th Grade / 6.°' : '6th Grade';
  if (grade === '7th/6th') return slipLang === 'bilingual' ? '6th / 7th Grade' : '6th / 7th Grade';
  return '________';
}

function formatJerseyForSlip(rawJersey: string): string {
  const clean = (rawJersey || '').trim().toUpperCase();
  if (!clean || clean === 'TBD') return '#_____';
  return `#${clean}`;
}

function isJerseyAssigned(rawJersey: string): boolean {
  const clean = (rawJersey || '').trim().toUpperCase();
  return Boolean(clean && clean !== 'TBD');
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function getTierBadgeLabel(tier: DivisionTierKey, lang: ParentLang): string {
  if (tier === 'roster') return lang === 'es' ? 'Plantel' : 'Roster';
  if (tier === 'reserve') return lang === 'es' ? 'Reserva' : 'Reserve';
  return lang === 'es' ? 'Ops' : 'Ops';
}

function filterStudentsByPreset(
  students: TradingCardSlot[],
  preset: SquadPreset
): TradingCardSlot[] {
  if (preset === 'active') return students.filter((s) => s.tier === 'roster' || s.tier === 'reserve');
  if (preset === 'managers') return students.filter((s) => s.tier === 'ops');
  return students;
}

interface SlipRenderData {
  key: string;
  isBlankSpare: boolean;
  displayName: string;
  gradeLabel: string;
  jerseyLabel: string;
  tierRoleTag: string;
}

function buildSlipHtml(
  slip: SlipRenderData,
  weekEndingFormatted: string,
  dueDateFormatted: string,
  slipLang: SlipPrintLang
): string {
  const isBi = slipLang === 'bilingual';

  const headerTitle = isBi
    ? 'MONTE VISTA BLUE DEVILS BOYS BASKETBALL · WEEKLY ACADEMIC ELIGIBILITY / ELEGIBILIDAD SEMANAL (CSD)'
    : 'MONTE VISTA BLUE DEVILS BOYS BASKETBALL · WEEKLY ACADEMIC ELIGIBILITY CHECK (CSD)';
  const headerReturn = isBi
    ? 'Return to Coach Green (Room C105) / Entregar en Salón C105'
    : 'Return to Coach Green (Room C105)';

  const identityBlock = slip.isBlankSpare
    ? `
      <div class="student-name-row">
        <div class="blank-name-line">${isBi ? 'STUDENT NAME / NOMBRE DEL ALUMNO:' : 'STUDENT NAME:'} <span class="blank-underline"></span></div>
        <span class="spare-tag">${isBi ? 'WALK-ON / EXTRA SLIP' : 'EXTRA / SPARE SLIP'}</span>
      </div>
    `
    : `
      <div class="student-name-row">
        <div class="student-name">${escapeHtml(slip.displayName)}</div>
        <div class="student-tier-tag">${escapeHtml(slip.tierRoleTag)}</div>
      </div>
    `;

  const rowsHtml = SLIP_SUBJECT_ROWS.map((row) => {
    const label = isBi
      ? `<strong>${row.num}. ${escapeHtml(row.en)}</strong> <span class="sub-es">/ ${escapeHtml(row.es)}</span>`
      : `<strong>${row.num}. ${escapeHtml(row.en)}</strong>`;
    return `
      <tr>
        <td class="col-subject">${label}</td>
        <td class="col-grade"></td>
        <td class="col-missing">Y &nbsp;/&nbsp; N</td>
        <td class="col-behavior">S &nbsp;/&nbsp; N &nbsp;/&nbsp; U</td>
        <td class="col-decision"><span class="chk">&#9744;</span> ELG &nbsp;<span class="chk">&#9744;</span> INELG</td>
        <td class="col-sig"></td>
      </tr>
    `;
  }).join('');

  const policyText = isBi
    ? `<strong>CSD Policy / Política CSD:</strong> Student-athletes must maintain a <strong>C (70%) or higher in ALL classes</strong> and respectful citizenship. <strong>ZERO EXCEPTIONS:</strong> If <strong>ANY</strong> teacher marks <strong>INELIGIBLE</strong> (academics or behavior), the student <strong>WILL NOT PLAY</strong>. <em>(Si CUALQUIER maestro marca INELG por calificaciones o conducta, el alumno NO JUGARÁ.)</em>`
    : `<strong>Creighton School District Policy:</strong> Student-athletes must maintain a <strong>C (70%) or higher in ALL classes</strong> and respectful campus citizenship to participate in practices and games. <strong>ZERO EXCEPTIONS:</strong> If <strong>ANY</strong> teacher marks a student <strong>INELIGIBLE</strong> (academics or behavior), that student <strong>WILL NOT PLAY</strong>.`;

  return `
    <section class="eligibility-slip">
      <div>
        <div class="slip-header">
          <span class="slip-header-title">${escapeHtml(headerTitle)}</span>
          <span class="slip-header-return">${escapeHtml(headerReturn)}</span>
        </div>

        <div class="identity-box">
          ${identityBlock}
          <div class="vitals-grid">
            <div class="vital-cell">
              <span class="vital-label">${isBi ? 'GRADE / GRADO' : 'GRADE'}</span>
              <span class="vital-val">${escapeHtml(slip.gradeLabel)}</span>
            </div>
            <div class="vital-cell">
              <span class="vital-label">${isBi ? 'JERSEY / CAMISETA' : 'JERSEY #'}</span>
              <span class="vital-val">${escapeHtml(slip.jerseyLabel)}</span>
            </div>
            <div class="vital-cell">
              <span class="vital-label">${isBi ? 'CHECK / DUE DATE · ENTREGA' : 'CHECK / DUE DATE'}</span>
              <span class="vital-val">${escapeHtml(dueDateFormatted)}</span>
            </div>
            <div class="vital-cell">
              <span class="vital-label">${isBi ? 'WEEK ENDING / SEMANA' : 'WEEK ENDING'}</span>
              <span class="vital-val">${escapeHtml(weekEndingFormatted)}</span>
            </div>
          </div>
        </div>
      </div>

      <table class="grade-table">
        <thead>
          <tr>
            <th style="width: 26%;">${isBi ? 'Per / Subject · Materia' : 'Per / Subject'}</th>
            <th style="width: 13%;">${isBi ? 'Grade & %<br/>(C / 70%+)' : 'Grade & %<br/>(C / 70%+ Req.)'}</th>
            <th style="width: 11%;">${isBi ? 'Missing?<br/>(Faltantes)' : 'Missing Work?<br/>(Circle)'}</th>
            <th style="width: 13%;">${isBi ? 'Behavior<br/>(Conducta)' : 'Behavior / Effort<br/>(Circle)'}</th>
            <th style="width: 19%;">${isBi ? 'Teacher Decision<br/>(¿Elegible?)' : 'Teacher Decision<br/>(Required)'}</th>
            <th style="width: 18%;">${isBi ? 'Teacher Sig. / Time<br/>(Firma y Hora)' : 'Teacher Signature<br/>&amp; Time / Initials'}</th>
          </tr>
        </thead>
        <tbody>
          ${rowsHtml}
        </tbody>
      </table>

      <div class="slip-footer">
        <div class="policy-box">${policyText}</div>
        <div class="sign-row">
          <div class="sign-item sign-student">
            <strong>${isBi ? 'Student / Alumno:' : 'Student Signature:'}</strong>
            <span class="sign-line"></span>
          </div>
          <div class="sign-item sign-parent">
            <strong>${isBi ? 'Parent Init. (<C):' : 'Parent Initials (if < C):'}</strong>
            <span class="sign-line"></span>
          </div>
          <div class="sign-item sign-coach">
            <strong>${isBi ? 'Coach C105:' : 'Coach Check:'}</strong>
            <span class="coach-opt"><span class="chk">&#9744;</span> CLEARED</span>
            <span class="coach-opt"><span class="chk">&#9744;</span> STUDY HALL / HOLD</span>
          </div>
        </div>
      </div>
    </section>
  `;
}

function buildPrintableBatchDocumentHtml(
  pairs: Array<[SlipRenderData, SlipRenderData]>,
  weekEndingFormatted: string,
  dueDateFormatted: string,
  slipLang: SlipPrintLang
): string {
  const cutLabel =
    slipLang === 'bilingual'
      ? '&#9986; CUT HERE / CORTAR AQU&Iacute;'
      : '&#9986; CUT HERE / CORTAR AQU&Iacute;';

  const sheetsHtml = pairs
    .map(
      ([topSlip, bottomSlip]) => `
        <div class="print-sheet">
          ${buildSlipHtml(topSlip, weekEndingFormatted, dueDateFormatted, slipLang)}
          <div class="cut-guide">
            <div class="cut-line"></div>
            <span class="cut-label">${cutLabel}</span>
          </div>
          ${buildSlipHtml(bottomSlip, weekEndingFormatted, dueDateFormatted, slipLang)}
        </div>
      `
    )
    .join('');

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>Monte Vista Blue Devils — Weekly Eligibility Slips (${escapeHtml(weekEndingFormatted)})</title>
  <style>
    @page {
      size: letter portrait;
      margin: 0.25in 0.35in;
    }
    * {
      box-sizing: border-box;
      -webkit-print-color-adjust: exact !important;
      print-color-adjust: exact !important;
    }
    html, body {
      margin: 0;
      padding: 0;
      background: #ffffff;
      color: #000000;
      font-family: Arial, Helvetica, sans-serif;
    }
    .print-sheet {
      width: 100%;
      height: 10.42in;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      page-break-after: always;
      break-after: page;
    }
    .print-sheet:last-child {
      page-break-after: auto;
      break-after: auto;
    }
    .eligibility-slip {
      width: 100%;
      height: 4.98in;
      max-height: 4.98in;
      overflow: hidden;
      border: 1.6pt solid #000000;
      padding: 0.11in 0.15in;
      background: #ffffff;
      color: #000000;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
    }
    .slip-header {
      display: flex;
      justify-content: space-between;
      align-items: baseline;
      gap: 8pt;
      background: #f3f4f6;
      border-bottom: 1.2pt solid #000000;
      padding: 3pt 6pt;
      margin: -0.11in -0.15in 5pt -0.15in;
    }
    .slip-header-title {
      font-size: 7.4pt;
      font-weight: 800;
      letter-spacing: 0.25pt;
      text-transform: uppercase;
    }
    .slip-header-return {
      font-size: 7.2pt;
      font-weight: 700;
      white-space: nowrap;
    }
    .identity-box {
      margin-bottom: 4pt;
    }
    .student-name-row {
      display: flex;
      justify-content: space-between;
      align-items: baseline;
      gap: 8pt;
      margin-bottom: 4pt;
    }
    .student-name {
      font-size: 22pt;
      font-weight: 900;
      line-height: 1.04;
      letter-spacing: -0.2pt;
      color: #000000;
    }
    .student-tier-tag {
      font-size: 8.5pt;
      font-weight: 800;
      text-transform: uppercase;
      border: 1pt solid #000000;
      padding: 1.5pt 5pt;
      white-space: nowrap;
    }
    .blank-name-line {
      font-size: 13pt;
      font-weight: 900;
      display: flex;
      align-items: baseline;
      flex: 1;
      gap: 6pt;
    }
    .blank-underline {
      flex: 1;
      border-bottom: 1.5pt solid #000000;
      height: 14pt;
      display: inline-block;
    }
    .spare-tag {
      font-size: 8pt;
      font-weight: 800;
      border: 1pt solid #000000;
      padding: 1.5pt 5pt;
      white-space: nowrap;
    }
    .vitals-grid {
      display: grid;
      grid-template-columns: 1.05fr 0.85fr 1.25fr 1.25fr;
      border: 1pt solid #000000;
    }
    .vital-cell {
      padding: 2.5pt 5pt;
      border-right: 1pt solid #000000;
      display: flex;
      flex-direction: column;
      justify-content: center;
    }
    .vital-cell:last-child {
      border-right: none;
    }
    .vital-label {
      font-size: 6.4pt;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.25pt;
      line-height: 1.1;
    }
    .vital-val {
      font-size: 10.5pt;
      font-weight: 900;
      line-height: 1.15;
      margin-top: 1pt;
    }
    .grade-table {
      width: 100%;
      border-collapse: collapse;
      table-layout: fixed;
      margin: 2pt 0 4pt 0;
    }
    .grade-table th,
    .grade-table td {
      border: 1pt solid #000000;
      padding: 2.5pt 4pt;
      vertical-align: middle;
    }
    .grade-table thead th {
      background: #f3f4f6;
      font-size: 7.2pt;
      font-weight: 800;
      text-align: center;
      line-height: 1.12;
      padding: 3pt 3pt;
    }
    .grade-table thead th:first-child {
      text-align: left;
      padding-left: 5pt;
    }
    .grade-table tbody td {
      height: 0.34in;
      font-size: 8.5pt;
    }
    .col-subject {
      text-align: left;
      padding-left: 5pt !important;
      line-height: 1.12;
    }
    .sub-es {
      font-size: 7.2pt;
      font-weight: 400;
    }
    .col-missing,
    .col-behavior,
    .col-decision {
      text-align: center;
      font-weight: 700;
      font-size: 8.2pt;
      white-space: nowrap;
    }
    .chk {
      font-size: 10.5pt;
      line-height: 1;
      vertical-align: -0.5pt;
    }
    .slip-footer {
      display: flex;
      flex-direction: column;
      gap: 4pt;
    }
    .policy-box {
      border: 1pt solid #000000;
      background: #f3f4f6;
      padding: 3pt 5pt;
      font-size: 7.1pt;
      line-height: 1.24;
    }
    .sign-row {
      display: flex;
      align-items: baseline;
      justify-content: space-between;
      gap: 8pt;
      font-size: 8pt;
      padding-top: 2pt;
    }
    .sign-item {
      display: flex;
      align-items: baseline;
      gap: 4pt;
      white-space: nowrap;
    }
    .sign-student {
      flex: 1.25;
    }
    .sign-parent {
      flex: 0.9;
    }
    .sign-coach {
      flex: 0 0 auto;
      gap: 6pt;
    }
    .sign-line {
      flex: 1;
      border-bottom: 1pt solid #000000;
      min-width: 48pt;
      height: 9pt;
      display: inline-block;
    }
    .coach-opt {
      font-weight: 800;
      font-size: 7.8pt;
    }
    .cut-guide {
      height: 0.34in;
      display: flex;
      align-items: center;
      justify-content: center;
      position: relative;
    }
    .cut-line {
      position: absolute;
      left: 0;
      right: 0;
      top: 50%;
      border-top: 1pt dashed #000000;
    }
    .cut-label {
      position: relative;
      z-index: 1;
      background: #ffffff;
      padding: 0 8pt;
      font-size: 7.5pt;
      font-weight: 800;
      letter-spacing: 0.8pt;
      text-transform: uppercase;
    }
  </style>
</head>
<body>
  ${sheetsHtml}
</body>
</html>`;
}

export const CoachToolsTab: React.FC<CoachToolsTabProps> = ({ lang }) => {
  const isEs = lang === 'es';

  // Authoritative Boys roster loaded from localStorage + synced from cloud on mount
  const [rosterState, setRosterState] = useState<TradingCardsRosterState>(() =>
    loadCachedTradingCardsRoster('boys')
  );
  const localEditedRef = useRef(false);
  const [jerseySavedFlash, setJerseySavedFlash] = useState(false);

  // Weekly dates: auto-populated to upcoming Friday & Thursday of that same week
  const [weekEndingIso, setWeekEndingIso] = useState<string>(() => getUpcomingFridayIso());
  const [dueDateIso, setDueDateIso] = useState<string>(() =>
    shiftIsoDate(getUpcomingFridayIso(), -1)
  );

  // Squad preset + checked student codes (defaults to All 21 active program members = 11 sheets)
  const [squadPreset, setSquadPreset] = useState<SquadPreset>('all');
  const [selectedCodes, setSelectedCodes] = useState<Set<string>>(() => {
    const initial = loadCachedTradingCardsRoster('boys').cards.filter(
      (c) => c.visible !== false && c.displayName.trim().length > 0
    );
    return new Set(filterStudentsByPreset(initial, 'all').map((c) => c.cardCode));
  });

  // UI toggles
  const [slipLang, setSlipLang] = useState<SlipPrintLang>('en');
  const [checklistOpen, setChecklistOpen] = useState(false);
  const [jerseyDrawerOpen, setJerseyDrawerOpen] = useState(false);
  const [jerseyFilterActiveOnly, setJerseyFilterActiveOnly] = useState(true);
  const [printingNotice, setPrintingNotice] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    fetchTradingCardsFromCloud('boys')
      .then((res) => {
        if (!active || localEditedRef.current) return;
        if (res.syncedFromCloud && res.roster?.cards?.length) {
          setRosterState(res.roster);
        }
      })
      .catch(() => {
        // Offline / fallback to cached roster silently
      });
    return () => {
      active = false;
    };
  }, []);

  // All 21 authoritative Boys students, strictly sorted alphabetically by First Name
  const allStudentsSorted = useMemo(() => {
    return rosterState.cards
      .filter(
        (c) =>
          c.visible !== false &&
          c.displayName.trim().length > 0 &&
          isCommittedMember(c.displayName, c.cardCode)
      )
      .slice()
      .sort((a, b) => a.displayName.localeCompare(b.displayName, 'en', { sensitivity: 'base' }));
  }, [rosterState.cards]);

  const activeCount = useMemo(
    () => allStudentsSorted.filter((s) => s.tier === 'roster' || s.tier === 'reserve').length,
    [allStudentsSorted]
  );
  const rosterOnlyCount = useMemo(
    () => allStudentsSorted.filter((s) => s.tier === 'roster').length,
    [allStudentsSorted]
  );
  const managersCount = useMemo(
    () => allStudentsSorted.filter((s) => s.tier === 'ops').length,
    [allStudentsSorted]
  );
  const totalProgramCount = allStudentsSorted.length;

  const presetStudents = useMemo(
    () => filterStudentsByPreset(allStudentsSorted, squadPreset),
    [allStudentsSorted, squadPreset]
  );

  // Selected students ready for printing (alphabetical by First Name)
  const studentsToPrint = useMemo(
    () => presetStudents.filter((s) => selectedCodes.has(s.cardCode)),
    [presetStudents, selectedCodes]
  );

  const assignedActiveJerseyCount = useMemo(() => {
    const active = allStudentsSorted.filter((s) => s.tier === 'roster' || s.tier === 'reserve');
    return active.filter((s) => isJerseyAssigned(s.jerseyNumber)).length;
  }, [allStudentsSorted]);

  const weekEndingFormatted = useMemo(
    () => formatSlipDate(weekEndingIso, 'en'),
    [weekEndingIso]
  );
  const dueDateFormatted = useMemo(() => formatSlipDate(dueDateIso, 'en'), [dueDateIso]);

  // Build paired 2-per-page sheet array, adding a blank walk-on/spare slip when count is odd
  const sheetPairs = useMemo<Array<[SlipRenderData, SlipRenderData]>>(() => {
    if (studentsToPrint.length === 0) return [];
    const slips: SlipRenderData[] = studentsToPrint.map((s) => {
      const roleMeta = getRoleMeta(s.role);
      const tierLabel =
        s.tier === 'roster' ? 'ROSTER' : s.tier === 'reserve' ? 'RESERVE' : 'TEAM MANAGER';
      return {
        key: s.cardCode,
        isBlankSpare: false,
        displayName: s.displayName,
        gradeLabel: formatSlipGrade(s.grade, slipLang),
        jerseyLabel: formatJerseyForSlip(s.jerseyNumber),
        tierRoleTag: `${tierLabel} · ${roleMeta.shortEn}`,
      };
    });

    if (slips.length % 2 === 1) {
      slips.push({
        key: 'blank-spare-slip',
        isBlankSpare: true,
        displayName: '',
        gradeLabel: '________',
        jerseyLabel: '#_____',
        tierRoleTag: 'EXTRA / WALK-ON',
      });
    }

    const pairs: Array<[SlipRenderData, SlipRenderData]> = [];
    for (let i = 0; i < slips.length; i += 2) {
      pairs.push([slips[i], slips[i + 1]]);
    }
    return pairs;
  }, [studentsToPrint, slipLang]);

  const hasSpareSlip = studentsToPrint.length > 0 && studentsToPrint.length % 2 === 1;

  const handleWeekEndingChange = (nextIso: string) => {
    setWeekEndingIso(nextIso);
    if (nextIso) {
      setDueDateIso(shiftIsoDate(nextIso, -1));
    }
  };

  const handleSelectPreset = (preset: SquadPreset) => {
    setSquadPreset(preset);
    const matching = filterStudentsByPreset(allStudentsSorted, preset);
    setSelectedCodes(new Set(matching.map((s) => s.cardCode)));
  };

  const handleToggleStudent = (cardCode: string) => {
    setSelectedCodes((prev) => {
      const next = new Set(prev);
      if (next.has(cardCode)) {
        next.delete(cardCode);
      } else {
        next.add(cardCode);
      }
      return next;
    });
  };

  const handleSelectAllInPreset = () => {
    setSelectedCodes(new Set(presetStudents.map((s) => s.cardCode)));
  };

  const handleDeselectAllInPreset = () => {
    setSelectedCodes(new Set());
  };

  const handleJerseyInputChange = (cardCode: string, rawVal: string) => {
    localEditedRef.current = true;
    const trimmed = rawVal.toUpperCase().replace(/[^0-9A-Z]/g, '').slice(0, 4);
    const sanitized = trimmed ? sanitizeJerseyNumber(trimmed) : 'TBD';
    setRosterState((prev) => {
      const next: TradingCardsRosterState = {
        ...prev,
        updatedAt: new Date().toISOString(),
        cards: prev.cards.map((c) =>
          c.cardCode === cardCode ? { ...c, jerseyNumber: sanitized } : c
        ),
      };
      saveCachedTradingCardsRoster(next, 'boys');
      return next;
    });
    setJerseySavedFlash(true);
    window.setTimeout(() => setJerseySavedFlash(false), 1800);
  };

  const handleBatchPrint = () => {
    if (sheetPairs.length === 0) return;

    const html = buildPrintableBatchDocumentHtml(
      sheetPairs,
      weekEndingFormatted,
      dueDateFormatted,
      slipLang
    );

    const existing = document.getElementById('mv-eligibility-batch-print-frame');
    if (existing) existing.remove();

    const iframe = document.createElement('iframe');
    iframe.id = 'mv-eligibility-batch-print-frame';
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

    setPrintingNotice(
      isEs
        ? `Enviando ${sheetPairs.length} hojas (${studentsToPrint.length} boletas${hasSpareSlip ? ' + 1 extra en blanco' : ''}) a la impresora...`
        : `Sending ${sheetPairs.length} sheets (${studentsToPrint.length} pre-filled slips${hasSpareSlip ? ' + 1 blank spare' : ''}) to print dialog...`
    );

    const cleanup = () => {
      window.setTimeout(() => {
        const frame = document.getElementById('mv-eligibility-batch-print-frame');
        if (frame) frame.remove();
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
      window.setTimeout(() => setPrintingNotice(null), 4000);
    }, 180);
  };

  const jerseyEditorStudents = useMemo(
    () =>
      jerseyFilterActiveOnly
        ? allStudentsSorted.filter((s) => s.tier === 'roster' || s.tier === 'reserve')
        : allStudentsSorted,
    [allStudentsSorted, jerseyFilterActiveOnly]
  );

  return (
    <div className="space-y-6">
      {/* TOP CONTROL CARD (HIDDEN WHEN PRINTING) */}
      <section className="print:hidden rounded-3xl bg-white border-2 border-blue-200 shadow-sm overflow-hidden">
        {/* Header Banner */}
        <div className="bg-gradient-to-r from-[#0B2351] via-[#123678] to-[#0B2351] text-white px-5 py-5 sm:px-6 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-2 text-[11px] font-black uppercase tracking-wider text-[#FCD34D]">
              <ClipboardCheck className="w-4 h-4" />
              <span>
                {isEs
                  ? 'Herramientas del Entrenador · Impresora Semanal CSD'
                  : 'Coach Tools · 1-Click Weekly Eligibility Batch Printer'}
              </span>
            </div>
            <h2 className="text-xl sm:text-2xl font-black tracking-tight text-white">
              {isEs
                ? 'Boletas Semanales de Elegibilidad (2 por Hoja)'
                : 'Weekly Academic Eligibility Half-Page Slips (2 Per Page)'}
            </h2>
            <p className="text-xs sm:text-sm text-blue-100 max-w-2xl">
              {isEs
                ? 'Pre-llenadas alfabéticamente por nombre con grado, camiseta y fechas semanales. Impresión blanco y negro lista para guillotina en Salón C105 (Co-Entrenadores Green y Nair).'
                : 'Pre-filled alphabetically by first name with grade, jersey #, and weekly dates. Pure black-and-white school copier layout with exact midpoint cut line for Room C105.'}
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={handleBatchPrint}
              disabled={sheetPairs.length === 0}
              className="inline-flex items-center justify-center gap-2.5 px-5 py-3.5 rounded-2xl bg-[#F59E0B] hover:bg-[#FBBF24] disabled:bg-slate-600 disabled:text-slate-300 text-slate-950 font-black text-sm shadow-md transition-colors cursor-pointer disabled:cursor-not-allowed"
            >
              <Printer className="w-5 h-5 shrink-0" />
              <span>
                {isEs
                  ? 'Imprimir Boletas Pre-Llenadas (2 por Hoja)'
                  : 'One-Click Print Pre-Filled Half-Page Slips (2 Per Page)'}
              </span>
            </button>
          </div>
        </div>

        {/* Control Grid */}
        <div className="p-5 sm:p-6 space-y-5">
          {printingNotice && (
            <div className="rounded-xl bg-emerald-50 border border-emerald-300 px-4 py-2.5 text-xs font-bold text-emerald-900 flex items-center gap-2">
              <Check className="w-4 h-4 text-emerald-700 shrink-0" />
              <span>{printingNotice}</span>
            </div>
          )}

          {/* Row 1: Dates + Print Language */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="rounded-2xl bg-slate-50 border border-slate-200 p-3.5">
              <label
                htmlFor="mv-week-ending-date"
                className="flex items-center gap-1.5 text-[11px] font-black uppercase tracking-wider text-[#0B2351]"
              >
                <Calendar className="w-3.5 h-3.5 text-blue-700" />
                <span>{isEs ? 'Fin de Semana (Viernes)' : 'Week Ending Date (Friday)'}</span>
              </label>
              <input
                id="mv-week-ending-date"
                type="date"
                value={weekEndingIso}
                onChange={(e) => handleWeekEndingChange(e.target.value)}
                className="mt-2 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-bold text-slate-900 focus:border-blue-600 focus:outline-none"
              />
              <p className="mt-1.5 text-xs font-semibold text-slate-600">
                {isEs ? 'En boleta:' : 'Prints as:'}{' '}
                <span className="font-black text-slate-900">{weekEndingFormatted}</span>
              </p>
            </div>

            <div className="rounded-2xl bg-slate-50 border border-slate-200 p-3.5">
              <label
                htmlFor="mv-due-back-date"
                className="flex items-center gap-1.5 text-[11px] font-black uppercase tracking-wider text-[#0B2351]"
              >
                <Calendar className="w-3.5 h-3.5 text-amber-600" />
                <span>
                  {isEs ? 'Fecha de Llenado / Entrega (C105)' : 'Fill-Out / Due Back Date (Room C105)'}
                </span>
              </label>
              <input
                id="mv-due-back-date"
                type="date"
                value={dueDateIso}
                onChange={(e) => setDueDateIso(e.target.value)}
                className="mt-2 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-bold text-slate-900 focus:border-blue-600 focus:outline-none"
              />
              <p className="mt-1.5 text-xs font-semibold text-slate-600">
                {isEs ? 'En boleta:' : 'Prints as:'}{' '}
                <span className="font-black text-slate-900">{dueDateFormatted}</span>
              </p>
            </div>

            <div className="rounded-2xl bg-slate-50 border border-slate-200 p-3.5 flex flex-col justify-between">
              <div className="flex items-center gap-1.5 text-[11px] font-black uppercase tracking-wider text-[#0B2351]">
                <Languages className="w-3.5 h-3.5 text-blue-700" />
                <span>{isEs ? 'Idioma de la Boleta Impresa' : 'Printed Slip Language'}</span>
              </div>
              <div className="mt-2 grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setSlipLang('en')}
                  className={`px-3 py-2 rounded-xl text-xs font-black border transition-colors cursor-pointer ${
                    slipLang === 'en'
                      ? 'bg-[#0B2351] text-white border-[#0B2351]'
                      : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-100'
                  }`}
                >
                  English
                </button>
                <button
                  type="button"
                  onClick={() => setSlipLang('bilingual')}
                  className={`px-3 py-2 rounded-xl text-xs font-black border transition-colors cursor-pointer ${
                    slipLang === 'bilingual'
                      ? 'bg-[#0B2351] text-white border-[#0B2351]'
                      : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-100'
                  }`}
                >
                  Bilingual (EN / ES)
                </button>
              </div>
              <p className="mt-1.5 text-[11px] font-semibold text-slate-600">
                {isEs
                  ? 'Formato blanco y negro · US Letter vertical'
                  : 'Pure B&W copier ink · US Letter Portrait'}
              </p>
            </div>
          </div>

          {/* Row 2: Squad Filter Pills */}
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-black uppercase tracking-wider text-[#0B2351]">
                <Users className="w-3.5 h-3.5 text-blue-700" />
                <span>{isEs ? 'Seleccionar Grupo del Equipo' : 'Active Squad Group'}</span>
              </span>
              <span className="text-xs font-bold text-slate-700">
                {studentsToPrint.length === 0 ? (
                  <span className="text-red-700">
                    {isEs ? '0 seleccionados — marca al menos 1 alumno' : '0 selected — check at least 1 student'}
                  </span>
                ) : (
                  <>
                    <strong className="text-[#0B2351]">{studentsToPrint.length}</strong>{' '}
                    {isEs ? 'alumnos' : 'students'} &rarr;{' '}
                    <strong className="text-[#0B2351]">{sheetPairs.length}</strong>{' '}
                    {isEs ? 'hojas' : sheetPairs.length === 1 ? 'sheet' : 'sheets'}
                    {hasSpareSlip && (
                      <span className="text-slate-500">
                        {' '}
                        ({isEs ? '+ 1 boleta extra en blanco' : '+ 1 blank spare slip'})
                      </span>
                    )}
                  </>
                )}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <button
                type="button"
                onClick={() => handleSelectPreset('all')}
                className={`text-left px-4 py-3 rounded-2xl border-2 transition-all cursor-pointer ${
                  squadPreset === 'all'
                    ? 'bg-blue-50 border-[#123678] text-[#0B2351] shadow-xs'
                    : 'bg-white border-slate-200 text-slate-700 hover:border-slate-300'
                }`}
              >
                <div className="text-xs font-black">
                  {isEs
                    ? `Todos los Miembros Activos (${totalProgramCount})`
                    : `All ${totalProgramCount} Active Program Members`}
                </div>
                <div className="text-[11px] font-semibold text-slate-600 mt-0.5">
                  {isEs
                    ? `${rosterOnlyCount} Plantel + ${activeCount - rosterOnlyCount} Reservas + ${managersCount} Managers`
                    : `${rosterOnlyCount} Roster + ${activeCount - rosterOnlyCount} Reserves + ${managersCount} Managers`}
                </div>
              </button>

              <button
                type="button"
                onClick={() => handleSelectPreset('active')}
                className={`text-left px-4 py-3 rounded-2xl border-2 transition-all cursor-pointer ${
                  squadPreset === 'active'
                    ? 'bg-blue-50 border-[#123678] text-[#0B2351] shadow-xs'
                    : 'bg-white border-slate-200 text-slate-700 hover:border-slate-300'
                }`}
              >
                <div className="text-xs font-black">
                  {isEs
                    ? `${activeCount} Jugadores en Cancha`
                    : `${activeCount} On-Court Players`}
                </div>
                <div className="text-[11px] font-semibold text-slate-600 mt-0.5">
                  {isEs
                    ? `${rosterOnlyCount} Plantel + ${activeCount - rosterOnlyCount} Reservas Activas`
                    : `${rosterOnlyCount} Official Roster + ${activeCount - rosterOnlyCount} Active Reserves`}
                </div>
              </button>

              <button
                type="button"
                onClick={() => handleSelectPreset('managers')}
                className={`text-left px-4 py-3 rounded-2xl border-2 transition-all cursor-pointer ${
                  squadPreset === 'managers'
                    ? 'bg-blue-50 border-[#123678] text-[#0B2351] shadow-xs'
                    : 'bg-white border-slate-200 text-slate-700 hover:border-slate-300'
                }`}
              >
                <div className="text-xs font-black">
                  {isEs
                    ? `${managersCount} Managers / Operaciones`
                    : `${managersCount} Team Managers / Ops`}
                </div>
                <div className="text-[11px] font-semibold text-slate-600 mt-0.5">
                  {isEs
                    ? 'Carlos, Dylan, Richard y Victor'
                    : 'Carlos, Dylan, Richard & Victor'}
                </div>
              </button>
            </div>
          </div>

          {/* Row 3: Two Collapsible Utility Drawers (Player Checklist & Inline Jersey # Editor) */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
            {/* Collapsible Student Checklist */}
            <div className="rounded-2xl border border-slate-200 bg-slate-50/70 overflow-hidden">
              <button
                type="button"
                onClick={() => setChecklistOpen((v) => !v)}
                className="w-full px-4 py-3 flex items-center justify-between gap-3 text-left hover:bg-slate-100/80 transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <CheckSquare className="w-4 h-4 text-[#123678] shrink-0" />
                  <div className="min-w-0">
                    <div className="text-xs font-black text-[#0B2351] truncate">
                      {isEs
                        ? `Lista de Alumnos (${studentsToPrint.length}/${presetStudents.length} marcados)`
                        : `Select / Uncheck Specific Players (${studentsToPrint.length}/${presetStudents.length} checked)`}
                    </div>
                    <div className="text-[11px] text-slate-600 truncate">
                      {isEs
                        ? 'Desmarca ausentes o reimprime solo 1–2 alumnos'
                        : 'Uncheck absent students or reprint just a few slips'}
                    </div>
                  </div>
                </div>
                {checklistOpen ? (
                  <ChevronUp className="w-4 h-4 text-slate-500 shrink-0" />
                ) : (
                  <ChevronDown className="w-4 h-4 text-slate-500 shrink-0" />
                )}
              </button>

              {checklistOpen && (
                <div className="border-t border-slate-200 bg-white p-3.5 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-bold text-slate-500">
                      {isEs ? 'Orden alfabético por nombre' : 'Sorted alphabetically by First Name'}
                    </span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={handleSelectAllInPreset}
                        className="px-2.5 py-1 rounded-lg bg-blue-50 hover:bg-blue-100 text-[#0B2351] text-[11px] font-black border border-blue-200 cursor-pointer"
                      >
                        {isEs ? 'Marcar Todos' : 'Select All'}
                      </button>
                      <button
                        type="button"
                        onClick={handleDeselectAllInPreset}
                        className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-[11px] font-black border border-slate-200 cursor-pointer"
                      >
                        {isEs ? 'Desmarcar' : 'Deselect All'}
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 max-h-72 overflow-y-auto pr-1">
                    {presetStudents.map((student) => {
                      const checked = selectedCodes.has(student.cardCode);
                      return (
                        <button
                          key={student.cardCode}
                          type="button"
                          onClick={() => handleToggleStudent(student.cardCode)}
                          className={`flex items-center justify-between gap-2 px-2.5 py-2 rounded-xl border text-left transition-colors cursor-pointer ${
                            checked
                              ? 'bg-blue-50/70 border-blue-300 text-slate-900'
                              : 'bg-white border-slate-200 text-slate-400 hover:bg-slate-50'
                          }`}
                        >
                          <div className="flex items-center gap-2 min-w-0">
                            {checked ? (
                              <CheckSquare className="w-4 h-4 text-[#123678] shrink-0" />
                            ) : (
                              <Square className="w-4 h-4 text-slate-300 shrink-0" />
                            )}
                            <div className="min-w-0">
                              <div className="text-xs font-black truncate">
                                {student.displayName}
                              </div>
                              <div className="text-[10px] font-semibold text-slate-500">
                                {student.grade || '—'} · {getTierBadgeLabel(student.tier, lang)} ·{' '}
                                {student.role}
                              </div>
                            </div>
                          </div>
                          <span className="text-[11px] font-black text-slate-700 shrink-0">
                            {isJerseyAssigned(student.jerseyNumber)
                              ? `#${student.jerseyNumber}`
                              : '#___'}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* Collapsible Quick Inline Jersey # Editor */}
            <div className="rounded-2xl border border-slate-200 bg-slate-50/70 overflow-hidden">
              <button
                type="button"
                onClick={() => setJerseyDrawerOpen((v) => !v)}
                className="w-full px-4 py-3 flex items-center justify-between gap-3 text-left hover:bg-slate-100/80 transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <Hash className="w-4 h-4 text-amber-600 shrink-0" />
                  <div className="min-w-0">
                    <div className="text-xs font-black text-[#0B2351] truncate">
                      {isEs
                        ? `Asignar / Editar Números de Camiseta (${assignedActiveJerseyCount}/${activeCount} activos)`
                        : `Assign / Edit Jersey Numbers (${assignedActiveJerseyCount}/${activeCount} active set)`}
                    </div>
                    <div className="text-[11px] text-slate-600 truncate">
                      {isEs
                        ? 'Se guarda al instante · Vacío imprime #_____ (nunca TBD)'
                        : 'Auto-saves locally & syncs with Player Cards · Blank prints #_____'}
                    </div>
                  </div>
                </div>
                {jerseyDrawerOpen ? (
                  <ChevronUp className="w-4 h-4 text-slate-500 shrink-0" />
                ) : (
                  <ChevronDown className="w-4 h-4 text-slate-500 shrink-0" />
                )}
              </button>

              {jerseyDrawerOpen && (
                <div className="border-t border-slate-200 bg-white p-3.5 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setJerseyFilterActiveOnly(true)}
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-black border cursor-pointer ${
                          jerseyFilterActiveOnly
                            ? 'bg-[#0B2351] text-white border-[#0B2351]'
                            : 'bg-slate-100 text-slate-700 border-slate-200'
                        }`}
                      >
                        {isEs ? `Activos (${activeCount})` : `Active (${activeCount})`}
                      </button>
                      <button
                        type="button"
                        onClick={() => setJerseyFilterActiveOnly(false)}
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-black border cursor-pointer ${
                          !jerseyFilterActiveOnly
                            ? 'bg-[#0B2351] text-white border-[#0B2351]'
                            : 'bg-slate-100 text-slate-700 border-slate-200'
                        }`}
                      >
                        {isEs ? `Todos (${totalProgramCount})` : `All (${totalProgramCount})`}
                      </button>
                    </div>

                    {jerseySavedFlash && (
                      <span className="inline-flex items-center gap-1 text-[11px] font-black text-emerald-700">
                        <Check className="w-3.5 h-3.5" />
                        {isEs ? 'Guardado' : 'Saved'}
                      </span>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 max-h-72 overflow-y-auto pr-1">
                    {jerseyEditorStudents.map((student) => {
                      const val = isJerseyAssigned(student.jerseyNumber)
                        ? student.jerseyNumber
                        : '';
                      return (
                        <div
                          key={student.cardCode}
                          className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-xl border border-slate-200 bg-slate-50/70"
                        >
                          <div className="min-w-0">
                            <div className="text-xs font-black text-slate-900 truncate">
                              {student.displayName}
                            </div>
                            <div className="text-[10px] font-semibold text-slate-500">
                              {student.grade || '—'} · {getTierBadgeLabel(student.tier, lang)}
                            </div>
                          </div>
                          <div className="flex items-center gap-1 shrink-0">
                            <span className="text-xs font-black text-slate-400">#</span>
                            <input
                              type="text"
                              inputMode="numeric"
                              maxLength={4}
                              value={val}
                              placeholder="___"
                              aria-label={`Jersey number for ${student.displayName}`}
                              onChange={(e) =>
                                handleJerseyInputChange(student.cardCode, e.target.value)
                              }
                              className="w-14 rounded-lg border border-slate-300 bg-white px-2 py-1 text-center text-xs font-black text-slate-900 focus:border-blue-600 focus:outline-none"
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* ON-SCREEN PRINT PREVIEW OF PAIRED 2-PER-PAGE SHEETS */}
      <section className="coach-batch-print-root space-y-5">
        <div className="print:hidden flex flex-wrap items-center justify-between gap-3 px-1">
          <div>
            <h3 className="text-base sm:text-lg font-black text-[#0B2351] flex items-center gap-2">
              <Scissors className="w-4 h-4 text-blue-700" />
              <span>
                {isEs
                  ? 'Vista Previa Exacta (2 Boletas por Hoja · Orden Alfabético)'
                  : 'Exact 2-Per-Page Print Preview (Alphabetical by First Name)'}
              </span>
            </h3>
            <p className="text-xs text-slate-600">
              {isEs
                ? 'Cada hoja se corta exactamente a la mitad (5.5"). La tinta es 100% blanco y negro para copiadora escolar.'
                : 'Each sheet cuts cleanly at the 5.5" midpoint. Zero color backgrounds — razor-sharp monochrome copier layout.'}
            </p>
          </div>
          {sheetPairs.length > 0 && (
            <button
              type="button"
              onClick={handleBatchPrint}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#0B2351] hover:bg-[#123678] text-white text-xs font-black shadow-xs cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              <span>
                {isEs
                  ? `Imprimir ${sheetPairs.length} Hojas`
                  : `Print ${sheetPairs.length} ${sheetPairs.length === 1 ? 'Sheet' : 'Sheets'}`}
              </span>
            </button>
          )}
        </div>

        {sheetPairs.length === 0 ? (
          <div className="print:hidden rounded-2xl border-2 border-dashed border-slate-300 bg-white p-8 text-center space-y-2">
            <p className="text-sm font-black text-slate-800">
              {isEs ? 'No hay alumnos seleccionados.' : 'No students are currently selected.'}
            </p>
            <p className="text-xs text-slate-600">
              {isEs
                ? 'Elige un grupo arriba o marca alumnos en la lista para generar las boletas semanales.'
                : 'Pick a squad group above or check players in the checklist to generate printable slips.'}
            </p>
          </div>
        ) : (
          <div className="space-y-6">
            {sheetPairs.map(([topSlip, bottomSlip], sheetIdx) => (
              <div
                key={`sheet-${sheetIdx}-${topSlip.key}-${bottomSlip.key}`}
                className="coach-preview-sheet bg-white rounded-2xl border border-slate-300 shadow-sm p-3 sm:p-5 max-w-[840px] mx-auto"
              >
                <div className="print:hidden flex items-center justify-between text-[11px] font-bold text-slate-500 mb-2.5 pb-2 border-b border-slate-200">
                  <span>
                    {isEs ? `Hoja ${sheetIdx + 1} de ${sheetPairs.length}` : `Sheet ${sheetIdx + 1} of ${sheetPairs.length}`}
                  </span>
                  <span>
                    {topSlip.displayName || (isEs ? 'Extra en Blanco' : 'Blank Spare')} &nbsp;&bull;&nbsp;{' '}
                    {bottomSlip.displayName || (isEs ? 'Boleta Extra en Blanco' : 'Blank Walk-On / Spare Slip')}
                  </span>
                </div>

                {/* Top Half Slip */}
                <PreviewEligibilitySlip
                  slip={topSlip}
                  weekEndingFormatted={weekEndingFormatted}
                  dueDateFormatted={dueDateFormatted}
                  slipLang={slipLang}
                />

                {/* Midpoint Cut Line */}
                <div className="relative flex items-center justify-center py-3 my-1">
                  <div className="w-full border-t border-dashed border-black" />
                  <span className="absolute bg-white px-3 text-[10px] font-black tracking-widest uppercase text-black">
                    ✂ CUT HERE / CORTAR AQUÍ
                  </span>
                </div>

                {/* Bottom Half Slip */}
                <PreviewEligibilitySlip
                  slip={bottomSlip}
                  weekEndingFormatted={weekEndingFormatted}
                  dueDateFormatted={dueDateFormatted}
                  slipLang={slipLang}
                />
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};

interface PreviewEligibilitySlipProps {
  slip: SlipRenderData;
  weekEndingFormatted: string;
  dueDateFormatted: string;
  slipLang: SlipPrintLang;
}

const PreviewEligibilitySlip: React.FC<PreviewEligibilitySlipProps> = ({
  slip,
  weekEndingFormatted,
  dueDateFormatted,
  slipLang,
}) => {
  const isBi = slipLang === 'bilingual';

  return (
    <article className="border-2 border-black bg-white text-black p-3 sm:p-3.5 space-y-2">
      {/* Header strip */}
      <div className="-mx-3 sm:-mx-3.5 -mt-3 sm:-mt-3.5 px-3 py-1.5 bg-neutral-100 border-b border-black flex flex-wrap items-center justify-between gap-2 text-[9.5px] sm:text-[10px] font-extrabold uppercase tracking-wide">
        <span>
          {isBi
            ? 'MONTE VISTA BLUE DEVILS BOYS BASKETBALL · WEEKLY ACADEMIC ELIGIBILITY / ELEGIBILIDAD SEMANAL (CSD)'
            : 'MONTE VISTA BLUE DEVILS BOYS BASKETBALL · WEEKLY ACADEMIC ELIGIBILITY CHECK (CSD)'}
        </span>
        <span className="font-bold normal-case">
          {isBi ? 'Return to Coach Green (Room C105) / Salón C105' : 'Return to Coach Green (Room C105)'}
        </span>
      </div>

      {/* Extra-Large Pre-Filled Student Identity */}
      <div className="space-y-1.5">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          {slip.isBlankSpare ? (
            <div className="flex items-baseline gap-2 flex-1 text-base sm:text-lg font-black">
              <span>{isBi ? 'STUDENT NAME / NOMBRE:' : 'STUDENT NAME:'}</span>
              <span className="flex-1 border-b-2 border-black min-w-[160px]">&nbsp;</span>
            </div>
          ) : (
            <div className="text-2xl sm:text-[26px] font-black leading-none tracking-tight text-black">
              {slip.displayName}
            </div>
          )}
          <span className="text-[10px] font-black uppercase border border-black px-1.5 py-0.5">
            {slip.tierRoleTag}
          </span>
        </div>

        {/* 4 Pre-Filled Vitals Cells */}
        <div className="grid grid-cols-2 sm:grid-cols-4 border border-black divide-y sm:divide-y-0 sm:divide-x divide-black text-black">
          <div className="px-2 py-1">
            <div className="text-[8.5px] font-bold uppercase tracking-wide">
              {isBi ? 'Grade / Grado' : 'Grade'}
            </div>
            <div className="text-xs sm:text-[13px] font-black leading-tight">{slip.gradeLabel}</div>
          </div>
          <div className="px-2 py-1">
            <div className="text-[8.5px] font-bold uppercase tracking-wide">
              {isBi ? 'Jersey / Camiseta' : 'Jersey #'}
            </div>
            <div className="text-xs sm:text-[13px] font-black leading-tight">{slip.jerseyLabel}</div>
          </div>
          <div className="px-2 py-1">
            <div className="text-[8.5px] font-bold uppercase tracking-wide">
              {isBi ? 'Check / Due Date' : 'Check / Due Date'}
            </div>
            <div className="text-xs sm:text-[13px] font-black leading-tight">{dueDateFormatted}</div>
          </div>
          <div className="px-2 py-1">
            <div className="text-[8.5px] font-bold uppercase tracking-wide">
              {isBi ? 'Week Ending / Semana' : 'Week Ending'}
            </div>
            <div className="text-xs sm:text-[13px] font-black leading-tight">{weekEndingFormatted}</div>
          </div>
        </div>
      </div>

      {/* 6-Row Class-by-Class Table */}
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-[10px] sm:text-[11px] min-w-[540px]">
          <thead>
            <tr className="bg-neutral-100 text-black font-extrabold">
              <th className="border border-black px-2 py-1 text-left w-[26%]">
                {isBi ? 'Per / Subject · Materia' : 'Per / Subject'}
              </th>
              <th className="border border-black px-1.5 py-1 text-center w-[13%]">
                {isBi ? 'Grade & % (C/70%+)' : 'Grade & % (C/70%+)'}
              </th>
              <th className="border border-black px-1.5 py-1 text-center w-[11%]">
                {isBi ? 'Missing?' : 'Missing Work?'}
              </th>
              <th className="border border-black px-1.5 py-1 text-center w-[13%]">
                {isBi ? 'Behavior' : 'Behavior / Effort'}
              </th>
              <th className="border border-black px-1.5 py-1 text-center w-[19%]">
                {isBi ? 'Decision (¿Elegible?)' : 'Teacher Decision'}
              </th>
              <th className="border border-black px-1.5 py-1 text-center w-[18%]">
                {isBi ? 'Teacher Sig. / Time' : 'Teacher Sig. & Time'}
              </th>
            </tr>
          </thead>
          <tbody>
            {SLIP_SUBJECT_ROWS.map((row) => (
              <tr key={row.num}>
                <td className="border border-black px-2 py-1.5 font-bold">
                  {row.num}. {row.en}
                  {isBi && <span className="font-normal text-[9.5px]"> / {row.es}</span>}
                </td>
                <td className="border border-black px-1.5 py-1.5 text-center">&nbsp;</td>
                <td className="border border-black px-1.5 py-1.5 text-center font-bold">Y / N</td>
                <td className="border border-black px-1.5 py-1.5 text-center font-bold">S / N / U</td>
                <td className="border border-black px-1.5 py-1.5 text-center font-bold whitespace-nowrap">
                  ☐ ELG &nbsp; ☐ INELG
                </td>
                <td className="border border-black px-1.5 py-1.5">&nbsp;</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Bottom Policy + Clearance Strip */}
      <div className="space-y-1.5">
        <div className="border border-black bg-neutral-100 px-2 py-1 text-[9.5px] leading-snug text-black">
          <strong>{isBi ? 'CSD Policy / Política CSD:' : 'Creighton School District Policy:'}</strong>{' '}
          Student-athletes must maintain a <strong>C (70%) or higher in ALL classes</strong> and respectful
          campus citizenship. <strong>ZERO EXCEPTIONS:</strong> If <strong>ANY</strong> teacher marks a
          student <strong>INELIGIBLE</strong> (academics or behavior), that student{' '}
          <strong>WILL NOT PLAY</strong>.
          {isBi && (
            <span className="italic">
              {' '}
              (Si CUALQUIER maestro marca INELG por calificaciones o conducta, el alumno NO JUGARÁ.)
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 text-[10px] font-bold pt-0.5">
          <div className="flex items-baseline gap-1.5 flex-1 min-w-[160px]">
            <span>{isBi ? 'Student / Alumno:' : 'Student Signature:'}</span>
            <span className="flex-1 border-b border-black">&nbsp;</span>
          </div>
          <div className="flex items-baseline gap-1.5 min-w-[140px]">
            <span>{isBi ? 'Parent Init. (<C):' : 'Parent Initials (if < C):'}</span>
            <span className="w-12 border-b border-black inline-block">&nbsp;</span>
          </div>
          <div className="flex items-center gap-2 whitespace-nowrap font-black">
            <span>{isBi ? 'Coach C105:' : 'Coach Check:'}</span>
            <span>☐ CLEARED</span>
            <span>☐ STUDY HALL / HOLD</span>
          </div>
        </div>
      </div>
    </article>
  );
};
