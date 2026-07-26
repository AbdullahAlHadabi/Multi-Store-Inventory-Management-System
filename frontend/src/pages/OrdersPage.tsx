import { useEffect, useState } from "react";
import { useForm, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { orderApi, customerApi, storeApi, productApi } from "@/api/client";
import type { Order, Store, Product, Customer } from "@/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Spinner } from "@/components/ui/spinner";
import { PageHeader, LoadingPage, EmptyState } from "@/components/layout/PageHeader";
import { formatCurrency, formatDate } from "@/lib/utils";
import { Plus, ShoppingCart, Eye, Minus, Download } from "lucide-react";
import { extractContent } from "@/lib/utils";
import { downloadInvoicePDF } from "@/components/InvoicePDF";
import toast from "react-hot-toast";

const orderSchema = z.object({
  customerId: z.number().min(1, "Customer is required"),
  storeId: z.number().min(1, "Store is required"),
  items: z.array(z.object({
    productId: z.number().min(1, "Product is required"),
    quantity: z.number().min(1, "Quantity must be at least 1"),
  })).min(1, "At least one item is required"),
});

type OrderForm = z.infer<typeof orderSchema>;

export default function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [stores, setStores] = useState<Store[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [detailDialog, setDetailDialog] = useState<Order | null>(null);
  const [saving, setSaving] = useState(false);
  const [newCustomerName, setNewCustomerName] = useState("");
  const [newCustomerEmail, setNewCustomerEmail] = useState("");

  const {
    register,
    handleSubmit,
    control,
    watch,
    setValue,
    reset,
    formState: { errors },
  } = useForm<OrderForm>({
    resolver: zodResolver(orderSchema),
    defaultValues: { customerId: 0, storeId: 0, items: [{ productId: 0, quantity: 1 }] },
  });

  const { fields, append, remove } = useFieldArray({ control, name: "items" });

  const load = async () => {
    try {
      const [ordersRes, storesRes, productsRes, customersRes] = await Promise.allSettled([
        orderApi.getAll(),
        storeApi.getAll(),
        productApi.getAll(),
        customerApi.getAll(),
      ]);
      if (ordersRes.status === "fulfilled") setOrders(extractContent<Order>(ordersRes.value.data));
      if (storesRes.status === "fulfilled") setStores(extractContent<Store>(storesRes.value.data));
      if (productsRes.status === "fulfilled") setProducts(extractContent<Product>(productsRes.value.data));
      if (customersRes.status === "fulfilled") setCustomers(extractContent<Customer>(customersRes.value.data));
    } catch { toast.error("Failed to load data"); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const openCreate = () => {
    reset({ customerId: 0, storeId: 0, items: [{ productId: 0, quantity: 1 }] });
    setNewCustomerName("");
    setNewCustomerEmail("");
    setDialogOpen(true);
  };

  const handlePrintInvoice = async (order: Order) => {
    console.log("Download PDF clicked for order:", order.id);
    try {
      await downloadInvoicePDF(order);
      toast.success(`Invoice #${order.id} downloaded`);
    } catch (err) {
      console.error("PDF generation failed:", err);
      toast.error("Failed to generate invoice PDF");
    }
  };

  const onSubmit = async (data: OrderForm) => {
    setSaving(true);
    try {
      let customerId = data.customerId;

      if (customerId === -1) {
        if (!newCustomerName.trim()) {
          toast.error("Please enter a customer name");
          setSaving(false);
          return;
        }
        const { data: cust } = await customerApi.create({ name: newCustomerName, email: newCustomerEmail, phone: "91234567" });
        customerId = cust.id;
      }

      await orderApi.create({ ...data, customerId });
      toast.success("Order created successfully!");
      setDialogOpen(false);
      load();
    } catch (err: any) {
      toast.error(err?.response?.data?.message || "Failed to create order");
    } finally { setSaving(false); }
  };

  if (loading) return <LoadingPage />;

  return (
    <div>
      <PageHeader
        title="Orders"
        description="Create and manage customer orders"
        actions={
          <Button onClick={openCreate} className="gap-2">
            <Plus className="w-4 h-4" /> New Order
          </Button>
        }
      />

      {orders.length === 0 ? (
        <EmptyState
          icon={<ShoppingCart className="w-8 h-8 text-muted-foreground" />}
          title="No orders yet"
          description="Create your first order to get started"
        />
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border">
                <th className="text-left py-3 px-4 font-medium text-muted-foreground">Order ID</th>
                <th className="text-left py-3 px-4 font-medium text-muted-foreground">Customer</th>
                <th className="text-left py-3 px-4 font-medium text-muted-foreground">Store</th>
                <th className="text-left py-3 px-4 font-medium text-muted-foreground">Items</th>
                <th className="text-right py-3 px-4 font-medium text-muted-foreground">Total</th>
                <th className="text-left py-3 px-4 font-medium text-muted-foreground">Status</th>
                <th className="text-left py-3 px-4 font-medium text-muted-foreground">Date</th>
                <th className="text-right py-3 px-4 font-medium text-muted-foreground">Actions</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((order) => (
                <tr key={order.id} className="border-b border-border/50 hover:bg-muted/50 transition-colors">
                  <td className="py-3 px-4 font-mono text-xs">#{order.id}</td>
                  <td className="py-3 px-4">{order.customerName}</td>
                  <td className="py-3 px-4">{order.storeName}</td>
                  <td className="py-3 px-4">{order.items.length} item(s)</td>
                  <td className="py-3 px-4 text-right font-medium">{formatCurrency(order.totalAmount)}</td>
                  <td className="py-3 px-4">
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400">
                      {order.status}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-xs text-muted-foreground">{formatDate(order.orderDate)}</td>
                  <td className="py-3 px-4 text-right">
                    <div className="flex items-center justify-end gap-1">
                      <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => setDetailDialog(order)}>
                        <Eye className="w-4 h-4" />
                      </Button>
                      <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => handlePrintInvoice(order)} title="Download Invoice PDF">
                        <Download className="w-4 h-4" />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Create Order Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Create New Order</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="space-y-2">
              <Label>Customer *</Label>
              <Select value={watch("customerId") ? String(watch("customerId")) : ""} onValueChange={(v) => setValue("customerId", Number(v))}>
                <SelectTrigger className={errors.customerId ? "border-red-500" : ""}>
                  <SelectValue placeholder="Select a customer" />
                </SelectTrigger>
                <SelectContent>
                  {customers.map((c) => (
                    <SelectItem key={c.id} value={String(c.id)}>{c.name}</SelectItem>
                  ))}
                  <SelectItem value="-1">+ New Customer</SelectItem>
                </SelectContent>
              </Select>
              {errors.customerId && <p className="text-sm text-red-500">{errors.customerId.message}</p>}
            </div>

            {watch("customerId") === -1 && (
              <div className="grid grid-cols-2 gap-4 p-3 rounded-xl bg-muted/50 animate-fade-in">
                <Input placeholder="Customer name" value={newCustomerName} onChange={(e) => setNewCustomerName(e.target.value)} />
                <Input placeholder="Customer email" value={newCustomerEmail} onChange={(e) => setNewCustomerEmail(e.target.value)} />
              </div>
            )}

            <div className="space-y-2">
              <Label>Store *</Label>
              <Select value={watch("storeId") ? String(watch("storeId")) : ""} onValueChange={(v) => setValue("storeId", Number(v))}>
                <SelectTrigger className={errors.storeId ? "border-red-500" : ""}>
                  <SelectValue placeholder="Select a store" />
                </SelectTrigger>
                <SelectContent>
                  {stores.map((s) => (
                    <SelectItem key={s.id} value={String(s.id)}>{s.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.storeId && <p className="text-sm text-red-500">{errors.storeId.message}</p>}
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <Label>Order Items *</Label>
                <Button type="button" variant="outline" size="sm" className="gap-1" onClick={() => append({ productId: 0, quantity: 1 })}>
                  <Plus className="w-3.5 h-3.5" /> Add Item
                </Button>
              </div>

              {fields.map((field, index) => (
                <div key={field.id} className="flex gap-3 items-start animate-fade-in">
                  <div className="flex-1">
                    <Select value={watch(`items.${index}.productId`) ? String(watch(`items.${index}.productId`)) : ""} onValueChange={(v) => setValue(`items.${index}.productId`, Number(v))}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select product" />
                      </SelectTrigger>
                      <SelectContent>
                        {products.map((p) => (
                          <SelectItem key={p.id} value={String(p.id)}>{p.name} — {formatCurrency(p.price)}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="w-24">
                    <Input type="number" min="1" {...register(`items.${index}.quantity`, { valueAsNumber: true })} placeholder="Qty" />
                  </div>
                  {fields.length > 1 && (
                    <Button type="button" variant="ghost" size="icon" className="h-10 w-10 text-red-500" onClick={() => remove(index)}>
                      <Minus className="w-4 h-4" />
                    </Button>
                  )}
                </div>
              ))}
              {errors.items && <p className="text-sm text-red-500">{errors.items.message || errors.items?.root?.message}</p>}
            </div>

            <div className="flex justify-end gap-3 pt-2 border-t">
              <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button>
              <Button type="submit" disabled={saving}>
                {saving ? <Spinner className="text-white" /> : "Place Order"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Order Detail Dialog */}
      <Dialog open={!!detailDialog} onOpenChange={() => setDetailDialog(null)}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <div className="flex items-center justify-between">
              <DialogTitle>Order #{detailDialog?.id}</DialogTitle>
              {detailDialog && (
                <Button variant="outline" size="sm" className="gap-2" onClick={() => handlePrintInvoice(detailDialog)}>
                  <Download className="w-4 h-4" /> PDF
                </Button>
              )}
            </div>
          </DialogHeader>
          {detailDialog && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div><span className="text-muted-foreground">Customer:</span> <span className="font-medium">{detailDialog.customerName}</span></div>
                <div><span className="text-muted-foreground">Store:</span> <span className="font-medium">{detailDialog.storeName}</span></div>
                <div><span className="text-muted-foreground">Status:</span> <span className="font-medium">{detailDialog.status}</span></div>
                <div><span className="text-muted-foreground">Date:</span> <span className="font-medium">{formatDate(detailDialog.orderDate)}</span></div>
              </div>
              <div>
                <h4 className="font-medium mb-2">Items</h4>
                <div className="space-y-2">
                  {detailDialog.items.map((item, i) => (
                    <div key={i} className="flex justify-between items-center py-2 px-3 rounded-lg bg-muted/50 text-sm">
                      <div>
                        <span className="font-medium">{item.productName}</span>
                        <span className="text-muted-foreground ml-2">x{item.quantity}</span>
                      </div>
                      <span className="font-medium">{formatCurrency(item.subtotal)}</span>
                    </div>
                  ))}
                </div>
              </div>
              <div className="flex justify-between items-center pt-2 border-t text-lg font-bold">
                <span>Total</span>
                <span>{formatCurrency(detailDialog.totalAmount)}</span>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
