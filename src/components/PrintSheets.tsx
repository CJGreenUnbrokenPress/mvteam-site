import React from 'react';
import {
  DISTRICT_VENUES,
  PARENTS_COPY,
  ParentLang,
  PROGRAM_INFO,
  ScheduleTeam,
} from '../data/programData';
import { getSchoolWeekBounds } from '../utils/helpers';

interface PrintSheetsProps {
  selectedWeekDate: string;
  parentLang: ParentLang;
  activeTeam: ScheduleTeam;
}

const PERIOD_ROWS = [
  'Period 1',
  'Period 2',
  'Period 3',
  'Period 4',
  'Period 5',
  'Period 6',
  'Advisory / Elective',
];

export const PrintSheets: React.FC<PrintSheetsProps> = ({
  selectedWeekDate,
  parentLang,
  activeTeam,
}) => {
  const weekBounds = getSchoolWeekBounds(selectedWeekDate);
  const t = PARENTS_COPY[parentLang];
  const isGirls = activeTeam === 'girls';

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
                <div style={{ fontSize: '14pt', fontWeight: 900, color: '#172554', lineHeight: 1.15 }}>
                  {isGirls
                    ? 'MONTE VISTA BLUE DEVILS GIRLS — WEEKLY ELIGIBILITY FORM'
                    : 'MONTE VISTA BLUE DEVILS — ROOM C105 WEEKLY ELIGIBILITY FORM'}
                </div>
                <div style={{ fontSize: '9.5pt', fontWeight: 700, color: '#0f172a', marginTop: '2px' }}>
                  {isGirls
                    ? `${PROGRAM_INFO.girlsSeasonTitle} · ${PROGRAM_INFO.district} · Head Coach ${PROGRAM_INFO.girlsCoach} (${PROGRAM_INFO.girlsCoachEmail})`
                    : `${PROGRAM_INFO.seasonTitle} · ${PROGRAM_INFO.district} · Head Coach ${PROGRAM_INFO.headCoach} (${PROGRAM_INFO.coachEmail})`}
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
              <div style={{ fontSize: '8pt', fontWeight: 800, color: '#172554', textTransform: 'uppercase' }}>
                School Week (Mon – Fri)
              </div>
              <div style={{ fontSize: '10.5pt', fontWeight: 900, color: '#0f172a' }}>
                {weekBounds.rangeEn}
              </div>
            </div>
          </div>

          {/* Student Info Fill-In Grid */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: '2fr 1fr 1.6fr 0.7fr',
              gap: '10px',
              marginBottom: '10px',
              fontSize: '9.5pt',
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
                  <strong>Team:</strong> MV Girls (6–8)
                </>
              ) : (
                <>
                  <strong>Squad:</strong> R · Y · B · Bk · G
                </>
              )}
            </div>
            <div style={{ borderBottom: '1px solid #172554', paddingBottom: '4px' }}>
              <strong>Jersey #:</strong>
            </div>
          </div>

          {/* Teacher Grade & Behavior Verification Table */}
          <table>
            <thead>
              <tr>
                <th style={{ textAlign: 'left', width: '28%' }}>Class Period / Subject</th>
                <th style={{ textAlign: 'center', width: '22%' }}>Current Grade (Circle)</th>
                <th style={{ textAlign: 'center', width: '20%' }}>Behavior Check</th>
                <th style={{ textAlign: 'left', width: '30%' }}>Teacher Signature</th>
              </tr>
            </thead>
            <tbody>
              {PERIOD_ROWS.map((row) => (
                <tr key={row}>
                  <td style={{ height: '30px', fontWeight: 700 }}>{row}: ________________</td>
                  <td style={{ textAlign: 'center', fontWeight: 700 }}>A &nbsp; B &nbsp; C &nbsp; D &nbsp; F</td>
                  <td style={{ textAlign: 'center', fontWeight: 700 }}>S &nbsp;&nbsp; N &nbsp;&nbsp; U</td>
                  <td></td>
                </tr>
              ))}
            </tbody>
          </table>

          {/* Policy & CSD Half-Day Attendance Box */}
          <div
            style={{
              marginTop: '10px',
              border: '1.5px solid #172554',
              padding: '8px 10px',
              background: '#f8fafc',
              fontSize: '9pt',
            }}
          >
            <div style={{ fontWeight: 900, color: '#172554', marginBottom: '3px' }}>
              BLUE DEVILS TWO-STEP ELIGIBILITY &amp; CSD ATTENDANCE RULE (REVISED AUGUST 2026)
            </div>
            <div style={{ marginBottom: '3px' }}>
              <strong>1. Academic &amp; Behavior Standard:</strong> Athletes must hold a <strong>C or above</strong> in all classes with Satisfactory (S) behavior. Any D/F or N/U triggers <strong>1 week of non-playing probation</strong> (may still practice while improving grade/conduct). If unresolved after 1 week, the student is removed from the team.
            </div>
            <div>
              <strong>2. CSD Half-Day Attendance &amp; Sick Rule:</strong> Students must attend at least a <strong>half day of school</strong> to practice or play that afternoon. Any student sent home sick is automatically ineligible for basketball activities that day.
            </div>
          </div>

          {/* Parent & Coach Signatures */}
          <div
            style={{
              marginTop: '12px',
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              gap: '16px',
              fontSize: '9.5pt',
            }}
          >
            <div style={{ borderTop: '1px solid #172554', paddingTop: '5px' }}>
              <strong>Parent / Guardian Signature &amp; Date:</strong>
              <div style={{ fontSize: '8.5pt', color: '#334155', marginTop: '3px' }}>
                {isGirls
                  ? `Coach Email: ${PROGRAM_INFO.girlsCoachEmail} · Pick-Up / Bus 4:00 PM Sharp (Mon/Tue/Thu/Fri)`
                  : `Parent Text Line: ${PROGRAM_INFO.parentText} · Pick-Up / Bus 4:00 PM Sharp (Mon/Tue/Thu/Fri)`}
              </div>
            </div>
            <div style={{ borderTop: '1px solid #172554', paddingTop: '5px' }}>
              <strong>
                {isGirls
                  ? `Coach ${PROGRAM_INFO.girlsCoach} Verification:`
                  : 'Coach Mr. Green (Room C105) Verification:'}
              </strong>
              <div style={{ fontSize: '9pt', fontWeight: 700, marginTop: '3px' }}>
                [ &nbsp; ] Cleared to Play &nbsp;&nbsp;&nbsp; [ &nbsp; ] 1-Week Probation &nbsp;&nbsp;&nbsp; Date: ________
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
                <div style={{ fontSize: '14pt', fontWeight: 900, color: '#172554', lineHeight: 1.15 }}>
                  {parentLang === 'en'
                    ? 'MONTE VISTA BLUE DEVILS — 1-PAGE CSD FAMILY RULES GUIDE'
                    : 'MONTE VISTA BLUE DEVILS — GUÍA FAMILIAR OFICIAL CSD (1 PÁGINA)'}
                </div>
                <div style={{ fontSize: '9.5pt', fontWeight: 700, color: '#0f172a', marginTop: '2px' }}>
                  {isGirls ? PROGRAM_INFO.girlsSeasonTitle : PROGRAM_INFO.seasonTitle} · {PROGRAM_INFO.district} · {PROGRAM_INFO.schoolAddress}
                </div>
              </div>
            </div>
            <div style={{ fontSize: '9pt', fontWeight: 800, color: '#172554' }}>
              mvteam.win
            </div>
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
              <div style={{ fontSize: '9pt' }}>{t.regDaysBody}</div>
            </div>
            <div style={{ border: '1.5px solid #172554', padding: '7px 9px', background: '#f1f5f9' }}>
              <div style={{ fontSize: '9.5pt', fontWeight: 900, color: '#172554', marginBottom: '2px' }}>
                {t.wedTitle}
              </div>
              <div style={{ fontSize: '9pt' }}>{t.wedBody}</div>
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
            <div style={{ fontSize: '9pt', marginBottom: '5px' }}>
              <strong>• {t.attTitle}:</strong> {t.attBody}
            </div>
            <div style={{ fontSize: '9pt', marginBottom: '5px' }}>
              <strong>• {t.clockTitle}:</strong> {t.clockBody}
            </div>
            <div style={{ fontSize: '9pt' }}>
              <strong>• {t.conductTitle}:</strong> {t.conductBody}
            </div>
          </div>

          {/* Game-Day Family Checklist */}
          <div style={{ border: '1px solid #172554', padding: '7px 10px', marginBottom: '9px' }}>
            <div style={{ fontSize: '9.5pt', fontWeight: 900, color: '#172554', marginBottom: '4px' }}>
              {t.checklistTitle}
            </div>
            <div style={{ fontSize: '8.8pt', lineHeight: 1.35 }}>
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
                    <td style={{ fontWeight: 700, fontSize: '8.5pt' }}>{v.name}</td>
                    <td style={{ fontSize: '8.5pt' }}>{v.address}</td>
                    <td style={{ fontSize: '8.2pt' }}>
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
              fontSize: '9pt',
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
                  Boys Coach: {PROGRAM_INFO.headCoach} (Room C105) · {PROGRAM_INFO.coachEmail} · Text: {PROGRAM_INFO.parentText}
                </span>
                <span>
                  Girls Coach: {PROGRAM_INFO.girlsCoach} ({PROGRAM_INFO.girlsCoachEmail})
                </span>
              </>
            )}
          </div>
        </div>
      </div>
    </>
  );
};
