import { useEffect, useState } from "react";
import { inventoryApi, storeApi } from "@/api/client";
import type { Inventory, Store } from "@/types";
import { Card, CardContent } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { PageHeader, LoadingPage, EmptyState } from "@/components/layout/PageHeader";
import { Boxes, Package as PackageIcon, AlertTriangle } from "lucide-react";
import { extractContent } from "@/lib/utils";
import toast from "react-hot-toast";

export default function InventoryPage() {
  const [stores, setStores] = useState<Store[]>([]);
  const [selectedStoreId, setSelectedStoreId] = useState<string>("");
  const [inventory, setInventory] = useState<Inventory[]>([]);
  const [loading, setLoading] = useState(true);
  const [fetching, setFetching] = useState(false);

  useEffect(() => {
    storeApi.getAll().then(({ data }) => {
      const storeList = extractContent<Store>(data);
      setStores(storeList);
      if (storeList.length > 0) setSelectedStoreId(String(storeList[0].id));
    }).catch(() => toast.error("Failed to load stores"))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (!selectedStoreId) return;
    setFetching(true);
    inventoryApi.getByStore(Number(selectedStoreId))
      .then(({ data }) => setInventory(data))
      .catch(() => { setInventory([]); toast.error("Failed to load inventory"); })
      .finally(() => setFetching(false));
  }, [selectedStoreId]);

  if (loading) return <LoadingPage />;

  const totalItems = inventory.reduce((sum, i) => sum + i.quantity, 0);
  const lowStockItems = inventory.filter((i) => i.quantity < 10);

  return (
    <div>
      <PageHeader
        title="Inventory"
        description="View stock levels across your stores"
        actions={
          <Select value={selectedStoreId} onValueChange={setSelectedStoreId}>
            <SelectTrigger className="w-64">
              <SelectValue placeholder="Select a store" />
            </SelectTrigger>
            <SelectContent>
              {stores.map((s) => (
                <SelectItem key={s.id} value={String(s.id)}>{s.name}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        }
      />

      {/* Summary cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <Card>
          <CardContent className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-blue-500/10 flex items-center justify-center">
              <Boxes className="w-6 h-6 text-blue-600" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Total Items</p>
              <p className="text-2xl font-bold">{totalItems}</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-emerald-500/10 flex items-center justify-center">
              <PackageIcon className="w-6 h-6 text-emerald-600" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Products</p>
              <p className="text-2xl font-bold">{inventory.length}</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-amber-500/10 flex items-center justify-center">
              <AlertTriangle className="w-6 h-6 text-amber-600" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Low Stock (&lt;10)</p>
              <p className="text-2xl font-bold">{lowStockItems.length}</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Inventory table */}
      {fetching ? (
        <LoadingPage text="Loading inventory..." />
      ) : inventory.length === 0 ? (
        <EmptyState
          icon={<Boxes className="w-8 h-8 text-muted-foreground" />}
          title="No inventory data"
          description={selectedStoreId ? "This store has no inventory yet" : "Select a store to view inventory"}
        />
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border">
                <th className="text-left py-3 px-4 font-medium text-muted-foreground">Product</th>
                <th className="text-center py-3 px-4 font-medium text-muted-foreground">Quantity</th>
                <th className="text-left py-3 px-4 font-medium text-muted-foreground">Status</th>
              </tr>
            </thead>
            <tbody>
              {inventory.map((item) => (
                <tr key={item.id} className="border-b border-border/50 hover:bg-muted/50 transition-colors">
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-lg bg-violet-500/10 flex items-center justify-center">
                        <PackageIcon className="w-4 h-4 text-violet-600" />
                      </div>
                      <span className="font-medium">{item.productName}</span>
                    </div>
                  </td>
                  <td className="py-3 px-4 text-center">
                    <span className={`text-lg font-bold ${item.quantity < 10 ? "text-red-500" : item.quantity < 20 ? "text-amber-500" : "text-emerald-600"}`}>
                      {item.quantity}
                    </span>
                  </td>
                  <td className="py-3 px-4">
                    {item.quantity === 0 ? (
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400">
                        Out of Stock
                      </span>
                    ) : item.quantity < 10 ? (
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400">
                        Low Stock
                      </span>
                    ) : (
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-400">
                        In Stock
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
