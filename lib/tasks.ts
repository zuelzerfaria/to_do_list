"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import {
  addDays,
  startOfTodayIso,
  todayDateString,
} from "@/lib/date";
import type { Category, Task } from "@/lib/types";

async function requireUserId(): Promise<string> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  return user.id;
}

// QUERIES -------------------------------------------------------------

export async function getActiveTasks(opts: {
  category?: Category;
  mainOnly?: boolean;
}): Promise<Task[]> {
  await requireUserId();
  const supabase = await createClient();
  const cutoff = startOfTodayIso();
  const today = todayDateString();

  let q = supabase
    .from("tasks")
    .select("*")
    // ainda nao concluida (ou concluida hoje, ainda fica no feed)
    .or(`completed_at.is.null,completed_at.gte.${cutoff}`)
    // due_date nao existe OU ainda esta no futuro/hoje
    .or(`due_date.is.null,due_date.gte.${today}`)
    .order("created_at", { ascending: false });

  if (opts.category) q = q.eq("category", opts.category);
  if (opts.mainOnly) q = q.eq("show_on_main", true);

  const { data, error } = await q;
  if (error) throw error;
  return (data ?? []) as Task[];
}

export async function getCompletedTasks(): Promise<Task[]> {
  await requireUserId();
  const supabase = await createClient();
  const cutoff = startOfTodayIso();
  const today = todayDateString();

  // Concluidas explicitamente (em dias anteriores) OU com due_date no passado
  const { data, error } = await supabase
    .from("tasks")
    .select("*")
    .or(
      `and(completed_at.not.is.null,completed_at.lt.${cutoff}),and(completed_at.is.null,due_date.lt.${today})`
    )
    .order("created_at", { ascending: false });

  if (error) throw error;
  return (data ?? []) as Task[];
}

// Tarefas com due_date no intervalo [today, today+daysAhead), nao concluidas.
export async function getTasksByDueDate(daysAhead: number): Promise<Task[]> {
  await requireUserId();
  const supabase = await createClient();
  const start = todayDateString();
  const end = addDays(start, daysAhead);

  const { data, error } = await supabase
    .from("tasks")
    .select("*")
    .not("due_date", "is", null)
    .gte("due_date", start)
    .lt("due_date", end)
    .is("completed_at", null);

  if (error) throw error;
  return (data ?? []) as Task[];
}

// MUTATIONS (server actions) ------------------------------------------

export async function createTask(formData: FormData) {
  const userId = await requireUserId();
  const supabase = await createClient();

  const hasDailyGoal = formData.get("has_daily_goal") === "on";
  const dueDateRaw = String(formData.get("due_date") ?? "").trim();
  const colorRaw = String(formData.get("color") ?? "").trim();

  const payload = {
    user_id: userId,
    title: String(formData.get("title") ?? "").trim(),
    description: (formData.get("description") as string | null)?.trim() || null,
    category: String(formData.get("category") ?? "pessoal") as Category,
    show_on_main: formData.get("show_on_main") === "on",
    has_daily_goal: hasDailyGoal,
    daily_target: hasDailyGoal
      ? Number(formData.get("daily_target") ?? 0) || null
      : null,
    total_target: hasDailyGoal
      ? Number(formData.get("total_target") ?? 0) || null
      : null,
    unit: hasDailyGoal ? String(formData.get("unit") ?? "").trim() || null : null,
    due_date: dueDateRaw || null,
    color: colorRaw || null,
  };

  if (!payload.title) throw new Error("Titulo e obrigatorio");

  const { error } = await supabase.from("tasks").insert(payload);
  if (error) throw error;

  revalidatePath("/", "layout");
  redirect("/");
}

export async function toggleComplete(id: string, complete: boolean) {
  await requireUserId();
  const supabase = await createClient();

  const { error } = await supabase
    .from("tasks")
    .update({ completed_at: complete ? new Date().toISOString() : null })
    .eq("id", id);

  if (error) throw error;
  revalidatePath("/", "layout");
}

// amount opcional — se nao passar, usa daily_target.
export async function logDailyProgress(id: string, amount?: number) {
  await requireUserId();
  const supabase = await createClient();
  const today = todayDateString();

  const { data: task, error: fetchError } = await supabase
    .from("tasks")
    .select("*")
    .eq("id", id)
    .single();

  if (fetchError) throw fetchError;
  if (!task) throw new Error("Tarefa nao encontrada");
  if (task.last_checked_date === today) return; // ja registrado hoje

  const inc = Math.max(1, Number(amount ?? task.daily_target ?? 0));
  const newProgress = (task.total_progress ?? 0) + inc;
  const reached =
    task.total_target != null && newProgress >= task.total_target;

  const { error } = await supabase
    .from("tasks")
    .update({
      total_progress: newProgress,
      last_checked_date: today,
      completed_at: reached ? new Date().toISOString() : task.completed_at,
    })
    .eq("id", id);

  if (error) throw error;
  revalidatePath("/", "layout");
}

export async function deleteTask(id: string) {
  await requireUserId();
  const supabase = await createClient();

  const { error } = await supabase.from("tasks").delete().eq("id", id);
  if (error) throw error;
  revalidatePath("/", "layout");
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/login");
}
