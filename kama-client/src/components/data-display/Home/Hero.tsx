import school from '../../../assets/school-nobg.png';
import Text from '../../common/Headings';
import { SearchInput, Select } from '../../common/Inputs';
import { useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { BookOpen, MapPin, School, Search, Users, type LucideIcon } from 'lucide-react';
import Button from '../../common/Button';


interface SchoolFilter {
  text: string;
  icon: LucideIcon;
  key: string;
  values: Array<{ value: string; label: string }>;
}

const selectInputs: SchoolFilter[] = [
  {
    text: 'منطقه شهری',
    icon: MapPin,
    key: 'district',
    values: Array.from({ length: 22 }, (_, index) => ({
      value: String(index + 1),
      label: String(index + 1),
    })),
  },
  {
    text: 'مقطع تحصیلی',
    icon: BookOpen,
    key: 'grade',
    values: [
      { value: 'elementary', label: 'ابتدایی' },
      { value: 'middle', label: 'متوسطه اول' },
      { value: 'high', label: 'متوسطه دوم' },
    ],
  },
  {
    text: 'دخترانه یا پسرانه',
    icon: Users,
    key: 'gender',
    values: [
      { value: 'boys', label: 'پسرانه' },
      { value: 'girls', label: 'دخترانه' },
    ],
  },
  {
    text: 'نوع مدرسه',
    icon: School,
    key: 'kind',
    values: [
      { value: 'public', label: 'دولتی' },
      { value: 'special', label: 'نمونه دولتی' },
      { value: 'sampad', label: 'سمپاد' },
      { value: 'private', label: 'غیردولتی' },
    ],
  },
];


export default function Hero() {
  const [searched, setSearched] = useState('');
  const reduceMotion = useReducedMotion();
  const reveal = (delay = 0) => ({
    initial: reduceMotion ? false : { opacity: 0, y: 18 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.7, delay, ease: [0.22, 1, 0.36, 1] as const },
  });

  function handleSubmit() {}
  return (
    <section
      dir="rtl"
      className="relative isolate flex min-h-0 w-full flex-col overflow-hidden rounded-b-[3rem] text-[#123f36] sm:rounded-b-[4rem] lg:min-h-168 lg:flex-row lg:justify-between xl:min-h-184"
    >
      <motion.div
        {...reveal(0.08)}
        className="relative z-10 flex w-full flex-col items-start justify-center px-6 pb-5 pt-12 sm:px-10 sm:pt-16 lg:w-[48%] lg:px-10 lg:py-16 xl:px-16"
      >
        {/* texts */}
        <div className="flex w-full flex-col gap-2 sm:gap-3 lg:gap-4">
          <Text varient="h1" className="text-balance text-[clamp(2.25rem,4.2vw,4.25rem)] leading-[1.3]">انتخاب مدرسه مناسب،</Text>
          <Text varient="h1" className="text-balance text-[clamp(2.25rem,4.2vw,4.25rem)] leading-[1.3]">با اطمینان و آگاهی</Text>
          <Text varient="p" className="mt-3 w-full max-w-xl text-base leading-8 sm:text-lg lg:mt-5 lg:text-xl lg:leading-relaxed">
            کاما به شما کمک می‌کند، مدارس را جست‌وجو، مقایسه و با اطمینان کامل انتخاب کنید.
          </Text>
        </div>
      </motion.div>

      {/* search */}
      <motion.div
        {...reveal(0.3)}
        className="relative z-20 mx-auto mb-8 flex w-[calc(100%-2rem)] flex-col items-center justify-center rounded-2xl bg-white/90 p-3 shadow-[0_12px_36px_rgba(24,59,54,0.12)] sm:mb-10 sm:w-[calc(100%-5rem)] sm:p-5 lg:absolute lg:bottom-10 lg:left-1/2 lg:mb-0 lg:w-[min(60rem,calc(100%-4rem))] lg:-translate-x-1/2"
      >
        <motion.div
          className="w-full"
          initial={reduceMotion ? false : { opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.48, ease: 'easeOut' }}
        >
          <SearchInput
            value={searched}
            onChange={(e) => setSearched(e.target.value)}
            onKeyDown={(e) => {
              if (e.key !== 'Enter') return;
              handleSubmit();
            }}
            containerClassName="w-full"
            inputClassName="w-full"
            placeholder="نام مدرسه، منطقه یا ویژگی مورد نظر را جستوجو کنید..."
          />
        </motion.div>

        <motion.div
          initial={reduceMotion ? false : 'hidden'}
          animate="visible"
          variants={{
            hidden: {},
            visible: { transition: { staggerChildren: 0.08, delayChildren: 0.52 } },
          }}
          className="mt-3 flex w-full flex-wrap justify-center gap-2 sm:gap-3"
        >
          {selectInputs.map((input) => (
            <motion.div
              key={input.key}
              variants={{
                hidden: { opacity: 0, y: 8 },
                visible: {
                  opacity: 1,
                  y: 0,
                  transition: { duration: 0.4, ease: 'easeOut' },
                },
              }}
              className="min-w-0 flex-[1_1_calc(50%-0.25rem)] sm:flex-1 sm:basis-40"
            >
              <Select
                name={input.key}
                placeholder={input.text}
                options={input.values}
                Icon={input.icon}
                containerClassName="min-w-0"
                className="min-w-0 truncate text-right"
              />
            </motion.div>
          ))}

          <motion.div
            variants={{
              hidden: { opacity: 0, y: 8 },
              visible: {
                opacity: 1,
                y: 0,
                transition: { duration: 0.4, ease: 'easeOut' },
              },
            }}
          >
            <Button className="min-h-10 flex-1 sm:flex-none">
              جستجو
              <Search />
            </Button>
          </motion.div>
        </motion.div>
      </motion.div>

      {/* leaves */}
      <motion.div
        initial={reduceMotion ? false : { opacity: 0, scale: 0.94 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.9, delay: 0.2, ease: 'easeOut' }}
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 right-0 z-10 w-[min(140px,34vw)] sm:w-[min(200px,30vw)] lg:w-[min(260px,20vw)]"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="339.9066 38.041 400.8814 356.5137"
          className="h-auto w-full"
        >
          <path
            fill="#4b6d54"
            d="M 448.628 278.061 C 447.378 279.581 433.448 288.261 430.758 290.501 C 405.968 308.171 382.848 329.971 364.598 354.391 C 356.868 364.731 349.598 375.621 342.938 386.691 C 341.858 389.561 338.958 390.671 340.218 393.941 C 346.008 394.811 355.038 394.011 361.218 394.161 C 429.548 394.151 497.888 393.791 566.218 394.021 C 568.568 394.221 570.878 393.871 573.218 394.291 L 573.718 392.991 L 574.718 392.991 L 577.258 384.981 C 583.298 369.431 591.558 355.141 600.398 341.041 C 618.258 310.001 644.108 281.141 672.538 259.291 C 681.628 252.151 690.618 246.201 700.338 240.011 C 709.928 233.861 719.648 229.361 729.748 224.511 C 733.468 222.171 738.158 222.751 739.718 217.991 C 718.938 216.411 698.098 214.271 677.228 214.381 C 659.128 214.741 641.188 216.061 623.218 217.901 C 594.058 221.211 562.098 228.671 534.228 237.961 C 506.398 247.911 477.538 260.101 452.718 276.311 C 451.098 276.861 450.638 278.511 448.628 278.061 Z"
          />
          <path
            fill="#c78359"
            d="M 740.508 38.041 C 737.788 41.081 735.408 39.291 731.698 40.471 C 718.958 42.471 704.928 45.441 692.268 48.131 C 663.158 55.441 634.718 64.251 607.658 77.381 C 582.828 88.551 560.848 100.771 538.358 116.131 C 525.718 124.621 513.988 133.371 502.208 142.991 C 478.788 161.211 456.368 185.361 437.268 208.041 C 428.888 218.821 419.948 230.681 412.068 241.851 C 396.178 265.301 382.528 292.111 369.588 317.341 C 366.608 323.431 364.568 329.781 361.088 335.801 C 358.788 340.201 360.268 341.411 363.748 337.551 C 375.518 324.141 386.738 311.781 400.648 300.441 C 417.118 285.961 434.698 273.661 453.418 262.241 C 455.608 261.361 458.498 258.171 460.878 258.841 C 462.538 257.501 461.068 258.621 462.718 256.991 L 463.218 255.641 L 464.718 255.991 L 465.218 254.531 L 466.718 254.991 L 467.218 253.451 L 468.718 253.991 C 469.898 252.471 468.288 254.161 470.018 253.391 C 471.548 250.851 488.078 243.281 491.778 241.441 C 504.748 235.191 517.718 229.011 531.428 224.521 C 547.538 218.101 563.808 211.811 580.228 206.211 C 613.638 192.851 645.318 177.501 674.898 156.841 C 688.208 147.251 702.618 135.581 714.618 124.411 C 723.408 116.091 733.108 105.461 740.788 96.211 L 740.508 38.041 Z"
          />
          <path
            fill="#b1b9a2"
            d="M 739.718 217.991 C 738.158 222.751 733.468 222.171 729.748 224.511 C 719.648 229.361 709.928 233.861 700.338 240.011 C 690.618 246.201 681.628 252.151 672.538 259.291 C 644.108 281.141 618.258 310.001 600.398 341.041 C 591.558 355.141 583.298 369.431 577.258 384.981 C 576.538 385.961 573.908 393.081 573.188 393.091 C 573.258 393.251 573.548 392.921 573.718 392.991 L 574.218 391.451 L 574.718 392.991 C 577.958 395.531 586.088 394.171 590.218 394.341 L 608.218 394.221 C 620.388 393.811 629.948 393.621 641.768 390.631 C 658.068 387.391 672.998 382.091 687.758 374.511 C 708.298 364.621 723.548 352.991 740.368 337.881 L 740.248 217.101 C 738.868 217.121 739.368 216.511 739.718 217.991 Z"
          />
        </svg>
      </motion.div>

      <motion.img
        src={school}
        alt=""
        width={1050}
        initial={reduceMotion ? false : { opacity: 0, x: -28, y:20 }}
        animate={{ opacity: 1, x: 0, y:20 }}
        transition={{ duration: 0.9, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
        className="relative z-0 -mt-3 w-[min(100%,42rem)] self-center object-contain sm:-mt-6 lg:mt-0 lg:w-[56%] lg:max-w-232 xl:w-[58%]"
      />
    </section>
  );
}
