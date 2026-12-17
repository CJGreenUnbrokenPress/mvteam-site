import React from 'react';
import {
  DISTRICT_VENUES,
  PARENTS_COPY,
  ParentLang,
  PROGRAM_INFO,
  ScheduleTeam,
} from '../data/programData';
import {
  BREAK_WORKOUT_BLOCKS,
  NUTRITION_GUIDE,
  ROLE_PLAYBOOK_GUIDES,
} from '../data/playerToolsData';
import { getRoleMeta } from '../data/tradingCardsData';
import { getSchoolWeekBounds } from '../utils/helpers';
import { PlayerToolsPrintContext } from './PlayerToolsTab';
import {
  DISMISSAL_OPTIONS,
  formatSquadTierLabel,
  JERSEY_SIZES,
  MEDICAL_FLAG_OPTIONS,
  ParentIntakePrintPayload,
  resolveIntakeStudentName,
} from './ParentIntakeForm';

import {
  getStudentEligibilityRows,
  LOCKED_GRADE_TEACHERS,
} from '../data/eligibilityTeachers';

interface PrintSheetsProps {
  selectedWeekDate: string;
  parentLang: ParentLang;
  activeTeam: ScheduleTeam;
  playerToolsPrint?: PlayerToolsPrintContext | null;
  parentIntakePrint?: ParentIntakePrintPayload | null;
}

const BLANK_ELIGIBILITY_ROWS = getStudentEligibilityRows(null).rows;

