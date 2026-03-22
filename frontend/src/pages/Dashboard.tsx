import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Package, CheckCircle, Wrench, AlertCircle } from "lucide-react";
import type { PaginatedResponse, Asset } from "@/types";

export function Dashboard() {
  const { data } = useQuery({
    queryKey: ["assets", "summary"],
    queryFn: () => api.get<PaginatedResponse<Asset>>("/assets?page_size=100").then((r) => r.data),
  });

  const assets = data?.items ?? [];
  const total = data?.total ?? 0;
  const active = assets.filter((a) => a.status === "active").length;
  const maintenance = assets.filter((a) => a.status === "maintenance").length;
  const retired = assets.filter((a) => a.status === "retired").length;

  const cards = [
    { label: "Total Assets", value: total, icon: Package, color: "text-blue-500" },
    { label: "Active", value: active, icon: CheckCircle, color: "text-green-500" },
    { label: "In Maintenance", value: maintenance, icon: Wrench, color: "text-yellow-500" },
    { label: "Retired", value: retired, icon: AlertCircle, color: "text-red-500" },
  ];

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-2xl font-semibold text-foreground">Dashboard</h1>
        <p className="text-sm text-muted-foreground mt-1">Overview of your asset inventory</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {cards.map(({ label, value, icon: Icon, color }) => (
          <Card key={label}>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">{label}</CardTitle>
              <Icon size={18} className={color} />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-foreground">{value}</div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
