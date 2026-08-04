import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { RouterProvider } from '@tanstack/react-router'
import { MotionConfig } from 'framer-motion'

import './index.css'
import { router } from './router'
import { AuthProvider } from './context/AuthContext'
import { ToastProvider } from './context/ToastContext'
import { AppDataProvider } from './context/AppDataContext'

const container = document.getElementById('root')
if (!container) throw new Error('Root container missing in index.html')

createRoot(container).render(
  <StrictMode>
    {/* reducedMotion="user" honours the visitor's OS setting across every animation */}
    <MotionConfig reducedMotion="user">
      <AuthProvider>
        <ToastProvider>
          <AppDataProvider>
            <RouterProvider router={router} />
          </AppDataProvider>
        </ToastProvider>
      </AuthProvider>
    </MotionConfig>
  </StrictMode>,
)
