import { useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import type { Asset } from "@/types";

const schema = z.object({
  name: z.string().min(1, "Name is required"),
  description: z.string().optional(),
  category: z.enum(["hardware","software","furniture","vehicle","other"]),
  status: z.enum(["active","inactive","maintenance","retired"]),
  serial_number: z.string().optional(),
  location: z.string().optional(),
});

type FormData = z.infer<typeof schema>;

export function AssetForm() {
  const { id } = useParams<{ id: string }>();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const { data: asset } = useQuery({
    queryKey: ["asset", id],
    queryFn: () => api.get<Asset>(`/assets/${id}`).then((r) => r.data),
    enabled: isEdit,
  });

  const { register, handleSubmit, reset, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { status: "active", category: "hardware" },
  });

  useEffect(() => {
    if (asset) reset({ ...asset, description: asset.description ?? "", serial_number: asset.serial_number ?? "", location: asset.location ?? "" });
  }, [asset, reset]);

  const mutation = useMutation({
    mutationFn: (data: FormData) =>
      isEdit ? api.patch(`/assets/${id}`, data) : api.post("/assets", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["assets"] });
      navigate("/assets");
    },
  });

  return (
    <div className="p-8 max-w-xl">
      <h1 className="text-2xl font-semibold mb-6">{isEdit ? "Edit Asset" : "New Asset"}</h1>
      <form onSubmit={handleSubmit((d) => mutation.mutate(d))} className="space-y-4">
        <div>
          <label className="text-sm font-medium">Name</label>
          <Input {...register("name")} className="mt-1" />
          {errors.name && <p className="text-xs text-destructive mt-1">{errors.name.message}</p>}
        </div>
        <div>
          <label className="text-sm font-medium">Description</label>
          <Input {...register("description")} className="mt-1" />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="text-sm font-medium">Category</label>
            <Select {...register("category")} className="mt-1 w-full">
              {["hardware","software","furniture","vehicle","other"].map((c) => <option key={c} value={c}>{c}</option>)}
            </Select>
          </div>
          <div>
            <label className="text-sm font-medium">Status</label>
            <Select {...register("status")} className="mt-1 w-full">
              {["active","inactive","maintenance","retired"].map((s) => <option key={s} value={s}>{s}</option>)}
            </Select>
          </div>
        </div>
        <div>
          <label className="text-sm font-medium">Serial Number</label>
          <Input {...register("serial_number")} className="mt-1" />
        </div>
        <div>
          <label className="text-sm font-medium">Location</label>
          <Input {...register("location")} className="mt-1" />
        </div>
        <div className="flex gap-3 pt-2">
          <Button type="submit" disabled={mutation.isPending}>{mutation.isPending ? "Saving…" : "Save"}</Button>
          <Button type="button" variant="outline" onClick={() => navigate("/assets")}>Cancel</Button>
        </div>
        {mutation.isError && <p className="text-xs text-destructive">Failed to save asset.</p>}
      </form>
    </div>
  );
}
