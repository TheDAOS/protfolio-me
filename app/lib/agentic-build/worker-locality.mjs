/** Keep fast travel local. A distant task gets its own worker at its work site.
 * Scheduling/dependencies remain unchanged; no frame loop or layout writes.
 */
export function localizeWorkers(tasks, geometry, names, radius) {
  const workers = [];
  const lanes = new Map();
  const localized = tasks.map((task) => {
    const { entry, exit } = geometry(task);
    let lane = lanes.get(task.worker);
    if (
      !lane ||
      Math.hypot(entry.x - lane.end.x, entry.y - lane.end.y) > radius
    ) {
      lane = { index: workers.length, end: entry };
      lanes.set(task.worker, lane);
      const role = names[task.worker]?.split(".")[0] || "build";
      workers.push(`${role}.${String(workers.length + 1).padStart(2, "0")}`);
    }
    lane.end = exit;
    return { ...task, worker: lane.index };
  });
  return { tasks: localized, workerNames: workers };
}
