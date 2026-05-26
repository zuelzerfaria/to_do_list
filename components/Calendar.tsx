import { getTasksByDueDate } from "@/lib/tasks";
import {
  nextNDays,
  weekdayShort,
  dayOfMonth,
  monthShort,
  todayDateString,
} from "@/lib/date";
import { taskColor, type Task } from "@/lib/types";

const DAYS = 14;

export async function Calendar() {
  const tasks = await getTasksByDueDate(DAYS);
  const byDay = groupByDueDate(tasks);
  const days = nextNDays(DAYS);
  const today = todayDateString();

  return (
    <aside className="w-64 shrink-0 border-l border-black/10 dark:border-white/15 bg-background/50 p-3 hidden lg:block">
      <h2 className="text-xs font-semibold uppercase opacity-60 mb-2 px-1">
        Próximos 14 dias
      </h2>
      <ul className="space-y-1">
        {days.map((ymd) => {
          const dayTasks = byDay.get(ymd) ?? [];
          const isToday = ymd === today;
          const hasTasks = dayTasks.length > 0;

          return (
            <li
              key={ymd}
              className={`rounded px-3 py-2 flex items-center gap-3 ${
                isToday
                  ? "ring-2 ring-foreground"
                  : "border border-transparent"
              } ${
                hasTasks
                  ? "bg-black/5 dark:bg-white/10"
                  : "opacity-60"
              }`}
            >
              <div className="text-center w-9 shrink-0">
                <div className="text-[10px] uppercase opacity-70">
                  {weekdayShort(ymd)}
                </div>
                <div className="text-lg font-bold leading-tight">
                  {dayOfMonth(ymd)}
                </div>
                <div className="text-[10px] opacity-70">{monthShort(ymd)}</div>
              </div>

              <div className="flex-1 min-w-0">
                {hasTasks ? (
                  <>
                    <div className="flex gap-1 mb-1">
                      {dayTasks.slice(0, 5).map((t) => (
                        <span
                          key={t.id}
                          className="size-2.5 rounded-full"
                          style={{ backgroundColor: taskColor(t) }}
                          title={t.title}
                        />
                      ))}
                      {dayTasks.length > 5 && (
                        <span className="text-[10px] opacity-70">
                          +{dayTasks.length - 5}
                        </span>
                      )}
                    </div>
                    <div className="text-xs truncate" title={dayTasks.map((t) => t.title).join(", ")}>
                      {dayTasks[0].title}
                      {dayTasks.length > 1 && (
                        <span className="opacity-60">
                          {" "}
                          +{dayTasks.length - 1}
                        </span>
                      )}
                    </div>
                  </>
                ) : (
                  <span className="text-xs opacity-50">livre</span>
                )}
              </div>
            </li>
          );
        })}
      </ul>
    </aside>
  );
}

function groupByDueDate(tasks: Task[]): Map<string, Task[]> {
  const map = new Map<string, Task[]>();
  for (const t of tasks) {
    if (!t.due_date) continue;
    if (!map.has(t.due_date)) map.set(t.due_date, []);
    map.get(t.due_date)!.push(t);
  }
  return map;
}
