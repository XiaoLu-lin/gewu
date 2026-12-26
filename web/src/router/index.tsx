import { lazy, Suspense } from 'react'
import { createBrowserRouter } from 'react-router-dom'
import { AppLayout } from '@/layouts/AppLayout'
import { Home } from '@/pages/Home'

import { NotFound } from '@/pages/NotFound'


const LessonDetail = lazy(() => import('@/pages/LessonDetail').then((module) => ({ default: module.LessonDetail })))
const Admin = lazy(() => import('@/pages/Admin').then((module) => ({ default: module.Admin })))
const Learning = lazy(() => import('@/pages/Learning').then((module) => ({ default: module.Learning })))
const loading = <p role="status" className="p-5">正在加载…</p>

export const router = createBrowserRouter([
  { path: '/admin', element: <Suspense fallback={loading}><Admin /></Suspense> },
  {
    path: '/',
    element: <AppLayout />,
    children: [
      { index: true, element: <Home /> },
      { path: 'learning', element: <Suspense fallback={loading}><Learning /></Suspense> },
      { path: 'lesson/:id', element: <Suspense fallback={loading}><LessonDetail /></Suspense> },
      { path: '*', element: <NotFound /> },
    ],
  },
])
