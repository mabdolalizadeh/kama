import Hero from '../components/data-display/Home/Hero';
import SuggestSchools from '../components/data-display/Home/SuggestSchools';
import MainLayout from '../layouts/MainLayout';
import NearbySchools from '../components/data-display/Home/NearbySchools';
import WhyKama from '../components/data-display/Home/WhyKama';
import ParentStories from '../components/data-display/Home/ParentStories';
import HowKamaWorks from '../components/data-display/Home/HowKamaWorks';
import HomeFooter, { HomeCallToAction } from '../components/data-display/Home/HomeFooter';


export default function Home() {


  return (
    <MainLayout active="home" className="flex flex-col items-center gap-10">
      <Hero />
      <SuggestSchools />
      <NearbySchools />
      <WhyKama />
      <ParentStories />
      <HowKamaWorks />
      <HomeCallToAction />
      <HomeFooter />
    </MainLayout>
  );
}
