import { buildAnimationConfig as config } from "./config.mjs";
import { scheduleBuildTasks } from "./task-graph.mjs";
import { projectBuildTasks } from "./project-tasks.mjs";

/** Distinct page recipes share only their operations, not their choreography. */
export function sectionBuildTasks(id, counts = {}) {
  const tasks = [];
  const add = (
    id,
    worker,
    kind,
    target,
    after = [],
    duration = config.componentTextMs,
  ) => tasks.push({ id, worker, kind, target, after, duration });
  const copy = counts.copy || 0;
  if (id === "top") {
    add("rails", 0, "rails", "stage", [], config.componentRailsMs);
    add("name", 1, "text", "name", [], config.componentHeadingMs);
    add("role-first", 1, "copy", "role-first", ["name"]);
    add("role-second", 1, "copy", "role-second", ["role-first"]);
    add("company", 1, "text", "company", ["role-second"]);
    let previous = "rails";
    for (let i = 0; i < copy; i++) {
      const key = `copy-${i}`;
      add(key, 2, "copy", key, [previous]);
      previous = key;
    }
    add(
      "primary",
      2,
      "control",
      "primary",
      [previous],
      config.componentActionMs,
    );
    add("primary-label", 1, "text", "primary-label", ["primary"]);
    add(
      "primary-icon",
      0,
      "chip",
      "primary-icon",
      ["primary"],
      config.componentChipMs,
    );
    add(
      "resume",
      2,
      "control",
      "resume",
      ["primary"],
      config.componentActionMs,
    );
    add("resume-label", 1, "text", "resume-label", ["resume"]);
    add("toolkit-label", 0, "text", "toolkit-label", ["rails"]);
    previous = "toolkit-label";
    for (let i = 0; i < (counts.technologies || 0); i++) {
      const key = `technology-${i}`;
      add(key, 0, "chip", key, [previous], config.componentChipMs);
      previous = key;
    }
    add(
      "verify",
      0,
      "verify",
      "toolkit",
      [previous, "resume-label", "primary-icon"],
      config.componentVerifyMs,
    );
  } else if (id === "about") {
    add("rails", 0, "rails", "stage", [], config.componentRailsMs);
    add("heading", 1, "text", "heading", [], config.componentHeadingMs);
    add("role", 1, "text", "role", ["heading"]);
    add(
      "companion-surface",
      0,
      "surface",
      "companion-surface",
      ["rails"],
      config.componentSurfaceMs,
    );
    add(
      "companion",
      2,
      "media",
      "companion",
      ["companion-surface"],
      config.componentMediaMs,
    );
    let previous = "role";
    for (let i = 0; i < copy; i++) {
      const key = `copy-${i}`;
      add(key, 1, "copy", key, [previous]);
      previous = key;
    }
    add(
      "signature",
      1,
      "chip",
      "signature",
      [previous],
      config.componentChipMs,
    );
    add(
      "pause",
      0,
      "control",
      "pause",
      ["companion"],
      config.componentActionMs,
    );
    add("pause-label", 1, "text", "pause-label", ["pause", "signature"]);
    add(
      "verify",
      0,
      "verify",
      "stage",
      ["pause-label"],
      config.componentVerifyMs,
    );
  } else if (id === "contact") {
    add("rails", 0, "rails", "stage", [], config.componentRailsMs);
    add("heading", 1, "text", "heading", [], config.componentHeadingMs);
    add("plus", 0, "control", "plus", ["rails"], config.componentActionMs);
    add("plus-icon", 2, "chip", "plus-icon", ["plus"], config.componentChipMs);
    let previous = "heading";
    for (let i = 0; i < copy; i++) {
      const key = `copy-${i}`;
      add(key, 1, "copy", key, [previous]);
      previous = key;
    }
    add("email", 0, "control", "email", [previous], config.componentActionMs);
    add("email-label", 1, "text", "email-label", ["email"]);
    add(
      "email-icon",
      1,
      "chip",
      "email-icon",
      ["email-label"],
      config.componentChipMs,
    );
    let last = "rails",
      lastHandle = "plus-icon";
    for (let i = 0; i < (counts.socials || 0); i++) {
      const key = `social-${i}`;
      add(key, 0, "row", key, [last], config.componentActionMs);
      last = key;
      const label = `social-label-${i}`,
        handle = `social-handle-${i}`;
      add(label, 2, "text", label, [key, lastHandle]);
      add(handle, 2, "copy", handle, [label]);
      lastHandle = handle;
    }
    add(
      "footer-mark",
      0,
      "chip",
      "footer-mark",
      [last],
      config.componentChipMs,
    );
    add("footer-copy", 1, "text", "footer-copy", ["footer-mark", "email-icon"]);
    add(
      "footer-back",
      2,
      "control",
      "footer-back",
      ["footer-mark", lastHandle],
      config.componentActionMs,
    );
    add(
      "verify",
      0,
      "verify",
      "stage",
      ["footer-copy", "footer-back"],
      config.componentVerifyMs,
    );
  } else return [];
  const scheduled = scheduleBuildTasks(tasks);
  const available =
    config.totalMs - config.componentHoldMs - config.cursorExitMs;
  const scale = Math.min(
    1,
    available / Math.max(...scheduled.map((t) => t.end)),
  );
  return scheduled.map((t) => ({
    ...t,
    start: t.start * scale,
    end: t.end * scale,
    duration: t.duration * scale,
  }));
}

