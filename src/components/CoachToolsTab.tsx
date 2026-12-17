import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Calendar,
  Check,
  CheckSquare,
  ChevronDown,
  ChevronUp,
  ClipboardCheck,
  Hash,
  Languages,
  Pencil,
  Printer,
  RotateCcw,
  Scissors,
  Square,
  UserCheck,
  Users,
} from 'lucide-react';
import { ParentLang } from '../data/programData';
import {
  DivisionTierKey,
  sanitizeJerseyNumber,
  TradingCardsRosterState,
  TradingCardSlot,
} from '../data/tradingCardsData';
import { isCommittedMember } from '../data/masterRoster21';
import {
  CONFIRMED_GRADES,
  ConfirmedGrade,
  CoreSubjectKey,
  createDefaultEligibilityOverrides,
  EligibilityCoachOverrides,
  EligibilityScheduleRow,
  getStudentEligibilityRows,
  hasCustomEligibilityOverrides,
  loadEligibilityCoachOverrides,
  LOCKED_GRADE_TEACHERS,
  mergeTeachersWithLockedDefaults,
  ResolvedGrade,
  resolveStudentBaselineGrade,
  resolveStudentGrade,
  saveEligibilityCoachOverrides,
} from '../data/eligibilityTeachers';
import {
  fetchTradingCardsFromCloud,
  loadCachedTradingCardsRoster,
  saveCachedTradingCardsRoster,
} from '../utils/tradingCardsSync';
import { getPhoenixNow } from '../utils/helpers';

interface CoachToolsTabProps {
  lang: ParentLang;
}

type SquadFilterMode = 'all' | 'active' | 'managers' | '6th' | '7th' | '8th' | 'single';
type SlipPrintLang = 'en' | 'bilingual';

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

function formatResolvedSlipGrade(resolved: ResolvedGrade, slipLang: SlipPrintLang): string {
  if (resolved === '8th') return slipLang === 'bilingual' ? '8th Grade / 8.°' : '8th Grade';
  if (resolved === '7th') return slipLang === 'bilingual' ? '7th Grade / 7.°' : '7th Grade';
  if (resolved === '6th') return slipLang === 'bilingual' ? '6th Grade / 6.°' : '6th Grade';
  return 'Grade: ______';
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
  return lang === 'es' ? 'Manager / Ops' : 'Manager / Ops';
}

function getSlipRoleBadge(tier: DivisionTierKey, slipLang: SlipPrintLang): string {
  if (tier === 'roster') {
    return slipLang === 'bilingual' ? 'OFFICIAL ROSTER / PLANTEL' : 'OFFICIAL ROSTER';
  }
  if (tier === 'reserve') {
    return slipLang === 'bilingual' ? 'ACTIVE RESERVE / RESERVA' : 'ACTIVE RESERVE';
  }
  return slipLang === 'bilingual'
    ? 'TEAM MANAGER · OPS CREW'
    : 'TEAM MANAGER · OPS CREW';
}

interface SlipRenderData {
  key: string;
  isBlankSpare: boolean;
  displayName: string;
  resolvedGrade: ResolvedGrade;
  gradeLabel: string;
  jerseyLabel: string;
  roleBadge: string;
  rows: EligibilityScheduleRow[];
}

