import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { storeApi } from "@/api/client";
import type { Store } from "@/types";
import { omaniPhoneRegex, omaniPhoneMessage } from "@/lib/validators";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Spinner } from "@/components/ui/spinner";
import { PageHeader, LoadingPage, EmptyState } from "@/components/layout/PageHeader";
import { Plus, Pencil, Trash2, Store as StoreIcon } from "lucide-react";
import { extractContent } from "@/lib/utils";
import toast from "react-hot-toast";

const storeSchema = z.object({
  name: z.string().min(2, "Store name must be at least 2 characters"),
  address: z.string().optional(),
  city: z.string().optional(),
  phone: z
    .string()
    .optional()
    .refine(
      (val) => !val || omaniPhoneRegex.test(val),
      { message: omaniPhoneMessage }
    ),
  email: z
    .string()
    .optional()
    .refine(
      (val) => !val || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val),
      { message: "Invalid email address" }
    ),
});

type StoreForm = z.infer<typeof storeSchema>;

export default function StoresPage() {
  const [stores, setStores] = useState<Store[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingStore, setEditingStore] = useState<Store | null>(null);
  const [saving, setSaving] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<StoreForm>({
    resolver: zodResolver(storeSchema),
  });

  const load = async () => {
    try {
      const { data } = await storeApi.getAll();
      setStores(extractContent<Store>(data));
    } catch {
      toast.error("Failed to load stores");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const openCreate = () => {
    setEditingStore(null);
    reset({ name: "", address: "", city: "", phone: "", email: "" });
    setDialogOpen(true);
  };

  const openEdit = (store: Store) => {
    setEditingStore(store);
    reset(store);
    setDialogOpen(true);
  };

  const onSubmit = async (data: StoreForm) => {
    setSaving(true);
    try {
      if (editingStore) {
        await storeApi.update(editingStore.id, data);
        toast.success("Store updated successfully");
      } else {
        await storeApi.create(data);
        toast.success("Store created successfully");
      }
      setDialogOpen(false);
      load();
    } catch (err: any) {
      toast.error(err?.response?.data?.message || "Operation failed");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Are you sure you want to delete this store?")) return;
    try {
      await storeApi.delete(id);
      toast.success("Store deleted");
      load();
    } catch {
      toast.error("Failed to delete store");
    }
  };

  if (loading) return <LoadingPage />;

  return (
    <div>
      <PageHeader
        title="Stores"
        description="Manage your store locations"
        actions={
          <Button onClick={openCreate} className="gap-2">
            <Plus className="w-4 h-4" /> Add Store
          </Button>
        }
      />

      {stores.length === 0 ? (
        <EmptyState
          icon={<StoreIcon className="w-8 h-8 text-muted-foreground" />}
          title="No stores yet"
          description="Create your first store to get started"
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {stores.map((store) => (
            <Card key={store.id} className="group hover:shadow-xl transition-all duration-300 hover:-translate-y-1">
              <CardContent>
                <div className="flex items-start justify-between mb-4">
                  <div className="w-10 h-10 rounded-xl gradient-primary flex items-center justify-center shadow-lg shadow-blue-500/20">
                    <StoreIcon className="w-5 h-5 text-white" />
                  </div>
                  <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => openEdit(store)}>
                      <Pencil className="w-4 h-4" />
                    </Button>
                    <Button variant="ghost" size="icon" className="h-8 w-8 text-red-500 hover:text-red-600 hover:bg-red-500/10" onClick={() => handleDelete(store.id)}>
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
                <h3 className="font-semibold text-lg">{store.name}</h3>
                {store.address && <p className="text-sm text-muted-foreground mt-1">{store.address}</p>}
                {store.city && <p className="text-sm text-muted-foreground">{store.city}</p>}
                {store.email && <p className="text-sm text-muted-foreground mt-1">{store.email}</p>}
                {store.phone && <p className="text-sm text-muted-foreground mt-1">{store.phone}</p>}
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editingStore ? "Edit Store" : "Create Store"}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">Store Name *</Label>
              <Input id="name" placeholder="Main Warehouse" {...register("name")} className={errors.name ? "border-red-500" : ""} />
              {errors.name && <p className="text-sm text-red-500">{errors.name.message}</p>}
            </div>
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input id="email" type="email" placeholder="store@example.com" {...register("email")} className={errors.email ? "border-red-500" : ""} />
              {errors.email && <p className="text-sm text-red-500">{errors.email.message}</p>}
            </div>
            <div className="space-y-2">
              <Label htmlFor="address">Address</Label>
              <Input id="address" placeholder="123 Main St" {...register("address")} />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="city">City</Label>
                <Input id="city" placeholder="Muscat" {...register("city")} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="phone">Phone</Label>
                <Input id="phone" placeholder="91234567" {...register("phone")} className={errors.phone ? "border-red-500" : ""} />
                {errors.phone && <p className="text-sm text-red-500">{errors.phone.message}</p>}
              </div>
            </div>
            <div className="flex justify-end gap-3 pt-2">
              <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button>
              <Button type="submit" disabled={saving}>
                {saving ? <Spinner className="text-white" /> : editingStore ? "Update" : "Create"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
