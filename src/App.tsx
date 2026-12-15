import { lazy, Suspense } from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Layout from "./components/Layout";
import ScrollToTop from "./components/ScrollToTop";
import Home from "./pages/Home";

// Lazy load secondary pages while keeping Home eager for immediate first paint
const About = lazy(() => import("./pages/About"));
const Hardware = lazy(() => import("./pages/Hardware"));
const SupportAdmin = lazy(() => import("./pages/SupportAdmin"));
const Automation = lazy(() => import("./pages/Automation"));
const Projects = lazy(() => import("./pages/Projects"));
const Komorebi = lazy(() => import("./pages/Komorebi"));
const CV = lazy(() => import("./pages/CV"));
const NotFound = lazy(() => import("./pages/NotFound"));

const ROUTER_BASENAME = import.meta.env.BASE_URL.replace(/\/$/, "") || "/";

function RouteFallback() {
  return (
    <div
      aria-busy="true"
      aria-label="Loading page"
      className="min-h-[55vh] flex items-center justify-center"
    >
      <div className="flex items-center gap-2 text-xs font-mono text-zinc-500">
        <span className="w-2 h-2 rounded-full bg-accent animate-pulse" />
        <span>loading...</span>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <Router basename={ROUTER_BASENAME}>
      <ScrollToTop />
      <Suspense fallback={<RouteFallback />}>
        <Routes>
          <Route path="/komorebi" element={<Komorebi />} />
          <Route
            path="*"
            element={
              <Layout>
                <Suspense fallback={<RouteFallback />}>
                  <Routes>
                    <Route path="/" element={<Home />} />
                    <Route path="/about" element={<About />} />
                    <Route path="/hardware" element={<Hardware />} />
                    <Route path="/support-admin" element={<SupportAdmin />} />
                    <Route path="/automation" element={<Automation />} />
                    <Route path="/projects" element={<Projects />} />
                    <Route path="/cv" element={<CV />} />
                    <Route path="*" element={<NotFound />} />
                  </Routes>
                </Suspense>
              </Layout>
            }
          />
        </Routes>
      </Suspense>
    </Router>
  );
}
