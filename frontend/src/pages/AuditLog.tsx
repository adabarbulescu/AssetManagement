import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { AuditLog as AuditLogType, PaginatedResponse } from "@/types";

const actionVariant = (action: string) => {
  if (action === "DELETE") return "destructive" as const;
  if (action === "CREATE") return "success" as const;
  if (action === "UPDATE") return "warning" as const;
  return "outline" as const;
};

export function AuditLog() {
  const [page, setPage] = useState(1);

  const { data, isLoading } = useQuery({
    queryKey: ["audit", page],
    queryFn: () => api.get<PaginatedResponse<AuditLogType>>("/audit", { params: { page, page_size: 20 } }).then((r) => r.data),
  });

  return (
    <div className="p-8">
      <div className="mb-6">
        <h1 className="text-2xl font-semibold">Audit Log</h1>
        <p className="text-sm text-muted-foreground mt-1">{data?.total ?? 0} events recorded</p>
      </div>

      <div className="rounded-lg border border-border overflow-hidden bg-card">
        <table className="w-full text-sm">
          <thead className="bg-muted/50">
            <tr>
              {["Time", "User", "Action", "Resource", "ID", "Detail"].map((h) => (
                <th key={h} className="px-4 py-3 text-left font-medium text-muted-foreground">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {isLoading ? (
              <tr><td colSpan={6} className="px-4 py-8 text-center text-muted-foreground">Loading…</td></tr>
            ) : data?.items.map((log) => (
              <tr key={log.id} className="hover:bg-muted/30 transition-colors">
                <td className="px-4 py-3 text-muted-foreground text-xs">{new Date(log.timestamp).toLocaleString()}</td>
                <td className="px-4 py-3 text-muted-foreground">{log.user_id ?? "—"}</td>
                <td className="px-4 py-3"><Badge variant={actionVariant(log.action)}>{log.action}</Badge></td>
                <td className="px-4 py-3 capitalize">{log.resource}</td>
                <td className="px-4 py-3 text-muted-foreground">{log.resource_id ?? "—"}</td>
                <td className="px-4 py-3 text-muted-foreground text-xs">{log.detail ?? "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {data && data.pages > 1 && (
        <div className="mt-4 flex items-center justify-between text-sm text-muted-foreground">
          <span>Page {data.page} of {data.pages}</span>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" disabled={page === 1} onClick={() => setPage((p) => p - 1)}><ChevronLeft size={14} /></Button>
            <Button variant="outline" size="sm" disabled={page === data.pages} onClick={() => setPage((p) => p + 1)}><ChevronRight size={14} /></Button>
          </div>
        </div>
      )}
    </div>
  );
}
