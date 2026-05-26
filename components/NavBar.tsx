import Link from "next/link";
import { signOut } from "@/lib/tasks";

const links = [
  { href: "/", label: "Principal" },
  { href: "/trabalho", label: "Trabalho" },
  { href: "/faculdade", label: "Faculdade" },
  { href: "/pessoal", label: "Pessoal" },
  { href: "/concluidas", label: "Concluídas" },
];

export function NavBar() {
  return (
    <nav className="border-b border-black/10 dark:border-white/15 sticky top-0 bg-background/95 backdrop-blur z-10">
      <div className="max-w-3xl mx-auto px-4 py-3 flex items-center gap-3 flex-wrap">
        <span className="font-bold mr-2">📝 Tarefas</span>
        <div className="flex gap-3 flex-wrap text-sm flex-1">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className="hover:underline whitespace-nowrap"
            >
              {l.label}
            </Link>
          ))}
        </div>
        <Link
          href="/nova"
          className="text-sm rounded bg-foreground text-background px-3 py-1.5 font-medium"
        >
          + Nova
        </Link>
        <form action={signOut}>
          <button type="submit" className="text-sm underline">
            Sair
          </button>
        </form>
      </div>
    </nav>
  );
}
