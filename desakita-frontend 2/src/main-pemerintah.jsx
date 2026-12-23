import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { MemoryRouter } from 'react-router-dom'
import '@fontsource-variable/plus-jakarta-sans'
import './styles/global.css'
import PemerintahApp from './PemerintahApp'
import { AuthProvider } from './context/AuthContext'
import { DataProvider } from './context/DataContext'
import { ToastProvider } from './context/ToastContext'

const params = new URLSearchParams(window.location.search)
const requestedRole = params.get('role')
const demoRole = 'staf'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <MemoryRouter initialEntries={['/pemerintah']}>
      <ToastProvider>
        <AuthProvider demoRole={demoRole}>
          <DataProvider>
            <PemerintahApp />
          </DataProvider>
        </AuthProvider>
      </ToastProvider>
    </MemoryRouter>
  </StrictMode>,
)
