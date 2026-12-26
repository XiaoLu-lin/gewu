import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { RouterProvider } from 'react-router-dom'
import { Toaster } from '@/components'
import { router } from '@/router'
import { initTracker } from '@/lib/tracker'
import { unlockAudio } from '@/hooks/useSound'
import './index.css'

unlockAudio()
initTracker()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <RouterProvider router={router} />
    <Toaster position="top-center" />
  </StrictMode>,
)
