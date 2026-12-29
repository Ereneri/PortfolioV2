import { useEffect, useRef } from "react";
import { Route, Routes, useLocation } from "react-router-dom";
import "./redesign.css";
import Nav from "./components/Nav";
import Footer from "./components/Footer";
import Home from "./pages/Home";
import Projects from "./pages/Projects";
import ProjectDetail from "./pages/ProjectDetail";
import About from "./pages/About";
import NotFound from "./pages/NotFound";
import { applyMeta, metaFor } from "./lib/meta";

export default function RedesignApp() {
  const { pathname } = useLocation();

  const shown = useRef(pathname);

  // After moving to another page: start at the top and put focus on its heading, so screen
  // readers announce the new page and Tab continues from there.
  useEffect(() => {
    applyMeta(metaFor(pathname));
    if (shown.current === pathname) return;
    shown.current = pathname;
    window.scrollTo(0, 0);
    const h1 = document.querySelector("#main h1");
    if (h1) {
      h1.tabIndex = -1;
      h1.focus({ preventScroll: true });
    }
  }, [pathname]);

  return (
    <div className="rd">
      <Nav />
      <main id="main" tabIndex={-1}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/projects" element={<Projects />} />
          <Route path="/projects/:projectId" element={<ProjectDetail />} />
          <Route path="/about" element={<About />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <Footer />
    </div>
  );
}
