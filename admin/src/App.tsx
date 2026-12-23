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

type ContentModule = { List: () => React.JSX.Element; Form: () => React.JSX.Element }
/** Ordered content lists: `<base>`, `<base>/new`, `<base>/:id` (PRD §5.4 Konten). */
const CONTENT_ROUTES: Array<[string, () => Promise<ContentModule>]> = [
  ['/content/activity', async () => { const m = await import('./pages/content/ActivityPages'); return { List: m.ActivityListPage, Form: m.ActivityFormPage } }],
  ['/content/testimonials', async () => { const m = await import('./pages/content/TestimonialPages'); return { List: m.TestimonialListPage, Form: m.TestimonialFormPage } }],
  ['/content/features', async () => { const m = await import('./pages/content/FeaturePages'); return { List: m.FeatureListPage, Form: m.FeatureFormPage } }],
  ['/content/faq', async () => { const m = await import('./pages/content/FaqPages'); return { List: m.FaqListPage, Form: m.FaqFormPage } }],
]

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
        { path: '/guestbook-packages', lazy: async () => ({ Component: (await import('./pages/packages/PackagesPage')).PackagesPage }) },
        { path: '/guestbook-packages/new', lazy: async () => ({ Component: (await import('./pages/packages/PackageFormPage')).PackageFormPage }) },
        { path: '/guestbook-packages/:id', lazy: async () => ({ Component: (await import('./pages/packages/PackageFormPage')).PackageFormPage }) },
        { path: '/themes/:id', lazy: async () => ({ Component: (await import('./pages/themes/ThemeFormPage')).ThemeFormPage }) },
        ...CONTENT_ROUTES.flatMap(([base, load]) => [
          { path: base, lazy: async () => ({ Component: (await load()).List }) },
          { path: `${base}/new`, lazy: async () => ({ Component: (await load()).Form }) },
          { path: `${base}/:id`, lazy: async () => ({ Component: (await load()).Form }) },
        ]),
        { path: '/content/pages', lazy: async () => ({ Component: (await import('./pages/content/ProductPages')).ProductPagesList }) },
        { path: '/content/pages/:key', lazy: async () => ({ Component: (await import('./pages/content/ProductPages')).ProductPageForm }) },
        { path: '/settings', lazy: async () => ({ Component: (await import('./pages/SettingsPage')).SettingsPage }) },
        { path: '/promotions/announcement', lazy: async () => ({ Component: (await import('./pages/promotions/AnnouncementPage')).AnnouncementPage }) },
        { path: '/promotions/popup', lazy: async () => ({ Component: (await import('./pages/promotions/BookingPopupPage')).BookingPopupPage }) },
        { path: '/content/footer', lazy: async () => ({ Component: (await import('./pages/content/FooterPage')).FooterPage }) },
        ...ALL_NAV.filter(n => !n.ready).map(n => ({ path: `${n.path}/*`, element: <ComingSoonPage /> })),
        { path: '*', element: <NotFoundPage /> },
      ],
    },
  ],
}])

export default function App() {
  return <RouterProvider router={router} />
}
