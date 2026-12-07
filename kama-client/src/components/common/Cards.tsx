import { Star } from 'lucide-react';
import type { School } from '../../types/school.type';
import { cn } from '../../utils/cn';
import Text from '../common/Headings';

interface SchoolCardProps {
  school: School;
  className?: string;
}

export default function SchoolCard({ school, className, ...props }: SchoolCardProps) {
  return (
    <div className={cn('bg-amber-50 shadow-md w-100 aspect-square rounded-2xl overflow-hidden')}>
      <div className="rounded-2xl overflow-hidden relative">
        <img src={school.image} alt="" />

        <div className="flex justify-center items-center flex-row-reverse gap-2 bg-white rounded-full absolute">
          <Text varient="p">{school.rate}</Text>
          <Star className="fill-amber-400 stroke-amber-400" />
        </div>
      </div>

      <div className="p-2">
        <Text varient="p" className="font-black text-lg">
          {school.name}
        </Text>
      </div>
    </div>
  );
}
