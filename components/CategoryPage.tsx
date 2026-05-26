import { getActiveTasks } from "@/lib/tasks";
import { TaskList } from "@/components/TaskList";
import { CATEGORY_LABEL, type Category } from "@/lib/types";

export async function CategoryPage({ category }: { category: Category }) {
  const tasks = await getActiveTasks({ category });
  return (
    <main className="flex-1 max-w-3xl w-full mx-auto px-4 py-6">
      <h1 className="text-2xl font-bold mb-4">{CATEGORY_LABEL[category]}</h1>
      <TaskList tasks={tasks} emptyMessage="Sem tarefas nessa categoria." />
    </main>
  );
}
