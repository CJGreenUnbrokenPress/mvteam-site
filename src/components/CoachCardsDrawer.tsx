import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ClipboardPaste,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Plus,
  Save,
  ShieldCheck,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { ParentLang, PROGRAM_INFO, ScheduleTeam } from '../data/programData';
import {
  createExtraTradingCardSlot,
  DivisionTierKey,
  getRoleMeta,
  getTierMeta,
  matchFilenameToCardNumber,
  parseBulkNamePaste,
  PlayerGrade,
  PlayerRoleKey,
  ROLE_ORDER,
  sanitizeCardDisplayName,
  sanitizeFerpaShoutOut,
  sanitizeJerseyNumber,
  TIER_ORDER,
  TradingCardImageMap,
  TradingCardsRosterState,
  TradingCardSlot,
} from '../data/tradingCardsData';
import {
  compressTradingCardImage,
  saveTradingCardsToCloud,
} from '../utils/tradingCardsSync';

interface CoachCardsDrawerProps {
  open: boolean;
  lang: ParentLang;
  activeTeam: ScheduleTeam;
  rosterState: TradingCardsRosterState;
  images: TradingCardImageMap;
  onClose: () => void;
  onApplySaved: (nextRoster: TradingCardsRosterState, nextImages: TradingCardImageMap) => void;
}

