import { createBrowserRouter } from 'react-router-dom'
import { AppLayout } from '@/layouts/AppLayout'
import { Home } from '@/pages/Home'
import { LessonDetail } from '@/pages/LessonDetail'
import { NotFound } from '@/pages/NotFound'
import { Admin } from '@/pages/Admin'

export const router = createBrowserRouter([
  { path: '/admin', element: <Admin /> },
  {
    path: '/',
    element: <AppLayout />,
    children: [
      { index: true, element: <Home /> },
      { path: 'lesson/:id', element: <LessonDetail /> },
      { path: '*', element: <NotFound /> },
    ],
  },
])
