type schoolType = 'public' | 'private' | 'special' | 'sampade';
type schoolGrade = 'elementary' | 'middle' | 'high';

export interface School {
    name: string;
    district: number;
    type: schoolType;
    gender: 'boy' | 'girl';
    grade: schoolGrade;
    rate: number;
    image: string;
}