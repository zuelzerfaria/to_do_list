import { TaskCard } from "./TaskCard";
import type { Task } from "@/lib/types";

export function TaskList({
  tasks,
  emptyMessage = "Nenhuma tarefa por aqui.",
}: {
  tasks: Task[];
  emptyMessage?: string;
}) {
  if (tasks.length === 0) {
    return (
      <p className="text-center opacity-60 py-10">{emptyMessage}</p>
    );
  }
  return (
    <ul className="space-y-2">
      {tasks.map((t) => (
        <TaskCard key={t.id} task={t} />
      ))}
    </ul>
  );
}
