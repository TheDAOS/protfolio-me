"use client";

import Image from "next/image";
import {
  Fragment,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
} from "react";
import { flushSync } from "react-dom";
import { useLottie } from "lottie-react";
import cat from "@/lottie/cat.json";
import { portfolio as data } from "./portfolio-data.mjs";
import { BuildSection, BuildWorkspace } from "./lib/agentic-build/components";
import { startParallelBuild } from "./lib/agentic-build/parallel-build.mjs";
import { buildAnimationConfig as config } from "./lib/agentic-build/config.mjs";
import { setupDesktopStripFallback } from "./tech-strip-fallback.mjs";

const external = { target: "_blank", rel: "noopener noreferrer" };
const slugs = data.projects.map((project) => project.title.toLowerCase());
function Mark() {
  return (
    <span className="site-mark" aria-hidden="true">
      <i />
      <i />
      <i />
      <i />
    </span>
  );
}
function SectionIndex({ number, label }: { number: string; label: string }) {
  return (
    <p className="section-index">
      <span>{number}</span>
      <span>{label}</span>
    </p>
  );
}
function Technologies() {
  const strip = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (strip.current) return setupDesktopStripFallback(window, strip.current);
  }, []);
  return (
    <div
      className="toolkit build-content"
      data-build-role="layout"
      data-build-label="toolkit"
      id="toolkit"
    >
      <span className="toolkit-label">Working with</span>
      <div
        className="tech-window"
        role="img"
        aria-label={`Technologies: ${data.technologies.join(", ")}`}
      >
        <div ref={strip} className="tech-strip" aria-hidden="true">
          {[0, 1, 2, 3].map((index) => (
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
    </div>
  );
}

function ProjectPreview({
  project,
}: {
  project: (typeof data.projects)[number];
}) {
  const className = `project-image project-image-${project.title.toLowerCase()} build-media`;
  const preview = (
    <Image
      data-component-part="image"
      src={project.preview}
      alt={project.previewAlt}
      width={project.title === "UP77" ? 1280 : 1440}
      height={project.title === "UP77" ? 720 : 900}
      sizes="(max-width: 700px) calc(100vw - 40px), (max-width: 1023px) calc(100vw - 96px), 820px"
    />
  );
  return project.href ? (
    <a
      className={`${className} m-zoom`}
      data-build-role="media"
      data-build-label="preview"
      href={project.href}
      {...external}
      aria-label={`View ${project.title} repository (opens in a new tab)`}
    >
      {preview}
    </a>
  ) : (
    <div
      className={className}
      data-build-role="media"
      data-build-label="preview"
    >
      {preview}
    </div>
  );
}

function ProjectStage() {
  const [active, setActive] = useState(0);
  const desired = useRef(0);
  const request = useRef({ id: 0 });
  const stage = useRef<HTMLDivElement>(null);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const transition = useRef<ViewTransition | null>(null);
  useEffect(() => {
    const sequence = request.current;
    const readUrl = () => {
      sequence.id++;
      transition.current?.skipTransition();
      const index = slugs.indexOf(
        new URL(location.href).searchParams.get("project") ?? slugs[0],
      );
      desired.current = Math.max(0, index);
      setActive(desired.current);
    };
    readUrl();
    addEventListener("popstate", readUrl);
    return () => {
      sequence.id++;
      transition.current?.skipTransition();
      removeEventListener("popstate", readUrl);
    };
  }, []);
  const choose = (index: number) => {
    if (index === desired.current) return;
    desired.current = index;
    const id = ++request.current.id;
    transition.current?.skipTransition();
    const commit = () => {
      if (id !== request.current.id) return;
      flushSync(() => setActive(index));
      const url = new URL(location.href);
      if (index === 0) url.searchParams.delete("project");
      else url.searchParams.set("project", slugs[index]);
      history.replaceState(null, "", url);
    };
    const flash = () => {
      if (
        id !== request.current.id ||
        matchMedia("(prefers-reduced-motion: reduce)").matches
      )
        return;
      const section = stage.current?.closest<HTMLElement>(
        "[data-build-section]",
      );
      if (section?.dataset.buildState === "hydrated")
        startParallelBuild(window, section, true);
      stage.current?.querySelector(".interaction-frame")?.animate(
        [
          { opacity: 0, transform: "scale(.995)" },
          { opacity: 1, offset: 0.25 },
          { opacity: 0, transform: "scale(1)" },
        ],
        { duration: config.reframeMs, easing: "ease-out" },
      );
      stage.current
        ?.querySelector(".work-panel.is-active .project-image")
        ?.animate([{ transform: "scale(.985)" }, { transform: "scale(1)" }], {
          duration: config.interactionFrameMs + config.detailMs,
          easing: "cubic-bezier(.2,.8,.2,1)",
        });
    };
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      commit();
      return;
    }
    if (document.startViewTransition) {
      transition.current = document.startViewTransition(commit);
      void transition.current.ready.then(flash, () => {});
    } else {
      commit();
      flash();
    }
  };
  const onKey = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    let next = index;
    if (event.key === "ArrowRight") next = (index + 1) % data.projects.length;
    else if (event.key === "ArrowLeft")
      next = (index + data.projects.length - 1) % data.projects.length;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = data.projects.length - 1;
    else return;
    event.preventDefault();
    tabs.current[next]?.focus();
    choose(next);
  };
  return (
    <>
      <div
        className="work-heading build-content"
        data-build-role="layout"
        data-build-label="heading"
      >
        <h2>
          Selected work<span className="heading-dot">.</span>
        </h2>
        <span className="work-count">03 projects</span>
      </div>
      <div
        className="project-tabs build-content"
        data-build-role="controls"
        role="tablist"
        aria-label="Selected projects"
      >
        {data.projects.map((project, index) => (
          <button
            type="button"
            role="tab"
            key={project.title}
            ref={(el) => {
              tabs.current[index] = el;
            }}
            id={`tab-${slugs[index]}`}
            aria-controls={`work-${slugs[index]}`}
            aria-selected={active === index}
            tabIndex={active === index ? 0 : -1}
            onKeyDown={(event) => onKey(event, index)}
            onClick={() => choose(index)}
          >
            <span className="tab-number" aria-hidden="true">
              0{index + 1}
            </span>
            <span>{project.title}</span>
            <span className="tab-status">{project.status}</span>
            <span className="tab-cross" aria-hidden="true">
              +
            </span>
          </button>
        ))}
      </div>
      <div className="work-panels build-content" ref={stage}>
        <div className="interaction-frame" aria-hidden="true" />
        {data.projects.map((project, index) => (
          <article
            key={project.title}
            role="tabpanel"
            id={`work-${slugs[index]}`}
            aria-labelledby={`tab-${slugs[index]}`}
            className={`work-panel ${active === index ? "is-active" : ""}`}
          >
            <ProjectPreview project={project} />
            <div
              className="project-copy"
              data-build-role="type"
              data-build-label="project copy"
            >
              <div className="project-meta" data-component-part="meta">
                <span>0{index + 1} / 03</span>
                <span>{project.status}</span>
              </div>
              <h3 data-component-part="title">{project.title}</h3>
              <p className="project-description">
                {project.desc.split(/(?<=, )/).map((part, index) => (
                  <span key={index} data-component-part="copy">
                    {part}
                  </span>
                ))}
              </p>
              <ul
                className="project-tags"
                aria-label={`${project.title} technologies`}
              >
                {project.tags.map((tag) => (
                  <li key={tag} data-component-part="chip">
                    {tag}
                  </li>
                ))}
              </ul>
              {project.href ? (
                <a
                  className="project-source link"
                  href={project.href}
                  {...external}
                  aria-label={`View ${project.title} on GitHub (opens in a new tab)`}
                >
                  <span data-component-part="action-label">View on GitHub</span>
                </a>
              ) : (
                <p className="private-label">
                  <span aria-hidden="true">▧</span>{" "}
                  <span data-component-part="action-label">
                    Private repository
                  </span>
                </p>
              )}
            </div>
          </article>
        ))}
      </div>
      <p className="project-live sr-only" role="status" aria-live="polite">
        Showing {data.projects[active].title}
      </p>
    </>
  );
}

