import { Suspense } from 'react'
import { createRoot } from 'react-dom/client'
import '../src/css/globals.css'
import App from './App.tsx'
import Skeleton from 'react-loading-skeleton'
import 'react-loading-skeleton/dist/skeleton.css'

createRoot(document.getElementById('root')!).render(
  <Suspense fallback={<div dir="rtl" className="space-y-4 p-6"><Skeleton height={42}/><Skeleton height={160}/><Skeleton count={3} height={30}/></div>}>
    <App />
  </Suspense>
)
