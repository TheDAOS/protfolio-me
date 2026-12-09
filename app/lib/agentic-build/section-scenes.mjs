import {
  taskBuilder,
  finishTasks,
  workerNames,
} from "./construction-tasks.mjs";
import { projectBuildTasks } from "./project-tasks.mjs";

export const heroStructure = [
  ["structure-top", 0, "lineX"],
  ["structure-right", 0, "lineY"],
  ["structure-left", 7, "lineY"],
  ["structure-bottom", 7, "lineX"],
  ["structure-axis", 7, "lineY"],
  ["structure-web", 8, "surface"],
  ["structure-web-bar", 8, "lineX"],
  ["structure-web-icon", 8, "chip"],
  ["structure-web-label", 8, "copy"],
  ["structure-phone", 9, "surface"],
  ["structure-phone-icon", 9, "chip"],
  ["structure-phone-label", 9, "copy"],
];

export function sectionBuildTasks(id, counts = {}) {
  const { tasks, add } = taskBuilder();
  const copy = (after) => {
    let previous = after;
    for (let i = 0; i < (counts.copy || 0); i++)
      previous = add(`copy-${i}`, 3, "copy", `copy-${i}`, [previous]);
    return previous;
  };
  if (id !== "top") add("rails", 0, "rails", "stage");
  if (id === "top") {
    add("name", 1, "resize");
    add("role-first", 2, "copy");
    add("role-second", 2, "copy", "role-second", ["role-first"]);
    add("company", 2, "text", "company", ["role-second"]);
    copy("role-first");
    add("primary", 4, "expand");
    add("primary-label", 4, "copy", "primary-label", ["primary"]);
    add("primary-icon", 4, "chip", "primary-icon", ["primary-label"]);
    add("resume", 5, "control");
    add("resume-label", 5, "copy", "resume-label", ["resume"]);
    add("toolkit-label", 6, "text");
    for (let i = 0; i < (counts.technologies || 0); i++)
      add(`technology-${i}`, 6, "chip", `technology-${i}`, ["toolkit-label"]);
    const content = tasks.map((t) => t.id);
    // These are permanent structure, not temporary outlines of finished text.
    for (const [name, worker, kind] of heroStructure) {
      add(name, worker, kind, name, content);
    }
  } else if (id === "about") {
    add("heading", 1, "text");
    add("role", 5, "text", "role", ["rails"]);
    add("companion-surface", 0, "surface", "companion-surface", ["rails"]);
    add("companion", 2, "media", "companion", ["companion-surface"]);
    for (let i = 0; i < (counts.headingWords || 2); i++)
      add(`heading-word-${i}`, 1, "copy", `heading-word-${i}`, ["heading"]);
    add("about-company", 5, "copy", "about-company", ["role"]);
    const last = copy("heading");
    add("signature", 5, "chip", "signature", [last]);
    add("pause", 4, "control", "pause", ["companion-surface"]);
    add("pause-label", 1, "copy", "pause-label", ["pause", "companion"]);
  } else if (id === "contact") {
    add("heading", 1, "text");
    add("plus", 0, "control", "plus", ["rails"]);
    add("plus-icon", 5, "chip", "plus-icon", ["plus"]);
    copy("heading");
    add("email", 4, "control", "email", ["rails"]);
    add("email-label", 1, "copy", "email-label", ["email"]);
    add("email-icon", 5, "chip", "email-icon", ["email"]);
    add("copy-email", 4, "control", "copy-email", ["email-label"]);
    let last = "rails";
    for (let i = 0; i < (counts.socials || 0); i++) {
      last = add(`social-${i}`, 0, "row", `social-${i}`, ["rails"]);
      add(`social-label-${i}`, 2, "text", `social-label-${i}`, [last]);
      add(`social-handle-${i}`, 2, "copy", `social-handle-${i}`, [
        `social-label-${i}`,
      ]);
    }
    add("footer-mark", 5, "chip", "footer-mark", [last]);
    add("footer-copy", 1, "copy", "footer-copy", ["footer-mark"]);
    add("footer-back", 4, "control", "footer-back", ["footer-mark"]);
  } else return [];
  return finishTasks(tasks);
}

export function collectSectionScene(section, interaction = false) {
  const query = (selector) => section.querySelector(selector);
  const part = (name) => query(`[data-component-part="${name}"]`);
  const list = (name) => [
    ...section.querySelectorAll(`[data-component-part="${name}"]`),
  ];
  let elements = {},
    tasks,
    names = workerNames;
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
    const tabs = [...query(".project-tabs").querySelectorAll("button")];
    tabs.forEach((el, i) => {
      elements[`tab-${i}`] = el;
      elements[`tab-label-${i}`] = el.querySelector(".tab-title");
      elements[`tab-cross-${i}`] = el.querySelector(".tab-cross");
      elements[`tab-number-${i}`] = el.querySelector(".tab-number");
      elements[`tab-status-${i}`] = el.querySelector(".tab-status");
    });
    tasks = projectBuildTasks(
      copies.length,
      chips.length,
      interaction,
      tabs.length,
    );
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
      for (const [key] of heroStructure) elements[key] = part(key);
      names = [
        "frame.01",
        "name.02",
        "role.03",
        "copy.04",
        "primary.05",
        "resume.06",
        "toolkit.07",
        "grid.08",
        "web.09",
        "mobile.10",
      ];
      tasks = sectionBuildTasks("top", {
        copy: copies.length,
        technologies: technologies.length,
      });
    } else if (section.id === "about") {
      elements.stage = query(".about-grid");
      for (const key of [
        "heading",
        "role",
        "companion-surface",
        "companion",
        "signature",
        "about-company",
        "pause",
        "pause-label",
      ])
        elements[key] = part(key);
      const words = list("heading-word");
      words.forEach((el, i) => (elements[`heading-word-${i}`] = el));
      tasks = sectionBuildTasks("about", {
        copy: copies.length,
        headingWords: words.length,
      });
    } else if (section.id === "contact") {
      names = [
        "rows.01",
        "type.02",
        "social.03",
        "copy.04",
        "actions.05",
        "details.06",
      ];
      elements.stage = query(".contact-body");
      for (const key of [
        "heading",
        "plus",
        "plus-icon",
        "email",
        "email-label",
        "email-icon",
        "copy-email",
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
    } else return null;
  }
  return { elements, tasks, workerNames: names, mirrors };
}
