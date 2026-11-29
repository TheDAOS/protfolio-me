"use client";

import Image from "next/image";
import { useLottie } from "lottie-react";
import cat from "@/lottie/cat.json";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { flushSync } from "react-dom";
import { portfolio as data } from "./portfolio-data.mjs";
import { setupDesktopStripFallback } from "./tech-strip-fallback.mjs";
import { BuildSection, BuildWorkspace } from "./lib/agentic-build/components";
import { buildAnimationConfig as config } from "./lib/agentic-build/config.mjs";

const external = { target: "_blank", rel: "noopener noreferrer" };

function Companion() {
  const { View, play, pause, goToAndStop } = useLottie({
    animationData: cat,
    loop: true,
    autoplay: false,
    rendererSettings: { progressiveLoad: true },
    style: { width: "100%", height: "100%" },
  });
  useEffect(() => {
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => {
      if (motion.matches) goToAndStop(0, true);
      else if (document.hidden) pause();
      else play();
    };
    sync();
    motion.addEventListener("change", sync);
    document.addEventListener("visibilitychange", sync);
    return () => {
      pause();
      motion.removeEventListener("change", sync);
      document.removeEventListener("visibilitychange", sync);
    };
  }, [play, pause, goToAndStop]);
  return (
    <div className="companion-canvas" aria-hidden="true">
      {View}
    </div>
  );
}

function Technologies() {
  const strip = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (strip.current) return setupDesktopStripFallback(window, strip.current);
  }, []);
  return (
    <BuildSection id="toolkit" label="02 // toolkit" className="toolkit">
      <div className="section-meta build-content">
        <span>Tools of the trade</span>
        <span>web / mobile / native</span>
      </div>
      <div
        className="tech-window build-content"
        role="img"
        aria-label={`Technologies: ${data.technologies.join(", ")}`}
      >
        <div className="tech-strip" ref={strip} aria-hidden="true">
          {Array.from({ length: 4 }, (_, index) => (
            <span className="tech-repeat" key={index}>
              {data.technologies.map((tech) => (
                <span key={tech}>
                  {tech}
                  <i>+</i>
                </span>
              ))}
            </span>
          ))}
        </div>
      </div>
    </BuildSection>
  );
}

type Filter = "All work" | "In progress" | "Prototype";
function Projects() {
  const [filter, setFilter] = useState<Filter>("All work");
  const grid = useRef<HTMLDivElement>(null);
  const transition = useRef<ViewTransition | null>(null);
  const filterRequest = useRef(0);
  const desiredFilter = useRef<Filter>("All work");
  useEffect(
    () => () => {
      filterRequest.current++;
      transition.current?.skipTransition();
    },
    [],
  );
  const selectFilter = (next: Filter) => {
    if (next === desiredFilter.current) return;
    desiredFilter.current = next;
    const request = ++filterRequest.current;
    const update = () => {
      if (request === filterRequest.current) flushSync(() => setFilter(next));
    };
    const flash = () =>
      grid.current?.querySelector(".reframe")?.animate(
        [
          { opacity: 0, transform: "scale(.995)" },
          { opacity: 0.8, offset: 0.35 },
          { opacity: 0, transform: "scale(1)" },
        ],
        { duration: config.reframeMs, easing: "ease-out" },
      );
    transition.current?.skipTransition();
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      update();
      return;
    }
    if (document.startViewTransition) {
      transition.current = document.startViewTransition(update);
      // A skipped transition still applies the update; rejection must not become an unhandled error.
      void transition.current.ready.then(flash, () => {});
    } else {
      update();
      flash();
    }
  };
  const count = data.projects.filter(
    (project) => filter === "All work" || project.status === filter,
  ).length;
  return (
    <BuildSection
      id="projects"
      label="03 // projects"
      className="section-block projects-section"
    >
      <div className="section-meta build-content">
        <span>03 // projects</span>
        <span>Selected works / 2026</span>
      </div>
      <div className="section-heading build-content">
        <h2>
          Things I&apos;m
          <br />
          <span>building.</span>
        </h2>
        <p>
          Web workspaces, local language tools,
          <br className="desktop-break" /> and pixel-art worlds.
        </p>
      </div>
      <div className="project-toolbar build-content">
        <div
          className="filters"
          role="group"
          aria-label="Filter projects by status"
        >
          {(["All work", "In progress", "Prototype"] as Filter[]).map(
            (value) => (
              <button
                key={value}
                type="button"
                aria-pressed={filter === value}
                onClick={() => selectFilter(value)}
              >
                {value}
              </button>
            ),
          )}
        </div>
        <span className="result-count" role="status" aria-live="polite">
          {String(count).padStart(2, "0")} projects
        </span>
      </div>
      <div className="project-grid" ref={grid}>
        <div className="reframe" aria-hidden="true" />
        {data.projects.map((project, index) => (
          <article
            key={project.title}
            hidden={filter !== "All work" && project.status !== filter}
            className={`project-card build-content project-${project.title.toLowerCase()}`}
            data-build-item
            style={
              {
                "--build-index": Math.min(index, config.maxStaggerItems - 1),
              } as CSSProperties
            }
          >
            <div className="project-preview build-media">
              <Image
                src={project.preview}
                alt={project.previewAlt}
                width={project.title === "UP77" ? 1280 : 1440}
                height={project.title === "UP77" ? 720 : 900}
                sizes="(max-width: 700px) calc(100vw - 40px), (max-width: 1200px) 50vw, 570px"
              />
              <span className="preview-index" aria-hidden="true">
                0{index + 1} / {project.title.toLowerCase()}
              </span>
            </div>
            <div className="project-body">
              <div className="project-title">
                <h3>{project.title}</h3>
                <span className="project-status">{project.status}</span>
              </div>
              <p>{project.desc}</p>
              <ul
                className="project-tags"
                aria-label={`${project.title} technologies`}
              >
                {project.tags.map((tag) => (
                  <li key={tag}>{tag}</li>
                ))}
              </ul>
              {project.href ? (
                <a
                  href={project.href}
                  {...external}
                  className="project-link"
                  aria-label={`View ${project.title} on GitHub (opens in a new tab)`}
                >
                  View on GitHub <span aria-hidden="true">[ open source ]</span>
                </a>
              ) : (
                <p className="private-label">
                  Private repository{" "}
                  <span aria-hidden="true">[ local work ]</span>
                </p>
              )}
            </div>
            <span className="card-crosshair" aria-hidden="true">
              +
            </span>
          </article>
        ))}
      </div>
    </BuildSection>
  );
}

