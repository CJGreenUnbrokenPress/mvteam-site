export type ConfirmedGradeKey = '6th' | '7th' | '8th';
export type ConfirmedGrade = ConfirmedGradeKey;
export type ResolvedGrade = ConfirmedGradeKey | 'unknown';

export interface GradeTeachers {
  math: string;
  ela: string;
  science: string;
  socialStudies: string;
}

export type GradeTeacherMap = GradeTeachers;
export type GradeTeacherDirectory = Record<ConfirmedGradeKey, GradeTeachers>;
export type CoreSubjectKey = keyof GradeTeachers;

export const CONFIRMED_GRADES: readonly ConfirmedGradeKey[] = ['6th', '7th', '8th'];

/**
 * Locked Monte Vista Grade-Level Core Teachers (2026–2027).
 * Non-empty defaults are protected against stale/empty localStorage values.
 * 7th Science & 8th Social Studies intentionally default to "" (clean blank write-in line)
 * unless a coach enters a teacher name in Quick-Edit.
 */
export const LOCKED_GRADE_TEACHERS: GradeTeacherDirectory = {
  '6th': {
    math: 'Mr. Nair',
    ela: 'Ms. Hamieh',
    science: 'Mr. Velarde',
    socialStudies: 'Mr. Velarde',
  },
  '7th': {
    math: 'Mr. Picchilla',
    ela: 'Ms. Bernstein',
    science: '',
    socialStudies: 'Ms. Bolea',
  },
  '8th': {
    math: 'Mr. Valdez',
    ela: 'Ms. Hoover',
    science: 'Mr. Green',
    socialStudies: '',
  },
};

// Backwards-compatible export alias
export const DEFAULT_GRADE_TEACHERS: GradeTeacherDirectory = LOCKED_GRADE_TEACHERS;

/**
 * Authoritative name-first confirmed grade map for all 21 committed Blue Devils members
 * (12 Official Roster + 5 Active Reserves + 4 Committed Team Managers / Ops Crew).
 * Includes both display and legacy sheet spellings (Kaiden/Kaden Williams, Troy Crum/Troy Krumm).
 */
export const STUDENT_CONFIRMED_GRADE_BY_NAME: Readonly<Record<string, ResolvedGrade>> = {
  // 8th Grade (11 students: 9 Roster + 1 Reserve + 1 Ops Manager)
  'abdiel mendoza': '8th',
  'angel frias': '8th',
  'bailey larson': '8th',
  'carlos ramirez': '8th',
  'dominic carrasco': '8th',
  'eddie hernandez': '8th',
  'iker dominguez': '8th',
  'irvin cruz bastidas': '8th',
  'kaden williams': '8th',
  'kaiden williams': '8th',
  'troy krumm': '8th',
  'troy crum': '8th',
  'uriel perez': '8th',

  // 7th Grade (4 students: 2 Roster + 2 Ops Managers)
  'ariel valdez cardenas': '7th',
  'dylan hernandez': '7th',
  'roman banda sosa': '7th',
  'victor castillo': '7th',

  // 6th Grade (5 students: 1 Roster + 3 Reserves + 1 Ops Manager)
  'darren nesbitt': '6th',
  'jorge barraza': '6th',
  'martin barraza': '6th',
  'michael lowry': '6th',
  'richard yazzi': '6th',

  // Dual-listed / unconfirmed grade -> generic blank lines until coach assigns
  'martin tony zepeda': 'unknown',
};

export interface EligibilityScheduleRow {
  num: number;
  id: 'math' | 'ela' | 'science' | 'socialStudies' | 'dayA' | 'dayB';
  subjectEn: string;
  subjectEs: string;
  teacher: string; // Empty string renders a crisp blank write-in line (__________________)
  isSpecial: boolean;
}

export interface EligibilityCoachOverrides {
  teachers: GradeTeacherDirectory;
  /** Optional per-student grade override keyed by cardCode or normalized student name */
  studentGradeOverrides: Record<string, ResolvedGrade>;
}

/**
 * Bumped v3 storage key so any stale v1/v2 cached empty teacher overrides are ignored automatically.
 */
