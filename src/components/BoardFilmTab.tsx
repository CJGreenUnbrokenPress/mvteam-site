import { useEffect, useMemo, useState } from 'react';
import {
  Camera,
  Check,
  Clapperboard,
  Copy,
  ExternalLink,
  Film,
  Mail,
  Maximize2,
  MessageSquare,
  Send,
  ShieldCheck,
  X,
} from 'lucide-react';
import {
  BilingualText,
  BoardPillar,
  BoardPostItem,
  BoardPostType,
  Lang,
  TEAM_DATA,
  UI,
} from '../data/teamData';
import { copyTextSafely } from '../utils/helpers';
import { parseMediaUrl } from '../utils/mediaParser';

interface Props {
  lang: Lang;
}

function toBilingual(val: unknown, fallback = ''): BilingualText {
  if (val && typeof val === 'object') {
    const obj = val as Record<string, unknown>;
    const en = typeof obj.en === 'string' ? obj.en : fallback;
    const es = typeof obj.es === 'string' ? obj.es : en;
    return { en, es };
  }
  const str = typeof val === 'string' ? val : fallback;
  return { en: str, es: str };
}

function normalizeLivePost(raw: unknown, idx: number): BoardPostItem | null {
  if (!raw || typeof raw !== 'object') return null;
  const r = raw as Record<string, unknown>;

  const rawType = String(r.type || 'message').toLowerCase();
  const type: BoardPostType =
    rawType === 'photo' || rawType === 'film' || rawType === 'message'
      ? (rawType as BoardPostType)
      : 'message';

  const rawPillar = String(r.pillar || 'attitude').toLowerCase();
  const pillar: BoardPillar =
    rawPillar === 'conditioning' ||
    rawPillar === 'teamwork' ||
    rawPillar === 'attitude' ||
    rawPillar === 'logistics'
      ? (rawPillar as BoardPillar)
      : 'attitude';

  const title = toBilingual(r.title);
  const body = toBilingual(r.body);
  if (!title.en.trim() && !body.en.trim()) return null;

  const mediaUrl = typeof r.mediaUrl === 'string' ? r.mediaUrl.trim() : '';
  const filmNote = r.filmStudyNote ? toBilingual(r.filmStudyNote) : undefined;
  const photoCaption = r.photoCaption ? toBilingual(r.photoCaption) : undefined;

  return {
    id: typeof r.id === 'string' && r.id.trim() ? `live-${r.id.trim()}` : `live-post-${idx}`,
    type,
    pillar,
    date: toBilingual(r.date, 'Live Update'),
    author: toBilingual(r.author, 'Coach Mr. Green'),
    title,
    body,
    mediaUrl: mediaUrl || undefined,
    filmStudyNote: filmNote && filmNote.en.trim() ? filmNote : undefined,
    photoCaption: photoCaption && photoCaption.en.trim() ? photoCaption : undefined,
    isLiveFeed: true,
  };
}

interface LightboxPhoto {
  url: string;
  title: string;
  caption: string;
}

