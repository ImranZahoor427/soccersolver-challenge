import { useCallback, useMemo, useState, type ReactNode } from "react";
import type { RankingProfile } from "@/types/api";
import { ProfileContext } from "@/features/profile/ProfileContext";

const STORAGE_KEY = "soccersolver.profile";

function readStoredProfile(): RankingProfile | null {
  const raw = sessionStorage.getItem(STORAGE_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as RankingProfile;
  } catch {
    return null;
  }
}

/** Holds the active scouting profile and persists it for the browser session. */
export function ProfileProvider({ children }: { children: ReactNode }) {
  const [profile, setProfileState] = useState<RankingProfile | null>(readStoredProfile);

  const setProfile = useCallback((next: RankingProfile) => {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    setProfileState(next);
  }, []);

  const clearProfile = useCallback(() => {
    sessionStorage.removeItem(STORAGE_KEY);
    setProfileState(null);
  }, []);

  const value = useMemo(
    () => ({ profile, setProfile, clearProfile }),
    [profile, setProfile, clearProfile],
  );

  return <ProfileContext.Provider value={value}>{children}</ProfileContext.Provider>;
}
