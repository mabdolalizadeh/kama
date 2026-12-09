import SchoolCard from '../common/Cards';
import type { School as SchoolType } from '../../types/school.type';
import SchoolImage from '../../assets/school.png';

export default function SchoolList() {
  const sampleSchool: SchoolType = {
    name: 'شهید رجایی',
    grade: 'elementary',
    gender: 'boy',
    type: 'public',
    rate: 2,
    district: {
      name: 'تهرانسر',
      number: 21
    },
    image: SchoolImage,
    population: 700
  };
  return (
    <div
    className='w-full p-10 grid grid-cols-4 gap-5'
    >
        <SchoolCard school={sampleSchool} delay={0} />
        <SchoolCard school={sampleSchool} delay={0.08} />
        <SchoolCard school={sampleSchool} delay={0.16} />
        <SchoolCard school={sampleSchool} delay={0.24} />

    </div>
  );
}
