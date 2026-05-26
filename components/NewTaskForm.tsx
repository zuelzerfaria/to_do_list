"use client";

import { useState, useTransition } from "react";
import { createTask } from "@/lib/tasks";
import {
  CATEGORIES,
  CATEGORY_COLOR,
  CATEGORY_LABEL,
  PALETTE,
  type Category,
} from "@/lib/types";

export function NewTaskForm() {
  const [category, setCategory] = useState<Category>("pessoal");
  const [color, setColor] = useState<string>(CATEGORY_COLOR["pessoal"]);
  const [colorTouched, setColorTouched] = useState(false);
  const [hasDailyGoal, setHasDailyGoal] = useState(false);
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function onCategoryChange(c: Category) {
    setCategory(c);
    if (!colorTouched) setColor(CATEGORY_COLOR[c]);
  }

  function handleSubmit(formData: FormData) {
    setError(null);
    formData.set("color", color);
    startTransition(async () => {
      try {
        await createTask(formData);
      } catch (e) {
        setError(e instanceof Error ? e.message : "Erro ao criar tarefa");
      }
    });
  }

  return (
    <form action={handleSubmit} className="space-y-4">
      <div className="space-y-1">
        <label htmlFor="title" className="text-sm font-medium">
          Título *
        </label>
        <input
          id="title"
          name="title"
          required
          className="w-full rounded border border-black/15 dark:border-white/20 bg-transparent px-3 py-2"
        />
      </div>

      <div className="space-y-1">
        <label htmlFor="description" className="text-sm font-medium">
          Descrição
        </label>
        <textarea
          id="description"
          name="description"
          rows={3}
          className="w-full rounded border border-black/15 dark:border-white/20 bg-transparent px-3 py-2"
        />
      </div>

      <div className="space-y-1">
        <label htmlFor="category" className="text-sm font-medium">
          Categoria
        </label>
        <select
          id="category"
          name="category"
          value={category}
          onChange={(e) => onCategoryChange(e.target.value as Category)}
          className="w-full rounded border border-black/15 dark:border-white/20 bg-transparent px-3 py-2"
        >
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {CATEGORY_LABEL[c]}
            </option>
          ))}
        </select>
      </div>

      <div className="space-y-1">
        <span className="text-sm font-medium">Cor (calendário)</span>
        <div className="flex gap-2 flex-wrap">
          {PALETTE.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => {
                setColor(c);
                setColorTouched(true);
              }}
              className={`size-7 rounded-full border-2 transition ${
                color === c
                  ? "border-foreground scale-110"
                  : "border-transparent"
              }`}
              style={{ backgroundColor: c }}
              aria-label={`Cor ${c}`}
            />
          ))}
        </div>
      </div>

      <div className="space-y-1">
        <label htmlFor="due_date" className="text-sm font-medium">
          Data (opcional, ex: entrega, reunião)
        </label>
        <input
          id="due_date"
          name="due_date"
          type="date"
          className="w-full rounded border border-black/15 dark:border-white/20 bg-transparent px-3 py-2"
        />
      </div>

      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" name="show_on_main" className="size-4" />
        Mostrar na página principal
      </label>

      <label className="flex items-center gap-2 text-sm">
        <input
          type="checkbox"
          name="has_daily_goal"
          checked={hasDailyGoal}
          onChange={(e) => setHasDailyGoal(e.target.checked)}
          className="size-4"
        />
        Subdividir em meta diária (ex: ler 10 páginas/dia)
      </label>

      {hasDailyGoal && (
        <div className="space-y-3 rounded border border-dashed border-black/15 dark:border-white/20 p-3">
          <div className="space-y-1">
            <label htmlFor="unit" className="text-sm font-medium">
              Unidade
            </label>
            <input
              id="unit"
              name="unit"
              placeholder="páginas, exercícios, minutos…"
              className="w-full rounded border border-black/15 dark:border-white/20 bg-transparent px-3 py-2"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <label htmlFor="daily_target" className="text-sm font-medium">
                Meta por dia
              </label>
              <input
                id="daily_target"
                name="daily_target"
                type="number"
                min={1}
                className="w-full rounded border border-black/15 dark:border-white/20 bg-transparent px-3 py-2"
              />
            </div>
            <div className="space-y-1">
              <label htmlFor="total_target" className="text-sm font-medium">
                Total (opcional)
              </label>
              <input
                id="total_target"
                name="total_target"
                type="number"
                min={1}
                className="w-full rounded border border-black/15 dark:border-white/20 bg-transparent px-3 py-2"
              />
            </div>
          </div>
        </div>
      )}

      {error && <p className="text-sm text-red-600">{error}</p>}

      <button
        type="submit"
        disabled={isPending}
        className="w-full rounded bg-foreground text-background py-2 font-medium disabled:opacity-50"
      >
        {isPending ? "Salvando…" : "Criar tarefa"}
      </button>
    </form>
  );
}