export const CoachCardsDrawer: React.FC<CoachCardsDrawerProps> = ({
  open,
  lang,
  activeTeam,
  rosterState,
  images,
  onClose,
  onApplySaved,
}) => {
  const isEs = lang === 'es';
  const isGirls = activeTeam === 'girls';

  const [coachPin, setCoachPin] = useState('');
  const [unlocked, setUnlocked] = useState(false);
  const [pinError, setPinError] = useState<string | null>(null);

  const [draftRoster, setDraftRoster] = useState<TradingCardsRosterState>(rosterState);
  const [draftImages, setDraftImages] = useState<TradingCardImageMap>(images);
  const [bulkPasteText, setBulkPasteText] = useState('');
  const [bulkStatus, setBulkStatus] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);

  // Add Extra Slot form
  const [newSlotTier, setNewSlotTier] = useState<DivisionTierKey>('roster');
  const [newSlotRole, setNewSlotRole] = useState<PlayerRoleKey>('SG');

  useEffect(() => {
    if (open) {
      setDraftRoster(rosterState);
      setDraftImages(images);
      setSaveMessage(null);
      setSaveError(null);
      setBulkStatus(null);
    }
  }, [open, rosterState, images]);

  if (!open) return null;

  const handleUnlock = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = coachPin.trim().toUpperCase();
    const valid = isGirls ? clean === 'MVG27' || clean === 'C105' : clean === 'C105';
    if (valid) {
      setUnlocked(true);
      setPinError(null);
    } else {
      setPinError(
        isGirls
          ? isEs
            ? 'PIN incorrecto. Usa el PIN Femenil (MVG27).'
            : 'Invalid PIN. Enter the Girls Coach PIN (MVG27).'
          : isEs
            ? 'PIN incorrecto. Usa el PIN de Entrenador Varonil (C105).'
            : 'Invalid PIN. Enter the Boys Coach PIN (C105).'
      );
    }
  };

  const updateSlot = (cardCode: string, patch: Partial<TradingCardSlot>) => {
    setDraftRoster((prev) => ({
      ...prev,
      cards: prev.cards.map((c) => {
        if (c.cardCode !== cardCode) return c;
        const next = { ...c, ...patch };
        if (patch.tier === 'ops') {
          next.role = 'OPS';
        } else if (patch.tier && next.role === 'OPS') {
          next.role = 'SG';
        }
        return next;
      }),
    }));
  };

  const handleSingleImageUpload = async (cardCode: string, file: File | undefined) => {
    if (!file) return;
    try {
      const compressed = await compressTradingCardImage(file);
      setDraftImages((prev) => ({ ...prev, [cardCode]: compressed.dataUrl }));
      setBulkStatus(`Uploaded portrait for #${cardCode} (${compressed.approxKb} KB).`);
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : 'Failed to compress image.');
    }
  };

  const handleBulkImageUpload = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    let matched = 0;
    const nextImgs: TradingCardImageMap = { ...draftImages };
    for (const file of Array.from(files)) {
      const num = matchFilenameToCardNumber(file.name, 99);
      if (!num) continue;
      const target = draftRoster.cards.find((c) => c.cardNumber === num);
      if (!target) continue;
      try {
        const compressed = await compressTradingCardImage(file);
        nextImgs[target.cardCode] = compressed.dataUrl;
        matched += 1;
      } catch {
        // skip invalid image
      }
    }
    setDraftImages(nextImgs);
    setBulkStatus(
      matched > 0
        ? `Matched & compressed ${matched} portrait(s). Click Save & Publish to go live.`
        : 'No filenames matched card numbers (use e.g. mv_card_01.png or upload per row).'
    );
  };

  const handleApplyBulkNames = () => {
    const parsed = parseBulkNamePaste(bulkPasteText, draftRoster.cards);
    if (parsed.length === 0) {
      setBulkStatus('No lines matched (format: "01 Student Name" or "G01: Student Name").');
      return;
    }
    const map = new Map<number, string>(parsed.map((p) => [p.cardNumber, p.name]));
    setDraftRoster((prev) => ({
      ...prev,
      cards: prev.cards.map((c) => {
        const nextName = map.get(c.cardNumber);
        return nextName ? { ...c, displayName: nextName, isTemplatePlaceholder: false } : c;
      }),
    }));
    setBulkStatus(`Updated ${parsed.length} player name(s). Click Save & Publish.`);
    setBulkPasteText('');
  };

  const handleAddSlot = () => {
    const extra = createExtraTradingCardSlot(draftRoster.cards, activeTeam, newSlotTier, newSlotRole);
    setDraftRoster((prev) => ({ ...prev, cards: [...prev.cards, extra] }));
  };

  const handleRemoveExtraSlot = (cardCode: string) => {
    setDraftRoster((prev) => ({
      ...prev,
      cards: prev.cards.filter((c) => c.cardCode !== cardCode),
    }));
    setDraftImages((prev) => {
      const copyImgs = { ...prev };
      delete copyImgs[cardCode];
      return copyImgs;
    });
  };

  const handleSave = async () => {
    setSaving(true);
    setSaveError(null);
    setSaveMessage(null);
    const cleanedRoster: TradingCardsRosterState = {
      ...draftRoster,
      cards: draftRoster.cards.map((c) => ({
        ...c,
        displayName: sanitizeCardDisplayName(c.displayName),
        jerseyNumber: sanitizeJerseyNumber(c.jerseyNumber),
        shoutOut: sanitizeFerpaShoutOut(c.shoutOut),
        isTemplatePlaceholder: isGirls ? !c.displayName.trim() : false,
      })),
    };

    const res = await saveTradingCardsToCloud(
      coachPin.trim() || (isGirls ? 'MVG27' : 'C105'),
      cleanedRoster,
      draftImages,
      activeTeam,
      (step) => setSaveMessage(step)
    );
    setSaving(false);

    if (res.ok) {
      setSaveMessage(res.message);
      onApplySaved(cleanedRoster, draftImages);
    } else {
      setSaveError(res.message);
      onApplySaved(cleanedRoster, draftImages);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={isEs ? 'Configuración de Tarjetas del Coach' : 'Coach Card Setup'}
      className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-xs flex justify-end"
      onClick={onClose}
    >
      <div
        className="w-full max-w-3xl bg-white h-full overflow-y-auto shadow-2xl flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="sticky top-0 z-20 bg-[#172554] text-white px-5 py-4 flex items-center justify-between gap-3 border-b-4 border-yellow-400">
          <div>
            <h2 className="font-athletic text-xl font-black">
              {isGirls
                ? isEs
                  ? 'Configurar Tarjetas Femenil'
                  : 'Girls Coach Card Setup'
                : isEs
                  ? 'Configurar Tarjetas Varonil'
                  : 'Boys Coach Card Setup'}
            </h2>
            <p className="text-xs text-blue-200">
              {isGirls
                ? `${PROGRAM_INFO.girlsCoach} · ${PROGRAM_INFO.girlsCoachEmail}`
                : `${PROGRAM_INFO.boysCoCoachesLabel} · Room C105`}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="min-h-[44px] min-w-[44px] rounded-xl bg-white/10 hover:bg-white/20 flex items-center justify-center"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <div className="p-5 space-y-5 flex-1">
          {!unlocked ? (
            <form onSubmit={handleUnlock} className="max-w-md mx-auto py-8 space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-[#172554] text-amber-300 flex items-center justify-center mx-auto">
                <Lock className="w-6 h-6" aria-hidden="true" />
              </div>
              <div className="text-center">
                <h3 className="font-athletic text-xl font-black text-[#172554]">
                  {isEs ? 'Acceso Protegido con PIN de Entrenador' : 'Coach PIN Required'}
                </h3>
                <p className="text-sm text-slate-600 mt-1">
                  {isGirls
                    ? isEs
                      ? 'Ingresa el PIN Femenil para editar nombres, posiciones, camisetas y fotos.'
                      : 'Enter the Girls Coach PIN to edit player names, positions, jersey #s, and photos.'
                    : isEs
                      ? 'Ingresa el PIN Varonil para editar nombres, posiciones, camisetas y fotos.'
                      : 'Enter the Boys Coach PIN to edit player names, positions, jersey #s, and photos.'}
                </p>
              </div>
              <input
                type="password"
                value={coachPin}
                onChange={(e) => setCoachPin(e.target.value)}
                placeholder={isGirls ? 'PIN (MVG27)' : 'PIN (C105)'}
                className="w-full min-h-[46px] px-4 py-2 rounded-xl border-2 border-slate-300 text-center font-mono text-base font-bold text-slate-900 focus:outline-none focus:border-[#172554]"
              />
              {pinError && (
                <p className="text-xs font-bold text-red-700 text-center">{pinError}</p>
              )}
              <button
                type="submit"
                className="w-full min-h-[46px] rounded-xl bg-[#172554] hover:bg-[#1e3a8a] text-white font-extrabold text-sm"
              >
                {isEs ? 'Desbloquear Editor' : 'Unlock Roster Editor'}
              </button>
            </form>
          ) : (
            <>
              {/* Save Bar */}
              <div className="rounded-2xl bg-slate-50 border border-slate-200 p-4 flex flex-wrap items-center justify-between gap-3">
                <label className="inline-flex items-center gap-2 text-xs font-extrabold text-slate-800 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={draftRoster.requireFamilyPinForFaces}
                    onChange={(e) =>
                      setDraftRoster((prev) => ({
                        ...prev,
                        requireFamilyPinForFaces: e.target.checked,
                      }))
                    }
                    className="w-4 h-4 accent-[#172554]"
                  />
                  <ShieldCheck className="w-4 h-4 text-[#1e3a8a]" aria-hidden="true" />
                  {isEs ? 'Requerir PIN Familiar (2027) para fotos' : 'Require Family PIN (2027) for portraits'}
                </label>

                <button
                  type="button"
                  disabled={saving}
                  onClick={handleSave}
                  className="min-h-[44px] px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 disabled:opacity-60 text-white font-extrabold text-sm inline-flex items-center gap-2"
                >
                  {saving ? (
                    <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                  ) : (
                    <Save className="w-4 h-4" aria-hidden="true" />
                  )}
                  {saving ? 'Saving...' : isEs ? 'Guardar y Publicar' : 'Save & Publish'}
                </button>
              </div>

              {saveMessage && (
                <div className="rounded-xl bg-emerald-50 border border-emerald-400 p-3 text-xs sm:text-sm font-bold text-emerald-950 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" aria-hidden="true" />
                  <span>{saveMessage}</span>
                </div>
              )}
              {saveError && (
                <div className="rounded-xl bg-red-50 border border-red-400 p-3 text-xs sm:text-sm font-bold text-red-900 flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-red-700 shrink-0" aria-hidden="true" />
                  <span>{saveError}</span>
                </div>
              )}
              {bulkStatus && (
                <div className="rounded-xl bg-blue-50 border border-blue-300 p-3 text-xs font-bold text-[#172554]">
                  {bulkStatus}
                </div>
              )}

              {/* Quick Bulk Tools + Add New Card */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div className="rounded-xl border border-slate-200 p-3.5 space-y-2">
                  <p className="text-xs font-black uppercase tracking-wider text-[#172554]">
                    Bulk Photo Upload (by card #)
                  </p>
                  <label className="min-h-[44px] px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 border border-slate-300 text-xs font-extrabold text-slate-900 inline-flex items-center justify-center gap-1.5 cursor-pointer w-full">
                    <Upload className="w-4 h-4" aria-hidden="true" />
                    Choose Multiple PNG / JPG Files
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      className="hidden"
                      onChange={(e) => void handleBulkImageUpload(e.target.files)}
                    />
                  </label>

                  <div className="pt-2 border-t border-slate-200 space-y-1.5">
                    <p className="text-[11px] font-black uppercase text-slate-600">
                      Add Extra Roster Slot
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      <select
                        value={newSlotTier}
                        onChange={(e) => setNewSlotTier(e.target.value as DivisionTierKey)}
                        className="min-h-[40px] px-2 py-1 rounded-lg border border-slate-300 text-xs font-bold"
                      >
                        {TIER_ORDER.map((t) => (
                          <option key={t} value={t}>
                            {getTierMeta(t).labelEn}
                          </option>
                        ))}
                      </select>
                      <select
                        value={newSlotRole}
                        disabled={newSlotTier === 'ops'}
                        onChange={(e) => setNewSlotRole(e.target.value as PlayerRoleKey)}
                        className="min-h-[40px] px-2 py-1 rounded-lg border border-slate-300 text-xs font-bold"
                      >
                        {ROLE_ORDER.map((r) => (
                          <option key={r} value={r}>
                            {getRoleMeta(r).badgeLabelEn}
                          </option>
                        ))}
                      </select>
                      <button
                        type="button"
                        onClick={handleAddSlot}
                        className="min-h-[40px] px-3 rounded-lg bg-[#172554] hover:bg-[#1e3a8a] text-white text-xs font-extrabold inline-flex items-center gap-1"
                      >
                        <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                        Add
                      </button>
                    </div>
                  </div>
                </div>

                <div className="rounded-xl border border-slate-200 p-3.5 space-y-2">
                  <p className="text-xs font-black uppercase tracking-wider text-[#172554] flex items-center gap-1.5">
                    <ClipboardPaste className="w-3.5 h-3.5" aria-hidden="true" />
                    Quick Paste Names (e.g. "01 Name")
                  </p>
                  <textarea
                    rows={3}
                    value={bulkPasteText}
                    onChange={(e) => setBulkPasteText(e.target.value)}
                    placeholder={isGirls ? 'G01: Sofia M.\nG02: Elena R.' : '03: Kaiden Williams\n25: Michael Lowry'}
                    className="w-full rounded-lg border border-slate-300 p-2 text-xs font-mono"
                  />
                  <button
                    type="button"
                    onClick={handleApplyBulkNames}
                    className="w-full min-h-[40px] px-3 rounded-lg bg-slate-800 hover:bg-slate-900 text-white text-xs font-extrabold"
                  >
                    Apply Pasted Names
                  </button>
                </div>
              </div>

              {/* Per-Card Editor Rows */}
              <div className="space-y-2.5">
                {draftRoster.cards.map((slot) => {
                  const roleMeta = getRoleMeta(slot.role);
                  const preview = draftImages[slot.cardCode] || slot.bundledDataUrl || slot.assetPath;
                  return (
                    <div
                      key={slot.cardCode}
                      className="rounded-xl border-2 p-3 bg-white flex flex-col sm:flex-row gap-3 items-start"
                      style={{ borderColor: roleMeta.accentHex }}
                    >
                      {/* Mini thumbnail + upload */}
                      <div className="flex sm:flex-col items-center gap-2 shrink-0">
                        <div className="w-12 h-16 rounded-lg bg-slate-900 overflow-hidden border border-slate-300 flex items-center justify-center text-[10px] font-black text-white">
                          {preview ? (
                            <img
                              src={preview}
                              alt=""
                              className="w-full h-full object-cover object-top"
                            />
                          ) : (
                            <span>#{slot.cardCode}</span>
                          )}
                        </div>
                        <label className="px-2 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 border border-slate-300 text-[10px] font-extrabold text-slate-800 cursor-pointer">
                          Photo
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={(e) =>
                              void handleSingleImageUpload(slot.cardCode, e.target.files?.[0])
                            }
                          />
                        </label>
                      </div>

                      {/* Fields */}
                      <div className="flex-1 grid grid-cols-1 sm:grid-cols-12 gap-2 w-full">
                        <div className="sm:col-span-5">
                          <label className="text-[10px] font-black uppercase text-slate-500">
                            Card #{slot.cardCode} Name
                          </label>
                          <input
                            type="text"
                            value={slot.displayName}
                            onChange={(e) =>
                              updateSlot(slot.cardCode, { displayName: e.target.value })
                            }
                            placeholder="Student Name"
                            className="w-full min-h-[38px] px-2.5 py-1 rounded-lg border border-slate-300 text-xs font-bold text-slate-900"
                          />
                        </div>

                        <div className="sm:col-span-3">
                          <label className="text-[10px] font-black uppercase text-slate-500">
                            Tier
                          </label>
                          <select
                            value={slot.tier}
                            onChange={(e) =>
                              updateSlot(slot.cardCode, {
                                tier: e.target.value as DivisionTierKey,
                              })
                            }
                            className="w-full min-h-[38px] px-2 py-1 rounded-lg border border-slate-300 text-xs font-bold"
                          >
                            {TIER_ORDER.map((t) => (
                              <option key={t} value={t}>
                                {getTierMeta(t).labelEn}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div className="sm:col-span-2">
                          <label className="text-[10px] font-black uppercase text-slate-500">
                            Role
                          </label>
                          <select
                            value={slot.role}
                            disabled={slot.tier === 'ops'}
                            onChange={(e) =>
                              updateSlot(slot.cardCode, {
                                role: e.target.value as PlayerRoleKey,
                              })
                            }
                            className="w-full min-h-[38px] px-2 py-1 rounded-lg border border-slate-300 text-xs font-bold"
                          >
                            {ROLE_ORDER.map((r) => (
                              <option key={r} value={r}>
                                {r}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div className="sm:col-span-2">
                          <label className="text-[10px] font-black uppercase text-slate-500">
                            Grade
                          </label>
                          <select
                            value={slot.grade}
                            onChange={(e) =>
                              updateSlot(slot.cardCode, {
                                grade: e.target.value as PlayerGrade,
                              })
                            }
                            className="w-full min-h-[38px] px-2 py-1 rounded-lg border border-slate-300 text-xs font-bold"
                          >
                            <option value="">—</option>
                            <option value="6th">6th</option>
                            <option value="7th">7th</option>
                            <option value="8th">8th</option>
                            <option value="7th/6th">7th/6th</option>
                          </select>
                        </div>

                        <div className="sm:col-span-3">
                          <label className="text-[10px] font-black uppercase text-slate-500">
                            Jersey #
                          </label>
                          <input
                            type="text"
                            value={slot.jerseyNumber}
                            onChange={(e) =>
                              updateSlot(slot.cardCode, { jerseyNumber: e.target.value })
                            }
                            placeholder="TBD"
                            className="w-full min-h-[38px] px-2.5 py-1 rounded-lg border border-slate-300 text-xs font-bold"
                          />
                        </div>

                        <div className="sm:col-span-7">
                          <label className="text-[10px] font-black uppercase text-slate-500">
                            Coach Note (Card Back)
                          </label>
                          <input
                            type="text"
                            value={slot.shoutOut}
                            onChange={(e) =>
                              updateSlot(slot.cardCode, { shoutOut: e.target.value })
                            }
                            placeholder="Optional positive Coach note..."
                            className="w-full min-h-[38px] px-2.5 py-1 rounded-lg border border-slate-300 text-xs"
                          />
                        </div>

                        <div className="sm:col-span-2 flex items-end justify-end gap-1">
                          <button
                            type="button"
                            onClick={() => updateSlot(slot.cardCode, { visible: !slot.visible })}
                            title={slot.visible ? 'Hide card' : 'Show card'}
                            className={`min-h-[38px] min-w-[38px] rounded-lg border flex items-center justify-center ${
                              slot.visible
                                ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                                : 'bg-red-50 border-red-300 text-red-700'
                            }`}
                          >
                            {slot.visible ? (
                              <Eye className="w-4 h-4" aria-hidden="true" />
                            ) : (
                              <EyeOff className="w-4 h-4" aria-hidden="true" />
                            )}
                          </button>
                          {slot.isExtra && (
                            <button
                              type="button"
                              onClick={() => handleRemoveExtraSlot(slot.cardCode)}
                              title="Remove extra slot"
                              className="min-h-[38px] min-w-[38px] rounded-lg border border-red-300 bg-red-50 text-red-700 flex items-center justify-center"
                            >
                              <Trash2 className="w-4 h-4" aria-hidden="true" />
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
