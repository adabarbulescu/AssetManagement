import { useState } from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Plus, ChevronLeft, ChevronRight } from "lucide-react";
import type { Asset, AssetCategory, AssetStatus, PaginatedResponse } from "@/types";

const statusVariant: Record<AssetStatus, "success" | "warning" | "destructive" | "outline"> = {
  active: "success", inactive: "outline", maintenance: "warning", retired: "destructive",
};

export function AssetList() {
  const { user } = useAuth();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState<AssetCategory | "">("");
  const [status, setStatus] = useState<AssetStatus | "">("");
  const [sortBy, setSortBy] = useState("created_at");
  const [sortOrder, setSortOrder] = useState("desc");

  const { data, isLoading } = useQuery({
    queryKey: ["assets", page, search, category, status, sortBy, sortOrder],
    queryFn: () =>
      api.get<PaginatedResponse<Asset>>("/assets", {
        params: { page, page_size: 20, search: search || undefined, category: category || undefined, status: status || undefined, sort_by: sortBy, sort_order: sortOrder },
      }).then((r) => r.data),
  });

  const canEdit = user?.role === "admin" || user?.role === "manager";

  return (
    <div className="p-8">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Assets</h1>
          <p className="text-sm text-muted-foreground mt-1">{data?.total ?? 0} total records</p>
        </div>
        {canEdit && (
          <Link to="/assets/new">
            <Button size="sm"><Plus size={14} /> New Asset</Button>
          </Link>
        )}
      </div>

      {/* Filters */}
      <div className="mb-4 flex flex-wrap gap-3">
        <Input placeholder="Search name or serial…" value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} className="w-56" />
        <Select value={category} onChange={(e) => { setCategory(e.target.value as AssetCategory | ""); setPage(1); }} className="w-36">
          <option value="">All categories</option>
          {["hardware","software","furniture","vehicle","other"].map((c) => <option key={c} value={c}>{c}</option>)}
        </Select>
        <Select value={status} onChange={(e) => { setStatus(e.target.value as AssetStatus | ""); setPage(1); }} className="w-36">
          <option value="">All statuses</option>
          {["active","inactive","maintenance","retired"].map((s) => <option key={s} value={s}>{s}</option>)}
        </Select>
        <Select value={`${sortBy}:${sortOrder}`} onChange={(e) => { const [b,o] = e.target.value.split(":"); setSortBy(b); setSortOrder(o); }} className="w-44">
          <option value="created_at:desc">Newest first</option>
          <option value="created_at:asc">Oldest first</option>
          <option value="name:asc">Name A–Z</option>
          <option value="name:desc">Name Z–A</option>
        </Select>
      </div>

      {/* Table */}
      <div className="rounded-lg border border-border overflow-hidden bg-card">
        <table className="w-full text-sm">
          <thead className="bg-muted/50">
            <tr>
              {["Name", "Category", "Status", "Location", "Serial", ""].map((h) => (
                <th key={h} className="px-4 py-3 text-left font-medium text-muted-foreground">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {isLoading ? (
              <tr><td colSpan={6} className="px-4 py-8 text-center text-muted-foreground">Loading…</td></tr>
            ) : data?.items.length === 0 ? (
              <tr><td colSpan={6} className="px-4 py-8 text-center text-muted-foreground">No assets found.</td></tr>
            ) : data?.items.map((asset) => (
              <tr key={asset.id} className="hover:bg-muted/30 transition-colors">
                <td className="px-4 py-3 font-medium">{asset.name}</td>
                <td className="px-4 py-3 capitalize text-muted-foreground">{asset.category}</td>
                <td className="px-4 py-3"><Badge variant={statusVariant[asset.status]}>{asset.status}</Badge></td>
                <td className="px-4 py-3 text-muted-foreground">{asset.location ?? "—"}</td>
                <td className="px-4 py-3 text-muted-foreground font-mono text-xs">{asset.serial_number ?? "—"}</td>
                <td className="px-4 py-3 text-right">
                  {canEdit && <Link to={`/assets/${asset.id}/edit`} className="text-primary text-xs hover:underline">Edit</Link>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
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
