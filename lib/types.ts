export type Category = "trabalho" | "faculdade" | "pessoal";

export const CATEGORIES: Category[] = ["trabalho", "faculdade", "pessoal"];

export const CATEGORY_LABEL: Record<Category, string> = {
  trabalho: "Trabalho",
  faculdade: "Faculdade",
  pessoal: "Pessoal",
};

export const CATEGORY_COLOR: Record<Category, string> = {
  trabalho: "#3b82f6", // azul
  faculdade: "#a855f7", // roxo
  pessoal: "#22c55e", // verde
};

export const PALETTE: string[] = [
  "#3b82f6", // azul
  "#a855f7", // roxo
  "#22c55e", // verde
  "#ef4444", // vermelho
  "#f97316", // laranja
  "#eab308", // amarelo
  "#ec4899", // rosa
  "#06b6d4", // ciano
];

export function taskColor(task: { color: string | null; category: Category }): string {
  return task.color ?? CATEGORY_COLOR[task.category];
}

export type Task = {
  id: string;
  user_id: string;
  title: string;
  description: string | null;
  category: Category;
  show_on_main: boolean;

  has_daily_goal: boolean;
  daily_target: number | null;
  total_target: number | null;
  total_progress: number;
  unit: string | null;
  last_checked_date: string | null;

  due_date: string | null;
  color: string | null;

  completed_at: string | null;
  created_at: string;
};
