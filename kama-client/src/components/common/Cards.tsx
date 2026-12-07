import { ArrowLeft, Book, MapPin, School as SchoolIcon, Star, UserGroup } from 'lucide-react';
import {
  mapSchoolGender,
  mapSchoolGrade,
  mapSchoolType,
  type School,
} from '../../types/school.type';
import { cn } from '../../utils/cn';
import Text from '../common/Headings';
import { mapToPersian } from '../../utils/numberMap';
import { StudentIcon } from '@phosphor-icons/react';
import Button from './Button';
import { IconBadge } from './IconBadge';

interface SchoolCardProps {
  school: School;
  className?: string;
}

export default function SchoolCard({ school, className }: SchoolCardProps) {
  return (
    <div className={cn('bg-amber-50 shadow-md w-fit rounded-2xl overflow-hidden', className)}>
      <div className="relative overflow-hidden rounded-2xl">
        <img src={school.image} alt={`تصویر مدرسه ${school.name}`} className="block h-auto w-full" />

        {/* rating stars */}
        <div className="absolute flex flex-row-reverse items-center justify-center gap-2 rounded-full bg-white px-3 py-1 z-50 left-3 top-3">
          <Text varient="p" className='font-bold'>{mapToPersian(school.rate)}</Text>
          <IconBadge
            Icon={Star}
            tone="amber"
            className="size-8 rounded-xl border-0 shadow-none"
            iconClassName="size-4 fill-amber-400 stroke-amber-500"
          />
          {/* <Star className='size-4 fill-amber-400 stroke-amber-500'/> */}
        </div>
      </div>

      <div className="flex flex-col gap-3 p-2">
        <Text varient="p" className="text-xl font-black">
          {school.name}
        </Text>

        <div className="flex items-center justify-start font-semibold gap-1">
          <IconBadge
            Icon={MapPin}
            tone="teal"
          />
          منطقه {mapToPersian(school.district.number)}، {school.district.name}
        </div>

        <div className="grid grid-cols-2 gap-1 items-center justify-center">
          <div className="flex items-center justify-start gap-1 font-semibold">
            <IconBadge
              Icon={UserGroup}
              tone="green"
            />
            {mapToPersian(school.population)}+ دانش‌آموز
          </div>

          <div className="flex items-center justify-start gap-1 font-semibold">
            <IconBadge
              Icon={Book}
              tone="rose"
            />
            دوره {mapSchoolGrade(school.grade)}
          </div>

          <div className="flex items-center justify-start gap-1 font-semibold">
            <IconBadge
              Icon={SchoolIcon}
              tone="blue"
            />
            {mapSchoolType(school.type)}
          </div>

          <div className="flex items-center justify-start gap-1 font-semibold">
            <IconBadge
              Icon={StudentIcon}
              tone="violet"
            />
            {mapSchoolGender(school.gender)}
          </div>
        </div>

        <Button>
          جزئیات بیشتر
          <IconBadge
            Icon={ArrowLeft}
            tone="plain"
            className="size-9 rounded-2xl border-0 bg-white/15 text-current shadow-none"
            iconClassName="size-4"
          />
        </Button>
      </div>
    </div>
  );
}
