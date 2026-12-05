import { motion } from 'motion/react';
import school from '../../assets/school-nobg.png';
import Text from '../common/Headings';
import { SearchInput } from '../common/Inputs';

export default function Hero() {
  return (
    <section
      dir="rtl"
      className="relative isolate min-h-122.5 overflow-hidden rounded-b-[100px] flex justify-between text-[#123f36] sm:min-h-122.5"
    >
      <div className="w-[50%] flex flex-col justify-center items-center p-8">
        {/* texts */}
        <div className="w-full flex flex-col gap-3">
          <Text varient="h1">انتخاب مدرسه مناسب،</Text>
          <Text varient="h1">با اطمینان و آگاهی</Text>
          <Text varient="p" className="text-lg w-100 mt-5">
            کاما به شما کمک می‌کند، مدارس را جست‌وجو، مقایسه و با اطمینان کامل انتخاب کنید.
          </Text>
        </div>
      </div>

      {/* search */}
      <div>
        <SearchInput
          
        />
      </div>
      <img src={school} alt="" width={750} />
    </section>
  );
}
