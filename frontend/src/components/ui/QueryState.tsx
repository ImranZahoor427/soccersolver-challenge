import { AlertTriangle, Loader2, SearchX } from "lucide-react";
import type { ReactNode } from "react";

function Centered({ children }: { children: ReactNode }) {
  return <div className="flex flex-col items-center justify-center gap-3 py-16 text-center">{children}</div>;
}

export function LoadingState({ label = "Loading…" }: { label?: string }) {
  return (
    <Centered>
      <Loader2 className="h-7 w-7 animate-spin text-pitch-500" />
      <p className="text-sm text-slate-400">{label}</p>
    </Centered>
  );
}

export function ErrorState({ message }: { message?: string }) {
  return (
    <Centered>
      <AlertTriangle className="h-7 w-7 text-amber-500" />
      <p className="text-sm text-slate-300">{message ?? "Something went wrong."}</p>
    </Centered>
  );
}

export function EmptyState({ message }: { message: string }) {
  return (
    <Centered>
      <SearchX className="h-7 w-7 text-slate-500" />
      <p className="text-sm text-slate-400">{message}</p>
    </Centered>
  );
}
