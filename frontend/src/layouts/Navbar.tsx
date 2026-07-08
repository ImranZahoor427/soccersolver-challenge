import { ListOrdered, Search, SlidersHorizontal } from "lucide-react";
import { NavLink } from "react-router-dom";
import type { ReactNode } from "react";

const LINKS: { to: string; label: string; icon: ReactNode }[] = [
  { to: "/", label: "Build Profile", icon: <SlidersHorizontal className="h-4 w-4" /> },
  { to: "/ranking", label: "Ranking", icon: <ListOrdered className="h-4 w-4" /> },
  { to: "/players", label: "Search", icon: <Search className="h-4 w-4" /> },
];

export function Navbar() {
  return (
    <header className="sticky top-0 z-20 border-b border-white/10 bg-ink-950/80 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
        <NavLink to="/" className="flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-pitch-600 font-black text-white">
            S
          </span>
          <span className="text-lg font-bold tracking-tight text-white">
            Soccer<span className="text-pitch-400">Solver</span>
          </span>
        </NavLink>
        <nav className="flex items-center gap-1">
          {LINKS.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.to === "/"}
              className={({ isActive }) =>
                `inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition ${
                  isActive ? "bg-white/10 text-white" : "text-slate-400 hover:text-slate-200"
                }`
              }
            >
              {link.icon}
              <span className="hidden sm:inline">{link.label}</span>
            </NavLink>
          ))}
        </nav>
      </div>
    </header>
  );
}
