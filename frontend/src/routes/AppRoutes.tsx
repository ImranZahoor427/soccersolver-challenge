import { Suspense, lazy } from "react";
import { Route, Routes } from "react-router-dom";
import { RootLayout } from "@/layouts/RootLayout";
import { HomePage } from "@/pages/HomePage";
import { NotFoundPage } from "@/pages/NotFoundPage";
import { RankingPage } from "@/pages/RankingPage";
import { SearchPage } from "@/pages/SearchPage";
import { LoadingState } from "@/components/ui/QueryState";

// Code-split the chart-heavy detail view so Recharts stays out of the initial bundle.
const PlayerDetailPage = lazy(() =>
  import("@/pages/PlayerDetailPage").then((module) => ({ default: module.PlayerDetailPage })),
);

export function AppRoutes() {
  return (
    <Routes>
      <Route element={<RootLayout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/ranking" element={<RankingPage />} />
        <Route path="/players" element={<SearchPage />} />
        <Route
          path="/players/:playerId"
          element={
            <Suspense fallback={<LoadingState />}>
              <PlayerDetailPage />
            </Suspense>
          }
        />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
