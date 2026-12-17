import React, { useEffect, useState } from 'react';
import { ArrowRight, Clock } from 'lucide-react';
import { ParentLang } from '../data/programData';
import { buildCoachGreenEmailOptions, buildMailtoHref } from '../utils/emailLauncher';

// Active through Friday, Dec 18, 2026 at 2:00 PM Phoenix MST (UTC-07:00), then auto-reverts to normal site
export const INTRO_EXPIRES_AT_MS = new Date('2026-12-18T14:00:00-07:00').getTime();

export type SplashViewMode = 'both' | 'en' | 'es';

export function isRosterUpdateSplashActive(nowMs: number = Date.now()): boolean {
  return nowMs < INTRO_EXPIRES_AT_MS;
}

/**
 * Actively purges any previously saved localStorage / sessionStorage dismissal flags
 * referencing intro, splash, or announcement so every fresh visit or page reload during
 * the 24-hour window unconditionally opens on the Roster Update Splash Page first.
 */
export function clearStaleSplashStorageKeys(): void {
  const matcher = /intro|splash|announcement/i;
  const storages: Array<Storage | undefined> = [];
  try {
    storages.push(window.localStorage);
  } catch {
    // Ignore restricted localStorage
  }
  try {
    storages.push(window.sessionStorage);
  } catch {
    // Ignore restricted sessionStorage
  }

  for (const store of storages) {
    if (!store) continue;
    try {
      const keysToDelete: string[] = [];
      for (let i = 0; i < store.length; i += 1) {
        const key = store.key(i);
        if (key && matcher.test(key)) {
          keysToDelete.push(key);
        }
      }
      for (const key of keysToDelete) {
        store.removeItem(key);
      }
    } catch {
      // Ignore storage access errors inside sandboxed iframes
    }
  }
}

export function formatRemainingCountdown(remainingMs: number): string {
  const clamped = Math.max(0, remainingMs);
  const totalMinutes = Math.ceil(clamped / 60000);
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  return `${String(hours).padStart(2, '0')}h ${String(minutes).padStart(2, '0')}m`;
}

interface RosterUpdateSplashProps {
  onEnterHub: (preferredLang?: ParentLang) => void;
  onSkipToRoster: (preferredLang?: ParentLang) => void;
  onAutoExpire: () => void;
}

const PRIMARY_HERO_SRC = '/roster-update-intro.jpg';
const FALLBACK_HERO_SRC = '/assets/aistudio/Gemini_Generated_Image_6fe81193b327fcd1_cff8c9a2.jpeg';

