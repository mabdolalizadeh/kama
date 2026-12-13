type schoolType = 'public' | 'private' | 'special' | 'sampad' | 'semi_private';
type schoolGrade = 'elementary' | 'middle' | 'high';

export interface School {
  name: string;
  slug?: string;
  district: District;
  type: schoolType;
  gender: 'boy' | 'girl' | 'mixed';
  grade?: schoolGrade;
  levels?: string[];
  rate?: number;
  image?: string;
  population?: number;
  address?: string;
  description?: string | null;
  facilities?: string[];
}

interface District {
  number: number;
  name: string;
}

export function mapSchoolType(scht: schoolType): string {
  switch (scht) {
    case 'public':
      return 'دولتی';
    case 'private':
      return 'غیردولتی';
    case 'special':
      return 'نمونه دولتی';
    case 'sampad':
      return 'سمپاد';
    case 'semi_private':
      return 'نیمه‌دولتی';
  }
}

export function mapSchoolGrade(schg: schoolGrade): string {
  switch (schg) {
    case 'elementary':
      return 'ابتدایی';
    case 'middle':
      return 'متوسطه اول';
    case 'high':
      return 'متوسطه دوم';
  }
}

export function mapSchoolGender(schgr: 'boy' | 'girl' | 'mixed'): string {
  if (schgr === 'boy') {
    return 'پسرانه';
  } else if (schgr === 'girl') {
    return 'دخترانه';
  }
  return 'مختلط';
}
