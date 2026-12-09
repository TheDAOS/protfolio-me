"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { portfolio } from "./portfolio-data.mjs";
import { Icon } from "./ui-icon";

export function ProjectPreview({
  project,
  active,
}: {
  project: (typeof portfolio.projects)[number];
  active: boolean;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [zoomed, setZoomed] = useState(false);
  const [opened, setOpened] = useState(false);
  const slug = project.title.toLowerCase();
  useEffect(() => {
    if (!active) dialog.current?.close();
  }, [active]);
  useEffect(() => {
    if (!opened) return;
    const previous = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    return () => {
      document.documentElement.style.overflow = previous;
    };
  }, [opened]);
  return (
    <>
      <a
        className={`project-image project-image-${slug} build-media m-zoom`}
        data-build-role="media"
        data-build-label="preview"
        href={project.preview}
        aria-label={`Inspect ${project.title} project`}
        onClick={(event) => {
          if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)
            return;
          event.preventDefault();
          setZoomed(false);
          dialog.current?.showModal();
          setOpened(true);
        }}
      >
        <Image
          data-component-part="image"
          src={project.preview}
          alt={project.previewAlt}
          width={project.title === "UP77" ? 1280 : 1440}
          height={project.title === "UP77" ? 720 : 900}
          sizes="(max-width: 700px) calc(100vw - 40px), (max-width: 1023px) calc(100vw - 96px), 820px"
        />
        <span className="preview-hint">
          Inspect project <Icon name="arrow-up-right" />
        </span>
      </a>
      <dialog
        ref={dialog}
        className="project-viewer"
        aria-labelledby={`viewer-${slug}`}
        onClose={() => setOpened(false)}
        onClick={(event) => {
          if (event.target === event.currentTarget) dialog.current?.close();
        }}
      >
        <div className="viewer-body">
          <header className="viewer-header">
            <div>
              <p className="viewer-eyebrow">{project.status}</p>
              <h2 id={`viewer-${slug}`}>{project.title}</h2>
            </div>
            <button
              type="button"
              className="viewer-close"
              autoFocus
              onClick={() => dialog.current?.close()}
            >
              Close <span aria-hidden="true">×</span>
            </button>
          </header>
          <div
            className={`viewer-image ${zoomed ? "is-zoomed" : ""}`}
            tabIndex={0}
            aria-label={`${project.title} image, scroll to inspect when enlarged`}
          >
            <Image
              src={project.preview}
              alt={project.previewAlt}
              width={project.title === "UP77" ? 1280 : 1440}
              height={project.title === "UP77" ? 720 : 900}
              style={
                zoomed
                  ? { width: project.title === "UP77" ? 1280 : 1440 }
                  : undefined
              }
              unoptimized
            />
          </div>
          <div className="viewer-tools">
            <button
              type="button"
              aria-pressed={zoomed}
              onClick={() => setZoomed((value) => !value)}
            >
              {zoomed ? "Fit image" : "Full-size image"}
            </button>
            <a href={project.preview} target="_blank" rel="noopener noreferrer">
              Open original <Icon name="arrow-up-right" />
            </a>
          </div>
          <div className="viewer-notes">
            <div>
              <h3>What it does</h3>
              <p>{project.desc}</p>
            </div>
            <div>
              <h3>Built with</h3>
              <p>{project.tags.join(" / ")}</p>
              {project.href ? (
                <a
                  href={project.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="link"
                >
                  View on GitHub <Icon name="arrow-up-right" />
                </a>
              ) : (
                <p className="viewer-private">
                  <Icon name="lock-keyhole" /> Private repository
                </p>
              )}
            </div>
          </div>
        </div>
      </dialog>
    </>
  );
}
