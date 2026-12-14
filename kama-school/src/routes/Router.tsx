import { lazy, Suspense } from 'react';
import { createBrowserRouter, Navigate, Outlet } from 'react-router';
import Skeleton from 'react-loading-skeleton';
import 'react-loading-skeleton/dist/skeleton.css';
import { useAuth } from '../context/auth-context';

const Loading = () => <div className="space-y-5 p-6" aria-label="در حال بارگذاری"><Skeleton height={46}/><Skeleton height={130}/><Skeleton count={4} height={36}/></div>;
const FullLayout = lazy(() => import('../layouts/full/FullLayout'));
const BlankLayout = lazy(() => import('../layouts/blank/BlankLayout'));
const Modern = lazy(() => import('../views/dashboards/Modern'));
const SchoolPage = lazy(() => import('../views/school/SchoolPage'));
const SchoolsPage = lazy(() => import('../views/admin/SchoolsPage'));
const SchoolFormPage = lazy(() => import('../views/admin/SchoolFormPage'));
const Login = lazy(() => import('../views/authentication/auth2/Login'));
const Register = lazy(() => import('../views/authentication/auth2/Register'));
const ErrorPage = lazy(() => import('../views/authentication/Error'));
const wrap = (node: React.ReactNode) => <Suspense fallback={<Loading/>}>{node}</Suspense>;
function ProtectedLayout() {
  const { session } = useAuth();
  return session?.roles.includes('admin') ? <Outlet /> : <Navigate to="/auth/login" replace />;
}
function ProtectedSchoolLayout() {
  const { session } = useAuth();
  return session?.roles.includes('school_admin') || session?.roles.includes('admin') ? <Outlet /> : <Navigate to="/auth/login" replace />;
}
const Router = createBrowserRouter([
 { path:'/', element:wrap(<ProtectedSchoolLayout/>), children:[
  { element:wrap(<FullLayout/>), children:[
   { index:true, element:wrap(<Modern/>) },
   { path:'admin/schools', element:wrap(<ProtectedLayout/>), children:[
     { index:true, element:wrap(<SchoolsPage/>) },
     { path:'new', element:wrap(<SchoolFormPage/>) },
     { path:':id/edit', element:wrap(<SchoolFormPage/>) },
   ] },
   { path:'school/profile', element:wrap(<SchoolPage page="schoolInfo"/>) },
   { path:'school/facilities', element:wrap(<SchoolPage page="facilities"/>) },
   { path:'school/gallery', element:wrap(<SchoolPage page="gallery"/>) },
   { path:'school/location', element:wrap(<SchoolPage page="location"/>) },
   { path:'evaluations/status', element:wrap(<SchoolPage page="evaluationStatus"/>) },
   { path:'evaluations/metrics', element:wrap(<SchoolPage page="metrics"/>) },
   { path:'evaluations/results', element:wrap(<SchoolPage page="results"/>) },
   { path:'evaluations/rank', element:wrap(<SchoolPage page="rank"/>) },
   { path:'reviews', element:wrap(<SchoolPage page="reviews"/>) },
   { path:'reviews/reply', element:wrap(<SchoolPage page="reply"/>) },
   { path:'reports/views', element:wrap(<SchoolPage page="views"/>) },
   { path:'reports/performance', element:wrap(<SchoolPage page="performance"/>) },
   { path:'user-profile', element:wrap(<SchoolPage page="profile"/>) },
   { path:'settings', element:wrap(<SchoolPage page="settings"/>) },
   { path:'notifications', element:wrap(<SchoolPage page="notifications"/>) },
   { path:'*', element:<Navigate to="/auth/404" replace/> },
 ]},
 ]},
 { path:'/auth', element:wrap(<BlankLayout/>), children:[
   { path:'login', element:wrap(<Login/>) }, { path:'register', element:wrap(<Register/>) },
   { path:'404', element:wrap(<ErrorPage/>) }, { path:'*', element:<Navigate to="/auth/404" replace/> },
 ]},
]);
export default Router;