function buildSlipHtml(
  slip: SlipRenderData,
  weekEndingFormatted: string,
  dueDateFormatted: string,
  slipLang: SlipPrintLang
): string {
  const isBi = slipLang === 'bilingual';

  const headerTitle = isBi
    ? 'MONTE VISTA BLUE DEVILS BOYS BASKETBALL · WEEKLY ELIGIBILITY / ELEGIBILIDAD SEMANAL'
    : 'MONTE VISTA BLUE DEVILS BOYS BASKETBALL · WEEKLY ACADEMIC & CITIZENSHIP ELIGIBILITY';
  const thursdayReminder = isBi
    ? 'Due Thursday at 3:00 PM Practice to Coach Green (Room C105) or Coach Nair. / Entregar Jueves 3:00 PM (C105).'
    : 'Due Thursday at 3:00 PM Practice to Coach Green (Room C105) or Coach Nair.';

  const identityBlock = slip.isBlankSpare
    ? `
      <div class="student-name-row">
        <div class="blank-name-line">${isBi ? 'STUDENT NAME / NOMBRE:' : 'STUDENT NAME:'} <span class="blank-underline"></span></div>
        <span class="spare-tag">${isBi ? 'EXTRA / SPARE SLIP' : 'EXTRA / SPARE SLIP'}</span>
      </div>
    `
    : `
      <div class="student-name-row">
        <div class="student-name">${escapeHtml(slip.displayName)}</div>
        <div class="student-tier-tag">${escapeHtml(slip.roleBadge)}</div>
      </div>
    `;

  const gradeCellHtml =
    slip.resolvedGrade === 'unknown'
      ? `<span class="vital-val">Grade: ______</span><span class="vital-hint">(circle: 6th / 7th / 8th)</span>`
      : `<span class="vital-val">${escapeHtml(slip.gradeLabel)}</span>`;

  const rowsHtml = slip.rows
    .map((row) => {
      const subjectLabel = isBi
        ? `<strong>${escapeHtml(row.subjectEn)}</strong> <span class="sub-es">/ ${escapeHtml(row.subjectEs)}</span>`
        : `<strong>${escapeHtml(row.subjectEn)}</strong>`;

      const teacherCell = row.teacher
        ? `<strong class="teacher-name">${escapeHtml(row.teacher)}</strong>`
        : `<span class="write-line write-line-teacher">__________________</span>`;

      const citizenshipCell = isBi
        ? `<span class="chk">&#9744;</span> Respectful &nbsp;<span class="chk">&#9744;</span> Needs Focus`
        : `<span class="chk">&#9744;</span> Respectful &nbsp;<span class="chk">&#9744;</span> Needs Focus`;

      return `
        <tr>
          <td class="col-subject">${subjectLabel}</td>
          <td class="col-teacher">${teacherCell}</td>
          <td class="col-grade"><span class="write-line">_______</span></td>
          <td class="col-behavior">${citizenshipCell}</td>
          <td class="col-decision"><span class="chk">&#9744;</span> ELG &nbsp;<span class="chk">&#9744;</span> INELG</td>
          <td class="col-sig"><span class="write-line">____________</span></td>
        </tr>
      `;
    })
    .join('');

  const policyText = isBi
    ? `<strong>CSD Standard / Regla CSD:</strong> Maintain <strong>C (70%+) in ALL classes</strong> &amp; respectful citizenship. <strong>ZERO EXCEPTIONS:</strong> If <strong>ANY</strong> teacher marks <strong>INELG</strong> (academics or behavior), the student <strong>WILL NOT PLAY</strong>. <em>(Si algún maestro marca INELG, NO JUGARÁ.)</em>`
    : `<strong>CSD Eligibility Rule:</strong> Maintain <strong>C (70%+) in ALL classes</strong> &amp; respectful citizenship. <strong>ZERO EXCEPTIONS:</strong> If <strong>ANY</strong> teacher marks a student <strong>INELIGIBLE</strong> (academics or behavior), that student <strong>WILL NOT PLAY</strong>.`;

  return `
    <section class="eligibility-slip">
      <div>
        <div class="slip-header">
          <span class="slip-header-title">${escapeHtml(headerTitle)}</span>
        </div>
        <div class="slip-due-banner">${escapeHtml(thursdayReminder)}</div>

        <div class="identity-box">
          ${identityBlock}
          <div class="vitals-grid">
            <div class="vital-cell">
              <span class="vital-label">${isBi ? 'GRADE / GRADO' : 'GRADE'}</span>
              ${gradeCellHtml}
            </div>
            <div class="vital-cell">
              <span class="vital-label">${isBi ? 'JERSEY / CAMISETA' : 'JERSEY #'}</span>
              <span class="vital-val">${escapeHtml(slip.jerseyLabel)}</span>
            </div>
            <div class="vital-cell">
              <span class="vital-label">${isBi ? 'DUE THURSDAY / ENTREGA' : 'DUE THURSDAY'}</span>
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
            <th style="width: 17.5%;">${isBi ? 'Subject · Materia' : 'Subject'}</th>
            <th style="width: 16.5%;">${isBi ? 'Teacher · Maestro' : 'Teacher'}</th>
            <th style="width: 13.5%;">${isBi ? 'Current Grade<br/>(% / 70% C+)' : 'Current Grade<br/>(% / Letter · 70% C+)'}</th>
            <th style="width: 22.5%;">${isBi ? 'Citizenship / Behavior<br/>(Conducta)' : 'Citizenship / Behavior'}</th>
            <th style="width: 14.5%;">${isBi ? 'Eligible?<br/>(¿Elegible?)' : 'Eligibility<br/>(Required)'}</th>
            <th style="width: 15.5%;">${isBi ? 'Teacher Initials / Sig.<br/>(Iniciales / Firma)' : 'Teacher Initials /<br/>Signature'}</th>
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
            <strong>${isBi ? 'Student / Alumno:' : 'Student Sig:'}</strong>
            <span class="sign-line"></span>
          </div>
          <div class="sign-item sign-parent">
            <strong>${isBi ? 'Parent Init. (<C):' : 'Parent Init. (<C):'}</strong>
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
  const cutLabel = '&#9986; CUT HERE / CORTAR AQU&Iacute;';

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
      margin: 0.3in;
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
      height: 10.28in;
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
      height: 4.95in;
      max-height: 4.95in;
      overflow: hidden;
      border: 1.5pt solid #000000;
      padding: 0.1in 0.14in;
      background: #ffffff;
      color: #000000;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
    }
    .slip-header {
      background: #f3f4f6;
      border-bottom: 1pt solid #000000;
      padding: 2.5pt 6pt;
      margin: -0.1in -0.14in 0 -0.14in;
    }
    .slip-header-title {
      font-size: 7.4pt;
      font-weight: 900;
      letter-spacing: 0.25pt;
      text-transform: uppercase;
      display: block;
    }
    .slip-due-banner {
      border-bottom: 1pt solid #000000;
      padding: 2pt 6pt;
      margin: 0 -0.14in 4pt -0.14in;
      font-size: 7.1pt;
      font-weight: 800;
      background: #ffffff;
    }
    .identity-box {
      margin-bottom: 3pt;
    }
    .student-name-row {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 8pt;
      margin-bottom: 3.5pt;
    }
    .student-name {
      font-size: 19pt;
      font-weight: 900;
      line-height: 1.05;
      letter-spacing: -0.2pt;
      color: #000000;
    }
    .student-tier-tag {
      font-size: 7.8pt;
      font-weight: 900;
      text-transform: uppercase;
      border: 1.2pt solid #000000;
      background: #f3f4f6;
      padding: 2pt 6pt;
      white-space: nowrap;
    }
    .blank-name-line {
      font-size: 12pt;
      font-weight: 900;
      display: flex;
      align-items: baseline;
      flex: 1;
      gap: 6pt;
    }
    .blank-underline {
      flex: 1;
      border-bottom: 1.4pt solid #000000;
      height: 13pt;
      display: inline-block;
    }
    .spare-tag {
      font-size: 7.6pt;
      font-weight: 900;
      border: 1.2pt solid #000000;
      background: #f3f4f6;
      padding: 2pt 6pt;
      white-space: nowrap;
    }
    .vitals-grid {
      display: grid;
      grid-template-columns: 1.2fr 0.75fr 1.15fr 1.15fr;
      border: 1pt solid #000000;
    }
    .vital-cell {
      padding: 2pt 5pt;
      border-right: 1pt solid #000000;
      display: flex;
      flex-direction: column;
      justify-content: center;
    }
    .vital-cell:last-child {
      border-right: none;
    }
    .vital-label {
      font-size: 6pt;
      font-weight: 800;
      text-transform: uppercase;
      letter-spacing: 0.25pt;
      line-height: 1.1;
    }
    .vital-val {
      font-size: 9.6pt;
      font-weight: 900;
      line-height: 1.15;
      margin-top: 1pt;
    }
    .vital-hint {
      font-size: 6.2pt;
      font-weight: 700;
      line-height: 1.05;
    }
    .grade-table {
      width: 100%;
      border-collapse: collapse;
      table-layout: fixed;
      margin: 2pt 0 3pt 0;
    }
    .grade-table th,
    .grade-table td {
      border: 1pt solid #000000;
      padding: 2pt 3.5pt;
      vertical-align: middle;
    }
    .grade-table thead th {
      background: #f3f4f6;
      font-size: 6.8pt;
      font-weight: 900;
      text-align: center;
      line-height: 1.1;
      padding: 2.5pt 2.5pt;
    }
    .grade-table thead th:first-child,
    .grade-table thead th:nth-child(2) {
      text-align: left;
      padding-left: 4.5pt;
    }
    .grade-table tbody td {
      height: 0.34in;
      font-size: 8pt;
    }
    .col-subject {
      text-align: left;
      padding-left: 4.5pt !important;
      line-height: 1.1;
    }
    .sub-es {
      font-size: 6.7pt;
      font-weight: 400;
    }
    .col-teacher {
      text-align: left;
      padding-left: 4.5pt !important;
      line-height: 1.1;
    }
    .teacher-name {
      font-size: 8.4pt;
      font-weight: 900;
      color: #000000;
    }
    .col-grade,
    .col-sig {
      text-align: center;
    }
    .write-line {
      font-family: Arial, Helvetica, sans-serif;
      font-size: 8pt;
      font-weight: 400;
      letter-spacing: -0.2pt;
      color: #111111;
    }
    .write-line-teacher {
      font-size: 7.8pt;
    }
    .col-behavior,
    .col-decision {
      text-align: center;
      font-weight: 700;
      font-size: 7.4pt;
      white-space: nowrap;
    }
    .chk {
      font-size: 9.8pt;
      line-height: 1;
      vertical-align: -0.5pt;
    }
    .slip-footer {
      display: flex;
      flex-direction: column;
      gap: 3.5pt;
    }
    .policy-box {
      border: 1pt solid #000000;
      background: #f3f4f6;
      padding: 2.5pt 5pt;
      font-size: 6.8pt;
      line-height: 1.22;
    }
    .sign-row {
      display: flex;
      align-items: baseline;
      justify-content: space-between;
      gap: 8pt;
      font-size: 7.6pt;
      padding-top: 1pt;
    }
    .sign-item {
      display: flex;
      align-items: baseline;
      gap: 4pt;
      white-space: nowrap;
    }
    .sign-student {
      flex: 1.2;
    }
    .sign-parent {
      flex: 0.85;
    }
    .sign-coach {
      flex: 0 0 auto;
      gap: 5pt;
    }
    .sign-line {
      flex: 1;
      border-bottom: 1pt solid #000000;
      min-width: 44pt;
      height: 8.5pt;
      display: inline-block;
    }
    .coach-opt {
      font-weight: 900;
      font-size: 7.5pt;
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
      font-size: 7.4pt;
      font-weight: 900;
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

  // Authoritative 21-member Boys roster loaded from localStorage + synced from cloud on mount
  const [rosterState, setRosterState] = useState<TradingCardsRosterState>(() =>
    loadCachedTradingCardsRoster('boys')
  );
  const localEditedRef = useRef(false);
  const [jerseySavedFlash, setJerseySavedFlash] = useState(false);

  // Coach-editable grade-level teachers & unknown-grade student overrides (saved to localStorage)
  const [coachOverrides, setCoachOverrides] = useState<EligibilityCoachOverrides>(() =>
    loadEligibilityCoachOverrides()
  );
  const [teacherEditorOpen, setTeacherEditorOpen] = useState(false);
  const [showAllStudentGradeOverrides, setShowAllStudentGradeOverrides] = useState(false);
  const [teacherSavedFlash, setTeacherSavedFlash] = useState(false);

  // Weekly dates: auto-populated to upcoming Friday & Thursday of that same week
  const [weekEndingIso, setWeekEndingIso] = useState<string>(() => getUpcomingFridayIso());
  const [dueDateIso, setDueDateIso] = useState<string>(() =>
    shiftIsoDate(getUpcomingFridayIso(), -1)
  );

  // Default filter: All 21 Program Members (17 Players + 4 Ops Managers = 11 Pages)
  const [filterMode, setFilterMode] = useState<SquadFilterMode>('all');
  const [singleStudentCode, setSingleStudentCode] = useState<string>('');
  const [selectedCodes, setSelectedCodes] = useState<Set<string>>(() => {
    const initial = loadCachedTradingCardsRoster('boys').cards.filter(
      (c) =>
        c.visible !== false &&
        c.displayName.trim().length > 0 &&
        isCommittedMember(c.displayName, c.cardCode)
    );
    return new Set(initial.map((c) => c.cardCode));
  });

  // UI toggles
  const [slipLang, setSlipLang] = useState<SlipPrintLang>('en');
  const [checklistOpen, setChecklistOpen] = useState(false);
  const [jerseyDrawerOpen, setJerseyDrawerOpen] = useState(false);
  const [jerseyFilterActiveOnly, setJerseyFilterActiveOnly] = useState(false);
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

  // All 21 authoritative Boys program members, strictly sorted alphabetically by First Name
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

  // Ensure singleStudentCode defaults cleanly to first alphabetical student
  useEffect(() => {
    if (!singleStudentCode && allStudentsSorted.length > 0) {
      setSingleStudentCode(allStudentsSorted[0].cardCode);
    }
  }, [allStudentsSorted, singleStudentCode]);

  const getEffectiveGrade = (student: TradingCardSlot): ResolvedGrade =>
    resolveStudentGrade(
      student.displayName,
      student.grade,
      coachOverrides.studentGradeOverrides,
      student.cardCode
    );

  // Counts for all filter pills
  const filterCounts = useMemo(() => {
    let active = 0;
    let rosterOnly = 0;
    let managers = 0;
    let grade6 = 0;
    let grade7 = 0;
    let grade8 = 0;
    let unknown = 0;

    for (const s of allStudentsSorted) {
      if (s.tier === 'roster') {
        rosterOnly += 1;
        active += 1;
      } else if (s.tier === 'reserve') {
        active += 1;
      } else if (s.tier === 'ops') {
        managers += 1;
      }
      const g = resolveStudentGrade(
        s.displayName,
        s.grade,
        coachOverrides.studentGradeOverrides,
        s.cardCode
      );
      if (g === '6th') grade6 += 1;
      else if (g === '7th') grade7 += 1;
      else if (g === '8th') grade8 += 1;
      else unknown += 1;
    }

    return {
      all: allStudentsSorted.length,
      active,
      rosterOnly,
      reservesOnly: active - rosterOnly,
      managers,
      grade6,
      grade7,
      grade8,
      unknown,
    };
  }, [allStudentsSorted, coachOverrides.studentGradeOverrides]);

  const ambiguousRosterStudents = useMemo(
    () =>
      allStudentsSorted.filter(
        (s) =>
          resolveStudentBaselineGrade(s.displayName, s.grade) === 'unknown' ||
          coachOverrides.studentGradeOverrides[s.cardCode] !== undefined
      ),
    [allStudentsSorted, coachOverrides.studentGradeOverrides]
  );

  const filterStudentsByMode = (
    students: TradingCardSlot[],
    mode: SquadFilterMode,
    singleCode: string
  ): TradingCardSlot[] => {
    if (mode === 'active') {
      return students.filter((s) => s.tier === 'roster' || s.tier === 'reserve');
    }
    if (mode === 'managers') {
      return students.filter((s) => s.tier === 'ops');
    }
    if (mode === '6th' || mode === '7th' || mode === '8th') {
      return students.filter(
        (s) =>
          resolveStudentGrade(
            s.displayName,
            s.grade,
            coachOverrides.studentGradeOverrides,
            s.cardCode
          ) === mode
      );
    }
    if (mode === 'single') {
      const target = singleCode || students[0]?.cardCode || '';
      return students.filter((s) => s.cardCode === target);
    }
    return students;
  };

  const presetStudents = useMemo(
    () => filterStudentsByMode(allStudentsSorted, filterMode, singleStudentCode),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [allStudentsSorted, filterMode, singleStudentCode, coachOverrides.studentGradeOverrides]
  );

  // Selected students ready for printing (alphabetical by First Name)
  const studentsToPrint = useMemo(() => {
    if (filterMode === 'single') return presetStudents;
    return presetStudents.filter((s) => selectedCodes.has(s.cardCode));
  }, [filterMode, presetStudents, selectedCodes]);

  const assignedActiveJerseyCount = useMemo(() => {
    const active = allStudentsSorted.filter((s) => s.tier === 'roster' || s.tier === 'reserve');
    return active.filter((s) => isJerseyAssigned(s.jerseyNumber)).length;
  }, [allStudentsSorted]);

  const weekEndingFormatted = useMemo(
    () => formatSlipDate(weekEndingIso, 'en'),
    [weekEndingIso]
  );
  const dueDateFormatted = useMemo(() => formatSlipDate(dueDateIso, 'en'), [dueDateIso]);

  // Build paired 2-per-page sheet array using the single unified getStudentEligibilityRows helper
  const sheetPairs = useMemo<Array<[SlipRenderData, SlipRenderData]>>(() => {
    if (studentsToPrint.length === 0) return [];
    const slips: SlipRenderData[] = studentsToPrint.map((s) => {
      const { resolvedGrade, rows } = getStudentEligibilityRows(
        {
          displayName: s.displayName,
          grade: s.grade,
          cardCode: s.cardCode,
        },
        coachOverrides.teachers,
        coachOverrides.studentGradeOverrides
      );
      return {
        key: s.cardCode,
        isBlankSpare: false,
        displayName: s.displayName,
        resolvedGrade,
        gradeLabel: formatResolvedSlipGrade(resolvedGrade, slipLang),
        jerseyLabel: formatJerseyForSlip(s.jerseyNumber),
        roleBadge: getSlipRoleBadge(s.tier, slipLang),
        rows,
      };
    });

    if (slips.length % 2 === 1) {
      const blank = getStudentEligibilityRows(null, coachOverrides.teachers, null);
      slips.push({
        key: 'blank-spare-slip',
        isBlankSpare: true,
        displayName: '',
        resolvedGrade: blank.resolvedGrade,
        gradeLabel: 'Grade: ______',
        jerseyLabel: '#_____',
        roleBadge: slipLang === 'bilingual' ? 'EXTRA / SPARE SLIP' : 'EXTRA / SPARE SLIP',
        rows: blank.rows,
      });
    }

    const pairs: Array<[SlipRenderData, SlipRenderData]> = [];
    for (let i = 0; i < slips.length; i += 2) {
      pairs.push([slips[i], slips[i + 1]]);
    }
    return pairs;
  }, [studentsToPrint, slipLang, coachOverrides]);

  const effectiveTeachers = useMemo(
    () => mergeTeachersWithLockedDefaults(coachOverrides.teachers),
    [coachOverrides.teachers]
  );

  const hasSpareSlip = studentsToPrint.length > 0 && studentsToPrint.length % 2 === 1;
  const isCustomTeachersActive = useMemo(
    () => hasCustomEligibilityOverrides(coachOverrides),
    [coachOverrides]
  );

  const flashTeacherSaved = () => {
    setTeacherSavedFlash(true);
    window.setTimeout(() => setTeacherSavedFlash(false), 1800);
  };

  const handleUpdateGradeTeacher = (
    grade: ConfirmedGrade,
    subject: CoreSubjectKey,
    value: string
  ) => {
    setCoachOverrides((prev) => {
      const next: EligibilityCoachOverrides = {
        ...prev,
        teachers: {
          ...prev.teachers,
          [grade]: {
            ...prev.teachers[grade],
            [subject]: value,
          },
        },
      };
      saveEligibilityCoachOverrides(next);
      return next;
    });
    flashTeacherSaved();
  };

  const handleUpdateStudentGradeOverride = (
    cardCode: string,
    studentName: string,
    rawRosterGrade: string,
    nextVal: ResolvedGrade
  ) => {
    const defaultResolved = resolveStudentBaselineGrade(studentName, rawRosterGrade);
    setCoachOverrides((prev) => {
      const nextMap = { ...prev.studentGradeOverrides };
      if (nextVal === defaultResolved) {
        delete nextMap[cardCode];
      } else {
        nextMap[cardCode] = nextVal;
      }
      const next: EligibilityCoachOverrides = {
        ...prev,
        studentGradeOverrides: nextMap,
      };
      saveEligibilityCoachOverrides(next);
      return next;
    });
    if (nextVal !== 'unknown' && filterMode === nextVal) {
      setSelectedCodes((prev) => new Set(prev).add(cardCode));
    }
    flashTeacherSaved();
  };

  const handleResetTeacherOverrides = () => {
    const defaults = createDefaultEligibilityOverrides();
    setCoachOverrides(defaults);
    saveEligibilityCoachOverrides(defaults);
    flashTeacherSaved();
  };

  const handleWeekEndingChange = (nextIso: string) => {
    setWeekEndingIso(nextIso);
    if (nextIso) {
      setDueDateIso(shiftIsoDate(nextIso, -1));
    }
  };

  const handleSelectFilterMode = (mode: SquadFilterMode) => {
    setFilterMode(mode);
    const matching = filterStudentsByMode(allStudentsSorted, mode, singleStudentCode);
    setSelectedCodes(new Set(matching.map((s) => s.cardCode)));
  };

  const handleSingleStudentChange = (code: string) => {
    setSingleStudentCode(code);
    setFilterMode('single');
    setSelectedCodes(new Set([code]));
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

  const filterPills: Array<{
    id: SquadFilterMode;
    labelEn: string;
    labelEs: string;
    subEn: string;
    subEs: string;
  }> = [
    {
      id: 'all',
      labelEn: `All Program (${filterCounts.all})`,
      labelEs: `Todo el Programa (${filterCounts.all})`,
      subEn: `${filterCounts.rosterOnly} Roster + ${filterCounts.managers} Ops · ${Math.ceil(filterCounts.all / 2)} Sheets`,
      subEs: `${filterCounts.rosterOnly} Plantel + ${filterCounts.managers} Ops · ${Math.ceil(filterCounts.all / 2)} Hojas`,
    },
    {
      id: 'active',
      labelEn: `Official Roster (${filterCounts.active})`,
      labelEs: `Plantel Oficial (${filterCounts.active})`,
      subEn: `${filterCounts.rosterOnly} Official Roster Players`,
      subEs: `${filterCounts.rosterOnly} Jugadores del Plantel Oficial`,
    },
    {
      id: 'managers',
      labelEn: `Team Managers / Ops (${filterCounts.managers})`,
      labelEs: `Managers / Ops (${filterCounts.managers})`,
      subEn: 'Carlos, Dylan, Richard & Victor',
      subEs: 'Carlos, Dylan, Richard y Victor',
    },
    {
      id: '6th',
      labelEn: `6th Grade (${filterCounts.grade6})`,
      labelEs: `6.° Grado (${filterCounts.grade6})`,
      subEn: 'Nair · Hamieh · Velarde',
      subEs: 'Nair · Hamieh · Velarde',
    },
    {
      id: '7th',
      labelEn: `7th Grade (${filterCounts.grade7})`,
      labelEs: `7.° Grado (${filterCounts.grade7})`,
      subEn: 'Picchilla · Bernstein · Bolea',
      subEs: 'Picchilla · Bernstein · Bolea',
    },
    {
      id: '8th',
      labelEn: `8th Grade (${filterCounts.grade8})`,
      labelEs: `8.° Grado (${filterCounts.grade8})`,
      subEn: 'Valdez · Hoover · Green',
      subEs: 'Valdez · Hoover · Green',
    },
    {
      id: 'single',
      labelEn: 'Single Student',
      labelEs: 'Un Solo Alumno',
      subEn: '1 slip + 1 spare',
      subEs: '1 boleta + 1 extra',
    },
  ];

  const subjectFields: Array<{ key: CoreSubjectKey; labelEn: string; labelEs: string }> = [
    { key: 'math', labelEn: 'Math', labelEs: 'Matemáticas' },
    { key: 'ela', labelEn: 'ELA / English', labelEs: 'ELA / Inglés' },
    { key: 'science', labelEn: 'Science', labelEs: 'Ciencias' },
    { key: 'socialStudies', labelEn: 'Social Studies', labelEs: 'Estudios Sociales' },
  ];

  return (
    <div className="space-y-6">
      {/* TOP CONTROL CARD (HIDDEN WHEN PRINTING) */}
      <section className="no-print print:hidden rounded-3xl bg-white border-2 border-blue-200 shadow-sm overflow-hidden">
        {/* Header Banner */}
        <div className="bg-gradient-to-r from-[#0B2351] via-[#123678] to-[#0B2351] text-white px-5 py-5 sm:px-6 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-2 text-[11px] font-black uppercase tracking-wider text-[#FCD34D]">
              <ClipboardCheck className="w-4 h-4" />
              <span>
                {isEs
                  ? `Herramientas del Entrenador · Impresora Semanal CSD (${filterCounts.all} Miembros)`
                  : 'Coach Hub · Weekly Academic & Citizenship Half-Page Slip Generator'}
              </span>
            </div>
            <h2 className="text-xl sm:text-2xl font-black tracking-tight text-white">
              {isEs
                ? 'Boletas Semanales con Maestros por Grado (2 por Hoja)'
                : 'Weekly Academic & Citizenship Eligibility Slips (2 Per Page)'}
            </h2>
            <p className="text-xs sm:text-sm text-blue-100 max-w-2xl">
              {isEs
                ? `Pre-llenadas alfabéticamente para los ${filterCounts.all} miembros (${filterCounts.rosterOnly} Plantel Oficial + ${filterCounts.managers} Managers Ops) con sus maestros de 6.°, 7.° y 8.°, 6 filas exactas sin salón base y recordatorio de entrega el jueves a las 3:00 PM.`
                : `Auto-filled alphabetically for all ${filterCounts.all} program members (${filterCounts.rosterOnly} Official Roster + ${filterCounts.managers} Ops Managers) with grade-level teachers, exact 6-row schedule (no Homeroom), and Thursday 3:00 PM return reminder.`}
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
                  ? `Imprimir ${sheetPairs.length} Hojas (${studentsToPrint.length} Boletas)`
                  : `Print ${sheetPairs.length} ${sheetPairs.length === 1 ? 'Sheet' : 'Sheets'} (${studentsToPrint.length} Slips)`}
              </span>
            </button>
          </div>
        </div>

        {/* Live Custom Teacher Mapping Verification Banner (Screen Only — Never Prints) */}
        <div className="no-print print:hidden bg-emerald-50 border-b-2 border-emerald-300 px-5 py-3 sm:px-6 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
          <div className="text-xs sm:text-[13px] font-extrabold text-emerald-950 leading-snug">
            {isEs
              ? `✅ Mapeo de Maestros Activo — 6.° (${effectiveTeachers['6th'].math}, ${effectiveTeachers['6th'].ela}, ${effectiveTeachers['6th'].science}) · 7.° (${effectiveTeachers['7th'].math}, ${effectiveTeachers['7th'].ela}, ${effectiveTeachers['7th'].socialStudies}) · 8.° (${effectiveTeachers['8th'].math}, ${effectiveTeachers['8th'].ela}, ${effectiveTeachers['8th'].science}) · ${filterCounts.all} Boletas Listas (Incl. ${filterCounts.managers} Managers Ops)`
              : `✅ Custom Teacher Mapping Active — 6th (Nair, Hamieh, Velarde) · 7th (Picchilla, Bernstein, Bolea) · 8th (Valdez, Hoover, Green) · ${filterCounts.all} Slips Ready (Incl. ${filterCounts.managers} Ops Managers)`}
          </div>
          <button
            type="button"
            onClick={handleBatchPrint}
            disabled={sheetPairs.length === 0}
            className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 disabled:bg-slate-400 text-white font-black text-xs shadow-xs transition-colors cursor-pointer shrink-0"
          >
            <Printer className="w-4 h-4 shrink-0" />
            <span>
              {isEs
                ? `Imprimir Boletas (${studentsToPrint.length} · ${sheetPairs.length} Hojas)`
                : `Print Slips (${studentsToPrint.length} · ${sheetPairs.length} ${sheetPairs.length === 1 ? 'Sheet' : 'Sheets'})`}
            </span>
          </button>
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
                  {isEs ? 'Entrega Jueves 3:00 PM (C105)' : 'Due Thursday at 3:00 PM Practice'}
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
                  ? 'Blanco y negro láser · Carta 8.5"×11" (0.3" margen)'
                  : 'Pure B&W laser print · US Letter Portrait (0.3" margin)'}
              </p>
            </div>
          </div>

          {/* Row 2: Quick Filter Pills (Default: All 17 Program Members — 9 Sheets) */}
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-black uppercase tracking-wider text-[#0B2351]">
                <Users className="w-3.5 h-3.5 text-blue-700" />
                <span>
                  {isEs
                    ? `Filtro Rápido de Impresión (Por Defecto: ${filterCounts.all} Miembros · ${Math.ceil(filterCounts.all / 2)} Hojas)`
                    : `Batch Print Filter (Default: All ${filterCounts.all} Program Members — ${Math.ceil(filterCounts.all / 2)} Sheets)`}
                </span>
              </span>
              <span className="text-xs font-bold text-slate-700">
                {studentsToPrint.length === 0 ? (
                  <span className="text-red-700">
                    {isEs ? '0 seleccionados — marca al menos 1 alumno' : '0 selected — check at least 1 student'}
                  </span>
                ) : (
                  <>
                    <strong className="text-[#0B2351]">{studentsToPrint.length}</strong>{' '}
                    {isEs ? 'alumnos' : studentsToPrint.length === 1 ? 'student' : 'students'} &rarr;{' '}
                    <strong className="text-[#0B2351]">{sheetPairs.length}</strong>{' '}
                    {isEs ? (sheetPairs.length === 1 ? 'hoja' : 'hojas') : sheetPairs.length === 1 ? 'page' : 'pages'}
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

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-7 gap-2">
              {filterPills.map((pill) => {
                const active = filterMode === pill.id;
                return (
                  <button
                    key={pill.id}
                    type="button"
                    onClick={() => handleSelectFilterMode(pill.id)}
                    className={`text-left px-3 py-2.5 rounded-xl border-2 transition-all cursor-pointer ${
                      active
                        ? 'bg-[#172554] border-[#F59E0B] text-white shadow-xs'
                        : 'bg-white border-slate-200 text-slate-800 hover:border-blue-300 hover:bg-blue-50/40'
                    }`}
                  >
                    <div className="text-xs font-black leading-tight">
                      {isEs ? pill.labelEs : pill.labelEn}
                    </div>
                    <div
                      className={`text-[10px] font-semibold mt-0.5 leading-snug ${
                        active ? 'text-amber-200' : 'text-slate-500'
                      }`}
                    >
                      {isEs ? pill.subEs : pill.subEn}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Single Student Selector when Single Student filter is active */}
            {filterMode === 'single' && (
              <div className="rounded-2xl bg-amber-50/80 border border-amber-300 p-3.5 flex flex-col sm:flex-row sm:items-center gap-3">
                <label
                  htmlFor="mv-single-student-select"
                  className="inline-flex items-center gap-1.5 text-xs font-black text-[#0B2351] shrink-0"
                >
                  <UserCheck className="w-4 h-4 text-amber-700" />
                  <span>{isEs ? 'Elegir Alumno:' : 'Select Student:'}</span>
                </label>
                <select
                  id="mv-single-student-select"
                  value={singleStudentCode}
                  onChange={(e) => handleSingleStudentChange(e.target.value)}
                  className="flex-1 rounded-xl border border-amber-400 bg-white px-3 py-2 text-xs font-black text-slate-900 focus:border-blue-600 focus:outline-none"
                >
                  {allStudentsSorted.map((s) => {
                    const effGrade = getEffectiveGrade(s);
                    const gradeText =
                      effGrade === 'unknown'
                        ? isEs
                          ? 'Grado pendiente (genérico)'
                          : 'Unknown Grade (generic lines)'
                        : `${effGrade} Grade`;
                    return (
                      <option key={s.cardCode} value={s.cardCode}>
                        {s.displayName} — {gradeText} · {getTierBadgeLabel(s.tier, lang)}
                      </option>
                    );
                  })}
                </select>
              </div>
            )}
          </div>

          {/* Row 3: Collapsible Coach Quick-Edit Drawer — Customize Grade-Level Teachers & Unknown Grades */}
          <div className="rounded-2xl border-2 border-amber-300 bg-amber-50/40 overflow-hidden">
            <button
              type="button"
              onClick={() => setTeacherEditorOpen((v) => !v)}
              className="w-full px-4 py-3 flex items-center justify-between gap-3 text-left hover:bg-amber-50 transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <Pencil className="w-4 h-4 text-amber-700 shrink-0" />
                <div className="min-w-0">
                  <div className="text-xs sm:text-sm font-black text-[#0B2351] flex flex-wrap items-center gap-2">
                    <span>
                      {isEs
                        ? '✏️ Personalizar Maestros por Grado y Grados Pendientes'
                        : '✏️ Customize Grade-Level Teachers & Unknown Grades'}
                    </span>
                    {isCustomTeachersActive && (
                      <span className="rounded-md bg-amber-200 text-amber-950 px-2 py-0.5 text-[10px] font-black uppercase">
                        {isEs ? 'Personalizado' : 'Customized'}
                      </span>
                    )}
                    {teacherSavedFlash && (
                      <span className="inline-flex items-center gap-1 text-[11px] font-black text-emerald-700">
                        <Check className="w-3.5 h-3.5" />
                        {isEs ? 'Guardado' : 'Saved'}
                      </span>
                    )}
                  </div>
                  <div className="text-[11px] text-slate-600 truncate">
                    {isEs
                      ? 'Edita maestros de 6.°, 7.° y 8.° (ej. Ciencias 7.° o Estudios Sociales 8.°) o asigna grado a alumnos duales como Martin Tony Zepeda'
                      : 'Edit 6th / 7th / 8th core teachers (e.g., fill in 7th Science or 8th Social Studies) or assign a grade to Martin Tony Zepeda'}
                  </div>
                </div>
              </div>
              {teacherEditorOpen ? (
                <ChevronUp className="w-4 h-4 text-slate-600 shrink-0" />
              ) : (
                <ChevronDown className="w-4 h-4 text-slate-600 shrink-0" />
              )}
            </button>

            {teacherEditorOpen && (
              <div className="border-t border-amber-200 bg-white p-4 space-y-5">
                {/* Top toolbar with Reset button */}
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-xs font-semibold text-slate-600">
                    {isEs
                      ? 'Deja un campo vacío para imprimir una línea en blanco (________________). Los cambios se guardan automáticamente en este navegador.'
                      : 'Leave any teacher field blank to print a clean write-in line (________________). Changes auto-save locally to this browser.'}
                  </p>
                  <button
                    type="button"
                    onClick={handleResetTeacherOverrides}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-300 text-xs font-black transition-colors cursor-pointer shrink-0"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>{isEs ? 'Restablecer Valores' : 'Reset to Defaults'}</span>
                  </button>
                </div>

                {/* Grade-Level Teacher Inputs (6th, 7th, 8th) */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
                  {CONFIRMED_GRADES.map((grade) => (
                    <div
                      key={grade}
                      className="rounded-2xl border border-slate-200 bg-slate-50/80 p-3.5 space-y-2.5"
                    >
                      <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                        <span className="text-xs font-black uppercase tracking-wider text-[#0B2351]">
                          {isEs ? `${grade.replace('th', '.°')} Grado` : `${grade} Grade Teachers`}
                        </span>
                        <span className="text-[10px] font-bold text-slate-500">
                          {grade === '6th'
                            ? `${filterCounts.grade6}`
                            : grade === '7th'
                              ? `${filterCounts.grade7}`
                              : `${filterCounts.grade8}`}{' '}
                          {isEs ? 'alumnos' : 'students'}
                        </span>
                      </div>

                      {subjectFields.map((subj) => {
                        const inputId = `mv-teacher-${grade}-${subj.key}`;
                        const lockedDefault = LOCKED_GRADE_TEACHERS[grade][subj.key];
                        return (
                          <div key={subj.key} className="space-y-1">
                            <label
                              htmlFor={inputId}
                              className="block text-[11px] font-bold text-slate-700"
                            >
                              {isEs ? `${subj.labelEn} / ${subj.labelEs}` : subj.labelEn}
                            </label>
                            <input
                              id={inputId}
                              type="text"
                              value={coachOverrides.teachers[grade][subj.key]}
                              placeholder={
                                lockedDefault
                                  ? lockedDefault
                                  : isEs
                                    ? 'Línea en blanco (genérico)'
                                    : 'Blank write-in line'
                              }
                              onChange={(e) =>
                                handleUpdateGradeTeacher(grade, subj.key, e.target.value)
                              }
                              className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-bold text-slate-900 placeholder:font-normal placeholder:text-slate-400 focus:border-blue-600 focus:outline-none"
                            />
                          </div>
                        );
                      })}
                    </div>
                  ))}
                </div>

                {/* Unknown / Dual-Listed Student Grade Assignment */}
                <div className="rounded-2xl border border-blue-200 bg-blue-50/40 p-3.5 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h4 className="text-xs font-black uppercase tracking-wider text-[#0B2351]">
                        {isEs
                          ? 'Asignación de Grado (Alumnos con Grado Pendiente / Dual)'
                          : 'Unknown / Dual-Listed Student Grade Assignment'}
                      </h4>
                      <p className="text-[11px] text-slate-600 mt-0.5">
                        {isEs
                          ? 'Mientras esté en "Desconocido / Genérico", se imprimen líneas en blanco para los 4 maestros y "Grade: ______" en el encabezado.'
                          : 'While set to "Unknown / Generic", all 4 core teacher slots stay blank write-in lines and header prints "Grade: ______".'}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setShowAllStudentGradeOverrides((v) => !v)}
                      className="px-2.5 py-1 rounded-lg bg-white hover:bg-blue-50 border border-blue-200 text-[11px] font-black text-[#0B2351] cursor-pointer"
                    >
                      {showAllStudentGradeOverrides
                        ? isEs
                          ? 'Solo Pendientes'
                          : 'Show Dual/Unknown Only'
                        : isEs
                          ? `Editar Grado de Cualquier Alumno (${filterCounts.all})`
                          : `Override Any Student Grade (${filterCounts.all})`}
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                    {(showAllStudentGradeOverrides
                      ? allStudentsSorted
                      : ambiguousRosterStudents
                    ).map((student) => {
                      const effectiveGrade = getEffectiveGrade(student);
                      const isOverridden =
                        coachOverrides.studentGradeOverrides[student.cardCode] !== undefined;
                      return (
                        <div
                          key={student.cardCode}
                          className="flex items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2"
                        >
                          <div className="min-w-0">
                            <div className="text-xs font-black text-slate-900 truncate">
                              {student.displayName}
                            </div>
                            <div className="text-[10px] font-semibold text-slate-500">
                              {isEs ? 'Lista:' : 'Roster:'} {student.grade || '—'}
                              {isOverridden && (
                                <span className="ml-1 text-amber-700 font-black">
                                  ({isEs ? 'editado' : 'edited'})
                                </span>
                              )}
                            </div>
                          </div>
                          <select
                            aria-label={`Grade override for ${student.displayName}`}
                            value={effectiveGrade}
                            onChange={(e) =>
                              handleUpdateStudentGradeOverride(
                                student.cardCode,
                                student.displayName,
                                student.grade,
                                e.target.value as ResolvedGrade
                              )
                            }
                            className="rounded-lg border border-slate-300 bg-slate-50 px-2 py-1 text-[11px] font-black text-slate-900 focus:border-blue-600 focus:outline-none"
                          >
                            <option value="unknown">
                              {isEs ? 'Desconocido / Genérico' : 'Unknown / Generic'}
                            </option>
                            <option value="6th">6th Grade</option>
                            <option value="7th">7th Grade</option>
                            <option value="8th">8th Grade</option>
                          </select>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Row 4: Two Collapsible Utility Drawers (Player Checklist & Inline Jersey # Editor) */}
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
                        : `Select / Uncheck Specific Students (${studentsToPrint.length}/${presetStudents.length} checked)`}
                    </div>
                    <div className="text-[11px] text-slate-600 truncate">
                      {isEs
                        ? 'Desmarca ausentes o imprime un subconjunto personalizado'
                        : 'Uncheck absent students or print a custom subset'}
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
                    {filterMode !== 'single' && (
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
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 max-h-72 overflow-y-auto pr-1">
                    {presetStudents.map((student) => {
                      const checked =
                        filterMode === 'single' || selectedCodes.has(student.cardCode);
                      const effGrade = getEffectiveGrade(student);
                      return (
                        <button
                          key={student.cardCode}
                          type="button"
                          onClick={() =>
                            filterMode !== 'single' && handleToggleStudent(student.cardCode)
                          }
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
                                {effGrade === 'unknown' ? 'Grade: ___' : effGrade} ·{' '}
                                {getTierBadgeLabel(student.tier, lang)}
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
                        ? `Asignar / Editar Números de Camiseta (${assignedActiveJerseyCount}/${filterCounts.active} jugadores)`
                        : `Assign / Edit Jersey Numbers (${assignedActiveJerseyCount}/${filterCounts.active} players set)`}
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
                        onClick={() => setJerseyFilterActiveOnly(false)}
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-black border cursor-pointer ${
                          !jerseyFilterActiveOnly
                            ? 'bg-[#0B2351] text-white border-[#0B2351]'
                            : 'bg-slate-100 text-slate-700 border-slate-200'
                        }`}
                      >
                        {isEs ? `Todos (${filterCounts.all})` : `All (${filterCounts.all})`}
                      </button>
                      <button
                        type="button"
                        onClick={() => setJerseyFilterActiveOnly(true)}
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-black border cursor-pointer ${
                          jerseyFilterActiveOnly
                            ? 'bg-[#0B2351] text-white border-[#0B2351]'
                            : 'bg-slate-100 text-slate-700 border-slate-200'
                        }`}
                      >
                        {isEs
                          ? `Jugadores (${filterCounts.active})`
                          : `Players (${filterCounts.active})`}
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
                              {getEffectiveGrade(student) === 'unknown'
                                ? 'Grade: ___'
                                : getEffectiveGrade(student)}{' '}
                              · {getTierBadgeLabel(student.tier, lang)}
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
        <div className="no-print print:hidden flex flex-wrap items-center justify-between gap-3 px-1">
          <div>
            <h3 className="text-base sm:text-lg font-black text-[#0B2351] flex items-center gap-2">
              <Scissors className="w-4 h-4 text-blue-700" />
              <span>
                {isEs
                  ? 'Vista Previa Exacta (2 Boletas por Hoja · 6 Materias Sin Salón Base)'
                  : 'Exact 2-Per-Page Print Preview (6-Row Schedule · Alphabetical by First Name)'}
              </span>
            </h3>
            <p className="text-xs text-slate-600">
              {isEs
                ? 'Cada hoja Carta vertical incluye 2 boletas (4.95" c/u) con línea de corte central y maestros pre-llenados por grado.'
                : 'Each US Letter portrait sheet fits 2 crisp half-page slips (4.95" each) with center cut divider and grade-level teachers.'}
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
                  ? `Imprimir ${sheetPairs.length} ${sheetPairs.length === 1 ? 'Hoja' : 'Hojas'}`
                  : `Print ${sheetPairs.length} ${sheetPairs.length === 1 ? 'Sheet' : 'Sheets'}`}
              </span>
            </button>
          )}
        </div>

        {sheetPairs.length === 0 ? (
          <div className="no-print print:hidden rounded-2xl border-2 border-dashed border-slate-300 bg-white p-8 text-center space-y-2">
            <p className="text-sm font-black text-slate-800">
              {isEs ? 'No hay alumnos seleccionados.' : 'No students are currently selected.'}
            </p>
            <p className="text-xs text-slate-600">
              {isEs
                ? 'Elige un filtro arriba o marca alumnos en la lista para generar las boletas semanales.'
                : 'Pick a filter above or check students in the checklist to generate printable slips.'}
            </p>
          </div>
        ) : (
          <div className="space-y-6 print:space-y-0">
            {sheetPairs.map(([topSlip, bottomSlip], sheetIdx) => (
              <div
                key={`sheet-${sheetIdx}-${topSlip.key}-${bottomSlip.key}`}
                className="coach-preview-sheet bg-white rounded-2xl border border-slate-300 shadow-sm p-3 sm:p-5 max-w-[840px] mx-auto"
              >
                <div className="no-print print:hidden flex items-center justify-between text-[11px] font-bold text-slate-500 mb-2.5 pb-2 border-b border-slate-200">
                  <span>
                    {isEs
                      ? `Hoja ${sheetIdx + 1} de ${sheetPairs.length}`
                      : `Sheet ${sheetIdx + 1} of ${sheetPairs.length}`}
                  </span>
                  <span>
                    {topSlip.displayName || (isEs ? 'Extra en Blanco' : 'Blank Spare')}{' '}
                    &nbsp;&bull;&nbsp;{' '}
                    {bottomSlip.displayName ||
                      (isEs ? 'Boleta Extra en Blanco' : 'Blank Walk-On / Spare Slip')}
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
                <div className="coach-cut-divider relative flex items-center justify-center py-3 my-1">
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
    <article className="coach-half-slip border-2 border-black bg-white text-black p-3 sm:p-3.5 space-y-2">
      {/* Header Strip + Thursday Return Reminder */}
      <div className="-mx-3 sm:-mx-3.5 -mt-3 sm:-mt-3.5">
        <div className="px-3 py-1 bg-neutral-100 border-b border-black text-[9.5px] sm:text-[10px] font-black uppercase tracking-wide">
          {isBi
            ? 'MONTE VISTA BLUE DEVILS BOYS BASKETBALL · WEEKLY ELIGIBILITY / ELEGIBILIDAD SEMANAL'
            : 'MONTE VISTA BLUE DEVILS BOYS BASKETBALL · WEEKLY ACADEMIC & CITIZENSHIP ELIGIBILITY'}
        </div>
        <div className="px-3 py-1 bg-white border-b border-black text-[9.5px] sm:text-[10px] font-extrabold text-black">
          {isBi
            ? 'Due Thursday at 3:00 PM Practice to Coach Green (Room C105) or Coach Nair. / Entregar Jueves 3:00 PM (C105).'
            : 'Due Thursday at 3:00 PM Practice to Coach Green (Room C105) or Coach Nair.'}
        </div>
      </div>

      {/* Student Identity + Role Badge */}
      <div className="space-y-1.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          {slip.isBlankSpare ? (
            <div className="flex items-baseline gap-2 flex-1 text-base sm:text-lg font-black">
              <span>{isBi ? 'STUDENT NAME / NOMBRE:' : 'STUDENT NAME:'}</span>
              <span className="flex-1 border-b-2 border-black min-w-[160px]">&nbsp;</span>
            </div>
          ) : (
            <div className="text-xl sm:text-2xl font-black leading-none tracking-tight text-black">
              {slip.displayName}
            </div>
          )}
          <span className="text-[10px] font-black uppercase border-2 border-black bg-neutral-100 px-2 py-0.5 tracking-wide">
            {slip.roleBadge}
          </span>
        </div>

        {/* 4 Vitals Cells */}
        <div className="grid grid-cols-2 sm:grid-cols-4 border border-black divide-y sm:divide-y-0 sm:divide-x divide-black text-black">
          <div className="px-2 py-1">
            <div className="text-[8.5px] font-bold uppercase tracking-wide">
              {isBi ? 'Grade / Grado' : 'Grade'}
            </div>
            <div className="text-xs sm:text-[13px] font-black leading-tight">
              {slip.gradeLabel}
            </div>
            {slip.resolvedGrade === 'unknown' && (
              <div className="text-[8.5px] font-bold text-neutral-700 leading-tight">
                (circle: 6th / 7th / 8th)
              </div>
            )}
          </div>
          <div className="px-2 py-1">
            <div className="text-[8.5px] font-bold uppercase tracking-wide">
              {isBi ? 'Jersey / Camiseta' : 'Jersey #'}
            </div>
            <div className="text-xs sm:text-[13px] font-black leading-tight">
              {slip.jerseyLabel}
            </div>
          </div>
          <div className="px-2 py-1">
            <div className="text-[8.5px] font-bold uppercase tracking-wide">
              {isBi ? 'Due Thursday / Entrega' : 'Due Thursday'}
            </div>
            <div className="text-xs sm:text-[13px] font-black leading-tight">
              {dueDateFormatted}
            </div>
          </div>
          <div className="px-2 py-1">
            <div className="text-[8.5px] font-bold uppercase tracking-wide">
              {isBi ? 'Week Ending / Semana' : 'Week Ending'}
            </div>
            <div className="text-xs sm:text-[13px] font-black leading-tight">
              {weekEndingFormatted}
            </div>
          </div>
        </div>
      </div>

      {/* Exact 6-Row Schedule Table (NO Homeroom) */}
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-[10px] sm:text-[11px] min-w-[600px]">
          <thead>
            <tr className="bg-neutral-100 text-black font-black">
              <th className="border border-black px-2 py-1 text-left w-[17.5%]">
                {isBi ? 'Subject · Materia' : 'Subject'}
              </th>
              <th className="border border-black px-2 py-1 text-left w-[16.5%]">
                {isBi ? 'Teacher · Maestro' : 'Teacher'}
              </th>
              <th className="border border-black px-1.5 py-1 text-center w-[13.5%]">
                {isBi ? 'Current Grade (70% C+)' : 'Current Grade (% / 70% C+)'}
              </th>
              <th className="border border-black px-1.5 py-1 text-center w-[22.5%]">
                {isBi ? 'Citizenship / Behavior' : 'Citizenship / Behavior'}
              </th>
              <th className="border border-black px-1.5 py-1 text-center w-[14.5%]">
                {isBi ? 'Eligible?' : 'Eligibility'}
              </th>
              <th className="border border-black px-1.5 py-1 text-center w-[15.5%]">
                {isBi ? 'Initials / Sig.' : 'Teacher Initials / Sig.'}
              </th>
            </tr>
          </thead>
          <tbody>
            {slip.rows.map((row) => (
              <tr key={row.id}>
                <td className="border border-black px-2 py-1.5 font-bold">
                  {row.subjectEn}
                  {isBi && <span className="font-normal text-[9px]"> / {row.subjectEs}</span>}
                </td>
                <td className="border border-black px-2 py-1.5">
                  {row.teacher ? (
                    <span className="font-black text-black">{row.teacher}</span>
                  ) : (
                    <span className="text-neutral-700 font-normal">__________________</span>
                  )}
                </td>
                <td className="border border-black px-1.5 py-1.5 text-center text-neutral-700">
                  _______
                </td>
                <td className="border border-black px-1.5 py-1.5 text-center font-bold whitespace-nowrap text-[9.5px] sm:text-[10px]">
                  ☐ Respectful &nbsp; ☐ Needs Focus
                </td>
                <td className="border border-black px-1.5 py-1.5 text-center font-bold whitespace-nowrap text-[9.5px] sm:text-[10px]">
                  ☐ ELG &nbsp; ☐ INELG
                </td>
                <td className="border border-black px-1.5 py-1.5 text-center text-neutral-700">
                  ____________
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Bottom Policy + Clearance Strip */}
      <div className="space-y-1.5">
        <div className="border border-black bg-neutral-100 px-2 py-1 text-[9.5px] leading-snug text-black">
          <strong>{isBi ? 'CSD Standard / Regla CSD:' : 'CSD Eligibility Rule:'}</strong> Maintain{' '}
          <strong>C (70%+) in ALL classes</strong> &amp; respectful citizenship.{' '}
          <strong>ZERO EXCEPTIONS:</strong> If <strong>ANY</strong> teacher marks a student{' '}
          <strong>INELIGIBLE</strong> (academics or behavior), that student{' '}
          <strong>WILL NOT PLAY</strong>.
          {isBi && (
            <span className="italic"> (Si algún maestro marca INELG, el alumno NO JUGARÁ.)</span>
          )}
        </div>

        <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 text-[10px] font-bold pt-0.5">
          <div className="flex items-baseline gap-1.5 flex-1 min-w-[150px]">
            <span>{isBi ? 'Student / Alumno:' : 'Student Sig:'}</span>
            <span className="flex-1 border-b border-black">&nbsp;</span>
          </div>
          <div className="flex items-baseline gap-1.5 min-w-[130px]">
            <span>{isBi ? 'Parent Init. (<C):' : 'Parent Init. (<C):'}</span>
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
