type schoolType = 'public' | 'private' | 'special' | 'sampad';
type schoolGrade = 'elementary' | 'middle' | 'high';

export interface School {
  name: string;
  district: District;
  type: schoolType;
  gender: 'boy' | 'girl';
  grade: schoolGrade;
  rate: number;
  image: string;
  population: number;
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

export function mapSchoolGender(schgr: 'boy' | 'girl'): string {
  if (schgr === 'boy') {
    return 'پسرانه';
  } else {
    return 'دخترانه';
  }
}
