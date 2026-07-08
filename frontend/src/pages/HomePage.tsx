import { Target } from "lucide-react";
import { useNavigate } from "react-router-dom";
import type { RankingProfile } from "@/types/api";
import { useProfile } from "@/features/profile/ProfileContext";
import { buildDefaultProfile } from "@/features/profile/profileDefaults";
import { ProfileForm } from "@/features/profile/ProfileForm";
import { useFilters } from "@/hooks/useFilters";
import { ErrorState, LoadingState } from "@/components/ui/QueryState";

export function HomePage() {
  const navigate = useNavigate();
  const { profile, setProfile } = useProfile();
  const { data: filters, isLoading, isError } = useFilters();

  const handleSubmit = (next: RankingProfile) => {
    setProfile(next);
    navigate("/ranking");
  };

  return (
    <div className="space-y-8">
      <section className="text-center">
        <span className="mb-4 inline-flex items-center gap-2 rounded-full border border-pitch-500/30 bg-pitch-500/10 px-3 py-1 text-xs font-medium text-pitch-300">
          <Target className="h-3.5 w-3.5" /> Scouting dashboard
        </span>
        <h1 className="mx-auto max-w-2xl text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
          Define the player profile you need, get a ranked shortlist of who fits
        </h1>
        <p className="mx-auto mt-3 max-w-xl text-slate-400">
          Set the position, filters and the metrics that matter. Every candidate is scored on fit
          and comes with a transparent breakdown of why.
        </p>
      </section>

      {isLoading && <LoadingState label="Loading options…" />}
      {isError && <ErrorState message="Could not reach the scouting API." />}
      {filters && (
        <ProfileForm
          filters={filters}
          initial={profile ?? buildDefaultProfile(filters)}
          onSubmit={handleSubmit}
        />
      )}
    </div>
  );
}