export function BoardFilmTab({ lang }: Props) {
  const t = UI[lang];
  const [livePosts, setLivePosts] = useState<BoardPostItem[]>([]);
  const [liveConnected, setLiveConnected] = useState(false);

  const [catFilter, setCatFilter] = useState<'all' | BoardPostType>('all');
  const [pillarFilter, setPillarFilter] = useState<'all' | BoardPillar>('all');
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  // Full-Screen Photo Lightbox state
  const [lightbox, setLightbox] = useState<LightboxPhoto | null>(null);

  // Share Photo or Clip With Coach modal state
  const [shareOpen, setShareOpen] = useState(false);
  const [shareType, setShareType] = useState<'photo' | 'film'>('photo');
  const [sharePillar, setSharePillar] = useState<BoardPillar>('teamwork');
  const [shareUrl, setShareUrl] = useState('');
  const [shareCaption, setShareCaption] = useState('');
  const [shareCopied, setShareCopied] = useState(false);

  // Live Google Sheet Feed fetch hook (runs only if Coach Green sets LIVE_BOARD_JSON_URL)
  useEffect(() => {
    const endpoint = TEAM_DATA.LIVE_BOARD_JSON_URL.trim();
    if (!endpoint) return;
    let active = true;

    const loadLiveFeed = async () => {
      try {
        const res = await fetch(endpoint, { method: 'GET' });
        if (!res.ok) return;
        const json = await res.json();
        const rows = Array.isArray(json)
          ? json
          : Array.isArray(json?.posts)
          ? json.posts
          : Array.isArray(json?.data)
          ? json.data
          : [];
        const normalized = rows
          .map((item: unknown, i: number) => normalizeLivePost(item, i))
          .filter((item: BoardPostItem | null): item is BoardPostItem => item !== null);
        if (active && normalized.length > 0) {
          setLivePosts(normalized);
          setLiveConnected(true);
        }
      } catch {
        // Offline or filtered gracefully — starter BOARD_POSTS remain active
      }
    };

    loadLiveFeed();
    return () => {
      active = false;
    };
  }, []);

  // Esc key closes Lightbox or Share Modal
  useEffect(() => {
    if (!lightbox && !shareOpen) return;
    const onKeyDown = (ev: KeyboardEvent) => {
      if (ev.key === 'Escape') {
        setLightbox(null);
        setShareOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightbox, shareOpen]);

  const allPosts = useMemo(() => [...livePosts, ...TEAM_DATA.BOARD_POSTS], [livePosts]);

  const counts = useMemo(
    () => ({
      all: allPosts.length,
      message: allPosts.filter((p) => p.type === 'message').length,
      photo: allPosts.filter((p) => p.type === 'photo').length,
      film: allPosts.filter((p) => p.type === 'film').length,
    }),
    [allPosts]
  );

  const filteredPosts = useMemo(
    () =>
      allPosts.filter(
        (p) =>
          (catFilter === 'all' || p.type === catFilter) &&
          (pillarFilter === 'all' || p.pillar === pillarFilter)
      ),
    [allPosts, catFilter, pillarFilter]
  );

  const pillarMeta: Record<BoardPillar, { label: string; cls: string }> = {
    conditioning: {
      label: t.pillarConditioning,
      cls: 'bg-blue-100 text-blue-900 border-blue-200',
    },
    teamwork: {
      label: t.pillarTeamwork,
      cls: 'bg-amber-100 text-amber-950 border-amber-300',
    },
    attitude: {
      label: t.pillarAttitude,
      cls: 'bg-emerald-100 text-emerald-950 border-emerald-200',
    },
    logistics: {
      label: t.pillarLogistics,
      cls: 'bg-slate-200 text-slate-900 border-slate-300',
    },
  };

  const typeBadge = (type: BoardPostType) => {
    if (type === 'photo') {
      return { icon: Camera, label: t.boardCatPhoto, cls: 'text-blue-700' };
    }
    if (type === 'film') {
      return { icon: Clapperboard, label: t.boardCatFilm, cls: 'text-amber-700' };
    }
    return { icon: MessageSquare, label: t.boardCatMsg, cls: 'text-emerald-700' };
  };

  // Coach-Moderated Share Modal submission builder
  const shareBodyText =
    lang === 'es'
      ? [
          'MVTEAM.WIN — ENVÍO PARA TABLERO Y VIDEO (MODERADO POR ENTRENADOR)',
          `Tipo: ${shareType === 'photo' ? t.shareTypePhoto : t.shareTypeFilm}`,
          `Pilar: ${pillarMeta[sharePillar].label}`,
          `Enlace Google Drive: ${shareUrl.trim() || '[Pegar enlace aquí]'}`,
          `Descripción (FERPA — sin apellidos): ${shareCaption.trim() || '[Sin descripción]'}`,
        ].join('\n')
      : [
          'MVTEAM.WIN — BOARD & FILM SUBMISSION (COACH-MODERATED)',
          `Type: ${shareType === 'photo' ? t.shareTypePhoto : t.shareTypeFilm}`,
          `Pillar: ${pillarMeta[sharePillar].label}`,
          `Google Drive Link: ${shareUrl.trim() || '[Paste link here]'}`,
          `FERPA-Safe Caption (Zero Full Names): ${shareCaption.trim() || '[No caption]'}`,
        ].join('\n');

  const shareSmsHref = `sms:${TEAM_DATA.programInfo.parentTextSms}?&body=${encodeURIComponent(
    shareBodyText
  )}`;
  const shareEmailHref = `mailto:${encodeURIComponent(
    TEAM_DATA.programInfo.coachEmail
  )}?subject=${encodeURIComponent(
    `mvteam.win Board & Film Submission (${shareType === 'photo' ? 'Photo' : 'Film'})`
  )}&body=${encodeURIComponent(shareBodyText)}`;

  const handleCopyShare = async () => {
    await copyTextSafely(
      `Coach Green Text: ${TEAM_DATA.programInfo.parentTextCell}\n${shareBodyText}`
    );
    setShareCopied(true);
    window.setTimeout(() => setShareCopied(false), 2200);
  };

  return (
    <div className="space-y-6">
      {/* Header Banner + Coach-Moderated Share Button */}
      <section className="rounded-2xl bg-[#0f2547] p-5 text-white shadow-sm sm:p-6">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-extrabold tracking-wider text-amber-400 uppercase">
              <Film className="h-4 w-4" />
              mvteam.win · FERPA-Safe & Coach-Moderated
            </div>
            <h1 className="font-athletic mt-1 text-2xl font-extrabold sm:text-3xl">
              {t.boardTitle}
            </h1>
            <p className="mt-1 max-w-2xl text-sm text-slate-200">{t.boardSub}</p>
            {liveConnected && (
              <p className="mt-2 inline-flex items-center gap-1.5 rounded-md bg-emerald-500/20 px-2.5 py-1 text-xs font-bold text-emerald-200">
                <Check className="h-3.5 w-3.5" />
                {t.boardLiveLoaded}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={() => setShareOpen(true)}
            className="inline-flex min-h-[46px] shrink-0 items-center justify-center gap-2 rounded-xl bg-amber-500 px-4 py-2.5 text-sm font-extrabold text-slate-950 transition hover:bg-amber-400"
          >
            <Send className="h-4 w-4" />
            {t.boardShareBtn}
          </button>
        </div>
      </section>

      {/* Filter Bar: Category Counts + Pillar Filters */}
      <section className="space-y-3 rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Filter board categories">
          {(
            [
              { k: 'all', l: t.boardCatAll, c: counts.all },
              { k: 'message', l: t.boardCatMsg, c: counts.message },
              { k: 'photo', l: t.boardCatPhoto, c: counts.photo },
              { k: 'film', l: t.boardCatFilm, c: counts.film },
            ] as const
          ).map((item) => (
            <button
              key={item.k}
              type="button"
              onClick={() => setCatFilter(item.k)}
              aria-pressed={catFilter === item.k}
              className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-extrabold transition ${
                catFilter === item.k
                  ? 'bg-[#0f2547] text-white'
                  : 'border border-slate-300 bg-white text-slate-800 hover:bg-slate-50'
              }`}
            >
              <span>{item.l}</span>
              <span
                className={`tabular-nums rounded px-1.5 py-0.5 text-[11px] ${
                  catFilter === item.k ? 'bg-amber-500 text-slate-950' : 'bg-slate-100 text-slate-700'
                }`}
              >
                {item.c}
              </span>
            </button>
          ))}
        </div>

        <div
          className="flex flex-wrap items-center gap-1.5 border-t border-slate-100 pt-3"
          role="group"
          aria-label="Filter by Blue Devils pillar"
        >
          {(
            [
              { k: 'all', l: t.boardPillarAll },
              { k: 'conditioning', l: t.pillarConditioning },
              { k: 'teamwork', l: t.pillarTeamwork },
              { k: 'attitude', l: t.pillarAttitude },
              { k: 'logistics', l: t.pillarLogistics },
            ] as const
          ).map((p) => (
            <button
              key={p.k}
              type="button"
              onClick={() => setPillarFilter(p.k)}
              aria-pressed={pillarFilter === p.k}
              className={`min-h-[34px] rounded-md px-2.5 py-1 text-xs font-bold transition ${
                pillarFilter === p.k
                  ? 'bg-blue-700 text-white'
                  : 'border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
              }`}
            >
              {p.l}
            </button>
          ))}
        </div>
      </section>

      {/* Posts Feed */}
      {filteredPosts.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm font-semibold text-slate-600">
          {t.boardEmpty}
        </div>
      ) : (
        <div className="space-y-4">
          {filteredPosts.map((post) => {
            const meta = typeBadge(post.type);
            const TypeIcon = meta.icon;
            const pillar = pillarMeta[post.pillar];
            const parsed = parseMediaUrl(post.mediaUrl, post.type);
            const imgFailed = !!failedImages[post.id];

            return (
              <article
                key={post.id}
                className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs"
              >
                <div className="p-4 sm:p-5">
                  {/* Meta Header */}
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
                      <span className={`inline-flex items-center gap-1 ${meta.cls}`}>
                        <TypeIcon className="h-4 w-4" />
                        {meta.label}
                      </span>
                      <span className="text-slate-300">·</span>
                      <span className="text-slate-600">{post.date[lang]}</span>
                      <span className="text-slate-300">·</span>
                      <span className="text-slate-700">{post.author[lang]}</span>
                    </div>
                    <span
                      className={`rounded-md border px-2.5 py-0.5 text-[11px] font-extrabold ${pillar.cls}`}
                    >
                      {pillar.label}
                    </span>
                  </div>

                  {/* Title & Body */}
                  <h2 className="font-athletic mt-2 text-lg font-extrabold text-[#0f2547] sm:text-xl">
                    {post.title[lang]}
                  </h2>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-700">
                    {post.body[lang]}
                  </p>

                  {/* PHOTO POST MEDIA */}
                  {post.type === 'photo' && (
                    <div className="mt-4">
                      {parsed.embedUrl && !imgFailed ? (
                        <button
                          type="button"
                          onClick={() =>
                            setLightbox({
                              url: parsed.embedUrl!,
                              title: post.title[lang],
                              caption: post.photoCaption?.[lang] || post.body[lang],
                            })
                          }
                          className="group relative block w-full overflow-hidden rounded-xl border border-slate-200 bg-slate-900 text-left"
                        >
                          <img
                            src={parsed.embedUrl}
                            alt={post.photoCaption?.[lang] || post.title[lang]}
                            loading="lazy"
                            onError={() =>
                              setFailedImages((prev) => ({ ...prev, [post.id]: true }))
                            }
                            className="max-h-[420px] w-full object-cover transition duration-300 group-hover:scale-[1.01]"
                          />
                          <span className="absolute right-3 bottom-3 inline-flex items-center gap-1.5 rounded-lg bg-[#0f2547]/90 px-3 py-1.5 text-xs font-bold text-white">
                            <Maximize2 className="h-3.5 w-3.5" />
                            {t.boardTapZoom}
                          </span>
                        </button>
                      ) : (
                        /* Graceful Offline / Placeholder Photo Graphic Card (Zero External Requests) */
                        <div className="overflow-hidden rounded-xl border-2 border-[#0f2547]/20 bg-gradient-to-br from-[#0f2547] via-[#17396b] to-[#1d4ed8] p-5 text-white">
                          <div className="flex flex-col items-center gap-4 text-center sm:flex-row sm:text-left">
                            <svg
                              viewBox="0 0 180 120"
                              className="h-24 w-36 shrink-0 rounded-lg border border-white/20 bg-[#09172e]"
                              aria-hidden="true"
                            >
                              <rect x="8" y="8" width="164" height="104" rx="4" fill="#f3d4a0" stroke="#0f2547" strokeWidth="2" />
                              <rect x="60" y="8" width="60" height="54" fill="#1d4ed8" fillOpacity="0.2" stroke="#0f2547" strokeWidth="2" />
                              <circle cx="90" cy="62" r="18" fill="none" stroke="#0f2547" strokeWidth="2" />
                              <circle cx="90" cy="22" r="5" fill="none" stroke="#d97706" strokeWidth="2.5" />
                              <circle cx="30" cy="95" r="8" fill="#dc2626" />
                              <circle cx="60" cy="95" r="8" fill="#facc15" />
                              <circle cx="90" cy="95" r="8" fill="#2563eb" />
                              <circle cx="120" cy="95" r="8" fill="#1e293b" />
                              <circle cx="150" cy="95" r="8" fill="#16a34a" />
                            </svg>
                            <div className="space-y-1.5">
                              <div className="font-athletic text-base font-extrabold text-amber-300">
                                {post.photoCaption?.[lang] || post.title[lang]}
                              </div>
                              <p className="text-xs leading-relaxed text-slate-200">
                                {t.boardPhotoFallback}
                              </p>
                              {parsed.openUrl && (
                                <a
                                  href={parsed.openUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1.5 rounded-lg bg-amber-500 px-3 py-1.5 text-xs font-extrabold text-slate-950"
                                >
                                  <ExternalLink className="h-3.5 w-3.5" />
                                  {t.boardOpenClip}
                                </a>
                              )}
                            </div>
                          </div>
                        </div>
                      )}
                      {post.photoCaption && parsed.embedUrl && !imgFailed && (
                        <p className="mt-2 text-xs font-medium text-slate-600">
                          {post.photoCaption[lang]}
                        </p>
                      )}
                    </div>
                  )}

                  {/* FILM POST MEDIA (Pair 10 iPad Teaching Clips) */}
                  {post.type === 'film' && (
                    <div className="mt-4 space-y-3">
                      {parsed.kind === 'drive-video' && parsed.embedUrl ? (
                        <div className="space-y-2">
                          <div className="relative aspect-video w-full overflow-hidden rounded-xl border border-slate-300 bg-slate-950">
                            <iframe
                              src={parsed.embedUrl}
                              title={post.title[lang]}
                              allow="autoplay; fullscreen"
                              allowFullScreen
                              className="h-full w-full border-0"
                            />
                          </div>
                          {parsed.openUrl && (
                            <div className="flex justify-end">
                              <a
                                href={parsed.openUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-extrabold text-[#0f2547] hover:bg-slate-50"
                              >
                                <ExternalLink className="h-4 w-4" />
                                {t.boardOpenClip}
                              </a>
                            </div>
                          )}
                        </div>
                      ) : parsed.kind === 'direct-video' && parsed.embedUrl ? (
                        <div className="space-y-2">
                          <div className="overflow-hidden rounded-xl border border-slate-300 bg-slate-950">
                            <video
                              controls
                              preload="metadata"
                              className="aspect-video w-full"
                              src={parsed.embedUrl}
                            />
                          </div>
                          {parsed.openUrl && (
                            <div className="flex justify-end">
                              <a
                                href={parsed.openUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-extrabold text-[#0f2547] hover:bg-slate-50"
                              >
                                <ExternalLink className="h-4 w-4" />
                                {t.boardOpenClip}
                              </a>
                            </div>
                          )}
                        </div>
                      ) : (
                        /* Graceful Inline 16:9 Film Study Breakdown Visual for Starter Clip */
                        <div className="overflow-hidden rounded-xl border-2 border-[#0f2547] bg-[#09172e] p-4 text-white">
                          <div className="grid gap-4 sm:grid-cols-12 sm:items-center">
                            <div className="sm:col-span-6">
                              <svg
                                viewBox="0 0 320 180"
                                className="h-auto w-full rounded-lg border border-white/15 bg-[#f3d4a0]"
                                aria-label="5-Man Sprint-Back & 2-3 Zone Film Breakdown"
                              >
                                <rect x="6" y="6" width="308" height="168" rx="4" fill="#f3d4a0" stroke="#0f2547" strokeWidth="2.5" />
                                <rect x="108" y="6" width="104" height="86" fill="#1d4ed8" fillOpacity="0.16" stroke="#0f2547" strokeWidth="2" />
                                <circle cx="160" cy="92" r="30" fill="none" stroke="#0f2547" strokeWidth="2" />
                                <circle cx="160" cy="24" r="6" fill="none" stroke="#d97706" strokeWidth="2.5" />
                                {/* Sprint-back arrows */}
                                <path d="M 110 155 L 125 112" stroke="#1d4ed8" strokeWidth="2.5" strokeDasharray="4 3" />
                                <path d="M 210 155 L 195 112" stroke="#1d4ed8" strokeWidth="2.5" strokeDasharray="4 3" />
                                {/* 5-man 2-3 zone unit */}
                                {[
                                  { x: 125, y: 105, n: '1' },
                                  { x: 195, y: 105, n: '2' },
                                  { x: 86, y: 58, n: '3' },
                                  { x: 234, y: 58, n: '4' },
                                  { x: 160, y: 54, n: '5' },
                                ].map((p) => (
                                  <g key={p.n} transform={`translate(${p.x}, ${p.y})`}>
                                    <circle r="11" fill="#0f2547" stroke="#facc15" strokeWidth="2" />
                                    <text textAnchor="middle" dy="3.5" fill="#ffffff" fontSize="10" fontWeight="800">
                                      {p.n}
                                    </text>
                                  </g>
                                ))}
                              </svg>
                            </div>
                            <div className="space-y-2 sm:col-span-6">
                              <span className="inline-flex items-center gap-1 rounded bg-amber-500 px-2 py-0.5 text-[11px] font-extrabold text-slate-950 uppercase">
                                <Clapperboard className="h-3.5 w-3.5" />
                                16:9 Drive / MP4 Ready
                              </span>
                              <p className="text-xs leading-relaxed text-slate-200">
                                {t.boardFilmFallback}
                              </p>
                            </div>
                          </div>
                        </div>
                      )}

                      {/* Required 5-Man Unit Film Study Note Callout */}
                      {post.filmStudyNote && (
                        <div className="rounded-xl border-2 border-amber-400 bg-amber-50 p-3.5">
                          <div className="text-xs font-extrabold tracking-wide text-amber-900 uppercase">
                            {t.boardFilmNoteTitle}
                          </div>
                          <p className="mt-1 text-sm font-semibold text-slate-900">
                            {post.filmStudyNote[lang]}
                          </p>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* FULL-SCREEN PHOTO LIGHTBOX MODAL */}
      {lightbox && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={lightbox.title}
          onClick={() => setLightbox(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/90 p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative max-h-[92vh] w-full max-w-4xl overflow-hidden rounded-2xl border border-white/20 bg-[#09172e] text-white shadow-2xl"
          >
            <div className="flex items-center justify-between gap-3 border-b border-white/15 px-4 py-3">
              <h3 className="font-athletic truncate text-sm font-extrabold sm:text-base">
                {lightbox.title}
              </h3>
              <button
                type="button"
                onClick={() => setLightbox(null)}
                aria-label={t.closeLabel}
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white/15 text-white hover:bg-white/25"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="flex max-h-[72vh] items-center justify-center bg-black p-2">
              <img
                src={lightbox.url}
                alt={lightbox.caption}
                className="max-h-[68vh] w-auto object-contain"
              />
            </div>
            {lightbox.caption && (
              <div className="border-t border-white/15 px-4 py-3 text-xs text-slate-200 sm:text-sm">
                {lightbox.caption}
              </div>
            )}
          </div>
        </div>
      )}

      {/* COACH-MODERATED "SHARE A PHOTO OR CLIP WITH COACH" MODAL */}
      {shareOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={t.shareModalTitle}
          onClick={() => setShareOpen(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-3 sm:p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-slate-200 bg-white shadow-2xl"
          >
            <div className="flex items-start justify-between gap-3 border-b border-slate-200 bg-[#0f2547] px-5 py-4 text-white">
              <div>
                <h2 className="font-athletic text-lg font-extrabold">{t.shareModalTitle}</h2>
                <p className="mt-0.5 text-xs text-slate-200">{t.shareModalSub}</p>
              </div>
              <button
                type="button"
                onClick={() => setShareOpen(false)}
                aria-label={t.closeLabel}
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white/15 text-white hover:bg-white/25"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-4 p-5">
              <div className="flex items-start gap-2 rounded-lg border border-blue-200 bg-blue-50 p-3 text-xs font-semibold text-[#0f2547]">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-blue-700" />
                <span>{t.ferpaBody}</span>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label htmlFor="shareType" className="block text-xs font-extrabold text-[#0f2547]">
                    {t.shareTypeLbl}
                  </label>
                  <select
                    id="shareType"
                    value={shareType}
                    onChange={(e) => setShareType(e.target.value as 'photo' | 'film')}
                    className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm font-semibold text-slate-900"
                  >
                    <option value="photo">{t.shareTypePhoto}</option>
                    <option value="film">{t.shareTypeFilm}</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="sharePillar" className="block text-xs font-extrabold text-[#0f2547]">
                    {t.sharePillarLbl}
                  </label>
                  <select
                    id="sharePillar"
                    value={sharePillar}
                    onChange={(e) => setSharePillar(e.target.value as BoardPillar)}
                    className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm font-semibold text-slate-900"
                  >
                    <option value="conditioning">{t.pillarConditioning}</option>
                    <option value="teamwork">{t.pillarTeamwork}</option>
                    <option value="attitude">{t.pillarAttitude}</option>
                    <option value="logistics">{t.pillarLogistics}</option>
                  </select>
                </div>
              </div>

              <div>
                <label htmlFor="shareUrl" className="block text-xs font-extrabold text-[#0f2547]">
                  {t.shareUrlLbl}
                </label>
                <input
                  id="shareUrl"
                  type="url"
                  value={shareUrl}
                  onChange={(e) => setShareUrl(e.target.value)}
                  placeholder={t.shareUrlPh}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="shareCaption" className="block text-xs font-extrabold text-[#0f2547]">
                  {t.shareCaptionLbl}
                </label>
                <textarea
                  id="shareCaption"
                  rows={3}
                  maxLength={240}
                  value={shareCaption}
                  onChange={(e) => setShareCaption(e.target.value)}
                  placeholder={t.shareCaptionPh}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
                />
              </div>

              <div className="flex flex-wrap gap-2 pt-1">
                <a
                  href={shareSmsHref}
                  className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-lg bg-emerald-600 px-4 py-2.5 text-xs font-extrabold text-white transition hover:bg-emerald-700"
                >
                  <MessageSquare className="h-4 w-4 shrink-0" />
                  {t.shareTextBtn}
                </a>
                <a
                  href={shareEmailHref}
                  className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-lg bg-[#0f2547] px-4 py-2.5 text-xs font-extrabold text-white transition hover:bg-blue-800"
                >
                  <Mail className="h-4 w-4 shrink-0" />
                  {t.shareEmailBtn}
                </a>
                <button
                  type="button"
                  onClick={handleCopyShare}
                  className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-bold text-slate-800 hover:bg-slate-50"
                >
                  {shareCopied ? <Check className="h-4 w-4 text-emerald-600" /> : <Copy className="h-4 w-4" />}
                  {shareCopied ? t.shareCopiedMsg : t.shareCopyBtn}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
