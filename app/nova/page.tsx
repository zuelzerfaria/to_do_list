import { NewTaskForm } from "@/components/NewTaskForm";

export default function NovaPage() {
  return (
    <main className="flex-1 max-w-md w-full mx-auto px-4 py-6">
      <h1 className="text-2xl font-bold mb-4">Nova tarefa</h1>
      <NewTaskForm />
    </main>
  );
}
