export type ConfirmedGrade = '6th' | '7th' | '8th';
export type ResolvedGrade = ConfirmedGrade | 'unknown';

export interface GradeTeacherMap {
  math: string;
  ela: string;
  science: string;
  socialStudies: string;
}

export type GradeTeacherDirectory = Record<ConfirmedGrade, GradeTeacherMap>;

export const DEFAULT_GRADE_TEACHERS: GradeTeacherDirectory = {
  '6th': {
    math: 'Mr. Nair',
    ela: 'Ms. Hamieh',
    science: 'Mr. Velarde',
    socialStudies: 'Mr. Velarde',
  },
  '7th': {
    math: 'Mr. Picchilla',
    ela: 'Ms. Bernstein',
    science: '', // Generic blank line unless coach enters a name in Quick-Edit
    socialStudies: 'Ms. Bolea',
  },
  '8th': {
    math: 'Mr. Valdez',
    ela: 'Ms. Hoover',
    science: 'Mr. Green',
    socialStudies: '', // Generic blank line unless coach enters a name in Quick-Edit
  },
};

export const CONFIRMED_GRADES: readonly ConfirmedGrade[] = ['6th', '7th', '8th'];

export type CoreSubjectKey = keyof GradeTeacherMap;

export interface EligibilityScheduleRow {
  num: number;
  id: 'math' | 'ela' | 'science' | 'socialStudies' | 'dayA' | 'dayB';
  subjectEn: string;
  subjectEs: string;
  teacher: string; // Empty string renders a crisp blank write-in line
  isSpecial: boolean;
}

export interface EligibilityCoachOverrides {
  teachers: GradeTeacherDirectory;
  /** Optional per-student grade override keyed by cardCode -> '6th' | '7th' | '8th' | 'unknown' */
  studentGradeOverrides: Record<string, ResolvedGrade>;
}

export const ELIGIBILITY_OVERRIDES_STORAGE_KEY = 'mv_eligibility_teacher_overrides_v1';

export function cloneDefaultGradeTeachers(): GradeTeacherDirectory {
  return {
    '6th': { ...DEFAULT_GRADE_TEACHERS['6th'] },
    '7th': { ...DEFAULT_GRADE_TEACHERS['7th'] },
    '8th': { ...DEFAULT_GRADE_TEACHERS['8th'] },
  };
}

export function createDefaultEligibilityOverrides(): EligibilityCoachOverrides {
  return {
    teachers: cloneDefaultGradeTeachers(),
    studentGradeOverrides: {},
  };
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

  if (cleaned === '6' || cleaned === '6th' || cleaned === '6th grade' || cleaned === '6.°') {
    return '6th';
  }
  if (cleaned === '7' || cleaned === '7th' || cleaned === '7th grade' || cleaned === '7.°') {
    return '7th';
  }
  if (cleaned === '8' || cleaned === '8th' || cleaned === '8th grade' || cleaned === '8.°') {
    return '8th';
  }

  return 'unknown';
}

export function resolveStudentEffectiveGrade(
  rawGrade: string | undefined | null,
  cardCode: string,
  overrides: Record<string, ResolvedGrade>
): ResolvedGrade {
  const override = overrides[cardCode];
  if (override === '6th' || override === '7th' || override === '8th' || override === 'unknown') {
    return override;
  }
  return resolveConfirmedGrade(rawGrade);
}

/**
 * Builds the EXACT 6-row weekly eligibility schedule (NO Homeroom row):
 * 1. Math
 * 2. ELA / English
 * 3. Science
 * 4. Social Studies
 * 5. Day A Special
 * 6. Day B Special
 */
export function buildSixRowSchedule(
  resolvedGrade: ResolvedGrade,
  teachers: GradeTeacherDirectory
): EligibilityScheduleRow[] {
  const gradeMap: GradeTeacherMap | null =
    resolvedGrade === 'unknown' ? null : teachers[resolvedGrade];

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

export function loadEligibilityCoachOverrides(): EligibilityCoachOverrides {
  const defaults = createDefaultEligibilityOverrides();
  try {
    if (typeof window === 'undefined' || !window.localStorage) return defaults;
    const raw = window.localStorage.getItem(ELIGIBILITY_OVERRIDES_STORAGE_KEY);
    if (!raw) return defaults;
    const parsed = JSON.parse(raw) as Partial<EligibilityCoachOverrides> | null;
    if (!parsed || typeof parsed !== 'object') return defaults;

    const mergedTeachers = cloneDefaultGradeTeachers();
    if (parsed.teachers && typeof parsed.teachers === 'object') {
      for (const grade of CONFIRMED_GRADES) {
        const incoming = parsed.teachers[grade];
        if (!incoming || typeof incoming !== 'object') continue;
        mergedTeachers[grade] = {
          math: typeof incoming.math === 'string' ? incoming.math : mergedTeachers[grade].math,
          ela: typeof incoming.ela === 'string' ? incoming.ela : mergedTeachers[grade].ela,
          science:
            typeof incoming.science === 'string' ? incoming.science : mergedTeachers[grade].science,
          socialStudies:
            typeof incoming.socialStudies === 'string'
              ? incoming.socialStudies
              : mergedTeachers[grade].socialStudies,
        };
      }
    }

    const cleanStudentGrades: Record<string, ResolvedGrade> = {};
    if (parsed.studentGradeOverrides && typeof parsed.studentGradeOverrides === 'object') {
      for (const [code, val] of Object.entries(parsed.studentGradeOverrides)) {
        if (val === '6th' || val === '7th' || val === '8th' || val === 'unknown') {
          cleanStudentGrades[code] = val;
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
    window.localStorage.setItem(ELIGIBILITY_OVERRIDES_STORAGE_KEY, JSON.stringify(overrides));
  } catch {
    // Ignore restricted iframe storage environments
  }
}

export function hasCustomEligibilityOverrides(overrides: EligibilityCoachOverrides): boolean {
  if (Object.keys(overrides.studentGradeOverrides).length > 0) return true;
  for (const grade of CONFIRMED_GRADES) {
    const cur = overrides.teachers[grade];
    const def = DEFAULT_GRADE_TEACHERS[grade];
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
