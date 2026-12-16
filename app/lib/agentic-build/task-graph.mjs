/** Deterministic dependency scheduling; independent workers run concurrently. */
export function scheduleBuildTasks(tasks) {
  const ids = new Set();
  for (const task of tasks) {
    if (ids.has(task.id)) throw new Error(`Duplicate task: ${task.id}`);
    if (!Number.isFinite(task.duration) || task.duration <= 0)
      throw new Error(`Invalid duration: ${task.id}`);
    ids.add(task.id);
  }
  for (const task of tasks)
    for (const dependency of task.after || [])
      if (!ids.has(dependency))
        throw new Error(`Missing dependency: ${dependency}`);
  const pending = [...tasks],
    completed = new Map(),
    workers = new Map(),
    result = [];
  while (pending.length) {
    const index = pending.findIndex((task) =>
      (task.after || []).every((id) => completed.has(id)),
    );
    if (index < 0) throw new Error("Cycle in construction tasks");
    const [task] = pending.splice(index, 1);
    const start = Math.max(
      workers.get(task.worker) || 0,
      ...(task.after || []).map((id) => completed.get(id).end),
    );
    const scheduled = { ...task, start, end: start + task.duration };
    completed.set(task.id, scheduled);
    workers.set(task.worker, scheduled.end);
    result.push(scheduled);
  }
  return result;
}
