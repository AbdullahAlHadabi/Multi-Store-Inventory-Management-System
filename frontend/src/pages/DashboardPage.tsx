import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { storeApi, productApi, orderApi } from "@/api/client";
import { Card, CardContent } from "@/components/ui/card";
import { PageHeader, LoadingPage } from "@/components/layout/PageHeader";
import { formatCurrency } from "@/lib/utils";
import { Store, Package, ShoppingCart, TrendingUp, ArrowUpRight } from "lucide-react";
import toast from "react-hot-toast";

interface DashboardStats {
  totalStores: number;
  totalProducts: number;
  totalOrders: number;
  totalInventoryValue: number;
}

export default function DashboardPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [recentOrders, setRecentOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const [storesRes, productsRes, ordersRes] = await Promise.allSettled([
          storeApi.getAll(),
          productApi.getAll(),
          orderApi.getAll(),
        ]);

        const storesData = storesRes.status === "fulfilled" ? storesRes.value.data : {};
        const productsData = productsRes.status === "fulfilled" ? productsRes.value.data : {};
        const ordersData = ordersRes.status === "fulfilled" ? ordersRes.value.data : {};

        const storesList = Array.isArray(storesData) ? storesData : storesData.content ?? [];
        const productsList = Array.isArray(productsData) ? productsData : productsData.content ?? [];
        const ordersList = Array.isArray(ordersData) ? ordersData : ordersData.content ?? [];

        setStats({
          totalStores: storesList.length,
          totalProducts: productsList.length,
          totalOrders: ordersList.length,
          totalInventoryValue: 0,
        });
        setRecentOrders(ordersList.slice(-5).reverse());
      } catch {
        toast.error("Failed to load dashboard data");
        setStats({ totalStores: 0, totalProducts: 0, totalOrders: 0, totalInventoryValue: 0 });
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  if (loading) return <LoadingPage />;

  const statCards = [
    {
      title: "Total Stores",
      value: stats?.totalStores ?? 0,
      icon: Store,
      color: "from-blue-500 to-blue-600",
      shadowColor: "shadow-blue-500/20",
      link: "/stores",
    },
    {
      title: "Total Products",
      value: stats?.totalProducts ?? 0,
      icon: Package,
      color: "from-emerald-500 to-emerald-600",
      shadowColor: "shadow-emerald-500/20",
      link: "/products",
    },
    {
      title: "Total Orders",
      value: stats?.totalOrders ?? 0,
      icon: ShoppingCart,
      color: "from-violet-500 to-violet-600",
      shadowColor: "shadow-violet-500/20",
      link: "/orders",
    },
    {
      title: "Inventory Value",
      value: formatCurrency(stats?.totalInventoryValue ?? 0),
      icon: TrendingUp,
      color: "from-amber-500 to-orange-600",
      shadowColor: "shadow-amber-500/20",
      link: "/inventory",
    },
  ];

  return (
    <div>
      <PageHeader
        title="Dashboard"
        description="Overview of your multi-store inventory"
      />

      {/* Stat cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {statCards.map((stat, i) => (
          <Link key={stat.title} to={stat.link}>
            <Card className="group hover:shadow-xl transition-all duration-300 hover:-translate-y-1 cursor-pointer">
              <CardContent className="flex items-start justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">{stat.title}</p>
                  <p className="text-3xl font-bold mt-1">{stat.value}</p>
                </div>
                <div
                  className={`w-12 h-12 rounded-xl bg-gradient-to-br ${stat.color} flex items-center justify-center shadow-lg ${stat.shadowColor} group-hover:scale-110 transition-transform duration-300`}
                >
                  <stat.icon className="w-6 h-6 text-white" />
                </div>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>

      {/* Recent orders */}
      <Card className="animate-fade-in">
        <CardContent>
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-semibold">Recent Orders</h2>
            <Link
              to="/orders"
              className="text-sm text-primary hover:underline flex items-center gap-1"
            >
              View all <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {recentOrders.length === 0 ? (
            <p className="text-muted-foreground text-center py-8">No orders yet</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border">
                    <th className="text-left py-3 px-2 font-medium text-muted-foreground">Order ID</th>
                    <th className="text-left py-3 px-2 font-medium text-muted-foreground">Customer</th>
                    <th className="text-left py-3 px-2 font-medium text-muted-foreground">Store</th>
                    <th className="text-left py-3 px-2 font-medium text-muted-foreground">Total</th>
                    <th className="text-left py-3 px-2 font-medium text-muted-foreground">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {recentOrders.map((order: any) => (
                    <tr key={order.id} className="border-b border-border/50 hover:bg-muted/50 transition-colors">
                      <td className="py-3 px-2 font-mono text-xs">#{order.id}</td>
                      <td className="py-3 px-2">{order.customerName}</td>
                      <td className="py-3 px-2">{order.storeName}</td>
                      <td className="py-3 px-2 font-medium">{formatCurrency(order.totalAmount)}</td>
                      <td className="py-3 px-2">
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400">
                          {order.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
