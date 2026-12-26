import { lazy, Suspense } from 'react'
import { Navigate, Routes, Route, useLocation } from 'react-router-dom'
import { useEffect } from 'react'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import SafetyNet from './components/SafetyNet.jsx'
import { AuthProvider } from './context/AuthContext.jsx'
import { ToastProvider } from './context/ToastContext.jsx'
import { ContentProvider } from './context/ContentContext.jsx'
import { Spinner } from './components/ui/Alert.jsx'
import { ROUTES } from './lib/navigation.js'
import { IS_PREVIEW } from './lib/preview.js'
import { SiteTheme } from './lib/theme.js'

// Code-split every route so the shell stays light (Lighthouse friendly).
const Home = lazy(() => import('./pages/Home.jsx'))
const Services = lazy(() => import('./pages/Services.jsx'))
const Experts = lazy(() => import('./pages/Experts.jsx'))
const ExpertProfile = lazy(() => import('./pages/ExpertProfile.jsx'))
const Book = lazy(() => import('./pages/Book.jsx'))
const Testimonials = lazy(() => import('./pages/Testimonials.jsx'))
const Products = lazy(() => import('./pages/Products.jsx'))
const About = lazy(() => import('./pages/About.jsx'))
const Purpose = lazy(() => import('./pages/Purpose.jsx'))
const Mission = lazy(() => import('./pages/Mission.jsx'))
const Culture = lazy(() => import('./pages/Culture.jsx'))
const Science = lazy(() => import('./pages/Science.jsx'))
const Team = lazy(() => import('./pages/Team.jsx'))
const Contact = lazy(() => import('./pages/Contact.jsx'))
const Safety = lazy(() => import('./pages/Safety.jsx'))
const AuthPages = lazy(() => import('./pages/auth/AuthPages.jsx'))
const Portal = lazy(() => import('./pages/portal/Portal.jsx'))
const Engage = lazy(() => import('./components/engage/Engage.jsx'))
const PreviewBridge = lazy(() => import('./components/PreviewBridge.jsx'))

// The admin area and the website editor use the whole screen, without the site's menu and footer.
const ADMIN_PATH = '/portal/admin'
const EDITOR_PATH = `${ADMIN_PATH}/website`

function ScrollToTop() {
  const { pathname, hash, key } = useLocation()
  const visit = hash && key // A link to a section works again after scrolling away from it.
  useEffect(() => {
    if (!hash) {
      window.scrollTo(0, 0)
      return undefined
    }
    // Pages are lazy-loaded, so wait for the linked section to be rendered.
    const id = decodeURIComponent(hash.slice(1))
    const reveal = () => {
      const target = document.getElementById(id)
      target?.scrollIntoView()
      return Boolean(target)
    }
    if (reveal()) return undefined
    window.scrollTo(0, 0)
    const observer = new MutationObserver(() => {
      if (reveal()) observer.disconnect()
    })
    observer.observe(document.getElementById('main-content'), { childList: true, subtree: true })
    return () => observer.disconnect()
  }, [pathname, hash, visit])
  return null
}

/** Links to the page's former address, also ones to a person, keep working. */
function FormerExpertsPage() {
  const { pathname, search, hash } = useLocation()
  return <Navigate replace to={`${pathname.replace(ROUTES.expertsOld, ROUTES.experts)}${search}${hash}`} />
}

function Fallback() {
  return (
    <div className="flex min-h-screen items-center justify-center">
      <Spinner label="Loading…" />
    </div>
  )
}

export default function App() {
  const { pathname } = useLocation()
  const editing = pathname === ADMIN_PATH || pathname === EDITOR_PATH
  return (
    <AuthProvider>
      <ToastProvider>
        <ContentProvider>
          <div className="min-h-screen flex flex-col bg-white">
            <SiteTheme />
            <ScrollToTop />
            <a
              href="#main-content"
              className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:bg-primary focus:px-5 focus:py-3 focus:text-sm focus:font-bold focus:text-white focus:shadow-pop"
            >
              Skip to content
            </a>
            {/* In dev, Vite proxies /api to the Express server on :4000 (see vite.config.js). */}
            {!editing && <Navbar />}
            {IS_PREVIEW && <Suspense fallback={null}><PreviewBridge /></Suspense>}
            <main id="main-content" className="flex-1">
              <SafetyNet at={pathname}><Suspense fallback={<Fallback />}>
                <Routes>
                  <Route path="/" element={<Home />} />
                  <Route path="/services" element={<Services />} />
                  <Route path={ROUTES.experts} element={<Experts />} />
                  <Route path={`${ROUTES.experts}/:slug`} element={<ExpertProfile />} />
                  <Route path={`${ROUTES.expertsOld}/*`} element={<FormerExpertsPage />} />
                  <Route path="/book" element={<Book />} />
                  <Route path="/book/:slug" element={<Book />} />
                  <Route path="/testimonials" element={<Testimonials />} />
                  <Route path="/products" element={<Products />} />
                  <Route path="/about" element={<About />} />
                  {/* Canonical source-site URL, with the original short URL kept as an alias. */}
                  <Route path={ROUTES.purpose} element={<Purpose />} />
                  <Route path={ROUTES.purposeAlias} element={<Purpose />} />
                  <Route path="/mission" element={<Mission />} />
                  <Route path="/culture" element={<Culture />} />
                  <Route path="/science" element={<Science />} />
                  <Route path="/team" element={<Team />} />
                  <Route path="/contact" element={<Contact />} />
                  <Route path={ROUTES.safety} element={<Safety />} />
                  <Route path="/login" element={<AuthPages mode="login" />} />
                  <Route path="/register" element={<AuthPages mode="register" />} />
                  <Route path="/forgot-password" element={<AuthPages mode="forgot" />} />
                  <Route path="/reset-password" element={<AuthPages mode="reset" />} />
                  <Route path="/portal" element={<Portal view="client" />} />
                  <Route path={EDITOR_PATH} element={<Portal view="website" />} />
                  <Route path={ADMIN_PATH} element={<Portal view="admin" />} />
                  <Route path="*" element={<Home />} />
                </Routes>
              </Suspense></SafetyNet>
            </main>
            {!editing && <Footer />}
            {!editing && <SafetyNet at={pathname} quiet><Suspense fallback={null}><Engage /></Suspense></SafetyNet>}
          </div>
        </ContentProvider>
      </ToastProvider>
    </AuthProvider>
  )
}