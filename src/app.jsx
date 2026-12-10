/* app.jsx — deokma.web shell: sky, preloader, nav scroll-spy, sections */
import React, { useState, useEffect, useCallback } from "react";
import { Nav, Hero, SystemLog, Footer, Sky } from "./shell.jsx";
import { ProjectsSection, ProjectModal, GallerySection, NotesSection, LinksSection, Jukebox } from "./sections.jsx";
import { LiveContext, useLiveModrinth } from "./live.jsx";
import { PROJECTS } from "./data.jsx";

/* ── Scroll spy ───────────────────────────────────────────────────────────*/
const SECTIONS = ["top","projects","gallery","notes","links"];
function useScrollSpy(ids, ready) {
  const [active, setActive] = useState("top");
  useEffect(() => {
    if (!ready) return;
    let raf = 0;
    const measure = () => {
      raf = 0;
      const y = window.scrollY + 120;
      let cur = "top";
      for (const id of ids) {
        const el = document.getElementById(id);
        if (el && el.offsetTop <= y) cur = id;
      }
      if (window.scrollY < 60) cur = "top";
      // the last section can be too short to reach the top of the viewport
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) cur = ids[ids.length - 1];
      setActive(cur);
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(measure); };
    measure();
    window.addEventListener("scroll", onScroll, { passive:true });
    return () => { window.removeEventListener("scroll", onScroll); cancelAnimationFrame(raf); };
  }, [ready]);
  return active;
}

const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function Site() {
  const projectFromHash = () => {
    const id = location.hash.slice(1).replace(/^project\//, "");
    return location.hash.startsWith("#project/") && PROJECTS.some(p => p.id === id) ? id : null;
  };
  const [project, setProject] = useState(projectFromHash);
  const live = useLiveModrinth();
  const active = useScrollSpy(SECTIONS, true);

  const jump = useCallback((id, smooth = true) => {
    const el = id === "top" ? null : document.getElementById(id);
    if (id !== "top" && !el) return;
    const y = el ? el.getBoundingClientRect().top + window.scrollY - 84 : 0;
    if (smooth && !reducedMotion()) {
      window.scrollTo({ top:y, behavior:"smooth" });
    } else {
      // "auto" would inherit html{scroll-behavior:smooth}; switch it off for an instant jump
      const root = document.documentElement;
      root.style.scrollBehavior = "auto";
      window.scrollTo(0, y);
      root.style.scrollBehavior = "";
    }
    history.replaceState(null, "", el ? "#" + id : location.pathname + location.search);
    el?.querySelector("h2")?.focus({ preventScroll:true });
  }, []);

  useEffect(() => {
    const id = location.hash.slice(1);
    if (SECTIONS.includes(id)) jump(id, false);
  }, [jump]);

  useEffect(() => {
    const sync = () => setProject(projectFromHash());
    window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
  }, []);

  const openProject = useCallback(id => {
    if (!PROJECTS.some(p => p.id === id)) return;
    history.replaceState(null, "", "#project/" + id);
    setProject(id);
  }, []);
  const closeProject = useCallback(() => {
    if (location.hash.startsWith("#project/")) history.replaceState(null, "", "#projects");
    setProject(null);
  }, []);


  return (
    <LiveContext.Provider value={live}>
      <div id="site" className="lit no-anim">
        <a className="skip" href="#content">Skip to content</a>
        <Sky />

        <Nav active={active} onJump={jump} />

        <main id="content" tabIndex={-1}>
          <Hero onJump={jump} />

          <ProjectsSection onOpen={openProject} />

          {/* The desktop widgets are secondary to the projects. */}
          <section className="wrap" style={{ paddingTop:14 }} aria-label="Latest activity">
            <div className="cols-2">
              <div className="rise d1"><SystemLog /></div>
              <div className="rise d2"><Jukebox onOpen={openProject} /></div>
            </div>
          </section>

          <GallerySection />
          <NotesSection />
          <LinksSection />
          <Footer />
        </main>

        {project && <ProjectModal key={project} id={project} onClose={closeProject} />}
      </div>
    </LiveContext.Provider>
  );
}

export default Site;
