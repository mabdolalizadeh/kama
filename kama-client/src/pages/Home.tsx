import Hero from '../components/data-display/Hero';
import MainLayout from '../layouts/MainLayout';

export default function Home() {
  return (
    <MainLayout active="home">
      <Hero />
    </MainLayout>
  );
}
