import { cache } from "react";
import { db } from "@/lib/db";
import { users, activities, orders } from "@/lib/db/schema";
import { desc, count, sum, gte, sql } from "drizzle-orm";

// React cache deduplicates calls within a single request (data-fetching.mdc)

export const getDashboardStats = cache(async () => {
  const [userCount] = await db
    .select({ count: count() })
    .from(users);

  const [revenueResult] = await db
    .select({ total: sum(orders.amount) })
    .from(orders)
    .where(gte(orders.createdAt, sql`now() - interval '30 days'`));

  const [activeUsers] = await db
    .select({ count: count() })
    .from(users)
    .where(gte(users.lastActiveAt, sql`now() - interval '7 days'`));

  const [orderCount] = await db
    .select({ count: count() })
    .from(orders)
    .where(gte(orders.createdAt, sql`now() - interval '30 days'`));

  return {
    totalUsers: userCount?.count ?? 0,
    monthlyRevenue: Number(revenueResult?.total ?? 0),
    activeUsers: activeUsers?.count ?? 0,
    monthlyOrders: orderCount?.count ?? 0,
  };
});

export type DashboardStats = Awaited<ReturnType<typeof getDashboardStats>>;

export const getRecentActivity = cache(async (limit = 10) => {
  return db
    .select({
      id: activities.id,
      type: activities.type,
      description: activities.description,
      userName: users.name,
      userAvatar: users.avatarUrl,
      createdAt: activities.createdAt,
    })
    .from(activities)
    .innerJoin(users, sql`${activities.userId} = ${users.id}`)
    .orderBy(desc(activities.createdAt))
    .limit(limit);
});

export type RecentActivity = Awaited<ReturnType<typeof getRecentActivity>>;

export const getRevenueByMonth = cache(async () => {
  return db
    .select({
      month: sql<string>`to_char(${orders.createdAt}, 'Mon')`,
      revenue: sum(orders.amount),
    })
    .from(orders)
    .where(gte(orders.createdAt, sql`now() - interval '6 months'`))
    .groupBy(sql`to_char(${orders.createdAt}, 'Mon')`)
    .orderBy(sql`min(${orders.createdAt})`);
});

export type RevenueByMonth = Awaited<ReturnType<typeof getRevenueByMonth>>;