export const ELIGIBILITY_OVERRIDES_STORAGE_KEY = 'mv_grade_teachers_v3_2026_12_17';

const LEGACY_ELIGIBILITY_STORAGE_KEYS: readonly string[] = [
  'mv_eligibility_teacher_overrides_v1',
  'mv_eligibility_teacher_overrides_v2',
  'mv_grade_teachers_v1',
  'mv_grade_teachers_v2',
];

export function normalizeStudentNameKey(name?: string | null): string {
  return String(name || '')
    .trim()
    .toLowerCase()
    .replace(/\s+/g, ' ');
}

export function cloneDefaultGradeTeachers(): GradeTeacherDirectory {
  return {
    '6th': { ...LOCKED_GRADE_TEACHERS['6th'] },
    '7th': { ...LOCKED_GRADE_TEACHERS['7th'] },
    '8th': { ...LOCKED_GRADE_TEACHERS['8th'] },
  };
}

export function createDefaultEligibilityOverrides(): EligibilityCoachOverrides {
  return {
    teachers: cloneDefaultGradeTeachers(),
    studentGradeOverrides: {},
  };
}

/**
 * Defensively merges partial or stored teacher overrides against LOCKED_GRADE_TEACHERS.
 * Non-empty locked defaults (Mr. Nair, Ms. Hamieh, Mr. Velarde, Mr. Picchilla,
 * Ms. Bernstein, Ms. Bolea, Mr. Valdez, Ms. Hoover, Mr. Green) can NEVER be erased
 * by "" or undefined from stale cache; they are only replaced when a non-empty name is provided.
 * Subjects whose locked default is "" (7th Science, 8th Social Studies) stay "" unless filled in.
 */
export function mergeTeachersWithLockedDefaults(
  incoming?: Partial<Record<ConfirmedGradeKey, Partial<GradeTeachers>>> | null
): GradeTeacherDirectory {
  const merged = cloneDefaultGradeTeachers();
  if (!incoming || typeof incoming !== 'object') {
    return merged;
  }

  for (const grade of CONFIRMED_GRADES) {
    const src = incoming[grade];
    if (!src || typeof src !== 'object') continue;

    const locked = LOCKED_GRADE_TEACHERS[grade];
    const resolveField = (field: CoreSubjectKey): string => {
      const raw = src[field];
      const trimmed = typeof raw === 'string' ? raw.trim() : '';
      if (trimmed.length > 0) return trimmed;
      return locked[field];
    };

    merged[grade] = {
      math: resolveField('math'),
      ela: resolveField('ela'),
      science: resolveField('science'),
      socialStudies: resolveField('socialStudies'),
    };
  }

  return merged;
}

/**
 * Resolves a raw roster grade string into a single confirmed grade ("6th", "7th", "8th")
 * or "unknown" for any dual-listed, ambiguous, or unconfirmed value (e.g. "7th/6th",
 * "7th or 6th Grade", "TBD", "Unknown", "").
 */
export function resolveConfirmedGrade(rawGrade?: string | null): ResolvedGrade {
  const cleaned = String(rawGrade || '')
    .trim()
    .toLowerCase()
    .replace(/\s+/g, ' ');

  if (!cleaned) return 'unknown';

  // Immediately treat dual-grade or ambiguous strings as unknown
  if (
    cleaned.includes('/') ||
    cleaned.includes(' or ') ||
    cleaned.includes('tbd') ||
    cleaned.includes('unknown') ||
    cleaned.includes('?')
  ) {
    return 'unknown';
  }

  if (
    cleaned === '6' ||
    cleaned === '6th' ||
    cleaned === '6th grade' ||
    cleaned === '6.°' ||
    cleaned === '6°' ||
    cleaned.startsWith('6th ')
  ) {
    return '6th';
  }
  if (
    cleaned === '7' ||
    cleaned === '7th' ||
    cleaned === '7th grade' ||
    cleaned === '7.°' ||
    cleaned === '7°' ||
    cleaned.startsWith('7th ')
  ) {
    return '7th';
  }
  if (
    cleaned === '8' ||
    cleaned === '8th' ||
    cleaned === '8th grade' ||
    cleaned === '8.°' ||
    cleaned === '8°' ||
    cleaned.startsWith('8th ')
  ) {
    return '8th';
  }

  return 'unknown';
}

