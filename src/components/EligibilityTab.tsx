import { useState } from 'react';
import { AlertCircle, CheckCircle2, MessageSquare, Printer, XCircle } from 'lucide-react';
import { Lang, TEAM_DATA, UI } from '../data/teamData';
import { triggerScopedPrint } from '../utils/helpers';

interface Props {
  lang: Lang;
}

export function EligibilityTab({ lang }: Props) {
  const t = UI[lang];
  const [studentInitials, setStudentInitials] = useState('');

  const smsText =
    lang === 'es'
      ? `Hola Entrenador Sr. Green, confirmo que revisé y firmé la Hoja Semanal de Elegibilidad Académica y Conducta de ${
          studentInitials.trim() || '[Nombre + Inicial]'
        } para entregar en el Salón C105.`
      : `Hi Coach Mr. Green, confirming I reviewed and signed the Weekly Academic & Behavior Eligibility Form for ${
          studentInitials.trim() || '[First Name + Last Initial]'
        } to turn in to Room C105.`;

  const smsHref = `sms:${TEAM_DATA.programInfo.parentTextSms}?&body=${encodeURIComponent(smsText)}`;

  return (
    <div className="space-y-6">
      {/* Header + Primary Print CTA */}
      <section className="no-print flex flex-col justify-between gap-4 rounded-2xl bg-[#0f2547] p-5 text-white shadow-sm sm:flex-row sm:items-center sm:p-6">
        <div>
          <h1 className="font-athletic text-2xl font-extrabold">{t.eligTitle}</h1>
          <p className="mt-1 max-w-2xl text-sm text-slate-200">{t.eligSub}</p>
        </div>
        <button
          type="button"
          onClick={() => triggerScopedPrint('print-eligibility')}
          className="inline-flex min-h-[46px] shrink-0 items-center justify-center gap-2 rounded-xl bg-amber-500 px-5 py-3 text-sm font-extrabold text-slate-950 shadow-xs transition hover:bg-amber-400"
        >
          <Printer className="h-5 w-5" />
          {t.eligPrintBtn}
        </button>
      </section>

      {/* Two-Step Policy Cards */}
      <section className="no-print space-y-3">
        <h2 className="font-athletic text-xl font-extrabold text-[#0f2547]">{t.eligPolicyTitle}</h2>
        <div className="grid gap-3 md:grid-cols-3">
          <article className="rounded-xl border-2 border-emerald-500 bg-emerald-50/70 p-4">
            <div className="flex items-center gap-2 text-xs font-extrabold text-emerald-800 uppercase">
              <CheckCircle2 className="h-4 w-4" />
              {t.eligStdLabel}
            </div>
            <h3 className="font-athletic mt-1 text-base font-extrabold text-[#0f2547]">
              {t.eligStdTitle}
            </h3>
            <p className="mt-1.5 text-sm text-slate-700">{t.eligStdBody}</p>
          </article>

          <article className="rounded-xl border-2 border-amber-500 bg-amber-50/80 p-4">
            <div className="flex items-center gap-2 text-xs font-extrabold text-amber-800 uppercase">
              <AlertCircle className="h-4 w-4" />
              {t.eligStep1Label}
            </div>
            <h3 className="font-athletic mt-1 text-base font-extrabold text-[#0f2547]">
              {t.eligStep1Title}
            </h3>
            <p className="mt-1.5 text-sm text-slate-800">{t.eligStep1Body}</p>
          </article>

          <article className="rounded-xl border-2 border-red-500 bg-red-50/80 p-4">
            <div className="flex items-center gap-2 text-xs font-extrabold text-red-800 uppercase">
              <XCircle className="h-4 w-4" />
              {t.eligStep2Label}
            </div>
            <h3 className="font-athletic mt-1 text-base font-extrabold text-red-950">
              {t.eligStep2Title}
            </h3>
            <p className="mt-1.5 text-sm text-red-950">{t.eligStep2Body}</p>
          </article>
        </div>
      </section>

      {/* Printable 1-Page US Letter Form Preview */}
      <section className="print-only-eligibility space-y-3">
        <div className="no-print flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
          <div>
            <h2 className="font-athletic text-xl font-extrabold text-[#0f2547]">
              {t.eligPreviewHeading}
            </h2>
            <p className="text-sm text-slate-600">{t.eligPreviewSub}</p>
          </div>
          <button
            type="button"
            onClick={() => triggerScopedPrint('print-eligibility')}
            className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-[#0f2547] px-4 py-2 text-xs font-bold text-white hover:bg-blue-800"
          >
            <Printer className="h-4 w-4" />
            {t.eligPrintBtn}
          </button>
        </div>

        <div className="eligibility-print-sheet rounded-xl border-2 border-slate-900 bg-white p-4 text-slate-950 shadow-sm sm:p-6">
          <div className="border-b-2 border-slate-900 pb-2.5 text-center">
            <h3 className="font-athletic text-lg font-extrabold tracking-tight uppercase sm:text-xl">
              {t.sheetTitle}
            </h3>
            <p className="mt-0.5 text-xs font-semibold text-slate-700">{t.sheetSub}</p>
          </div>

          {/* Student Info Lines */}
          <div className="mt-3 grid gap-2.5 text-xs font-bold sm:grid-cols-2">
            <div className="border-b border-slate-700 pb-1">
              {t.sheetStudent} <span className="inline-block w-36" />
            </div>
            <div className="border-b border-slate-700 pb-1">
              {t.sheetGrade} <span className="inline-block w-20" />
            </div>
            <div className="border-b border-slate-700 pb-1">
              {t.sheetSquad}
            </div>
            <div className="border-b border-slate-700 pb-1">
              {t.sheetWeek} <span className="inline-block w-32" />
            </div>
          </div>

          {/* 7 Class Rows Table */}
          <div className="mt-3 overflow-x-auto">
            <table className="w-full border-collapse border border-slate-900 text-xs">
              <thead>
                <tr className="bg-slate-100 text-left font-extrabold">
                  <th className="border border-slate-900 px-2 py-2">{t.shCol1}</th>
                  <th className="border border-slate-900 px-2 py-2 text-center">{t.shCol2}</th>
                  <th className="border border-slate-900 px-2 py-2 text-center">{t.shCol3}</th>
                  <th className="border border-slate-900 px-2 py-2 text-center">{t.shCol4}</th>
                  <th className="border border-slate-900 px-2 py-2">{t.shCol5}</th>
                </tr>
              </thead>
              <tbody>
                {[1, 2, 3, 4, 5, 6, 7].map((period) => (
                  <tr key={period}>
                    <td className="border border-slate-900 px-2 py-2.5 font-bold whitespace-nowrap">
                      {lang === 'es' ? `Periodo ${period}:` : `Period ${period}:`}{' '}
                      <span className="inline-block w-24 border-b border-slate-400" />
                    </td>
                    <td className="border border-slate-900 px-2 py-2.5 text-center font-mono font-bold whitespace-nowrap">
                      {t.shGradeOpts}
                    </td>
                    <td className="border border-slate-900 px-2 py-2.5 text-center font-bold whitespace-nowrap">
                      {t.shMissOpts}
                    </td>
                    <td className="border border-slate-900 px-2 py-2.5 text-center font-bold whitespace-nowrap">
                      {t.shBehOpts}
                    </td>
                    <td className="border border-slate-900 px-2 py-2.5">
                      <span className="inline-block w-36" />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Policy Box */}
          <div className="mt-3 rounded border border-slate-900 bg-slate-50 p-2.5 text-xs leading-snug font-semibold">
            {t.sheetPolicyNote}
          </div>

          {/* Student & Parent Signatures */}
          <div className="mt-4 grid gap-4 text-xs font-bold sm:grid-cols-2">
            <div className="border-b border-slate-900 pb-4">{t.sheetStudentSig}</div>
            <div className="border-b border-slate-900 pb-4">{t.sheetParentSig}</div>
          </div>

          {/* Coach Clearance Checkboxes */}
          <div className="mt-3 rounded border-2 border-slate-900 p-2.5 text-xs font-extrabold">
            {t.sheetCoachBox}
          </div>
        </div>
      </section>

      {/* Optional Parent Text Confirmation */}
      <section className="no-print rounded-xl border border-slate-200 bg-white p-4 shadow-xs sm:p-5">
        <h2 className="font-athletic text-lg font-extrabold text-[#0f2547]">{t.eligTextTitle}</h2>
        <p className="mt-0.5 text-sm text-slate-600">{t.eligTextSub}</p>
        <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-end">
          <div className="flex-1">
            <label
              htmlFor="eligStudentInitials"
              className="block text-xs font-bold text-slate-700"
            >
              {t.eligTextStudentLbl}
            </label>
            <input
              id="eligStudentInitials"
              type="text"
              maxLength={28}
              value={studentInitials}
              onChange={(e) => setStudentInitials(e.target.value)}
              placeholder={lang === 'es' ? 'Ejemplo: Mateo R.' : 'Example: Mateo R.'}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
            />
          </div>
          <a
            href={smsHref}
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-emerald-700"
          >
            <MessageSquare className="h-4 w-4" />
            {t.eligTextBtn}
          </a>
        </div>
      </section>
    </div>
  );
}
