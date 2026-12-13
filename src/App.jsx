import { lazy, Suspense, useEffect, useLayoutEffect } from 'react'
import { Routes, Route, Navigate, useLocation } from 'react-router-dom'
const Home = lazy(() => import('./pages/Home'))
const Projects = lazy(() => import('./pages/Projects'))
const Shapes = lazy(() => import('./pages/Shapes'))
const V2 = lazy(() => import('./pages/V2'))

function ScrollToTop() {
  const { pathname } = useLocation()
  useLayoutEffect(() => { window.scrollTo(0, 0) }, [pathname])
  return null
}

export function usePageMeta(title, description) {
  useEffect(() => {
    const prevTitle = document.title
    const meta = document.querySelector('meta[name="description"]')
    const prevDesc = meta && meta.getAttribute('content')
    document.title = title
    if (meta && description) meta.setAttribute('content', description)
    return () => { document.title = prevTitle; if (meta && prevDesc != null) meta.setAttribute('content', prevDesc) }
  }, [title, description])
}

export default function App() {
  return (
    <>
      <ScrollToTop />
      <Suspense fallback={null}>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/projects" element={<Projects />} />
        <Route path="/shapes" element={<Shapes />} />
        <Route path="/v2" element={<V2 />} />
        {/* the old static page addresses keep working */}
        <Route path="/index.html" element={<Navigate to="/" replace />} />
        <Route path="/projects.html" element={<Navigate to="/projects" replace />} />
        <Route path="/shapes.html" element={<Navigate to="/shapes" replace />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      </Suspense>
    </>
  )
}
