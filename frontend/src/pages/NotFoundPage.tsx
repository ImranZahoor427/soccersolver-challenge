import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/Button";

export function NotFoundPage() {
  const navigate = useNavigate();
  return (
    <div className="card flex flex-col items-center gap-4 p-16 text-center">
      <p className="text-5xl font-black text-slate-700">404</p>
      <p className="text-slate-400">This page could not be found.</p>
      <Button onClick={() => navigate("/")}>Back to profile builder</Button>
    </div>
  );
}
