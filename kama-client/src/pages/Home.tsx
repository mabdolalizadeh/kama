import Hero from '../components/data-display/Home/Hero';
import SuggestSchools from '../components/data-display/Home/SuggestSchools';
import MainLayout from '../layouts/MainLayout';
import NearbySchools from '../components/data-display/Home/NearbySchools';
import WhyKama from '../components/data-display/Home/WhyKama';
import ParentStories from '../components/data-display/Home/ParentStories';
import HowKamaWorks from '../components/data-display/Home/HowKamaWorks';
import HomeCallToAction from '../components/data-display/Home/HomeCallToAction';
import { useGeoLocation } from '../hooks/useGeoLocation';
import PageContainer from '../layouts/PageContainer';
import { useEffect } from 'react';

export default function Home() {
  const { location, loading, error, geoLocation: requestLocation } = useGeoLocation();
  useEffect(() => {
    requestLocation();
  }, [requestLocation]);

  return (
    <MainLayout active="home" className="flex flex-col items-center gap-10">
      <PageContainer className="relative z-10 w-full px-4 sm:px-8 lg:px-50 gap-10">
        <Hero />
        <SuggestSchools />
        <NearbySchools
          location={location}
          loading={loading}
          error={error}
          onLocate={requestLocation}
        />
        <WhyKama />
        <ParentStories />
        <HowKamaWorks />
        <HomeCallToAction />
      </PageContainer>
    </MainLayout>
  );
}