export default function Home() {
  return (
    <BuildWorkspace>
      <a className="skip-link" href="#main-content">
        Skip to content
      </a>
      <header className="site-header">
        <a href="#top" className="wordmark" aria-label="Sanju, back to top">
          Sanju<span>_</span>
        </a>
        <nav aria-label="Main navigation">
          <a href="#projects">Projects</a>
          <a href="#about">About</a>
          <a href="#contact">Hi!</a>
        </nav>
        <span className="header-note">A personal workspace</span>
      </header>
      <main id="main-content" tabIndex={-1}>
        <BuildSection id="top" label="01 // hero" className="hero" immediate>
          <div className="section-meta build-content">
            <span>01 // portfolio</span>
            <span>Sanju / Frontend Developer</span>
          </div>
          <div className="hero-grid">
            <div className="hero-copy">
              <p className="eyebrow build-content">{data.greeting}</p>
              <h1 className="build-content">
                Frontend
                <br />
                <span>developer.</span>
              </h1>
              <p className="hero-description build-content">{data.intro}</p>
              <div className="hero-actions build-content">
                <a href="#projects" className="button button-primary">
                  My work
                  <span className="action-hint" aria-hidden="true">
                    [ explore ]
                  </span>
                </a>
                <a
                  href={data.email + "?subject=Resume%20request"}
                  className="button button-secondary"
                >
                  Request résumé
                </a>
              </div>
            </div>
            <div className="companion build-content">
              <div className="companion-meta">
                <span>cat.json</span>
                <span>●</span>
              </div>
              <div className="companion-stage build-media">
                <Companion />
              </div>
              <div className="companion-caption">
                <span>A little personality.</span>
                <span aria-hidden="true">+</span>
              </div>
            </div>
          </div>
          <div className="hero-bottom build-content">
            <span>
              Currently at{" "}
              <a href={data.companyUrl} {...external}>
                {data.company}
              </a>
            </span>
            <span>
              Scroll to assemble the rest <span aria-hidden="true">↓</span>
            </span>
          </div>
        </BuildSection>
        <Technologies />
        <Projects />
        <BuildSection
          id="about"
          label="04 // about"
          className="section-block about-section"
        >
          <div className="section-meta build-content">
            <span>04 // about</span>
            <span>The person behind the pixels</span>
          </div>
          <div className="about-grid">
            <h2 className="build-content">
              About
              <br />
              <span>me.</span>
            </h2>
            <div className="about-copy build-content">
              <p className="about-greeting">{data.aboutGreeting}</p>
              <p>
                {data.aboutBefore}{" "}
                <a href={data.companyUrl} {...external}>
                  {data.company}
                </a>
                {data.aboutAfter}
              </p>
              <div className="about-signature" aria-hidden="true">
                Sanju<span>_</span>
              </div>
            </div>
          </div>
        </BuildSection>
        <BuildSection
          id="contact"
          label="05 // contact"
          className="section-block contact-section"
        >
          <div className="section-meta build-content">
            <span>05 // contact</span>
            <span>Good things start with a hello</span>
          </div>
          <div className="contact-grid">
            <div className="build-content">
              <h2>{data.contactTitle}</h2>
              <p>{data.contactCopy}</p>
              <a className="button button-primary" href={data.email}>
                Send an Email
                <span className="action-hint" aria-hidden="true">
                  [ say hello ]
                </span>
              </a>
            </div>
            <div className="socials build-content">
              {data.socials.map((social) => (
                <a
                  key={social.label}
                  href={social.href}
                  {...(social.label === "Email" ? {} : external)}
                >
                  <span>{social.label}</span>
                  <span className="social-handle">{social.handle}</span>
                </a>
              ))}
            </div>
          </div>
        </BuildSection>
      </main>
      <footer>
        <a href="#top" className="wordmark">
          Sanju<span>_</span>
        </a>
        <p>
          © {new Date().getFullYear()} — {data.footer}
        </p>
        <a href="#top">Back to top</a>
      </footer>
    </BuildWorkspace>
  );
}
