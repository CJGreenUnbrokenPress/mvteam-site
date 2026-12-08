import { useState } from 'react';
import {
  Check,
  Copy,
  HeartHandshake,
  Mail,
  MessageSquare,
  Printer,
  Save,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import {
  CONTACT_DAYS,
  CONTACT_TOPICS,
  CONTACT_UNITS,
  FAMILY_PLEDGE,
  Lang,
  TEAM_DATA,
  UI,
} from '../data/teamData';
import { copyTextSafely, safeGetStorage, safeSetStorage, triggerScopedPrint } from '../utils/helpers';

interface Props {
  lang: Lang;
}

interface SavedNote {
  id: string;
  time: string;
  text: string;
}

export function ContactTab({ lang }: Props) {
  const t = UI[lang];
  const [topic, setTopic] = useState(CONTACT_TOPICS[0].id);
  const [student, setStudent] = useState('');
  const [unit, setUnit] = useState(CONTACT_UNITS[0].id);
  const [day, setDay] = useState(CONTACT_DAYS[0].id);
  const [notes, setNotes] = useState('');
  const [copied, setCopied] = useState(false);
  const [savedLog, setSavedLog] = useState<SavedNote[]>(() => {
    try {
      const parsed = JSON.parse(safeGetStorage('mv_saved_notes', '[]'));
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });

  const topicObj = CONTACT_TOPICS.find((x) => x.id === topic) || CONTACT_TOPICS[0];
  const unitObj = CONTACT_UNITS.find((x) => x.id === unit) || CONTACT_UNITS[0];
  const dayObj = CONTACT_DAYS.find((x) => x.id === day) || CONTACT_DAYS[0];
  const studentDisplay =
    student.trim() || (lang === 'es' ? '[Nombre + Inicial]' : '[First Name + Last Initial]');
  const notesDisplay =
    notes.trim() || (lang === 'es' ? 'Sin detalles adicionales.' : 'No extra details.');

  const messageText =
    lang === 'es'
      ? [
          'MONTE VISTA BLUE DEVILS (mvteam.win) — SALÓN C105',
          'Para: Entrenador Sr. Green (619-807-3603 | cgreen@creightonschools.org)',
          `Tema: ${topicObj.es}`,
          `Estudiante (FERPA): ${studentDisplay}`,
          `Escuadra / Pareja: ${unitObj.es}`,
          `Día: ${dayObj.es}`,
          `Detalles: ${notesDisplay}`,
        ].join('\n')
      : [
          'MONTE VISTA BLUE DEVILS (mvteam.win) — ROOM C105',
          'To: Coach Mr. Green (619-807-3603 | cgreen@creightonschools.org)',
          `Topic: ${topicObj.en}`,
          `Student (FERPA-Safe): ${studentDisplay}`,
          `Squad / Support Pair: ${unitObj.en}`,
          `Day: ${dayObj.en}`,
          `Details: ${notesDisplay}`,
        ].join('\n');

  const smsHref = `sms:${TEAM_DATA.programInfo.parentTextSms}?&body=${encodeURIComponent(
    messageText
  )}`;
  const emailSubject = `MV Team Win — Room C105: ${lang === 'es' ? topicObj.es : topicObj.en}`;
  const emailHref = `mailto:${encodeURIComponent(
    TEAM_DATA.programInfo.coachEmail
  )}?subject=${encodeURIComponent(emailSubject)}&body=${encodeURIComponent(messageText)}`;

  const handleCopy = async () => {
    await copyTextSafely(
      `Coach Mr. Green Text: ${TEAM_DATA.programInfo.parentTextCell}\n${messageText}`
    );
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2400);
  };

  const handleSaveLocal = () => {
    const entry: SavedNote = {
      id: String(Date.now()),
      time: new Date().toLocaleString(),
      text: messageText,
    };
    const next = [entry, ...savedLog].slice(0, 10);
    setSavedLog(next);
    safeSetStorage('mv_saved_notes', JSON.stringify(next));
  };

  const handleClearLog = () => {
    setSavedLog([]);
    safeSetStorage('mv_saved_notes', '[]');
  };

  return (
    <div className="space-y-6">
      {/* Direct Coach Green Banner */}
      <section className="no-print rounded-2xl bg-[#0f2547] p-5 text-white shadow-sm sm:p-6">
        <h1 className="font-athletic text-2xl font-extrabold">{t.contactTitle}</h1>
        <p className="mt-1 font-bold text-amber-400">{t.contactBannerTitle}</p>
        <p className="mt-1.5 max-w-3xl text-sm text-slate-200">{t.contactBannerSub}</p>
      </section>

      {/* FERPA Reminder */}
      <section className="no-print flex items-start gap-3 rounded-xl border border-blue-200 bg-blue-50 p-4">
        <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-blue-700" />
        <div>
          <div className="text-sm font-extrabold text-[#0f2547]">{t.ferpaTitle}</div>
          <p className="mt-0.5 text-xs text-slate-700 sm:text-sm">{t.ferpaBody}</p>
        </div>
      </section>

      {/* Builder Form + Live Message Preview */}
      <section className="grid gap-5 lg:grid-cols-2">
        <div className="no-print space-y-4 rounded-xl border border-slate-200 bg-white p-4 shadow-xs sm:p-5">
          <div>
            <label htmlFor="cTopic" className="block text-xs font-extrabold text-[#0f2547]">
              {t.lblTopic}
            </label>
            <select
              id="cTopic"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm font-semibold text-slate-900 focus:border-blue-600 focus:outline-none"
            >
              {CONTACT_TOPICS.map((x) => (
                <option key={x.id} value={x.id}>
                  {lang === 'es' ? x.es : x.en}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="cStudent" className="block text-xs font-extrabold text-[#0f2547]">
              {t.lblStudent}
            </label>
            <input
              id="cStudent"
              type="text"
              maxLength={28}
              value={student}
              onChange={(e) => setStudent(e.target.value)}
              placeholder={t.phStudent}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
            />
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="cUnit" className="block text-xs font-extrabold text-[#0f2547]">
                {t.lblUnit}
              </label>
              <select
                id="cUnit"
                value={unit}
                onChange={(e) => setUnit(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
              >
                {CONTACT_UNITS.map((x) => (
                  <option key={x.id} value={x.id}>
                    {lang === 'es' ? x.es : x.en}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="cDay" className="block text-xs font-extrabold text-[#0f2547]">
                {t.lblDay}
              </label>
              <select
                id="cDay"
                value={day}
                onChange={(e) => setDay(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
              >
                {CONTACT_DAYS.map((x) => (
                  <option key={x.id} value={x.id}>
                    {lang === 'es' ? x.es : x.en}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="cNotes" className="block text-xs font-extrabold text-[#0f2547]">
              {t.lblNotes}
            </label>
            <textarea
              id="cNotes"
              rows={3}
              maxLength={320}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder={t.phNotes}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
            />
          </div>
        </div>

        {/* Ready-to-Send Preview & Action Buttons */}
        <div className="space-y-4">
          <div className="print-only-contact contact-print-slip rounded-xl border border-slate-200 bg-white p-4 shadow-xs sm:p-5">
            <h2 className="font-athletic text-base font-extrabold text-[#0f2547]">
              {t.previewTitle}
            </h2>
            <pre className="mt-2.5 overflow-x-auto rounded-lg border border-slate-200 bg-slate-50 p-3.5 font-mono text-xs leading-relaxed whitespace-pre-wrap text-slate-900">
              {messageText}
            </pre>

            <div className="no-print mt-4 flex flex-wrap gap-2">
              <a
                href={smsHref}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2.5 text-xs font-extrabold text-white transition hover:bg-emerald-700"
              >
                <MessageSquare className="h-4 w-4" />
                {t.btnSms}
              </a>
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-blue-700 px-4 py-2.5 text-xs font-bold text-white transition hover:bg-blue-800"
              >
                {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                {copied ? t.btnCopied : t.btnCopy}
              </button>
              <a
                href={emailHref}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#0f2547] px-4 py-2.5 text-xs font-bold text-white transition hover:bg-slate-800"
              >
                <Mail className="h-4 w-4" />
                {t.btnEmail}
              </a>
              <button
                type="button"
                onClick={() => triggerScopedPrint('print-contact')}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-bold text-slate-800 hover:bg-slate-50"
              >
                <Printer className="h-4 w-4" />
                {t.btnPrintSlip}
              </button>
              <button
                type="button"
                onClick={handleSaveLocal}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-bold text-slate-800 hover:bg-slate-50"
              >
                <Save className="h-4 w-4" />
                {t.btnSaveDevice}
              </button>
            </div>
          </div>

          {/* Private Device-Only Saved Notes Log */}
          <div className="no-print rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-athletic text-sm font-extrabold text-[#0f2547]">
                {t.savedLogTitle}
              </h3>
              {savedLog.length > 0 && (
                <button
                  type="button"
                  onClick={handleClearLog}
                  className="inline-flex items-center gap-1 rounded-md border border-slate-300 px-2.5 py-1 text-xs font-bold text-slate-700 hover:bg-slate-50"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  {t.savedLogClear}
                </button>
              )}
            </div>
            {savedLog.length === 0 ? (
              <p className="mt-2 text-xs text-slate-500">{t.savedLogEmpty}</p>
            ) : (
              <div className="mt-2.5 space-y-2">
                {savedLog.map((item) => (
                  <div
                    key={item.id}
                    className="rounded-lg border border-slate-200 bg-slate-50 p-2.5 text-xs"
                  >
                    <div className="font-bold text-slate-500">{item.time}</div>
                    <pre className="mt-1 font-sans whitespace-pre-wrap text-slate-800">
                      {item.text}
                    </pre>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Blue Devils Positive Sideline Family Pledge */}
      <section className="no-print rounded-2xl border-2 border-[#0f2547] bg-white p-5 shadow-xs sm:p-6">
        <div className="flex items-center gap-2.5 text-[#0f2547]">
          <HeartHandshake className="h-6 w-6 shrink-0 text-amber-600" />
          <div>
            <h2 className="font-athletic text-xl font-extrabold">{t.pledgeTitle}</h2>
            <p className="text-xs text-slate-600 sm:text-sm">{t.pledgeSub}</p>
          </div>
        </div>
        <ol className="mt-4 grid gap-3 md:grid-cols-2">
          {FAMILY_PLEDGE.map((item, idx) => (
            <li
              key={idx}
              className="flex items-start gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-sm text-slate-800"
            >
              <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#0f2547] text-xs font-extrabold text-amber-400">
                {idx + 1}
              </span>
              <span>{item[lang]}</span>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}
