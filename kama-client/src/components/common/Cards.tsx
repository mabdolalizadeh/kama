import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from 'motion/react';
import type { PointerEvent } from 'react';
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
  const reduceMotion = useReducedMotion();
  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const springX = useSpring(pointerX, { stiffness: 160, damping: 26, mass: 0.5 });
  const springY = useSpring(pointerY, { stiffness: 160, damping: 26, mass: 0.5 });
  const glowX = useTransform(springX, [-1, 1], [0, 100]);
  const glowY = useTransform(springY, [-1, 1], [0, 100]);
  const pointerGlow = useMotionTemplate`radial-gradient(420px circle at ${glowX}% ${glowY}%, rgb(197 123 88 / 0.16), transparent 55%)`;

  function handlePointerMove(event: PointerEvent<HTMLElement>) {
    if (reduceMotion || event.pointerType !== 'mouse') return;
    const bounds = event.currentTarget.getBoundingClientRect();
    pointerX.set(((event.clientX - bounds.left) / bounds.width) * 2 - 1);
    pointerY.set(((event.clientY - bounds.top) / bounds.height) * 2 - 1);
  }

  function resetPointer() {
    pointerX.set(0);
    pointerY.set(0);
  }

  return (
    <motion.article
      dir="rtl"
      onPointerMove={handlePointerMove}
      onPointerLeave={resetPointer}
      initial={reduceMotion ? false : { opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      whileHover={reduceMotion ? undefined : { y: -5 }}
      transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      className={cn(
        'relative w-fit overflow-hidden rounded-2xl bg-amber-50 shadow-md transition-shadow duration-300 hover:shadow-elevated select-none',
        className,
      )}
    >
      {!reduceMotion && (
        <motion.div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-0 rounded-[inherit]"
          style={{ background: pointerGlow }}
        />
      )}

      <div className="relative z-10 overflow-hidden rounded-2xl">
        <motion.img
          src={school.image}
          alt={`تصویر مدرسه ${school.name}`}
          className="block h-auto w-full"
          whileHover={reduceMotion ? undefined : { scale: 1.025 }}
          transition={{ duration: 0.55, ease: 'easeOut' }}
        />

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

      <div className="relative z-10 flex flex-col gap-3 p-2">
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
    </motion.article>
  );
}