function Companion() {
  const [paused, setPaused] = useState(false);
  const { View, play, pause, goToAndStop } = useLottie({
    animationData: cat,
    loop: true,
    autoplay: false,
    style: { width: "100%", height: "100%" },
  });
  useEffect(() => {
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => {
      if (motion.matches) goToAndStop(0, true);
      else if (paused || document.hidden) pause();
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
  }, [paused, play, pause, goToAndStop]);
  return (
    <div className="companion-stage">
      <div className="companion-canvas" aria-hidden="true">
        {View}
      </div>
      <button
        type="button"
        className="animation-toggle"
        aria-pressed={paused}
        onClick={() => setPaused((value) => !value)}
      >
        {paused ? "Play animation" : "Pause animation"}
        <span aria-hidden="true">{paused ? "▷" : "Ⅱ"}</span>
      </button>
    </div>
  );
}

export default function Home() {
  return (
    <BuildWorkspace>
      <header className="nav site-header">
        <div className="wrap header-inner">
          <a className="skip-link" href="#main-content">
            Skip to content
          </a>
          <a className="wordmark" href="#top" aria-label="Sanju, back to top">
            <Mark />
            <span>Sanju</span>
          </a>
          <nav aria-label="Main navigation">
            <a href="#projects">Projects</a>
            <a href="#about">About</a>
            <a href="#contact">Contact</a>
          </nav>
          {config.hud && (
            <output
              className="build-status"
              data-build-status
              aria-hidden="true"
            >
              assembling 01/04
            </output>
          )}
        </div>
      </header>
      <button
        className="finish-build"
        type="button"
        onClick={() => window.dispatchEvent(new Event("build:finish"))}
      >
        Finish animation <span aria-hidden="true">↗</span>
      </button>
      <main id="main-content" tabIndex={-1}>
        <BuildSection
          id="top"
          label="01 // introduction"
          className="hero"
          immediate
        >
          <div className="hero-topline build-content">
            <SectionIndex number="01" label="Personal portfolio" />
            <span>{data.greeting}</span>
          </div>
          <div className="name-stage">
            <h1
              className="hero-name build-content"
              data-build-role="type"
              data-build-label="name"
            >
              Sanju<span className="name-period">.</span>
              <span className="sr-only"> — Frontend developer</span>
            </h1>
            <span className="name-measure" aria-hidden="true">
              &lt; / &gt;
            </span>
          </div>
          <div className="hero-bottom build-content">
            <div className="hero-role">
              <p data-build-role="layout" data-build-label="role">
                Frontend
                <br />
                developer.
              </p>
              <span data-build-role="type" data-build-label="company">
                Currently at{" "}
                <a className="link" href={data.companyUrl} {...external}>
                  {data.company}
                </a>
              </span>
            </div>
            <div className="hero-intro">
              <p data-build-role="controls" data-build-label="intro">
                {data.intro}
              </p>
              <div
                className="btn-row"
                data-build-role="controls"
                data-build-label="actions"
              >
                <a className="btn btn--primary" href="#projects">
                  View projects <span aria-hidden="true">+</span>
                </a>
                <a
                  className="btn btn--secondary"
                  href={data.email + "?subject=Resume%20request"}
                >
                  Request résumé
                </a>
              </div>
            </div>
          </div>
          <Technologies />
        </BuildSection>
        <BuildSection
          id="projects"
          label="02 // projects"
          className="projects-section ground-inverse"
        >
          <SectionIndex number="02" label="Projects / index" />
          <ProjectStage />
        </BuildSection>
        <BuildSection id="about" label="03 // about" className="about-section">
          <div
            className="about-heading build-content"
            data-build-role="layout"
            data-build-label="heading"
          >
            <SectionIndex number="03" label="About me" />
            <h2>{data.aboutGreeting}</h2>
          </div>
          <div className="about-grid">
            <div
              className="about-copy build-content"
              data-build-role="type"
              data-build-label="bio"
            >
              <p className="about-role">
                {data.aboutBefore}{" "}
                <a className="link" href={data.companyUrl} {...external}>
                  {data.company}
                </a>
                .
              </p>
              <p className="about-statement">{data.aboutAfter.slice(2)}</p>
              <span className="about-signature" aria-hidden="true">
                Sanju /
              </span>
            </div>
            <div
              className="about-art build-content"
              data-build-role="media"
              data-build-label="companion"
            >
              <Companion />
            </div>
          </div>
        </BuildSection>
        <BuildSection
          id="contact"
          label="04 // contact"
          className="contact-section"
        >
          <SectionIndex number="04" label="Contact" />
          <div
            className="contact-heading build-content"
            data-build-role="type"
            data-build-label="heading"
          >
            <h2>{data.contactTitle}</h2>
            <a
              className="contact-plus"
              href={data.email}
              aria-label="Send an email to Sanju"
            >
              <span aria-hidden="true">+</span>
            </a>
          </div>
          <div className="contact-body">
            <div
              className="contact-copy build-content"
              data-build-role="layout"
            >
              <p>{data.contactCopy}</p>
              <a className="btn btn--primary" href={data.email}>
                Send an Email <span aria-hidden="true">+</span>
              </a>
            </div>
            <div
              className="contact-socials build-content"
              data-build-role="controls"
            >
              {data.socials.map((social) => (
                <a
                  key={social.label}
                  href={social.href}
                  {...(social.label === "Email" ? {} : external)}
                >
                  <span className="social-name">
                    {social.label}
                    <span aria-hidden="true">↗</span>
                  </span>
                  <span className="social-handle">
                    {social.handle.split(/(?=@)/).map((part, index) => (
                      <Fragment key={index}>
                        {index > 0 && <wbr />}
                        {part}
                      </Fragment>
                    ))}
                  </span>
                </a>
              ))}
            </div>
          </div>
          <footer
            className="page-footer build-content"
            data-build-role="layout"
          >
            <a className="wordmark" href="#top">
              <Mark />
              <span>Sanju</span>
            </a>
            <p>
              © {new Date().getFullYear()} — {data.footer}
            </p>
            <a href="#top">
              Back to top <span aria-hidden="true">↑</span>
            </a>
          </footer>
        </BuildSection>
      </main>
    </BuildWorkspace>
  );
}
