import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { productApi, storeApi } from "@/api/client";
import type { Product, Store } from "@/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Spinner } from "@/components/ui/spinner";
import { PageHeader, LoadingPage, EmptyState } from "@/components/layout/PageHeader";
import { formatCurrency } from "@/lib/utils";
import { Plus, Pencil, Trash2, Package as PackageIcon, Boxes } from "lucide-react";
import { extractContent } from "@/lib/utils";
import toast from "react-hot-toast";

const productSchema = z.object({
  name: z.string().min(1, "Product name is required"),
  description: z.string().optional(),
  price: z.number().positive("Price must be greater than 0"),
  sku: z.string().optional(),
  category: z.string().optional(),
});

type ProductForm = z.infer<typeof productSchema>;

export default function ProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [stores, setStores] = useState<Store[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [stockDialogOpen, setStockDialogOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [selectedStoreId, setSelectedStoreId] = useState<string>("");
  const [selectedProductId, setSelectedProductId] = useState<number>(0);
  const [stockQuantity, setStockQuantity] = useState<number>(0);
  const [saving, setSaving] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ProductForm>({
    resolver: zodResolver(productSchema),
  });

  const load = async () => {
    try {
      const [productsRes, storesRes] = await Promise.all([
        productApi.getAll(),
        storeApi.getAll(),
      ]);
      setProducts(extractContent<Product>(productsRes.data));
      setStores(extractContent<Store>(storesRes.data));
    } catch {
      toast.error("Failed to load data");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const openCreate = () => {
    setEditingProduct(null);
    reset({ name: "", description: "", price: 0, sku: "", category: "" });
    setDialogOpen(true);
  };

  const openEdit = (product: Product) => {
    setEditingProduct(product);
    reset(product);
    setDialogOpen(true);
  };

  const openAddStock = (product: Product) => {
    setSelectedProductId(product.id);
    setSelectedStoreId("");
    setStockQuantity(0);
    setStockDialogOpen(true);
  };

  const onSubmit = async (data: ProductForm) => {
    setSaving(true);
    try {
      if (editingProduct) {
        await productApi.update(editingProduct.id, data);
        toast.success("Product updated successfully");
      } else {
        await productApi.create(data);
        toast.success("Product created successfully");
      }
      setDialogOpen(false);
      load();
    } catch (err: any) {
      toast.error(err?.response?.data?.message || "Operation failed");
    } finally {
      setSaving(false);
    }
  };

  const handleAddStock = async () => {
    if (!selectedStoreId) { toast.error("Select a store"); return; }
    if (stockQuantity <= 0) { toast.error("Quantity must be > 0"); return; }
    setSaving(true);
    try {
      await productApi.addStock(Number(selectedStoreId), { productId: selectedProductId, quantity: stockQuantity });
      toast.success("Stock added successfully");
      setStockDialogOpen(false);
    } catch (err: any) {
      toast.error(err?.response?.data?.message || "Failed to add stock");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Delete this product?")) return;
    try {
      await productApi.delete(id);
      toast.success("Product deleted");
      load();
    } catch { toast.error("Failed to delete"); }
  };

  if (loading) return <LoadingPage />;

  return (
    <div>
      <PageHeader
        title="Products"
        description="Manage your product catalog"
        actions={
          <div className="flex gap-3">
            <Button variant="outline" onClick={() => {}} className="gap-2" disabled>
              <Boxes className="w-4 h-4" /> Add Stock
            </Button>
            <Button onClick={openCreate} className="gap-2">
              <Plus className="w-4 h-4" /> Add Product
            </Button>
          </div>
        }
      />

      {products.length === 0 ? (
        <EmptyState
          icon={<PackageIcon className="w-8 h-8 text-muted-foreground" />}
          title="No products yet"
          description="Add your first product to get started"
        />
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border">
                <th className="text-left py-3 px-4 font-medium text-muted-foreground">Product</th>
                <th className="text-left py-3 px-4 font-medium text-muted-foreground">SKU</th>
                <th className="text-left py-3 px-4 font-medium text-muted-foreground">Category</th>
                <th className="text-right py-3 px-4 font-medium text-muted-foreground">Price</th>
                <th className="text-right py-3 px-4 font-medium text-muted-foreground">Actions</th>
              </tr>
            </thead>
            <tbody>
              {products.map((product) => (
                <tr key={product.id} className="border-b border-border/50 hover:bg-muted/50 transition-colors">
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-lg bg-emerald-500/10 flex items-center justify-center">
                        <PackageIcon className="w-4 h-4 text-emerald-600" />
                      </div>
                      <div>
                        <p className="font-medium">{product.name}</p>
                        {product.description && <p className="text-xs text-muted-foreground truncate max-w-[200px]">{product.description}</p>}
                      </div>
                    </div>
                  </td>
                  <td className="py-3 px-4 font-mono text-xs">{product.sku || "—"}</td>
                  <td className="py-3 px-4">{product.category || "—"}</td>
                  <td className="py-3 px-4 text-right font-medium">{formatCurrency(product.price)}</td>
                  <td className="py-3 px-4 text-right">
                    <div className="flex justify-end gap-1">
                      <Button variant="ghost" size="sm" className="h-8 gap-1" onClick={() => openAddStock(product)}>
                        <Boxes className="w-3.5 h-3.5" /> Stock
                      </Button>
                      <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => openEdit(product)}>
                        <Pencil className="w-4 h-4" />
                      </Button>
                      <Button variant="ghost" size="icon" className="h-8 w-8 text-red-500 hover:text-red-600 hover:bg-red-500/10" onClick={() => handleDelete(product.id)}>
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Product Create/Edit Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editingProduct ? "Edit Product" : "Create Product"}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="space-y-2">
              <Label>Product Name *</Label>
              <Input placeholder="Wireless Mouse" {...register("name")} className={errors.name ? "border-red-500" : ""} />
              {errors.name && <p className="text-sm text-red-500">{errors.name.message}</p>}
            </div>
            <div className="space-y-2">
              <Label>Description</Label>
              <Input placeholder="Ergonomic wireless mouse" {...register("description")} />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Price *</Label>
                <Input type="number" step="0.01" {...register("price", { valueAsNumber: true })} className={errors.price ? "border-red-500" : ""} />
                {errors.price && <p className="text-sm text-red-500">{errors.price.message}</p>}
              </div>
              <div className="space-y-2">
                <Label>SKU</Label>
                <Input placeholder="WM-001" {...register("sku")} />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Category</Label>
              <Input placeholder="Electronics" {...register("category")} />
            </div>
            <div className="flex justify-end gap-3 pt-2">
              <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button>
              <Button type="submit" disabled={saving}>
                {saving ? <Spinner className="text-white" /> : editingProduct ? "Update" : "Create"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Add Stock Dialog */}
      <Dialog open={stockDialogOpen} onOpenChange={setStockDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add Stock</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Select Store *</Label>
              <Select value={selectedStoreId} onValueChange={setSelectedStoreId}>
                <SelectTrigger>
                  <SelectValue placeholder="Choose a store" />
                </SelectTrigger>
                <SelectContent>
                  {stores.map((s) => (
                    <SelectItem key={s.id} value={String(s.id)}>{s.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Quantity *</Label>
              <Input type="number" min="1" value={stockQuantity || ""} onChange={(e) => setStockQuantity(Number(e.target.value))} placeholder="Enter quantity" />
            </div>
            <div className="flex justify-end gap-3 pt-2">
              <Button variant="outline" onClick={() => setStockDialogOpen(false)}>Cancel</Button>
              <Button onClick={handleAddStock} disabled={saving}>
                {saving ? <Spinner className="text-white" /> : "Add Stock"}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