/**
 * Name-first authoritative student grade resolver:
 * 1. Explicit coach override (by normalized student name OR cardCode)
 * 2. Exact match in STUDENT_CONFIRMED_GRADE_BY_NAME (all 21 students + spelling variants)
 * 3. Fallback fuzzy parser on rawGrade (rejecting dual/ambiguous strings)
 */
export function resolveStudentGrade(
  studentName?: string | null,
  rawGrade?: string | null,
  manualOverrides?: Record<string, ResolvedGrade> | null,
  cardCode?: string | null
): ResolvedGrade {
  const normName = normalizeStudentNameKey(studentName);

  if (manualOverrides) {
    if (normName) {
      const byName = manualOverrides[normName];
      if (byName === '6th' || byName === '7th' || byName === '8th' || byName === 'unknown') {
        return byName;
      }
    }
    if (cardCode) {
      const byCode = manualOverrides[cardCode];
      if (byCode === '6th' || byCode === '7th' || byCode === '8th' || byCode === 'unknown') {
        return byCode;
      }
    }
  }

  if (normName && Object.prototype.hasOwnProperty.call(STUDENT_CONFIRMED_GRADE_BY_NAME, normName)) {
    return STUDENT_CONFIRMED_GRADE_BY_NAME[normName];
  }

  return resolveConfirmedGrade(rawGrade);
}

/**
 * Resolves the baseline (un-overridden) grade for a student using name-first lookup
 * followed by raw grade string fallback.
 */
export function resolveStudentBaselineGrade(
  studentName?: string | null,
  rawGrade?: string | null
): ResolvedGrade {
  return resolveStudentGrade(studentName, rawGrade, null, null);
}

// Backwards-compatible helper signature
export function resolveStudentEffectiveGrade(
  rawGrade: string | undefined | null,
  cardCode: string,
  overrides: Record<string, ResolvedGrade>,
  studentName?: string | null
): ResolvedGrade {
  return resolveStudentGrade(studentName, rawGrade, overrides, cardCode);
}

/**
 * Builds the EXACT 6-row weekly eligibility schedule (ZERO Homeroom, ZERO Period 1-6):
 * 1. Math
 * 2. ELA / English
 * 3. Science
 * 4. Social Studies
 * 5. Day A Special
 * 6. Day B Special
 */
export function buildSixRowSchedule(
  resolvedGrade: ResolvedGrade,
  teachers?: Partial<Record<ConfirmedGradeKey, Partial<GradeTeachers>>> | null
): EligibilityScheduleRow[] {
  const safeTeachers = mergeTeachersWithLockedDefaults(teachers);
  const gradeMap: GradeTeachers | null =
    resolvedGrade === 'unknown' ? null : safeTeachers[resolvedGrade];

  const clean = (val?: string) => (val ? val.trim() : '');

  return [
    {
      num: 1,
      id: 'math',
      subjectEn: 'Math',
      subjectEs: 'Matemáticas',
      teacher: gradeMap ? clean(gradeMap.math) : '',
      isSpecial: false,
    },
    {
      num: 2,
      id: 'ela',
      subjectEn: 'ELA / English',
      subjectEs: 'ELA / Inglés',
      teacher: gradeMap ? clean(gradeMap.ela) : '',
      isSpecial: false,
    },
    {
      num: 3,
      id: 'science',
      subjectEn: 'Science',
      subjectEs: 'Ciencias',
      teacher: gradeMap ? clean(gradeMap.science) : '',
      isSpecial: false,
    },
    {
      num: 4,
      id: 'socialStudies',
      subjectEn: 'Social Studies',
      subjectEs: 'Estudios Sociales',
      teacher: gradeMap ? clean(gradeMap.socialStudies) : '',
      isSpecial: false,
    },
    {
      num: 5,
      id: 'dayA',
      subjectEn: 'Day A Special',
      subjectEs: 'Especial Día A',
      teacher: '',
      isSpecial: true,
    },
    {
      num: 6,
      id: 'dayB',
      subjectEn: 'Day B Special',
      subjectEs: 'Especial Día B',
      teacher: '',
      isSpecial: true,
    },
  ];
}