export function collectSectionScene(section, interaction = false) {
  const query = (selector) => section.querySelector(selector);
  const part = (name) => query(`[data-component-part="${name}"]`);
  const list = (name) => [
    ...section.querySelectorAll(`[data-component-part="${name}"]`),
  ];
  let elements = {},
    tasks,
    workerNames = ["layout.01", "type.02", "media.03"];
  const mirrors = new Map();
  if (section.id === "projects") {
    const panel = query(".work-panel.is-active");
    if (!panel) return null;
    elements = {
      stage: panel,
      surface: panel.querySelector(".project-image"),
      image: panel.querySelector('[data-component-part="image"]'),
      heading: query(".work-heading"),
      tabs: query(".project-tabs"),
      title: panel.querySelector('[data-component-part="title"]'),
      meta: panel.querySelector('[data-component-part="meta"]'),
      action: panel.querySelector(".project-source,.private-label"),
      "action-label": panel.querySelector(
        '[data-component-part="action-label"]',
      ),
    };
    const copies = [...panel.querySelectorAll('[data-component-part="copy"]')],
      chips = [...panel.querySelectorAll('[data-component-part="chip"]')];
    copies.forEach((el, i) => (elements[`copy-${i}`] = el));
    chips.forEach((el, i) => (elements[`chip-${i}`] = el));
    tasks = projectBuildTasks(copies.length, chips.length, interaction);
  } else {
    const copies = list("copy");
    copies.forEach((el, i) => (elements[`copy-${i}`] = el));
    if (section.id === "top") {
      Object.assign(elements, {
        stage: query(".hero-bottom"),
        toolkit: query(".toolkit"),
      });
      for (const key of [
        "name",
        "role-first",
        "role-second",
        "company",
        "primary",
        "primary-label",
        "primary-icon",
        "resume",
        "resume-label",
        "toolkit-label",
      ])
        elements[key] = part(key);
      const technologies = [
        ...section.querySelectorAll(
          ".tech-repeat:first-child [data-component-part]",
        ),
      ];
      technologies.forEach((el, i) => {
        const key = `technology-${i}`;
        elements[key] = el;
        mirrors.set(el, list(key).slice(1));
      });
      tasks = sectionBuildTasks("top", {
        copy: copies.length,
        technologies: technologies.length,
      });
      workerNames = ["layout.01", "type.02", "controls.03"];
    } else if (section.id === "about") {
      elements.stage = query(".about-grid");
      for (const key of [
        "heading",
        "role",
        "companion-surface",
        "companion",
        "signature",
        "pause",
        "pause-label",
      ])
        elements[key] = part(key);
      tasks = sectionBuildTasks("about", { copy: copies.length });
    } else if (section.id === "contact") {
      elements.stage = query(".contact-body");
      for (const key of [
        "heading",
        "plus",
        "plus-icon",
        "email",
        "email-label",
        "email-icon",
        "footer-mark",
        "footer-copy",
        "footer-back",
      ])
        elements[key] = part(key);
      const socials = list("social");
      socials.forEach((el, i) => {
        elements[`social-${i}`] = el;
        elements[`social-label-${i}`] = el.querySelector(".social-name");
        elements[`social-handle-${i}`] = el.querySelector(".social-handle");
      });
      tasks = sectionBuildTasks("contact", {
        copy: copies.length,
        socials: socials.length,
      });
      workerNames = ["layout.01", "type.02", "links.03"];
    } else return null;
  }
  return { elements, tasks, workerNames, mirrors };
}
