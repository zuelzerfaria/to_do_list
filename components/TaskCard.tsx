"use client";

import { useState, useTransition } from "react";
import {
  toggleComplete,
  logDailyProgress,
  deleteTask,
} from "@/lib/tasks";
import { CATEGORY_LABEL, taskColor, type Task } from "@/lib/types";
import {
  todayDateString,
  daysBetweenInclusive,
  formatDateBr,
} from "@/lib/date";

type PaceColor = "red" | "blue" | "green";

function pace(task: Task, today: string): PaceColor {
  if (!task.has_daily_goal || !task.daily_target) return "blue";
  const startYmd = task.created_at.slice(0, 10);
  const days = daysBetweenInclusive(startYmd, today);
  const expected = days * task.daily_target;
  if (task.total_progress < expected) return "red";
  if (task.total_progress > expected) return "green";
  return "blue";
}

const PACE_CLASS: Record<PaceColor, string> = {
  red: "bg-red-500",
  blue: "bg-blue-500",
  green: "bg-green-500",
};

const PACE_LABEL: Record<PaceColor, string> = {
  red: "atrasado",
  blue: "em dia",
  green: "adiantado",
};

export function TaskCard({ task }: { task: Task }) {
  const [isPending, startTransition] = useTransition();
  const [amount, setAmount] = useState<number>(task.daily_target ?? 1);
  const isCompleted = task.completed_at != null;
  const today = todayDateString();
  const checkedToday = task.last_checked_date === today;
  const color = taskColor(task);

  function onToggle() {
    startTransition(() => toggleComplete(task.id, !isCompleted));
  }

  function onLog() {
    if (checkedToday || isCompleted) return;
    startTransition(() => logDailyProgress(task.id, amount));
  }

  function onDelete() {
    if (!confirm("Excluir esta tarefa?")) return;
    startTransition(() => deleteTask(task.id));
  }

  const paceColor = pace(task, today);
  const progressPct =
    task.has_daily_goal && task.total_target
      ? Math.min(100, (task.total_progress / task.total_target) * 100)
      : 0;

  return (
    <li
      className={`rounded-lg border border-black/10 dark:border-white/15 p-4 transition ${
        isPending ? "opacity-60" : ""
      }`}
      style={{ borderLeft: `4px solid ${color}` }}
    >
      <div className="flex items-start gap-3">
        {!task.has_daily_goal && (
          <input
            type="checkbox"
            checked={isCompleted}
            onChange={onToggle}
            disabled={isPending}
            className="mt-1 size-5 shrink-0 cursor-pointer accent-foreground"
            aria-label="Concluir tarefa"
          />
        )}

        <div className="flex-1 min-w-0">
          <div className="flex items-baseline gap-2 flex-wrap">
            <h3
              className={`font-medium ${
                isCompleted ? "line-through opacity-60" : ""
              }`}
            >
              {task.title}
            </h3>
            <span
              className="text-xs rounded px-2 py-0.5 text-white"
              style={{ backgroundColor: color }}
            >
              {CATEGORY_LABEL[task.category]}
            </span>
            {task.show_on_main && (
              <span className="text-xs rounded bg-yellow-200 dark:bg-yellow-700/40 px-2 py-0.5">
                ★ Principal
              </span>
            )}
            {task.due_date && (
              <span className="text-xs opacity-80">
                📅 {formatDateBr(task.due_date + "T12:00:00Z")}
              </span>
            )}
          </div>

          {task.description && (
            <p className="text-sm opacity-80 mt-1">{task.description}</p>
          )}

          {task.has_daily_goal && (
            <div className="mt-3 space-y-2">
              <div className="flex items-center justify-between gap-2 text-sm">
                <span>
                  Progresso: <strong>{task.total_progress}</strong>
                  {task.total_target ? ` / ${task.total_target}` : ""}{" "}
                  {task.unit ?? ""}
                </span>
                <span className="text-xs opacity-70">
                  meta diaria: {task.daily_target} {task.unit ?? ""} ·{" "}
                  <span className={`font-medium pace-${paceColor}`}>
                    {PACE_LABEL[paceColor]}
                  </span>
                </span>
              </div>

              {task.total_target ? (
                <div className="h-2 bg-black/10 dark:bg-white/15 rounded overflow-hidden">
                  <div
                    className={`h-full ${PACE_CLASS[paceColor]} transition-all`}
                    style={{ width: `${progressPct}%` }}
                  />
                </div>
              ) : null}

              <div className="flex items-center gap-2">
                <input
                  type="number"
                  min={1}
                  value={amount}
                  onChange={(e) =>
                    setAmount(Math.max(1, Number(e.target.value) || 1))
                  }
                  disabled={checkedToday || isPending || isCompleted}
                  className="w-20 rounded border border-black/15 dark:border-white/20 bg-transparent px-2 py-1 text-sm"
                />
                <span className="text-sm opacity-70">{task.unit ?? ""}</span>
                <button
                  type="button"
                  onClick={onLog}
                  disabled={checkedToday || isPending || isCompleted}
                  className="text-sm rounded bg-foreground text-background px-3 py-1 font-medium disabled:opacity-50"
                >
                  {checkedToday ? "feito hoje ✓" : "registrar"}
                </button>
              </div>
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={onDelete}
          disabled={isPending}
          className="text-xs opacity-50 hover:opacity-100 hover:text-red-600"
          aria-label="Excluir"
        >
          ✕
        </button>
      </div>
    </li>
  );
}
