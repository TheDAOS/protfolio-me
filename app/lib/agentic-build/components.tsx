"use client";

import { useEffect, type ReactNode } from "react";
import { setupBuildEngine } from "./engine.mjs";

export function BuildSection({
  id,
  label,
  children,
  className = "",
  immediate = false,
}: {
  id: string;
  label: string;
  children: ReactNode;
  className?: string;
  immediate?: boolean;
}) {
  return (
    <section
      id={id}
      aria-label={label.split(" // ").at(-1)}
      className={`section build-section ${className}`}
      data-build-section={label}
      data-build-state={immediate ? "assembling" : "blueprint"}
      {...(immediate ? { "data-build-immediate": "", "data-enter": "" } : {})}
    >
      <div className="wrap">{children}</div>
      <div
        className="build-overlay"
        data-build-overlay
        data-active="true"
        aria-hidden="true"
      >
        <i className="frame-line frame-top" />
        <i className="frame-line frame-bottom" />
        <i className="frame-line frame-left" />
        <i className="frame-line frame-right" />
        <span className="build-tag">
          {label}
          <span className="build-phase">
            <span className="build-stage build-stage-frame">/ draw frame</span>
            <span className="build-stage build-stage-content">
              / place content
            </span>
            <span className="build-stage build-stage-resolve">
              / settle frame
            </span>
          </span>
        </span>
        <i className="build-scan" />
        <i className="wire-block wire-one" />
        <i className="wire-block wire-two" />
        <i className="build-progress" />
      </div>
      <div
        className="build-workspace"
        data-build-workspace
        aria-hidden="true"
      />
    </section>
  );
}

export function BuildWorkspace({ children }: { children: ReactNode }) {
  useEffect(
    () =>
      setupBuildEngine(window, document, (status) => {
        const output = document.querySelector<HTMLOutputElement>(
          "[data-build-status]",
        );
        if (output) {
          output.dataset.ready = String(status.ready);
          output.textContent = status.ready
            ? "workspace ready"
            : status.active
              ? `assembling ${String(status.complete + 1).padStart(2, "0")}/${String(status.total).padStart(2, "0")}`
              : `${String(status.complete).padStart(2, "0")}/${String(status.total).padStart(2, "0")} assembled`;
        }
      }),
    [],
  );
  return <>{children}</>;
}