export const RosterUpdateSplash: React.FC<RosterUpdateSplashProps> = ({
  onEnterHub,
  onSkipToRoster,
  onAutoExpire,
}) => {
  const [viewMode, setViewMode] = useState<SplashViewMode>('both');
  const [nowMs, setNowMs] = useState<number>(() => Date.now());
  const [heroSrc, setHeroSrc] = useState<string>(PRIMARY_HERO_SRC);
  const [heroImgFailed, setHeroImgFailed] = useState<boolean>(false);

  // Check expiration every 30 seconds and auto-unmount once the 24-hour window ends
  useEffect(() => {
    const checkExpiration = () => {
      const current = Date.now();
      setNowMs(current);
      if (current >= INTRO_EXPIRES_AT_MS) {
        onAutoExpire();
      }
    };

    checkExpiration();
    const intervalId = window.setInterval(checkExpiration, 30000);
    return () => window.clearInterval(intervalId);
  }, [onAutoExpire]);

  // Ensure visitors always start cleanly at the top of the announcement
  useEffect(() => {
    try {
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    } catch {
      window.scrollTo(0, 0);
    }
  }, []);

  if (nowMs >= INTRO_EXPIRES_AT_MS) {
    return null;
  }

  const remainingLabel = formatRemainingCountdown(INTRO_EXPIRES_AT_MS - nowMs);
  const preferredLang: ParentLang | undefined =
    viewMode === 'es' ? 'es' : viewMode === 'en' ? 'en' : undefined;

  const handleEnterSite = () => {
    onEnterHub(preferredLang);
  };

  const handleSkipRoster = () => {
    onSkipToRoster(preferredLang);
  };

  const handleHeroError = () => {
    if (heroSrc === PRIMARY_HERO_SRC) {
      setHeroSrc(FALLBACK_HERO_SRC);
    } else {
      setHeroImgFailed(true);
    }
  };

  const showEnglish = viewMode === 'both' || viewMode === 'en';
  const showSpanish = viewMode === 'both' || viewMode === 'es';

  return (
    <div
      role="main"
      aria-label="Monte Vista Boys Basketball Official Roster Update"
      className="print:hidden no-print min-h-screen w-full bg-gradient-to-b from-[#0F172A] via-[#132347] to-[#0F172A] text-slate-900"
    >
      {/* COMPACT TOP BAR — LIVE COUNTDOWN, LANGUAGE VIEW CONTROLS & SKIP LINK */}
      <div className="sm:sticky sm:top-0 z-20 bg-[#0F172A]/95 backdrop-blur-sm border-b border-white/15">
        <div className="max-w-4xl mx-auto px-3 sm:px-6 py-2.5 flex flex-col gap-2">
          {/* Row 1: Subtle Live Countdown Metadata + Skip Link */}
          <div className="flex items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-1.5 text-amber-300 font-semibold min-w-0">
              <Clock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span className="truncate tabular-nums">
                Official Roster Notice · Auto-reverts to regular site in {remainingLabel}
              </span>
            </div>
            <button
              type="button"
              onClick={handleSkipRoster}
              className="inline-flex items-center gap-1 text-white hover:text-amber-300 font-bold text-xs whitespace-nowrap shrink-0 underline underline-offset-4 decoration-amber-400/70 transition-colors cursor-pointer min-h-[36px] px-1"
            >
              <span>Skip to Active Roster →</span>
            </button>
          </div>

          {/* Row 2: Segmented Language View Controls */}
          <div
            role="tablist"
            aria-label="Announcement language display"
            className="flex flex-wrap items-center gap-1 p-1 rounded-xl bg-white/10 w-full sm:w-fit"
          >
            {(
              [
                { id: 'both' as const, label: 'English & Español (Full Notice)' },
                { id: 'en' as const, label: 'English Only' },
                { id: 'es' as const, label: 'Solo Español' },
              ]
            ).map((opt) => {
              const active = viewMode === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setViewMode(opt.id)}
                  className={`flex-1 sm:flex-initial min-h-[40px] px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#F59E0B] text-[#0F172A] shadow-xs'
                      : 'text-blue-100 hover:text-white hover:bg-white/10'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* EDITORIAL LETTER CONTAINER */}
      <div className="max-w-4xl mx-auto px-3 sm:px-6 py-5 sm:py-8 pb-14">
        <article className="rounded-2xl bg-white border-2 border-[#F59E0B]/75 shadow-2xl overflow-hidden">
          {/* HERO IMAGE BANNER */}
          <div className="relative bg-gradient-to-br from-[#0F172A] via-[#1E3A8A] to-[#0F172A] border-b-4 border-[#F59E0B]">
            {!heroImgFailed ? (
              <img
                src={heroSrc}
                alt="Monte Vista Blue Devils basketball, folded navy and gold jersey, and open spiral notebook with math worksheet on the sunlit gymnasium floor"
                referrerPolicy="no-referrer"
                onError={handleHeroError}
                className="w-full h-56 sm:h-80 md:h-[380px] object-cover object-center block"
              />
            ) : (
              <div className="w-full h-56 sm:h-72 flex flex-col items-center justify-center px-6 text-center text-white">
                <p className="font-athletic text-2xl sm:text-3xl font-black tracking-tight">
                  Monte Vista Blue Devils Boys Basketball
                </p>
                <p className="text-sm text-amber-300 font-semibold mt-2">
                  Character · Accountability · Academics First
                </p>
              </div>
            )}
          </div>

          {/* QUIET INSTITUTIONAL METADATA LINE */}
          <div className="px-5 sm:px-10 pt-5 pb-3 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600 font-medium">
            <span>Monte Vista Blue Devils Boys Basketball · Room C105 · Creighton School District</span>
            <span className="tabular-nums text-slate-500">Thursday, December 17, 2026</span>
          </div>

          {/* EDITORIAL BODY PROSE */}
          <div className="px-5 sm:px-10 py-6 sm:py-9">
            <div className="max-w-[68ch] mx-auto space-y-10">
              {/* ==================== ENGLISH SECTION ==================== */}
              {showEnglish && (
                <section
                  aria-labelledby="intro-heading-en"
                  className="space-y-5 text-[15.5px] sm:text-base leading-[1.75] text-slate-800"
                >
                  <h1
                    id="intro-heading-en"
                    className="font-athletic text-xl sm:text-2xl font-black text-[#0F172A] leading-snug tracking-tight"
                    style={{ textWrap: 'balance' }}
                  >
                    🏀 MONTE VISTA BOYS BASKETBALL — ROSTER UPDATE AS OF TODAY (THU, DEC 17) 🏀
                  </h1>

                  <p className="font-semibold text-[#0F172A]">Hello Monte Vista Families,</p>

                  <p>
                    As of today, Thursday, December 17, our Boys Basketball roster has been officially updated following several changes, as a number of students have either become academically ineligible due to a lack of classroom effort or have chosen to quit the team.
                  </p>

                  <p>
                    At Monte Vista, representing our school in athletics is a privilege that must be earned—never a given. Our first job is always to help our boys grow into responsible young men and strong students. When a student fails to put in the minimum academic effort required to stay eligible, or chooses to walk away from a commitment, stepping away from basketball to focus full-time on their academic habits and personal growth is genuinely in their best long-term interest.
                  </p>

                  <p>
                    Every single student who showed up, respected their teachers, and put forth honest effort in the classroom remained eligible and kept their spot as of today. No player left this team through any fault other than their own choices.
                  </p>

                  <p>
                    If your son is no longer on the active roster as of today, I encourage you to sit down and talk with him tonight—and hold him to starting his explanation with these exact words:
                  </p>

                  {/* HIGH-CONTRAST CALLOUT QUOTE BOX (ENGLISH) */}
                  <blockquote className="my-6 rounded-xl bg-[#0F172A] border-2 border-[#F59E0B] px-5 sm:px-7 py-5 text-center shadow-sm">
                    <p className="font-athletic text-lg sm:text-2xl font-black text-[#F59E0B] leading-snug tracking-tight">
                      &quot;I am not on the team because I...&quot;
                    </p>
                  </blockquote>

                  <p>
                    Learning to own our choices without excuses or blaming others is one of the most valuable life lessons middle school can teach.
                  </p>

                  <p>
                    Looking ahead, there is no hiding the truth: losing this many players means we will be a far less athletically talented team on paper than the squad we started with. And you know what? I could not be more excited to coach the boys we have going forward! The 13 young men on our unified active squad earned the right to wear a Blue Devils jersey by taking care of business in the classroom and honoring their commitment. We are going to coach them hard, compete with heart, and play the very best basketball we can with the eligible, committed kids in our gym.
                  </p>

                  <p>
                    You can view our updated active roster as of today, along with our schedule and team updates, at:{' '}
                    <button
                      type="button"
                      onClick={handleEnterSite}
                      className="font-bold text-[#1E3A8A] underline underline-offset-2 hover:text-[#0F172A] cursor-pointer"
                    >
                      https://mvteam.win
                    </button>
                  </p>

                  <p>
                    Thank you for partnering with us to put character, accountability, and academics first!
                  </p>

                  <p className="pt-1 font-bold text-[#0F172A]">
                    — Coach Green (Room C105 ·{' '}
                    <a
                      href={buildMailtoHref(buildCoachGreenEmailOptions('en'))}
                      target="_top"
                      className="text-[#1E3A8A] underline underline-offset-2 hover:text-[#0F172A]"
                    >
                      cjgreen@creightonschools.org
                    </a>
                    )
                  </p>

                  {viewMode === 'en' && (
                    <div className="pt-2">
                      <button
                        type="button"
                        onClick={handleEnterSite}
                        className="inline-flex items-center gap-1.5 text-sm font-bold text-[#1E3A8A] hover:text-[#0F172A] underline underline-offset-4 decoration-[#F59E0B] cursor-pointer"
                      >
                        <span>Continue to Team Hub &amp; Active Roster →</span>
                      </button>
                    </div>
                  )}
                </section>
              )}

              {/* ==================== CLEAN DIVIDER ==================== */}
              {viewMode === 'both' && (
                <div className="relative py-2" aria-hidden="true">
                  <div className="border-t-2 border-slate-200" />
                  <div className="absolute inset-0 flex items-center justify-center">
                    <span className="bg-white px-4 text-xs font-extrabold tracking-wider uppercase text-[#1E3A8A]">
                      Español · Aviso Oficial
                    </span>
                  </div>
                </div>
              )}

              {/* ==================== SPANISH SECTION ==================== */}
              {showSpanish && (
                <section
                  lang="es"
                  aria-labelledby="intro-heading-es"
                  className="space-y-5 text-[15.5px] sm:text-base leading-[1.75] text-slate-800"
                >
                  <h2
                    id="intro-heading-es"
                    className="font-athletic text-xl sm:text-2xl font-black text-[#0F172A] leading-snug tracking-tight"
                    style={{ textWrap: 'balance' }}
                  >
                    🏀 BALONCESTO VARONIL DE MONTE VISTA — ACTUALIZACIÓN DEL EQUIPO AL DÍA DE HOY (JUEVES 17 DE DIC.) 🏀
                  </h2>

                  <p className="font-semibold text-[#0F172A]">Hola familias de Monte Vista,</p>

                  <p>
                    A partir del día de hoy, jueves 17 de diciembre, nuestra lista oficial del equipo varonil de baloncesto ha sido actualizada debido a varios cambios importantes, ya que varios estudiantes perdieron su elegibilidad académica por falta de esfuerzo en sus clases o decidieron salirse del equipo por cuenta propia.
                  </p>

                  <p>
                    En Monte Vista, representar a nuestra escuela en los deportes es un privilegio que se debe ganar con trabajo diario. Nuestra prioridad siempre es formar jóvenes responsables y buenos estudiantes. Cuando un alumno no cumple con el esfuerzo mínimo en el salón de clases o decide abandonar su compromiso, lo mejor para su futuro y crecimiento a largo plazo es enfocarse por completo en sus estudios y hábitos académicos.
                  </p>

                  <p>
                    Todos los estudiantes que asistieron, respetaron a sus maestros e hicieron un esfuerzo honesto en sus clases mantuvieron su elegibilidad y su lugar al día de hoy. Ningún estudiante quedó fuera por culpa de alguien más, sino únicamente por sus propias decisiones.
                  </p>

                  <p>
                    Si al día de hoy su hijo ya no forma parte del equipo activo, le invito a platicar con él en casa esta noche y pedirle que comience su explicación con estas palabras exactas:
                  </p>

                  {/* HIGH-CONTRAST CALLOUT QUOTE BOX (SPANISH) */}
                  <blockquote className="my-6 rounded-xl bg-[#0F172A] border-2 border-[#F59E0B] px-5 sm:px-7 py-5 text-center shadow-sm">
                    <p className="font-athletic text-lg sm:text-2xl font-black text-[#F59E0B] leading-snug tracking-tight">
                      &quot;Ya no estoy en el equipo porque yo...&quot;
                    </p>
                  </blockquote>

                  <p>
                    Aprender a asumir la responsabilidad de nuestras propias acciones, sin excusas ni culpar a los demás, es una de las lecciones más valiosas para su vida.
                  </p>

                  <p>
                    Mirando hacia adelante, hablaremos con total honestidad: tendremos un equipo con mucho menos talento atlético del que teníamos al principio. Sin embargo, ¡estoy sumamente emocionado de dirigir a los jóvenes que siguen con nosotros! Los 13 jugadores que integran nuestro equipo activo se ganaron su lugar cumpliendo en el salón de clases y honrando su palabra. Vamos a jugar con todo el corazón y a dar nuestro máximo esfuerzo en cada partido con los muchachos comprometidos y elegibles que tenemos.
                  </p>

                  <p>
                    Pueden consultar nuestra lista actualizada al día de hoy y el calendario en:{' '}
                    <button
                      type="button"
                      onClick={handleEnterSite}
                      className="font-bold text-[#1E3A8A] underline underline-offset-2 hover:text-[#0F172A] cursor-pointer"
                    >
                      https://mvteam.win
                    </button>
                  </p>

                  <p>
                    ¡Muchas gracias por apoyarnos para poner el carácter, la responsabilidad y los estudios en primer lugar!
                  </p>

                  <p className="pt-1 font-bold text-[#0F172A]">
                    — Mr. Green (Salón C105 ·{' '}
                    <a
                      href={buildMailtoHref(buildCoachGreenEmailOptions('es'))}
                      target="_top"
                      className="text-[#1E3A8A] underline underline-offset-2 hover:text-[#0F172A]"
                    >
                      cjgreen@creightonschools.org
                    </a>
                    )
                  </p>

                  {viewMode === 'es' && (
                    <div className="pt-2">
                      <button
                        type="button"
                        onClick={handleEnterSite}
                        className="inline-flex items-center gap-1.5 text-sm font-bold text-[#1E3A8A] hover:text-[#0F172A] underline underline-offset-4 decoration-[#F59E0B] cursor-pointer"
                      >
                        <span>Continuar al Sitio del Equipo →</span>
                      </button>
                    </div>
                  )}
                </section>
              )}
            </div>
          </div>

          {/* PRIMARY CALL-TO-ACTION FOOTER */}
          <div className="px-5 sm:px-10 py-6 sm:py-7 bg-slate-50 border-t border-slate-200 flex flex-col items-center gap-3 text-center">
            <button
              type="button"
              onClick={handleEnterSite}
              className="w-full max-w-2xl min-h-[56px] px-5 sm:px-7 py-3.5 rounded-xl bg-[#1E3A8A] hover:bg-[#0F172A] text-white border-2 border-[#F59E0B] font-extrabold text-sm sm:text-base shadow-md transition-colors cursor-pointer inline-flex items-center justify-center gap-2 leading-snug"
            >
              <span>
                🏀 Enter mvteam.win — View Updated 13-Player Active Roster &amp; Schedule / Ver Lista Actualizada y Calendario →
              </span>
            </button>

            <button
              type="button"
              onClick={handleSkipRoster}
              className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-slate-600 hover:text-[#1E3A8A] transition-colors cursor-pointer py-1"
            >
              <span>
                {viewMode === 'es'
                  ? 'Continuar al Sitio del Equipo →'
                  : 'Continue to Team Hub & Active Roster'}
              </span>
              {viewMode !== 'es' && (
                <ArrowRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              )}
            </button>
          </div>
        </article>
      </div>
    </div>
  );
};