export const PrintSheets: React.FC<PrintSheetsProps> = ({
  selectedWeekDate,
  parentLang,
  activeTeam,
  playerToolsPrint,
  parentIntakePrint,
}) => {
  const weekBounds = getSchoolWeekBounds(selectedWeekDate);
  const t = PARENTS_COPY[parentLang];
  const isEs = parentLang === 'es';
  const isGirls = activeTeam === 'girls';

  // Player Tools Print context (fallback to PG if triggered directly)
  const ptCtx: PlayerToolsPrintContext = playerToolsPrint || {
    team: activeTeam,
    studentName: isEs ? 'Estudiante Blue Devils' : 'Blue Devils Athlete',
    tierLabel: isEs ? 'Jugador del Roster' : 'Roster Player',
    role: 'PG',
    grade: '6–8',
    jerseyNumber: 'TBD',
    subTab: 'playbook',
  };
  const ptGuide = ROLE_PLAYBOOK_GUIDES[ptCtx.role] || ROLE_PLAYBOOK_GUIDES.PG;
  const ptRoleMeta = getRoleMeta(ptCtx.role);
  const ptIsGirls = ptCtx.team === 'girls';

  // Parent Intake Print context
  const intakeMode = parentIntakePrint?.mode || 'blank';
  const intakeData = parentIntakePrint?.data;
  const intakeIsFilled = intakeMode === 'filled' && Boolean(intakeData);
  const intakeTeam: ScheduleTeam = intakeData?.team || activeTeam;
  const intakeIsGirls = intakeTeam === 'girls';
  const intakeStudentName = intakeIsFilled && intakeData ? resolveIntakeStudentName(intakeData) : '';

  const fillOrLine = (value: string | undefined, lineWidth = '140px') => {
    const trimmed = (value || '').trim();
    if (intakeIsFilled && trimmed) {
      return <span style={{ fontWeight: 700, color: '#0f172a' }}>{trimmed}</span>;
    }
    return (
      <span
        style={{
          display: 'inline-block',
          minWidth: lineWidth,
          borderBottom: '1px solid #334155',
          height: '11px',
        }}
      />
    );
  };

  return (
    <>
      {/* =====================================================================
          PRINT SHEET 1: ROOM C105 WEEKLY ACADEMIC & BEHAVIOR ELIGIBILITY FORM
          ===================================================================== */}
      <div className="print-doc-container print-doc-eligibility" aria-hidden="true">
        <div className="print-sheet-page">
          {/* Header */}
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'flex-start',
              borderBottom: '2px solid #172554',
              paddingBottom: '8px',
              marginBottom: '10px',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <img
                src={PROGRAM_INFO.mascotLogoUrl}
                alt="Monte Vista Blue Devils mascot"
                style={{ width: '38px', height: '48px', objectFit: 'contain' }}
              />
              <div>
                <div
                  style={{ fontSize: '13.5pt', fontWeight: 900, color: '#172554', lineHeight: 1.15 }}
                >
                  {isGirls
                    ? 'MONTE VISTA BLUE DEVILS GIRLS — WEEKLY ELIGIBILITY FORM'
                    : 'MONTE VISTA BLUE DEVILS BOYS — ROOM C105 WEEKLY ELIGIBILITY FORM'}
                </div>
                <div style={{ fontSize: '9pt', fontWeight: 700, color: '#0f172a', marginTop: '2px' }}>
                  {isGirls
                    ? `${PROGRAM_INFO.girlsSeasonTitle} · ${PROGRAM_INFO.district} · Head Coach ${PROGRAM_INFO.girlsCoach} (${PROGRAM_INFO.girlsCoachEmail})`
                    : `${PROGRAM_INFO.seasonTitle} · ${PROGRAM_INFO.district} · Co-Coaches ${PROGRAM_INFO.headCoach} (${PROGRAM_INFO.coachEmail}) & ${PROGRAM_INFO.coCoach} (${PROGRAM_INFO.coCoachEmail})`}
                </div>
              </div>
            </div>
            <div
              style={{
                border: '1.5px solid #172554',
                padding: '4px 8px',
                textAlign: 'right',
                background: '#f1f5f9',
              }}
            >
              <div
                style={{
                  fontSize: '8pt',
                  fontWeight: 800,
                  color: '#172554',
                  textTransform: 'uppercase',
                }}
              >
                School Week (Mon – Fri)
              </div>
              <div style={{ fontSize: '10pt', fontWeight: 900, color: '#0f172a' }}>
                {weekBounds.rangeEn}
              </div>
            </div>
          </div>

          {/* Student Info Fill-In Grid */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: '2fr 0.9fr 1.8fr 0.8fr',
              gap: '10px',
              marginBottom: '10px',
              fontSize: '9.2pt',
            }}
          >
            <div style={{ borderBottom: '1px solid #172554', paddingBottom: '4px' }}>
              <strong>Student Name:</strong>
            </div>
            <div style={{ borderBottom: '1px solid #172554', paddingBottom: '4px' }}>
              <strong>Grade:</strong> 6 / 7 / 8
            </div>
            <div style={{ borderBottom: '1px solid #172554', paddingBottom: '4px' }}>
              {isGirls ? (
                <>
                  <strong>Position:</strong> PG · SG · SF · PF · C
                </>
              ) : (
                <>
                  <strong>Tier / Role:</strong> Roster · Reserve · Ops
                </>
              )}
            </div>
            <div style={{ borderBottom: '1px solid #172554', paddingBottom: '4px' }}>
              <strong>Jersey #:</strong>
            </div>
          </div>

          {/* Teacher Eligibility Rule Notice Banner */}
          <div
            style={{
              marginBottom: '8px',
              border: '2px solid #991b1b',
              background: '#fef2f2',
              padding: '6px 9px',
              fontSize: '8.8pt',
              color: '#7f1d1d',
              lineHeight: 1.3,
            }}
          >
            <strong>TEACHER ELIGIBILITY RULE:</strong> Please mark <strong>ELIGIBLE</strong> or{' '}
            <strong>INELIGIBLE</strong> for your class below.{' '}
            <strong>
              If ANY teacher marks a student INELIGIBLE due to academics or behavior, that student
              WILL NOT PLAY in games this week.
            </strong>
          </div>

          {/* Monte Vista Grade-Level Core Teacher Quick Reference */}
          <div
            style={{
              marginBottom: '8px',
              border: '1px solid #172554',
              background: '#f8fafc',
              padding: '5px 8px',
              fontSize: '8pt',
              color: '#0f172a',
              lineHeight: 1.35,
            }}
          >
            <strong>MONTE VISTA GRADE-LEVEL CORE TEACHERS (Circle Your Grade Above):</strong>{' '}
            <strong>6th:</strong> {LOCKED_GRADE_TEACHERS['6th'].math} (Math),{' '}
            {LOCKED_GRADE_TEACHERS['6th'].ela} (ELA), {LOCKED_GRADE_TEACHERS['6th'].science}{' '}
            (Sci/SS) &nbsp;|&nbsp; <strong>7th:</strong> {LOCKED_GRADE_TEACHERS['7th'].math} (Math),{' '}
            {LOCKED_GRADE_TEACHERS['7th'].ela} (ELA), {LOCKED_GRADE_TEACHERS['7th'].socialStudies}{' '}
            (SS) &nbsp;|&nbsp; <strong>8th:</strong> {LOCKED_GRADE_TEACHERS['8th'].math} (Math),{' '}
            {LOCKED_GRADE_TEACHERS['8th'].ela} (ELA), {LOCKED_GRADE_TEACHERS['8th'].science} (Sci)
          </div>

          {/* Exact 6-Row Schedule Table (NO Homeroom, NO Period 1–6) */}
          <table>
            <thead>
              <tr>
                <th style={{ textAlign: 'left', width: '17%' }}>Subject</th>
                <th style={{ textAlign: 'left', width: '17%' }}>Teacher</th>
                <th style={{ textAlign: 'center', width: '14%' }}>
                  Current Grade
                  <br />
                  (% / 70% C+ Req.)
                </th>
                <th style={{ textAlign: 'center', width: '22%' }}>Citizenship / Behavior</th>
                <th style={{ textAlign: 'center', width: '15%' }}>Eligibility</th>
                <th style={{ textAlign: 'left', width: '15%' }}>Teacher Sig. / Initials</th>
              </tr>
            </thead>
            <tbody>
              {BLANK_ELIGIBILITY_ROWS.map((row) => (
                <tr key={row.id}>
                  <td style={{ height: '38px', fontWeight: 800, fontSize: '8.6pt' }}>
                    {row.subjectEn}
                  </td>
                  <td style={{ fontSize: '8.4pt', color: '#334155' }}>__________________</td>
                  <td style={{ textAlign: 'center', fontWeight: 700, fontSize: '8.4pt' }}>
                    _______
                  </td>
                  <td style={{ textAlign: 'center', fontWeight: 700, fontSize: '8pt' }}>
                    [ &nbsp; ] Respectful &nbsp; [ &nbsp; ] Needs Focus
                  </td>
                  <td style={{ textAlign: 'center', fontWeight: 800, fontSize: '8.1pt' }}>
                    [ &nbsp; ] ELG &nbsp; [ &nbsp; ] INELG
                  </td>
                  <td style={{ fontSize: '8.2pt', color: '#334155' }}>____________</td>
                </tr>
              ))}
            </tbody>
          </table>

          {/* Policy & CSD Half-Day Attendance Box */}
          <div
            style={{
              marginTop: '9px',
              border: '1.5px solid #172554',
              padding: '7px 10px',
              background: '#f8fafc',
              fontSize: '8.8pt',
              lineHeight: 1.35,
            }}
          >
            <div style={{ fontWeight: 900, color: '#172554', marginBottom: '3px' }}>
              BLUE DEVILS ELIGIBILITY &amp; CSD ATTENDANCE POLICY (REVISED AUGUST 2026)
            </div>
            <div style={{ marginBottom: '3px' }}>
              <strong>1. Zero-Exception Teacher Clearance (Academics &amp; Behavior):</strong>{' '}
              Athletes must hold a <strong>C or above</strong> in all classes with Satisfactory (S)
              behavior. <strong>If ANY teacher marks a student INELIGIBLE</strong> because of
              academics or behavior, <strong>the student WILL NOT PLAY</strong> and enters{' '}
              <strong>1 week of non-playing probation</strong> (may still practice while improving
              grade/conduct). If unresolved after 1 week, the student is removed from the team.
            </div>
            <div>
              <strong>2. CSD Half-Day Attendance &amp; Sick Rule:</strong> Students must attend at
              least a <strong>half day of school</strong> to practice or play that afternoon. Any
              student sent home sick is automatically ineligible for basketball activities that day.
            </div>
          </div>

          {/* Parent & Coach Signatures */}
          <div
            style={{
              marginTop: '11px',
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              gap: '16px',
              fontSize: '9pt',
            }}
          >
            <div style={{ borderTop: '1px solid #172554', paddingTop: '5px' }}>
              <strong>Parent / Guardian Signature &amp; Date:</strong>
              <div style={{ fontSize: '8.2pt', color: '#334155', marginTop: '3px' }}>
                Parent Text Line: {PROGRAM_INFO.parentText} · {PROGRAM_INFO.coachEmail} /{' '}
                {PROGRAM_INFO.coCoachEmail}
              </div>
            </div>
            <div style={{ borderTop: '1px solid #172554', paddingTop: '5px' }}>
              <strong>Co-Coaches Green (Room C105) &amp; Nair Verification:</strong>
              <div style={{ fontSize: '8.4pt', fontWeight: 700, marginTop: '3px' }}>
                [ &nbsp; ] ELIGIBLE TO PLAY &nbsp;&nbsp; [ &nbsp; ] INELIGIBLE (Will Not Play)
                &nbsp;&nbsp; Date: _______
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* =====================================================================
          PRINT SHEET 2: 1-PAGE CSD FAMILY RULES GUIDE (EN / ES)
          ===================================================================== */}
      <div className="print-doc-container print-doc-family-rules" aria-hidden="true">
        <div className="print-sheet-page">
          {/* Header */}
          <div
            style={{
              borderBottom: '2px solid #172554',
              paddingBottom: '7px',
              marginBottom: '9px',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'baseline',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <img
                src={PROGRAM_INFO.mascotLogoUrl}
                alt="Monte Vista Blue Devils mascot"
                style={{ width: '34px', height: '44px', objectFit: 'contain' }}
              />
              <div>
                <div
                  style={{ fontSize: '13.5pt', fontWeight: 900, color: '#172554', lineHeight: 1.15 }}
                >
                  {parentLang === 'en'
                    ? 'MONTE VISTA BLUE DEVILS — 1-PAGE CSD FAMILY RULES GUIDE'
                    : 'MONTE VISTA BLUE DEVILS — GUÍA FAMILIAR OFICIAL CSD (1 PÁGINA)'}
                </div>
                <div style={{ fontSize: '9.2pt', fontWeight: 700, color: '#0f172a', marginTop: '2px' }}>
                  {isGirls ? PROGRAM_INFO.girlsSeasonTitle : PROGRAM_INFO.seasonTitle} ·{' '}
                  {PROGRAM_INFO.district} · {PROGRAM_INFO.schoolAddress}
                </div>
              </div>
            </div>
            <div style={{ fontSize: '9pt', fontWeight: 800, color: '#172554' }}>mvteam.win</div>
          </div>

          {/* Daily Schedule & Wednesday Rule */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              gap: '10px',
              marginBottom: '9px',
            }}
          >
            <div style={{ border: '1.5px solid #172554', padding: '7px 9px' }}>
              <div style={{ fontSize: '9.5pt', fontWeight: 900, color: '#172554', marginBottom: '2px' }}>
                {t.regDaysTitle}
              </div>
              <div style={{ fontSize: '8.9pt' }}>{t.regDaysBody}</div>
            </div>
            <div style={{ border: '1.5px solid #172554', padding: '7px 9px', background: '#f1f5f9' }}>
              <div style={{ fontSize: '9.5pt', fontWeight: 900, color: '#172554', marginBottom: '2px' }}>
                {t.wedTitle}
              </div>
              <div style={{ fontSize: '8.9pt' }}>{t.wedBody}</div>
            </div>
          </div>

          {/* Official CSD August 2026 Rules Briefing */}
          <div style={{ border: '1.5px solid #172554', padding: '8px 10px', marginBottom: '9px' }}>
            <div
              style={{
                fontSize: '10pt',
                fontWeight: 900,
                color: '#172554',
                borderBottom: '1px solid #cbd5e1',
                paddingBottom: '4px',
                marginBottom: '6px',
              }}
            >
              {t.csdBriefingTitle}
            </div>
            <div style={{ fontSize: '8.9pt', marginBottom: '5px' }}>
              <strong>• {t.attTitle}:</strong> {t.attBody}
            </div>
            <div style={{ fontSize: '8.9pt', marginBottom: '5px' }}>
              <strong>• {t.clockTitle}:</strong> {t.clockBody}
            </div>
            <div style={{ fontSize: '8.9pt' }}>
              <strong>• {t.conductTitle}:</strong> {t.conductBody}
            </div>
          </div>

          {/* Game-Day Family Checklist */}
          <div style={{ border: '1px solid #172554', padding: '7px 10px', marginBottom: '9px' }}>
            <div style={{ fontSize: '9.5pt', fontWeight: 900, color: '#172554', marginBottom: '4px' }}>
              {t.checklistTitle}
            </div>
            <div style={{ fontSize: '8.7pt', lineHeight: 1.35 }}>
              <div>1. {t.check1}</div>
              <div>2. {t.check2}</div>
              <div>
                3.{' '}
                {isGirls
                  ? parentLang === 'es'
                    ? 'Revisa y firma cada semana la Hoja de Elegibilidad Femenil (C o superior en todas las clases y conducta satisfactoria).'
                    : 'Review and sign your student’s Weekly Girls Basketball Eligibility Form each week (C or above in all classes + satisfactory behavior).'
                  : t.check3}
              </div>
              <div>
                4.{' '}
                {isGirls
                  ? parentLang === 'es'
                    ? `Envía correo a la Entrenadora ${PROGRAM_INFO.girlsCoach} (${PROGRAM_INFO.girlsCoachEmail}) con anticipación para avisos de horario o transporte.`
                    : `Email Coach ${PROGRAM_INFO.girlsCoach} (${PROGRAM_INFO.girlsCoachEmail}) ahead of time for any family schedule or ride updates.`
                  : t.check4}
              </div>
            </div>
          </div>

          {/* District Gym Addresses */}
          <div style={{ marginBottom: '9px' }}>
            <div style={{ fontSize: '9.5pt', fontWeight: 900, color: '#172554', marginBottom: '4px' }}>
              {t.venuesTitle}
            </div>
            <table>
              <thead>
                <tr>
                  <th style={{ textAlign: 'left', width: '32%' }}>
                    {parentLang === 'en' ? 'Gym / Campus' : 'Gimnasio / Escuela'}
                  </th>
                  <th style={{ textAlign: 'left', width: '36%' }}>
                    {parentLang === 'en' ? 'Address' : 'Dirección'}
                  </th>
                  <th style={{ textAlign: 'left', width: '32%' }}>
                    {parentLang === 'en' ? '2026–27 Notes' : 'Notas 2026–27'}
                  </th>
                </tr>
              </thead>
              <tbody>
                {DISTRICT_VENUES.map((v) => (
                  <tr key={v.id}>
                    <td style={{ fontWeight: 700, fontSize: '8.4pt' }}>{v.name}</td>
                    <td style={{ fontSize: '8.4pt' }}>{v.address}</td>
                    <td style={{ fontSize: '8.1pt' }}>
                      {parentLang === 'en' ? v.roleEn : v.roleEs}
                      {v.gateTipEn
                        ? ` — ${parentLang === 'en' ? v.gateTipEn : v.gateTipEs}`
                        : ''}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Coach Contact Footer */}
          <div
            style={{
              borderTop: '2px solid #172554',
              paddingTop: '6px',
              display: 'flex',
              justifyContent: 'space-between',
              gap: '10px',
              fontSize: '8.5pt',
              fontWeight: 700,
              color: '#172554',
            }}
          >
            {isGirls ? (
              <>
                <span>
                  Girls Head Coach: {PROGRAM_INFO.girlsCoach} ({PROGRAM_INFO.girlsCoachEmail})
                </span>
                <span>
                  Monte Vista Elementary Gym · {PROGRAM_INFO.schoolAddress}
                </span>
              </>
            ) : (
              <>
                <span>
                  Boys Co-Coaches: {PROGRAM_INFO.headCoach} (Room C105 · {PROGRAM_INFO.coachEmail} ·
                  Text {PROGRAM_INFO.parentText}) &amp; {PROGRAM_INFO.coCoach} (
                  {PROGRAM_INFO.coCoachEmail})
                </span>
                <span>
                  Girls: {PROGRAM_INFO.girlsCoach} ({PROGRAM_INFO.girlsCoachEmail})
                </span>
              </>
            )}
          </div>
        </div>
      </div>

      {/* =====================================================================
          PRINT SHEET 3: PERSONALIZED 1-PAGE PLAYER TOOLS SHEET (EN / ES)
          (PLAYBOOK, PRE-GAME NUTRITION, OR BREAK WORKOUT)
          ===================================================================== */}
      <div className="print-doc-container print-doc-player-tools" aria-hidden="true">
        <div className="print-sheet-page">
          {/* Header */}
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              borderBottom: '2px solid #172554',
              paddingBottom: '7px',
              marginBottom: '9px',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <img
                src={PROGRAM_INFO.mascotLogoUrl}
                alt="Monte Vista Blue Devils mascot"
                style={{ width: '34px', height: '44px', objectFit: 'contain' }}
              />
              <div>
                <div style={{ fontSize: '13pt', fontWeight: 900, color: '#172554', lineHeight: 1.15 }}>
                  {ptCtx.subTab === 'playbook'
                    ? isEs
                      ? 'HOJA PERSONAL DE POSICIÓN Y JUGADAS — BLUE DEVILS'
                      : 'PERSONAL POSITION PLAYBOOK SHEET — MV BLUE DEVILS'
                    : ptCtx.subTab === 'nutrition'
                      ? isEs
                        ? 'GUÍA DE NUTRICIÓN E HIDRATACIÓN PRE-PARTIDO'
                        : 'PRE-GAME NUTRITION & HYDRATION SHEET — MV BLUE DEVILS'
                      : isEs
                        ? 'RUTINA DE VACACIONES Y ENTRENAMIENTO EN CASA'
                        : 'WINTER BREAK & HOME WORKOUT CHECKLIST — MV BLUE DEVILS'}
                </div>
                <div style={{ fontSize: '9pt', fontWeight: 700, color: '#0f172a', marginTop: '2px' }}>
                  {ptIsGirls ? PROGRAM_INFO.girlsSeasonTitle : PROGRAM_INFO.seasonTitle} ·{' '}
                  {PROGRAM_INFO.schoolAddress} · mvteam.win
                </div>
              </div>
            </div>
            <div
              style={{
                border: '1.5px solid #172554',
                padding: '4px 8px',
                textAlign: 'right',
                background: '#f1f5f9',
              }}
            >
              <div style={{ fontSize: '9.5pt', fontWeight: 900, color: '#172554' }}>
                {ptCtx.studentName}
              </div>
              <div style={{ fontSize: '8pt', fontWeight: 700, color: '#334155' }}>
                {ptCtx.tierLabel} · {isEs ? ptRoleMeta.fullEs : ptRoleMeta.fullEn}
                {ptCtx.role !== 'OPS' ? ` · Jersey #${ptCtx.jerseyNumber}` : ''}
              </div>
              {ptCtx.unitRole && (
                <div style={{ fontSize: '7.8pt', fontWeight: 800, color: '#1e3a8a', marginTop: '1px' }}>
                  {ptCtx.unitRole}
                </div>
              )}
            </div>
          </div>

          {/* Body by Sub-Tab */}
          {ptCtx.subTab === 'playbook' && (
            <div style={{ fontSize: '9pt', lineHeight: 1.38 }}>
              <div
                style={{
                  border: '1.5px solid #172554',
                  background: '#f8fafc',
                  padding: '8px 10px',
                  marginBottom: '9px',
                }}
              >
                <div style={{ fontSize: '11pt', fontWeight: 900, color: '#172554' }}>
                  {isEs ? ptGuide.headlineEs : ptGuide.headlineEn}
                </div>
                <div style={{ marginTop: '3px' }}>
                  {isEs ? ptGuide.missionEs : ptGuide.missionEn}
                </div>
                <div style={{ marginTop: '4px', fontWeight: 800, color: '#1e3a8a' }}>
                  {isEs ? 'Frase Clave en Cancha:' : 'On-Court Key Cue:'}{' '}
                  {isEs ? ptGuide.gameCueEs : ptGuide.gameCueEn}
                </div>
              </div>

              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: '1fr 1fr',
                  gap: '10px',
                  marginBottom: '9px',
                }}
              >
                <div style={{ border: '1px solid #172554', padding: '8px 10px' }}>
                  <div style={{ fontWeight: 900, color: '#172554', marginBottom: '4px' }}>
                    {isEs ? ptGuide.section1TitleEs : ptGuide.section1TitleEn}
                  </div>
                  {(isEs ? ptGuide.section1BulletsEs : ptGuide.section1BulletsEn).map((b, i) => (
                    <div key={i} style={{ marginBottom: '3px' }}>
                      • {b}
                    </div>
                  ))}
                </div>
                <div style={{ border: '1px solid #172554', padding: '8px 10px' }}>
                  <div style={{ fontWeight: 900, color: '#172554', marginBottom: '4px' }}>
                    {isEs ? ptGuide.section2TitleEs : ptGuide.section2TitleEn}
                  </div>
                  {(isEs ? ptGuide.section2BulletsEs : ptGuide.section2BulletsEn).map((b, i) => (
                    <div key={i} style={{ marginBottom: '3px' }}>
                      • {b}
                    </div>
                  ))}
                </div>
              </div>

              <div style={{ border: '1.5px solid #172554', padding: '8px 10px', background: '#f1f5f9' }}>
                <div style={{ fontWeight: 900, color: '#172554', marginBottom: '4px' }}>
                  {isEs
                    ? 'Hábitos Diarios de Desarrollo (15 Minutos al Día)'
                    : 'Daily Player Development Habits (15 Mins/Day)'}
                </div>
                {(isEs ? ptGuide.dailyHabitsEs : ptGuide.dailyHabitsEn).map((h, i) => (
                  <div key={i} style={{ marginBottom: '2.5px' }}>
                    [ &nbsp; ] {h}
                  </div>
                ))}
              </div>
            </div>
          )}

          {ptCtx.subTab === 'nutrition' && (
            <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '7px', fontSize: '8.7pt' }}>
              {NUTRITION_GUIDE.map((sec) => (
                <div
                  key={sec.id}
                  style={{
                    border: sec.tone === 'red' ? '1.5px solid #991b1b' : '1px solid #172554',
                    padding: '6px 9px',
                    background: sec.tone === 'red' ? '#fef2f2' : '#ffffff',
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      fontWeight: 900,
                      color: sec.tone === 'red' ? '#991b1b' : '#172554',
                      marginBottom: '2px',
                    }}
                  >
                    <span>{isEs ? sec.titleEs : sec.titleEn}</span>
                    <span style={{ fontSize: '8pt' }}>{isEs ? sec.timingEs : sec.timingEn}</span>
                  </div>
                  {(isEs ? sec.itemsEs : sec.itemsEn).map((item, idx) => (
                    <div key={idx} style={{ marginBottom: '1.5px' }}>
                      • {item}
                    </div>
                  ))}
                </div>
              ))}
            </div>
          )}

          {ptCtx.subTab === 'workout' && (
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', fontSize: '8.5pt' }}>
              {BREAK_WORKOUT_BLOCKS.map((blk) => (
                <div key={blk.id} style={{ border: '1px solid #172554', padding: '7px 9px' }}>
                  <div
                    style={{
                      fontWeight: 900,
                      color: '#172554',
                      borderBottom: '1px solid #cbd5e1',
                      paddingBottom: '3px',
                      marginBottom: '4px',
                      display: 'flex',
                      justifyContent: 'space-between',
                    }}
                  >
                    <span>{isEs ? blk.phaseEs : blk.phaseEn}</span>
                    <span>{isEs ? blk.durationEs : blk.durationEn}</span>
                  </div>
                  {blk.items.map((item) => (
                    <div key={item.id} style={{ marginBottom: '4px' }}>
                      <div style={{ fontWeight: 800 }}>
                        [ &nbsp; ] {isEs ? item.labelEs : item.labelEn}
                      </div>
                      <div style={{ fontSize: '8pt', color: '#334155', paddingLeft: '16px' }}>
                        {isEs ? item.detailEs : item.detailEn}
                      </div>
                    </div>
                  ))}
                </div>
              ))}
            </div>
          )}

          {/* Footer */}
          <div
            style={{
              marginTop: '10px',
              borderTop: '2px solid #172554',
              paddingTop: '5px',
              display: 'flex',
              justifyContent: 'space-between',
              fontSize: '8.4pt',
              fontWeight: 700,
              color: '#172554',
            }}
          >
            <span>
              {ptIsGirls
                ? `Coach ${PROGRAM_INFO.girlsCoach} (${PROGRAM_INFO.girlsCoachEmail})`
                : `Co-Coaches ${PROGRAM_INFO.headCoach} (${PROGRAM_INFO.coachEmail}) & ${PROGRAM_INFO.coCoach} (${PROGRAM_INFO.coCoachEmail})`}
            </span>
            <span>
              {isEs
                ? 'Regla CSD: Calificaciones C o superior + Botella de Agua Personal'
                : 'CSD Standard: C+ Grades & Behavior + Labeled Personal Water Bottle'}
            </span>
          </div>
        </div>
      </div>

      {/* =====================================================================
          PRINT SHEET 4: 1-PAGE PARENT CONTACT, DISMISSAL & COACH INTAKE FORM
          (FILLED OR BLANK PAPER FORM — EN / ES)
          ===================================================================== */}
      <div className="print-doc-container print-doc-parent-intake" aria-hidden="true">
        <div className="print-sheet-page" style={{ padding: '11px 14px' }}>
          {/* Header */}
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              borderBottom: '2px solid #172554',
              paddingBottom: '6px',
              marginBottom: '8px',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '9px' }}>
              <img
                src={PROGRAM_INFO.mascotLogoUrl}
                alt="Monte Vista Blue Devils mascot"
                style={{ width: '32px', height: '42px', objectFit: 'contain' }}
              />
              <div>
                <div style={{ fontSize: '12.5pt', fontWeight: 900, color: '#172554', lineHeight: 1.15 }}>
                  {isEs
                    ? 'MONTE VISTA BLUE DEVILS — FORMULARIO DE PADRES Y SALIDA (2026–27)'
                    : 'MONTE VISTA BLUE DEVILS — PARENT CONTACT, DISMISSAL & INTAKE FORM'}
                </div>
                <div style={{ fontSize: '8.4pt', fontWeight: 700, color: '#0f172a', marginTop: '2px' }}>
                  {intakeIsGirls
                    ? `${PROGRAM_INFO.girlsSeasonTitle} · Coach ${PROGRAM_INFO.girlsCoach} (${PROGRAM_INFO.girlsCoachEmail})`
                    : `${PROGRAM_INFO.seasonTitle} · Co-Coaches ${PROGRAM_INFO.headCoach} (${PROGRAM_INFO.coachEmail}) & ${PROGRAM_INFO.coCoach} (${PROGRAM_INFO.coCoachEmail})`}
                </div>
              </div>
            </div>
            <div
              style={{
                border: '1px solid #172554',
                padding: '3px 7px',
                fontSize: '7.8pt',
                fontWeight: 800,
                color: '#172554',
                textAlign: 'right',
                background: '#f1f5f9',
              }}
            >
              <div>{isEs ? 'Entregar en Salón C105 / Gimnasio' : 'Return to Room C105 / Gym'}</div>
              <div>mvteam.win</div>
            </div>
          </div>

          {/* 1. Student & Squad Details */}
          <div style={{ border: '1px solid #172554', padding: '6px 8px', marginBottom: '6px', fontSize: '8.7pt' }}>
            <div style={{ fontWeight: 900, color: '#172554', marginBottom: '4px' }}>
              {isEs ? '1. DATOS DEL ESTUDIANTE Y NIVEL (VARONIL)' : '1. STUDENT & SQUAD DETAILS (BOYS BASKETBALL)'}
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', alignItems: 'baseline' }}>
              <div>
                <strong>{isEs ? 'Estudiante:' : 'Student Name:'}</strong>{' '}
                {fillOrLine(intakeStudentName, '175px')}
              </div>
              <div>
                <strong>{isEs ? 'Nivel:' : 'Squad Tier:'}</strong>{' '}
                {intakeIsFilled && intakeData?.squadTier
                  ? formatSquadTierLabel(intakeData.squadTier, parentLang)
                  : isEs
                    ? '[ ] Plantel  [ ] Reserva  [ ] Ops'
                    : '[ ] Roster  [ ] Reserve  [ ] Ops'}
              </div>
              <div>
                <strong>{isEs ? 'Grado:' : 'Grade:'}</strong>{' '}
                {intakeIsFilled && intakeData?.grade ? intakeData.grade : '6 / 7 / 8'}
              </div>
              <div>
                <strong>{isEs ? 'Talla Jersey:' : 'Jersey Size:'}</strong>{' '}
                {intakeIsFilled && intakeData?.jerseySize
                  ? intakeData.jerseySize
                  : JERSEY_SIZES.join(' · ')}
              </div>
            </div>
          </div>

          {/* 2. Dismissal & Getting Home Plan */}
          <div style={{ border: '1px solid #172554', padding: '6px 8px', marginBottom: '6px', fontSize: '8.6pt' }}>
            <div style={{ fontWeight: 900, color: '#172554', marginBottom: '4px' }}>
              {isEs
                ? '2. PLAN DE SALIDA A LAS 4:00 PM Y TRANSPORTE (SIN PRÁCTICA LOS MIÉRCOLES)'
                : '2. POST-PRACTICE (4:00 PM) & POST-GAME DISMISSAL PLAN (NO WEDNESDAY PRACTICE)'}
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '3px 12px', marginBottom: '4px' }}>
              {DISMISSAL_OPTIONS.map((opt) => {
                const checked = intakeIsFilled && intakeData?.dismissalMethod === opt.id;
                return (
                  <div key={opt.id}>
                    <strong>[{checked ? 'X' : ' '}]</strong> {isEs ? opt.es : opt.en}
                  </div>
                );
              })}
            </div>
            <div style={{ marginTop: '3px' }}>
              <strong>{isEs ? 'Transporte Días de Juego (Local/Visita):' : 'Game-Day Transport (Home/Away):'}</strong>{' '}
              {fillOrLine(intakeData?.gameDayTransportNote, '260px')}
            </div>
            <div style={{ marginTop: '3px' }}>
              <strong>{isEs ? 'Adultos Autorizados para Recoger:' : 'Authorized Pick-Up Adults:'}</strong>{' '}
              {fillOrLine(intakeData?.authorizedPickupAdults, '290px')}
            </div>
          </div>

          {/* 3. Parent/Guardian & Emergency Contacts */}
          <div style={{ border: '1px solid #172554', padding: '6px 8px', marginBottom: '6px', fontSize: '8.6pt' }}>
            <div style={{ fontWeight: 900, color: '#172554', marginBottom: '4px' }}>
              {isEs ? '3. CONTACTOS DE PADRES Y EMERGENCIA' : '3. PARENT / GUARDIAN & EMERGENCY CONTACTS'}
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1.3fr 0.8fr 1fr', gap: '6px', marginBottom: '4px' }}>
              <div>
                <strong>{isEs ? 'Padre/Tutor:' : 'Primary Parent:'}</strong>{' '}
                {fillOrLine(intakeData?.primaryParentName, '115px')}
              </div>
              <div>
                <strong>{isEs ? 'Parentesco:' : 'Relation:'}</strong>{' '}
                {fillOrLine(intakeData?.primaryRelationship, '65px')}
              </div>
              <div>
                <strong>{isEs ? 'Celular:' : 'Cell:'}</strong>{' '}
                {fillOrLine(intakeData?.primaryPhone, '95px')}
              </div>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1.6fr 1fr', gap: '6px', marginBottom: '4px' }}>
              <div>
                <strong>Email:</strong> {fillOrLine(intakeData?.primaryEmail, '190px')}
              </div>
              <div>
                <strong>{isEs ? 'Idioma:' : 'Preferred Lang:'}</strong>{' '}
                {intakeIsFilled
                  ? intakeData?.preferredLanguage === 'es'
                    ? 'Español'
                    : 'English'
                  : '[ ] English   [ ] Español'}
              </div>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1.3fr 0.8fr 1fr', gap: '6px' }}>
              <div>
                <strong>{isEs ? 'Emergencia:' : 'Emergency Contact:'}</strong>{' '}
                {fillOrLine(intakeData?.emergencyContactName, '105px')}
              </div>
              <div>
                <strong>{isEs ? 'Parentesco:' : 'Relation:'}</strong>{' '}
                {fillOrLine(intakeData?.emergencyRelationship, '65px')}
              </div>
              <div>
                <strong>{isEs ? 'Celular:' : 'Phone:'}</strong>{' '}
                {fillOrLine(intakeData?.emergencyPhone, '95px')}
              </div>
            </div>
          </div>

          {/* 4. Medical, Vision & Physical Considerations */}
          <div style={{ border: '1px solid #172554', padding: '6px 8px', marginBottom: '6px', fontSize: '8.5pt' }}>
            <div style={{ fontWeight: 900, color: '#172554', marginBottom: '3px' }}>
              {isEs
                ? '4. SALUD, VISIÓN Y CONSIDERACIONES FÍSICAS (CONFIDENCIAL)'
                : '4. MEDICAL, VISION & PHYSICAL CONSIDERATIONS (CONFIDENTIAL)'}
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2px 10px', marginBottom: '4px' }}>
              {MEDICAL_FLAG_OPTIONS.map((m) => {
                const checked = intakeIsFilled && Boolean(intakeData?.medicalFlags.includes(m.id));
                return (
                  <div key={m.id}>
                    <strong>[{checked ? 'X' : ' '}]</strong> {isEs ? m.es : m.en}
                  </div>
                );
              })}
            </div>
            <div>
              <strong>{isEs ? 'Detalles (Lentes/Inhalador/Alergias):' : 'Details (Glasses/Inhaler/Allergies):'}</strong>{' '}
              {fillOrLine(intakeData?.medicalDetails, '270px')}
            </div>
          </div>

          {/* 5. Motivation & Coaching Insights */}
          <div style={{ border: '1px solid #172554', padding: '6px 8px', marginBottom: '6px', fontSize: '8.5pt' }}>
            <div style={{ fontWeight: 900, color: '#172554', marginBottom: '3px' }}>
              {isEs
                ? '5. MOTIVACIÓN DEL JUGADOR Y NOTAS PARA LOS ENTRENADORES'
                : '5. PLAYER MOTIVATION & COACHING INSIGHTS'}
            </div>
            <div style={{ marginBottom: '4px' }}>
              <strong>{isEs ? 'Motivación / apoyo si se frustra:' : 'Motivation / frustration support:'}</strong>{' '}
              {fillOrLine(intakeData?.motivationSupport, '280px')}
            </div>
            <div style={{ marginBottom: '4px' }}>
              <strong>{isEs ? 'Elegibilidad C+ / conflictos de horario:' : 'CSD C+ grades / schedule notes:'}</strong>{' '}
              {fillOrLine(intakeData?.academicOrScheduleNotes, '275px')}
            </div>
            <div>
              <strong>{isEs ? 'Algo más para los entrenadores:' : 'Anything else coaches should know:'}</strong>{' '}
              {fillOrLine(intakeData?.coachAdditionalNotes, '280px')}
            </div>
          </div>

          {/* 6. Signature & Consent */}
          <div style={{ border: '1.5px solid #172554', padding: '6px 8px', background: '#f8fafc', fontSize: '8.5pt' }}>
            <div style={{ marginBottom: '5px' }}>
              <strong>
                [{intakeIsFilled && intakeData?.photoRosterConsent ? 'X' : ' '}]
              </strong>{' '}
              {isEs
                ? 'Autorizo mostrar el primer nombre/inicial y fotos/tarjeta del equipo de mi estudiante en mvteam.win (opcional).'
                : 'I approve displaying my student’s first name/initial and team photos/player card on mvteam.win (optional).'}
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '14px', paddingTop: '4px' }}>
              <div>
                <strong>{isEs ? 'Firma del Padre / Tutor:' : 'Parent / Guardian Signature:'}</strong>{' '}
                {fillOrLine(intakeData?.parentSignature, '180px')}
              </div>
              <div>
                <strong>{isEs ? 'Fecha:' : 'Date:'}</strong>{' '}
                {fillOrLine(intakeData?.signedDate, '90px')}
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};
