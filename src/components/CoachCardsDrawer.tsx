import React, { useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  ClipboardPaste,
  Eye,
  EyeOff,
  ImagePlus,
  KeyRound,
  Lock,
  Save,
  ShieldAlert,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { ParentLang } from '../data/programData';
import {
  getSquadMeta,
  matchFilenameToCardNumber,
  OrangeLabelMode,
  parseBulkNamePaste,
  PlayerGrade,
  TradingCardImageMap,
  TradingCardsRosterState,
  TradingCardSlot,
  UNIT_ROLE_OPTIONS,
  UnitRoleKey,
} from '../data/tradingCardsData';
import { verifyCoachPin } from '../utils/appsScript';
import {
  compressTradingCardImage,
  saveTradingCardsToCloud,
} from '../utils/tradingCardsSync';
import { TradingCardFrontArtwork } from './TradingCardItem';

export interface CoachCardsDrawerProps {
  open: boolean;
  lang: ParentLang;
  roster: TradingCardsRosterState;
  images: TradingCardImageMap;
  onClose: () => void;
  onCommitState: (nextRoster: TradingCardsRosterState, nextImages: TradingCardImageMap) => void;
}

export const CoachCardsDrawer: React.FC<CoachCardsDrawerProps> = ({
  open,
  lang,
  roster,
  images,
  onClose,
  onCommitState,
}) => {
  const [pinInput, setPinInput] = useState<string>('');
  const [unlockedPin, setUnlockedPin] = useState<string>('');
  const [pinError, setPinError] = useState<string | null>(null);
  const [verifyingPin, setVerifyingPin] = useState<boolean>(false);

  // Draft editing state (synchronized on unlock/open)
  const [draftRoster, setDraftRoster] = useState<TradingCardsRosterState>(roster);
  const [draftImages, setDraftImages] = useState<TradingCardImageMap>(images);

  // Bulk drop & compression state
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [bulkBusy, setBulkBusy] = useState<boolean>(false);
  const [bulkReport, setBulkReport] = useState<string | null>(null);

  // Quick Bulk Name Paste state
  const [pasteText, setPasteText] = useState<string>('');
  const [pasteFeedback, setPasteFeedback] = useState<string | null>(null);

  // Save & Sync state
  const [saving, setSaving] = useState<boolean>(false);
  const [saveProgress, setSaveProgress] = useState<string | null>(null);
  const [saveToast, setSaveToast] = useState<{ ok: boolean; text: string } | null>(null);

  const bulkFileInputRef = useRef<HTMLInputElement | null>(null);
  const singleFileInputRef = useRef<HTMLInputElement | null>(null);
  const activeSingleCardCodeRef = useRef<string | null>(null);

  // Keep draft synced when drawer opens while locked
  React.useEffect(() => {
    if (open) {
      setDraftRoster(roster);
      setDraftImages(images);
      setSaveToast(null);
      setBulkReport(null);
      setPasteFeedback(null);
    }
  }, [open, roster, images]);

  const totalPayloadKb = useMemo(() => {
    let bytes = 0;
    for (const val of Object.values(draftImages)) {
      bytes += Math.round(val.length * 0.75);
    }
    return Math.round(bytes / 1024);
  }, [draftImages]);

  const uploadedCount = useMemo(
    () => Object.keys(draftImages).filter((k) => Boolean(draftImages[k])).length,
    [draftImages]
  );

  const namedCount = useMemo(
    () => draftRoster.cards.filter((c) => c.displayName.trim().length > 0).length,
    [draftRoster.cards]
  );

  if (!open) return null;

  const isUnlocked = Boolean(unlockedPin);

  const handleUnlock = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = pinInput.trim();
    if (!cleaned) {
      setPinError('Enter Coach PIN (C105).');
      return;
    }
    setVerifyingPin(true);
    setPinError(null);
    const res = await verifyCoachPin(cleaned);
    setVerifyingPin(false);

    if (res.ok && (res.coachRole === 'boys' || cleaned.toUpperCase() === 'C105')) {
      setUnlockedPin(cleaned);
      setDraftRoster(roster);
      setDraftImages(images);
      setPinError(null);
      return;
    }

    if (res.ok && res.coachRole === 'girls') {
      setPinError(
        'This 26-card manager is locked to Coach Green (Boys Coach PIN: C105).'
      );
      return;
    }

    setPinError(res.error || 'Incorrect Coach PIN. Enter Coach Green PIN (C105).');
  };

  const updateCardSlot = (
    cardNumber: number,
    patch: Partial<Pick<TradingCardSlot, 'displayName' | 'grade' | 'unitRole' | 'shoutOut' | 'visible'>>
  ) => {
    setDraftRoster((prev) => ({
      ...prev,
      cards: prev.cards.map((c) => (c.cardNumber === cardNumber ? { ...c, ...patch } : c)),
    }));
  };

  const handleToggleOrangeLabel = (mode: OrangeLabelMode) => {
    setDraftRoster((prev) => ({
      ...prev,
      orangeLabelMode: mode,
    }));
  };

  const handleToggleRequirePin = () => {
    setDraftRoster((prev) => ({
      ...prev,
      requireFamilyPinForFaces: !prev.requireFamilyPinForFaces,
    }));
  };

  const processBulkFiles = async (fileList: FileList | File[]) => {
    const files = Array.from(fileList).filter((f) => f.type.startsWith('image/'));
    if (files.length === 0) {
      setBulkReport('No image files detected. Select your mv_card_01..26 PNG files.');
      return;
    }

    setBulkBusy(true);
    setBulkReport(`Compressing ${files.length} card image${files.length === 1 ? '' : 's'}...`);

    const nextImgs: TradingCardImageMap = { ...draftImages };
    let matched = 0;
    let totalKbAdded = 0;
    const unmatched: string[] = [];

    for (let i = 0; i < files.length; i += 1) {
      const file = files[i];
      const cardNum = matchFilenameToCardNumber(file.name);
      if (!cardNum) {
        unmatched.push(file.name);
        continue;
      }
      const cardCode = String(cardNum).padStart(2, '0');
      try {
        setBulkReport(
          `Compressing ${i + 1}/${files.length}: Card #${cardCode} (${file.name})...`
        );
        const compressed = await compressTradingCardImage(file);
        nextImgs[cardCode] = compressed.dataUrl;
        totalKbAdded += compressed.approxKb;
        matched += 1;
      } catch {
        unmatched.push(file.name);
      }
    }

    setDraftImages(nextImgs);
    setBulkBusy(false);

    const unmatchedNote =
      unmatched.length > 0
        ? ` · Unmatched (${unmatched.length}): ${unmatched.slice(0, 3).join(', ')}${unmatched.length > 3 ? '...' : ''}`
        : '';
    setBulkReport(
      `Matched ${matched} of ${files.length} files (${totalKbAdded} KB compressed). Click "Save & Sync Live" to publish!${unmatchedNote}`
    );
  };

  const handleSingleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    const targetCode = activeSingleCardCodeRef.current;
    e.target.value = '';
    if (!file || !targetCode) return;

    setBulkBusy(true);
    try {
      const compressed = await compressTradingCardImage(file);
      setDraftImages((prev) => ({
        ...prev,
        [targetCode]: compressed.dataUrl,
      }));
      setBulkReport(
        `Updated Card #${targetCode} (${compressed.width}×${compressed.height}px · ${compressed.approxKb} KB ${compressed.mimeType === 'image/webp' ? 'WebP' : 'JPEG'}).`
      );
    } catch (err) {
      setBulkReport(
        err instanceof Error ? err.message : `Could not process image for Card #${targetCode}.`
      );
    } finally {
      setBulkBusy(false);
    }
  };

  const handleApplyBulkNames = () => {
    const parsed = parseBulkNamePaste(pasteText, draftRoster.cards);
    if (parsed.length === 0) {
      setPasteFeedback(
        'No matching lines found. Use format like "01 Abdiel", "02 Marcus M.", or "R1 Abdiel".'
      );
      return;
    }

    const byNum = new Map<number, string>();
    for (const item of parsed) {
      byNum.set(item.cardNumber, item.name);
    }

    setDraftRoster((prev) => ({
      ...prev,
      cards: prev.cards.map((c) => {
        const matchedName = byNum.get(c.cardNumber);
        return matchedName ? { ...c, displayName: matchedName.slice(0, 60) } : c;
      }),
    }));

    setPasteFeedback(
      `Applied ${byNum.size} player name${byNum.size === 1 ? '' : 's'} to matching card slots! Review below and click "Save & Sync Live".`
    );
  };

  const handleSaveAndSync = async () => {
    if (!unlockedPin) return;
    setSaving(true);
    setSaveToast(null);
    setSaveProgress('Preparing roster & image chunks...');

    const result = await saveTradingCardsToCloud(
      unlockedPin,
      draftRoster,
      draftImages,
      (step) => setSaveProgress(step)
    );

    const committedRoster: TradingCardsRosterState = {
      ...draftRoster,
      imageChunkCount: result.chunkCount,
      updatedAt: new Date().toISOString(),
    };

    onCommitState(committedRoster, draftImages);
    setDraftRoster(committedRoster);
    setSaving(false);
    setSaveProgress(null);
    setSaveToast({
      ok: result.ok,
      text: result.message,
    });
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Coach Card Setup"
      className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-xs flex justify-end"
      onClick={onClose}
    >
      <div
        className="w-full max-w-4xl bg-white h-full shadow-2xl flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Drawer Header */}
        <div className="bg-[#172554] text-white px-4 sm:px-6 py-4 border-b-4 border-yellow-400 flex items-center justify-between gap-3 shrink-0">
          <div className="min-w-0">
            <h2 className="font-athletic font-black text-lg sm:text-xl tracking-tight leading-tight">
              {lang === 'es' ? 'Configurar Tarjetas (Coach Green)' : 'Coach Card Setup (Room C105)'}
            </h2>
            <p className="text-xs text-blue-200 mt-0.5">
              26-Card Bulk PNG Uploader · Live Name Matching · FERPA Privacy Controls
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Coach Card Setup"
            className="inline-flex items-center justify-center min-w-[44px] min-h-[44px] rounded-xl bg-white/10 hover:bg-white/20 text-white transition-colors shrink-0"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        {/* Body */}
        {!isUnlocked ? (
          <div className="flex-1 overflow-y-auto p-6 sm:p-10 flex items-center justify-center bg-slate-50">
            <form
              onSubmit={handleUnlock}
              className="w-full max-w-md bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-4"
            >
              <div className="flex items-center gap-3">
                <span className="w-11 h-11 rounded-xl bg-[#172554] text-yellow-400 flex items-center justify-center shrink-0">
                  <KeyRound className="w-5 h-5" aria-hidden="true" />
                </span>
                <div>
                  <h3 className="font-athletic font-black text-base text-[#172554]">
                    Enter Coach PIN to Unlock
                  </h3>
                  <p className="text-xs text-slate-600">
                    Protected manager for bulk-uploading the 26 PNG cards and matching roster names.
                  </p>
                </div>
              </div>

              <div>
                <label
                  htmlFor="coach-cards-pin-input"
                  className="block text-xs font-extrabold text-slate-700 mb-1.5"
                >
                  Coach PIN
                </label>
                <input
                  id="coach-cards-pin-input"
                  type="password"
                  inputMode="text"
                  autoComplete="off"
                  value={pinInput}
                  onChange={(e) => setPinInput(e.target.value)}
                  placeholder="Enter Coach PIN (C105)"
                  className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-300 bg-white text-slate-900 font-bold tracking-widest focus:outline-none focus:ring-2 focus:ring-[#1e3a8a]"
                />
              </div>

              {pinError && (
                <p className="text-xs font-bold text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                  {pinError}
                </p>
              )}

              <button
                type="submit"
                disabled={verifyingPin}
                className="w-full min-h-[44px] px-4 py-2.5 rounded-xl bg-[#172554] hover:bg-[#1e3a8a] text-white font-extrabold text-sm transition-colors disabled:opacity-60"
              >
                {verifyingPin ? 'Verifying PIN...' : 'Unlock 26-Card Manager'}
              </button>
            </form>
          </div>
        ) : (
          <>
            <div className="flex-1 overflow-y-auto bg-slate-50 p-4 sm:p-6 space-y-6">
              {/* Hidden single-slot file input */}
              <input
                ref={singleFileInputRef}
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={handleSingleFileChange}
                className="hidden"
              />

              {/* Live Summary Strip */}
              <div className="bg-white rounded-xl border border-slate-200 p-4 flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs sm:text-sm font-bold text-slate-700 tabular-nums">
                  <span>
                    Card art ready:{' '}
                    <strong className="text-[#172554]">26/26</strong>
                    {uploadedCount > 0 && (
                      <span className="text-emerald-700 font-bold">
                        {' '}
                        ({uploadedCount} custom)
                      </span>
                    )}
                  </span>
                  <span aria-hidden="true" className="text-slate-300">
                    ·
                  </span>
                  <span>
                    Players named:{' '}
                    <strong className="text-[#172554]">{namedCount}/26</strong>
                  </span>
                  <span aria-hidden="true" className="text-slate-300">
                    ·
                  </span>
                  <span>
                    Payload:{' '}
                    <strong className="text-[#172554]">
                      {totalPayloadKb >= 1024
                        ? `${(totalPayloadKb / 1024).toFixed(2)} MB`
                        : `${totalPayloadKb} KB`}
                    </strong>
                  </span>
                </div>
                <span className="text-xs font-extrabold text-emerald-700">
                  Unlocked: Boys Coach (C105)
                </span>
              </div>

              {/* 1. DRAG-AND-DROP BULK UPLOADER (ALL 26 PNGs AT ONCE) */}
              <section className="bg-white rounded-xl border border-slate-200 p-4 sm:p-5 space-y-3">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <h3 className="font-athletic font-black text-base text-[#172554]">
                      1. Bulk Upload All 26 Card PNGs (600×840)
                    </h3>
                    <p className="text-xs text-slate-600 mt-0.5">
                      Drop or select all 26 <code className="font-mono text-[11px] bg-slate-100 px-1 rounded">mv_card_01..26_*.png</code> files at once. Auto-matches by card number and compresses client-side to ~45–65 KB WebP/JPEG for fast loading.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => bulkFileInputRef.current?.click()}
                    disabled={bulkBusy}
                    className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-2 rounded-lg bg-[#172554] hover:bg-[#1e3a8a] text-white text-xs font-extrabold transition-colors whitespace-nowrap shrink-0 disabled:opacity-60"
                  >
                    <Upload className="w-4 h-4" aria-hidden="true" />
                    Select 26 PNGs
                  </button>
                </div>

                <input
                  ref={bulkFileInputRef}
                  type="file"
                  multiple
                  accept="image/png,image/jpeg,image/webp"
                  onChange={(e) => {
                    if (e.target.files) void processBulkFiles(e.target.files);
                    e.target.value = '';
                  }}
                  className="hidden"
                />

                <div
                  onDragOver={(e) => {
                    e.preventDefault();
                    setIsDragging(true);
                  }}
                  onDragLeave={() => setIsDragging(false)}
                  onDrop={(e) => {
                    e.preventDefault();
                    setIsDragging(false);
                    if (e.dataTransfer.files) void processBulkFiles(e.dataTransfer.files);
                  }}
                  onClick={() => bulkFileInputRef.current?.click()}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      bulkFileInputRef.current?.click();
                    }
                  }}
                  className={`rounded-xl border-2 border-dashed p-5 text-center cursor-pointer transition-colors ${
                    isDragging
                      ? 'border-[#1e3a8a] bg-blue-50'
                      : 'border-slate-300 bg-slate-50 hover:bg-slate-100'
                  }`}
                >
                  <ImagePlus
                    className="w-7 h-7 mx-auto text-[#1e3a8a] mb-1.5"
                    aria-hidden="true"
                  />
                  <p className="text-sm font-extrabold text-[#172554]">
                    {bulkBusy
                      ? 'Compressing trading cards...'
                      : 'Drag & drop all 26 mv_card_*.png files here, or click to browse'}
                  </p>
                  <p className="text-xs text-slate-600 mt-1">
                    Matches <span className="font-mono">mv_card_01</span> through{' '}
                    <span className="font-mono">mv_card_26</span> automatically · Zero cropping (5:7)
                  </p>
                </div>

                {bulkReport && (
                  <p className="text-xs font-bold text-[#172554] bg-blue-50 border border-blue-200 rounded-lg px-3 py-2">
                    {bulkReport}
                  </p>
                )}
              </section>

              {/* 2. SQUAD LABEL & FERPA PRIVACY CONTROLS */}
              <section className="bg-white rounded-xl border border-slate-200 p-4 sm:p-5 grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <h3 className="text-xs font-extrabold uppercase tracking-wide text-slate-700">
                    Cards #11–#15 Squad Label Toggle
                  </h3>
                  <p className="text-xs text-slate-600">
                    Choose whether Cards #11–#15 display as Orange Squad or Yellow Squad across filters and card backs.
                  </p>
                  <div className="inline-flex rounded-xl bg-slate-100 p-1 border border-slate-200">
                    <button
                      type="button"
                      onClick={() => handleToggleOrangeLabel('orange')}
                      className={`min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-extrabold transition-colors ${
                        draftRoster.orangeLabelMode === 'orange'
                          ? 'bg-orange-500 text-white shadow-xs'
                          : 'text-slate-700 hover:text-slate-950'
                      }`}
                    >
                      Orange Squad
                    </button>
                    <button
                      type="button"
                      onClick={() => handleToggleOrangeLabel('yellow')}
                      className={`min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-extrabold transition-colors ${
                        draftRoster.orangeLabelMode === 'yellow'
                          ? 'bg-yellow-400 text-slate-950 shadow-xs'
                          : 'text-slate-700 hover:text-slate-950'
                      }`}
                    >
                      Yellow Squad
                    </button>
                  </div>
                </div>

                <div className="space-y-2">
                  <h3 className="text-xs font-extrabold uppercase tracking-wide text-slate-700">
                    Global Family PIN Privacy Switch
                  </h3>
                  <p className="text-xs text-slate-600">
                    Optional FERPA protection: require families to enter Family PIN <span className="font-mono font-bold">2027</span> before portraits appear.
                  </p>
                  <button
                    type="button"
                    onClick={handleToggleRequirePin}
                    aria-pressed={draftRoster.requireFamilyPinForFaces}
                    className={`inline-flex items-center gap-2 min-h-[40px] px-3.5 py-2 rounded-xl border text-xs font-extrabold transition-colors ${
                      draftRoster.requireFamilyPinForFaces
                        ? 'bg-amber-100 border-amber-400 text-amber-950'
                        : 'bg-slate-100 border-slate-300 text-slate-800 hover:bg-slate-200'
                    }`}
                  >
                    <Lock className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>
                      {draftRoster.requireFamilyPinForFaces
                        ? 'ON — Family PIN (2027) Required for Faces'
                        : 'OFF — Visible Publicly (Per-Card Toggle Active)'}
                    </span>
                  </button>
                </div>
              </section>

              {/* 3. QUICK BULK NAME PASTE PARSER */}
              <section className="bg-white rounded-xl border border-slate-200 p-4 sm:p-5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="font-athletic font-black text-base text-[#172554]">
                      2. Quick Bulk Name Paste
                    </h3>
                    <p className="text-xs text-slate-600 mt-0.5">
                      Paste one player per line (e.g. <span className="font-mono">01 Abdiel</span>,{' '}
                      <span className="font-mono">02 Marcus M.</span>, or{' '}
                      <span className="font-mono">BLK6 Mateo</span>) to populate matching cards in one click.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleApplyBulkNames}
                    className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-2 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-extrabold transition-colors whitespace-nowrap shrink-0"
                  >
                    <ClipboardPaste className="w-4 h-4" aria-hidden="true" />
                    Apply Names
                  </button>
                </div>
                <textarea
                  rows={4}
                  value={pasteText}
                  onChange={(e) => setPasteText(e.target.value)}
                  placeholder={'01 Abdiel\n02 Marcus\n03 Jaylen M.'}
                  className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-xs sm:text-sm font-mono text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#1e3a8a]"
                />
                {pasteFeedback && (
                  <p className="text-xs font-bold text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-lg px-3 py-2">
                    {pasteFeedback}
                  </p>
                )}
              </section>

              {/* 4. FAST 26-ROW NAME-MATCHING TABLE */}
              <section className="bg-white rounded-xl border border-slate-200 overflow-hidden">
                <div className="p-4 sm:p-5 border-b border-slate-200 flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <h3 className="font-athletic font-black text-base text-[#172554]">
                      3. 26-Card Roster & FERPA Visibility Table
                    </h3>
                    <p className="text-xs text-slate-600 mt-0.5 flex items-center gap-1.5">
                      <ShieldAlert className="w-3.5 h-3.5 text-amber-600 shrink-0" aria-hidden="true" />
                      <span>
                        Privacy hint: Use <strong>First Name</strong> or{' '}
                        <strong>First Name + Last Initial</strong> (e.g.{' '}
                        <span className="font-mono">Abdiel</span> or{' '}
                        <span className="font-mono">Abdiel M.</span>) unless full-name MediaConsent is signed.
                      </span>
                    </p>
                  </div>
                </div>

                <div className="divide-y divide-slate-200">
                  {draftRoster.cards.map((card) => {
                    const squadMeta = getSquadMeta(card.squad, draftRoster.orangeLabelMode);
                    const hasUpload = Boolean(draftImages[card.cardCode]);

                    return (
                      <div
                        key={card.cardCode}
                        className={`p-3 sm:p-4 flex flex-col sm:flex-row gap-3 items-start ${
                          card.visible ? 'bg-white' : 'bg-slate-100/80'
                        }`}
                      >
                        {/* Compact 5:7 Thumbnail + Upload/Remove controls */}
                        <div className="flex sm:flex-col items-center gap-2 shrink-0">
                          <div
                            className={`w-14 aspect-[5/7] rounded-lg overflow-hidden border-2 shrink-0 ${squadMeta.rimClass}`}
                          >
                            <TradingCardFrontArtwork
                              card={card}
                              uploadedDataUrl={draftImages[card.cardCode]}
                              orangeLabelMode={draftRoster.orangeLabelMode}
                              lang="en"
                              lockedByFamilyPin={false}
                              compact
                            />
                          </div>
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              title={`Upload PNG for Card #${card.cardCode}`}
                              onClick={() => {
                                activeSingleCardCodeRef.current = card.cardCode;
                                singleFileInputRef.current?.click();
                              }}
                              className="inline-flex items-center justify-center min-w-[32px] min-h-[32px] rounded-lg border border-slate-300 bg-white hover:bg-slate-100 text-[#172554]"
                            >
                              <Upload className="w-3.5 h-3.5" aria-hidden="true" />
                            </button>
                            {hasUpload && (
                              <button
                                type="button"
                                title={`Clear uploaded image for Card #${card.cardCode}`}
                                onClick={() => {
                                  setDraftImages((prev) => {
                                    const copyMap = { ...prev };
                                    delete copyMap[card.cardCode];
                                    return copyMap;
                                  });
                                }}
                                className="inline-flex items-center justify-center min-w-[32px] min-h-[32px] rounded-lg border border-red-200 bg-red-50 hover:bg-red-100 text-red-700"
                              >
                                <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                              </button>
                            )}
                          </div>
                        </div>

                        {/* Inline Editable Fields */}
                        <div className="flex-1 min-w-0 w-full space-y-2">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex items-center gap-2">
                              <span className="text-xs font-black text-[#172554] tabular-nums">
                                Card #{card.cardCode}
                              </span>
                              <span
                                className={`px-2 py-0.5 rounded text-[10px] font-extrabold uppercase ${squadMeta.badgeClass}`}
                              >
                                {squadMeta.shortEn} · {card.squadCode}
                              </span>
                              <span className="text-[10px] font-mono text-slate-400 hidden md:inline">
                                {card.filename}
                              </span>
                            </div>

                            {/* 1-Click Visible on Public Site FERPA toggle */}
                            <button
                              type="button"
                              onClick={() =>
                                updateCardSlot(card.cardNumber, { visible: !card.visible })
                              }
                              aria-pressed={card.visible}
                              className={`inline-flex items-center gap-1.5 min-h-[34px] px-2.5 py-1 rounded-lg text-[11px] font-extrabold border transition-colors ${
                                card.visible
                                  ? 'bg-emerald-50 border-emerald-300 text-emerald-800 hover:bg-emerald-100'
                                  : 'bg-red-50 border-red-300 text-red-800 hover:bg-red-100'
                              }`}
                            >
                              {card.visible ? (
                                <>
                                  <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                                  Public
                                </>
                              ) : (
                                <>
                                  <EyeOff className="w-3.5 h-3.5" aria-hidden="true" />
                                  Hidden (FERPA)
                                </>
                              )}
                            </button>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-12 gap-2">
                            {/* First Name / Initial */}
                            <input
                              type="text"
                              value={card.displayName}
                              onChange={(e) =>
                                updateCardSlot(card.cardNumber, { displayName: e.target.value })
                              }
                              placeholder="First Name / Initial (e.g. Abdiel M.)"
                              aria-label={`Card ${card.cardCode} display name`}
                              className="sm:col-span-5 min-h-[38px] px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white text-xs sm:text-sm font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#1e3a8a]"
                            />

                            {/* Grade */}
                            <select
                              value={card.grade}
                              onChange={(e) =>
                                updateCardSlot(card.cardNumber, {
                                  grade: e.target.value as PlayerGrade,
                                })
                              }
                              aria-label={`Card ${card.cardCode} grade`}
                              className="sm:col-span-2 min-h-[38px] px-2 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#1e3a8a]"
                            >
                              <option value="">Grade: —</option>
                              <option value="6th">6th</option>
                              <option value="7th">7th</option>
                              <option value="8th">8th</option>
                            </select>

                            {/* Unit Role */}
                            <select
                              value={card.unitRole}
                              onChange={(e) =>
                                updateCardSlot(card.cardNumber, {
                                  unitRole: e.target.value as UnitRoleKey,
                                })
                              }
                              aria-label={`Card ${card.cardCode} unit role`}
                              className="sm:col-span-5 min-h-[38px] px-2 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#1e3a8a]"
                            >
                              {UNIT_ROLE_OPTIONS.map((opt) => (
                                <option key={opt.key || 'none'} value={opt.key}>
                                  {opt.fullEn}
                                </option>
                              ))}
                            </select>
                          </div>

                          {/* Coach Shout-Out */}
                          <input
                            type="text"
                            value={card.shoutOut}
                            onChange={(e) =>
                              updateCardSlot(card.cardNumber, { shoutOut: e.target.value })
                            }
                            placeholder="Optional Coach Shout-Out note for card back (e.g. Relentless full-court defender & vocal teammate!)"
                            aria-label={`Card ${card.cardCode} coach shout-out`}
                            className="w-full min-h-[36px] px-2.5 py-1 rounded-lg border border-slate-200 bg-slate-50 focus:bg-white text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#1e3a8a]"
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>
            </div>

            {/* Sticky Bottom Save & Sync Bar */}
            <div className="bg-white border-t border-slate-200 px-4 sm:px-6 py-3.5 shrink-0 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
              <div className="min-w-0">
                {saveProgress && (
                  <p className="text-xs font-bold text-[#1e3a8a]">{saveProgress}</p>
                )}
                {saveToast && (
                  <p
                    className={`text-xs font-extrabold flex items-center gap-1.5 ${
                      saveToast.ok ? 'text-emerald-700' : 'text-amber-800'
                    }`}
                  >
                    <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>{saveToast.text}</span>
                  </p>
                )}
                {!saveProgress && !saveToast && (
                  <p className="text-xs text-slate-600">
                    Saves to <span className="font-mono">tradingCardsRoster_v1</span> + chunked image cells + local cache.
                  </p>
                )}
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={onClose}
                  className="min-h-[44px] px-4 py-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-100 text-slate-800 font-bold text-xs sm:text-sm transition-colors"
                >
                  Close
                </button>
                <button
                  type="button"
                  onClick={() => void handleSaveAndSync()}
                  disabled={saving || bulkBusy}
                  className="inline-flex items-center gap-2 min-h-[44px] px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs sm:text-sm transition-colors shadow-xs disabled:opacity-60 whitespace-nowrap"
                >
                  <Save className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{saving ? 'Saving & Syncing...' : 'Save & Sync Live'}</span>
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};
