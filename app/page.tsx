import { getActiveTasks } from "@/lib/tasks";
import { TaskList } from "@/components/TaskList";
import { CATEGORY_LABEL, type Category, type Task } from "@/lib/types";

const HOME_ORDER: Category[] = ["faculdade", "trabalho", "pessoal"];

export default async function HomePage() {
  const tasks = await getActiveTasks({ mainOnly: true });
  const grouped = groupForHome(tasks);
  const hasAny = grouped.some(([, items]) => items.length > 0);

  return (
    <main className="flex-1 max-w-3xl w-full mx-auto px-4 py-6">
      <h1 className="text-2xl font-bold mb-4">Tarefas principais</h1>

      {!hasAny ? (
        <p className="text-center opacity-60 py-10">
          Nada na tela principal. Marque tarefas como &quot;principais&quot; ao criar.
        </p>
      ) : (
        <div className="space-y-6">
          {grouped.map(([cat, items]) =>
            items.length === 0 ? null : (
              <section key={cat}>
                <h2 className="text-sm font-semibold uppercase opacity-60 mb-2">
                  {CATEGORY_LABEL[cat]}
                </h2>
                <TaskList tasks={items} />
              </section>
            )
          )}
        </div>
      )}
    </main>
  );
}

function groupForHome(tasks: Task[]): [Category, Task[]][] {
  const map = new Map<Category, Task[]>(
    HOME_ORDER.map((c) => [c, [] as Task[]])
  );
  for (const t of tasks) map.get(t.category)?.push(t);

  // Dentro de cada categoria: nao concluidas primeiro, concluidas no fim
  for (const list of map.values()) {
    list.sort((a, b) => {
      const ac = a.completed_at != null ? 1 : 0;
      const bc = b.completed_at != null ? 1 : 0;
      return ac - bc;
    });
  }

  return HOME_ORDER.map((c) => [c, map.get(c)!]);
}
