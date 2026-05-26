import { getActiveTasks } from "@/lib/tasks";
import { TaskList } from "@/components/TaskList";

export default async function HomePage() {
  const tasks = await getActiveTasks({ mainOnly: true });
  return (
    <main className="flex-1 max-w-3xl w-full mx-auto px-4 py-6">
      <h1 className="text-2xl font-bold mb-4">Tarefas principais</h1>
      <TaskList
        tasks={tasks}
        emptyMessage='Nada na tela principal. Marque tarefas como "principais" ao criar.'
      />
    </main>
  );
}
