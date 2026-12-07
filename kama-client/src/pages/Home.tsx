import Hero from '../components/data-display/Hero';
import SchoolList from '../components/data-display/SchoolList';
import MainLayout from '../layouts/MainLayout';


export default function Home() {


  return (
    <MainLayout active="home">
      <Hero />
      <SchoolList />
    </MainLayout>
  );
}
