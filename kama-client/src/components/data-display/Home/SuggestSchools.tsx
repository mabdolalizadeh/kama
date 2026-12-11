import SchoolCard from '../../common/Cards';
import Text from '../../common/Headings';
import type { School as SchoolType } from '../../../types/school.type';
import SchoolImage from '../../../assets/school.png';

export default function SuggestSchools() {
  const sampleSchool: SchoolType = {
    name: 'شهید رجایی',
    grade: 'elementary',
    gender: 'boy',
    type: 'public',
    rate: 2,
    district: {
      name: 'تهرانسر',
      number: 21,
    },
    image: SchoolImage,
    population: 700,
  };
  return (
    <div className='w-full p-10'>
      <div className='flex items-center gap-3'>
        <div className="w-20 h-1 bg-accent rounded-full" />
       <Text varient='h4' className='font-black'> مدارس پیشنهادی کاما</Text>
      </div>
      <div className="w-full grid grid-cols-4 gap-5">
        <SchoolCard school={sampleSchool} delay={0} />
        <SchoolCard school={sampleSchool} delay={0.08} />
        <SchoolCard school={sampleSchool} delay={0.16} />
        <SchoolCard school={sampleSchool} delay={0.24} />
      </div>
    </div>
  );
}
