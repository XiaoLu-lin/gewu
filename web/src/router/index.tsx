import { createBrowserRouter } from 'react-router-dom'
import { AppLayout } from '@/layouts/AppLayout'
import { Home } from '@/pages/Home'
import { LessonDetail } from '@/pages/LessonDetail'
import { Me } from '@/pages/Me'
import { NotFound } from '@/pages/NotFound'
import { WrongBook } from '@/pages/WrongBook'

export const router = createBrowserRouter([
  {
    path: '/',
    element: <AppLayout />,
    children: [
      { index: true, element: <Home /> },
      { path: 'lesson/:id', element: <LessonDetail /> },
      { path: 'me', element: <Me /> },
      { path: 'wrong', element: <WrongBook /> },
      { path: '*', element: <NotFound /> },
    ],
  },
])
