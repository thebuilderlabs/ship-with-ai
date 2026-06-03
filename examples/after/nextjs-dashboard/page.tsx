import type { Metadata } from "next";
import { Suspense } from "react";
import { DashboardStats } from "./dashboard-stats";
import { DashboardActivity } from "./dashboard-activity";
import { DashboardChart } from "./dashboard-chart";
import { StatsSkeletons, ActivitySkeleton, ChartSkeleton } from "./loading";
import {
  getDashboardStats,
  getRecentActivity,
  getRevenueByMonth,
} from "./dashboard-queries";

// Static metadata — no need for generateMetadata here (architecture.mdc)
export const metadata: Metadata = {
  title: "Dashboard",
  description: "Overview of your application metrics and activity.",
};

// Server Component — no "use client" needed; fetches data at the server
// and streams UI with Suspense boundaries (architecture.mdc)
export default async function DashboardPage() {
  // Parallel data fetching — don't waterfall sequential awaits (data-fetching.mdc)
  const [stats, activity, revenue] = await Promise.all([
    getDashboardStats(),
    getRecentActivity(),
    getRevenueByMonth(),
  ]);

  return (
    <div className="flex flex-col gap-6 p-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
        <p className="text-muted-foreground">
          Your application overview and recent activity.
        </p>
      </div>

      {/* Each section wrapped in Suspense for granular streaming (architecture.mdc) */}
      <Suspense fallback={<StatsSkeletons />}>
        <DashboardStats stats={stats} />
      </Suspense>

      <div className="grid gap-6 lg:grid-cols-7">
        <Suspense fallback={<ChartSkeleton />}>
          <DashboardChart data={revenue} />
        </Suspense>

        <Suspense fallback={<ActivitySkeleton />}>
          <DashboardActivity activity={activity} />
        </Suspense>
      </div>
    </div>
  );
}
