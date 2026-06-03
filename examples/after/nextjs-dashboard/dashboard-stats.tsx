import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Users, DollarSign, Activity, ShoppingCart } from "lucide-react";
import type { DashboardStats as DashboardStatsType } from "./dashboard-queries";

// Server Component — purely presentational, no interactivity needed (architecture.mdc)

interface DashboardStatsProps {
  stats: DashboardStatsType;
}

const formatCurrency = (amount: number) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 0,
  }).format(amount);

const formatNumber = (n: number) =>
  new Intl.NumberFormat("en-US").format(n);

export function DashboardStats({ stats }: DashboardStatsProps) {
  const cards = [
    {
      title: "Total Users",
      value: formatNumber(stats.totalUsers),
      icon: Users,
      description: "Registered accounts",
    },
    {
      title: "Monthly Revenue",
      value: formatCurrency(stats.monthlyRevenue),
      icon: DollarSign,
      description: "Last 30 days",
    },
    {
      title: "Active Users",
      value: formatNumber(stats.activeUsers),
      icon: Activity,
      description: "Last 7 days",
    },
    {
      title: "Orders",
      value: formatNumber(stats.monthlyOrders),
      icon: ShoppingCart,
      description: "Last 30 days",
    },
  ] as const;

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {cards.map((card) => (
        <Card key={card.title}>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">
              {card.title}
            </CardTitle>
            <card.icon className="size-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{card.value}</div>
            <p className="text-xs text-muted-foreground">
              {card.description}
            </p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
