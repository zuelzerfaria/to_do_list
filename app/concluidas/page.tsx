import { getCompletedTasks } from "@/lib/tasks";
import { TaskList } from "@/components/TaskList";
import { formatDateBr } from "@/lib/date";
import type { Task } from "@/lib/types";

export default async function ConcluidasPage() {
  const tasks = await getCompletedTasks();
  const groups = groupByDay(tasks);

  return (
    <main className="flex-1 max-w-3xl w-full mx-auto px-4 py-6">
      <h1 className="text-2xl font-bold mb-4">Concluídas</h1>
      {groups.length === 0 ? (
        <p className="text-center opacity-60 py-10">
          Nada por aqui ainda. Tarefas marcadas hoje vão aparecer aqui amanhã.
        </p>
      ) : (
        <div className="space-y-6">
          {groups.map((g) => (
            <section key={g.day}>
              <h2 className="text-sm font-semibold opacity-70 mb-2">
                {formatDateBr(g.day + "T12:00:00Z")}
              </h2>
              <TaskList tasks={g.tasks} />
            </section>
          ))}
        </div>
      )}
    </main>
  );
}

// Para tarefas com due_date vencido sem completed_at, usa o due_date como dia.
function effectiveDay(t: Task): string {
  if (t.completed_at) return t.completed_at.slice(0, 10);
  if (t.due_date) return t.due_date;
  return new Date().toISOString().slice(0, 10);
}

function groupByDay(tasks: Task[]): { day: string; tasks: Task[] }[] {
  const map = new Map<string, Task[]>();
  for (const t of tasks) {
    const day = effectiveDay(t);
    if (!map.has(day)) map.set(day, []);
    map.get(day)!.push(t);
  }
  return Array.from(map.entries())
    .sort((a, b) => (a[0] < b[0] ? 1 : -1))
    .map(([day, tasks]) => ({ day, tasks }));
}
