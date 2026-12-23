import { Navigate, Outlet, RouterProvider, createBrowserRouter } from 'react-router-dom'
import { AppShell } from './components/layout/AppShell'
import { ToastProvider } from './components/ui/toast'
import { AuthProvider, GuestOnly, RequireAuth } from './lib/auth'
import { ALL_NAV } from './lib/nav'
import { ForgotPasswordPage } from './pages/auth/ForgotPasswordPage'
import { LoginPage } from './pages/auth/LoginPage'
import { ResetPasswordPage } from './pages/auth/ResetPasswordPage'
import { DashboardPage } from './pages/DashboardPage'
import { ComingSoonPage, NotFoundPage } from './pages/PlaceholderPages'

function Root() {
  return <AuthProvider><ToastProvider><Outlet /></ToastProvider></AuthProvider>
}

/** Routes follow PRD §9.6. Unbuilt modules render ComingSoonPage until their group is implemented.
 *  A data router is used so forms can block navigation with unsaved changes (useBlocker). */
const router = createBrowserRouter([{
  element: <Root />,
  children: [
    { path: '/login', element: <GuestOnly><LoginPage /></GuestOnly> },
    { path: '/forgot-password', element: <GuestOnly><ForgotPasswordPage /></GuestOnly> },
    // Reset links must work even with an active session (e.g. a second browser tab).
    { path: '/reset-password', element: <ResetPasswordPage /> },
    {
      element: <RequireAuth><AppShell /></RequireAuth>,
      children: [
        { index: true, element: <Navigate to="/dashboard" replace /> },
        { path: '/dashboard', element: <DashboardPage /> },
        // Module pages load on first visit (keeps the login/dashboard bundle small).
        { path: '/leads', lazy: async () => ({ Component: (await import('./pages/leads/LeadsPage')).LeadsPage }) },
        { path: '/leads/:id', lazy: async () => ({ Component: (await import('./pages/leads/LeadDetailPage')).LeadDetailPage }) },
        { path: '/themes', lazy: async () => ({ Component: (await import('./pages/themes/ThemesPage')).ThemesPage }) },
        { path: '/themes/new', lazy: async () => ({ Component: (await import('./pages/themes/ThemeFormPage')).ThemeFormPage }) },
        { path: '/themes/:id', lazy: async () => ({ Component: (await import('./pages/themes/ThemeFormPage')).ThemeFormPage }) },
        ...ALL_NAV.filter(n => !n.ready).map(n => ({ path: `${n.path}/*`, element: <ComingSoonPage /> })),
        { path: '*', element: <NotFoundPage /> },
      ],
    },
  ],
}])

export default function App() {
  return <RouterProvider router={router} />
}