export interface EligibilityStudentInput {
  displayName?: string | null;
  name?: string | null;
  grade?: string | null;
  cardCode?: string | null;
}

/**
 * Unified single source of truth used by BOTH on-screen previews and ALL print outputs.
 * Always resolves grade name-first and returns the exact 6-row schedule with defensively
 * merged locked defaults.
 */
export function getStudentEligibilityRows(
  student: EligibilityStudentInput | null | undefined,
  teachersOverride?: Partial<Record<ConfirmedGradeKey, Partial<GradeTeachers>>> | null,
  manualGradeOverrides?: Record<string, ResolvedGrade> | null
): { resolvedGrade: ResolvedGrade; rows: EligibilityScheduleRow[] } {
  if (!student) {
    return {
      resolvedGrade: 'unknown',
      rows: buildSixRowSchedule('unknown', teachersOverride),
    };
  }
  const studentName = student.displayName || student.name || '';
  const resolvedGrade = resolveStudentGrade(
    studentName,
    student.grade,
    manualGradeOverrides,
    student.cardCode
  );
  return {
    resolvedGrade,
    rows: buildSixRowSchedule(resolvedGrade, teachersOverride),
  };
}

export function loadEligibilityCoachOverrides(): EligibilityCoachOverrides {
  const defaults = createDefaultEligibilityOverrides();
  try {
    if (typeof window === 'undefined' || !window.localStorage) return defaults;

    // Proactively remove older v1/v2 cache keys so stale empty values never linger
    for (const legacyKey of LEGACY_ELIGIBILITY_STORAGE_KEYS) {
      if (window.localStorage.getItem(legacyKey) !== null) {
        window.localStorage.removeItem(legacyKey);
      }
    }

    const raw = window.localStorage.getItem(ELIGIBILITY_OVERRIDES_STORAGE_KEY);
    if (!raw) return defaults;
    const parsed = JSON.parse(raw) as Partial<EligibilityCoachOverrides> | null;
    if (!parsed || typeof parsed !== 'object') return defaults;

    const mergedTeachers = mergeTeachersWithLockedDefaults(parsed.teachers);

    const cleanStudentGrades: Record<string, ResolvedGrade> = {};
    if (parsed.studentGradeOverrides && typeof parsed.studentGradeOverrides === 'object') {
      for (const [key, val] of Object.entries(parsed.studentGradeOverrides)) {
        if (val === '6th' || val === '7th' || val === '8th' || val === 'unknown') {
          cleanStudentGrades[key] = val;
        }
      }
    }

    return {
      teachers: mergedTeachers,
      studentGradeOverrides: cleanStudentGrades,
    };
  } catch {
    return defaults;
  }
}

export function saveEligibilityCoachOverrides(overrides: EligibilityCoachOverrides): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    const sanitized: EligibilityCoachOverrides = {
      teachers: mergeTeachersWithLockedDefaults(overrides.teachers),
      studentGradeOverrides: overrides.studentGradeOverrides,
    };
    window.localStorage.setItem(ELIGIBILITY_OVERRIDES_STORAGE_KEY, JSON.stringify(sanitized));
  } catch {
    // Ignore restricted iframe storage environments
  }
}

export function hasCustomEligibilityOverrides(overrides: EligibilityCoachOverrides): boolean {
  if (Object.keys(overrides.studentGradeOverrides).length > 0) return true;
  const effective = mergeTeachersWithLockedDefaults(overrides.teachers);
  for (const grade of CONFIRMED_GRADES) {
    const cur = effective[grade];
    const def = LOCKED_GRADE_TEACHERS[grade];
    if (
      cur.math.trim() !== def.math ||
      cur.ela.trim() !== def.ela ||
      cur.science.trim() !== def.science ||
      cur.socialStudies.trim() !== def.socialStudies
    ) {
      return true;
    }
  }
  return false;
}
