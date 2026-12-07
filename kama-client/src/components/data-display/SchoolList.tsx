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
    district: 21,
    image: SchoolImage,
  };
  return (
    <div
    className='w-full p-10'
    >
        <SchoolCard school={sampleSchool} />
    </div>
  );
}
