"use client";

import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";
import {
  buildAnimationConfig as config,
  buildCssVariables,
} from "./config.mjs";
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
      aria-label={label}
      className={`build-section ${className}`}
      data-build-section={label}
      data-build-state={immediate ? "assembling" : "blueprint"}
      {...(immediate ? { "data-build-immediate": "" } : {})}
    >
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
          <span className="build-phase" />
        </span>
        <i className="build-scan" />
        <i className="wire-block wire-one" />
        <i className="wire-block wire-two" />
      </div>
      {children}
    </section>
  );
}

export function BuildWorkspace({ children }: { children: ReactNode }) {
  const hud = useRef<HTMLOutputElement>(null);
  useEffect(
    () =>
      setupBuildEngine(window, document, (status) => {
        if (hud.current) {
          hud.current.dataset.ready = String(status.ready);
          hud.current.textContent = status.ready
            ? "✓ workspace ready"
            : status.active
              ? `● compiling ${String(status.complete + 1).padStart(2, "0")}/${String(status.total).padStart(2, "0")} // ${status.active.split(" // ").at(-1)}`
              : `✓ ${String(status.complete).padStart(2, "0")}/${String(status.total).padStart(2, "0")} assembled`;
        }
      }),
    [],
  );
  return (
    <div className="workspace" style={buildCssVariables as CSSProperties}>
      {children}
      {config.hud && (
        <output ref={hud} className="build-hud" aria-hidden="true">
          ● compiling // hero
        </output>
      )}
    </div>
  );
}
