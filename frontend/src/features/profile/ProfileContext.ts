import { createContext, useContext } from "react";
import type { RankingProfile } from "@/types/api";

export interface ProfileContextValue {
  profile: RankingProfile | null;
  setProfile: (profile: RankingProfile) => void;
  clearProfile: () => void;
}

export const ProfileContext = createContext<ProfileContextValue | undefined>(undefined);

export function useProfile(): ProfileContextValue {
  const context = useContext(ProfileContext);
  if (!context) throw new Error("useProfile must be used within a ProfileProvider");
  return context;
}
