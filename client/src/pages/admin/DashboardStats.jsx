import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getDashboardStatsRequest } from '../../api/dashboardApi';
import formatCurrency from '../../utils/formatCurrency';
import Loader from '../../components/Loader';

const StatCard = ({ label, value }) => (
  <div className="rounded-lg border border-line bg-white p-4">
    <p className="specline">{label}</p>
    <p className="mt-1 font-display text-2xl font-semibold text-ink">{value}</p>
  </div>
);

export default function DashboardStats() {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    getDashboardStatsRequest().then(({ data }) => setStats(data.data));
  }, []);

  if (!stats) return <Loader />;

  const { totals, lowStockProducts, recentOrders, bestSellers } = stats;

  return (
    <div>
      <h1 className="font-display text-2xl font-semibold text-ink">Overview</h1>

      <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
        <StatCard label="Revenue" value={formatCurrency(totals.revenue)} />
        <StatCard label="Orders" value={totals.orders} />
        <StatCard label="Sales" value={totals.sales} />
        <StatCard label="Customers" value={totals.customers} />
        <StatCard label="In stock" value={totals.productsInStock} />
      </div>

      <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-lg border border-line bg-white p-4">
          <h2 className="font-display text-sm font-semibold text-ink">Recent orders</h2>
          <div className="mt-3 divide-y divide-line">
            {recentOrders.length === 0 && <p className="py-4 text-sm text-ink/50">No orders yet.</p>}
            {recentOrders.map((order) => (
              <Link
                key={order._id}
                to={`/orders/${order._id}`}
                className="flex items-center justify-between py-2 text-sm hover:text-brand"
              >
                <span>{order.user?.name || 'Deleted user'}</span>
                <span className="font-mono">{formatCurrency(order.totalPrice)}</span>
              </Link>
            ))}
          </div>
        </div>

        <div className="rounded-lg border border-line bg-white p-4">
          <h2 className="font-display text-sm font-semibold text-ink">Best sellers</h2>
          <div className="mt-3 divide-y divide-line">
            {bestSellers.length === 0 && <p className="py-4 text-sm text-ink/50">No sales data yet.</p>}
            {bestSellers.map((p) => (
              <div key={p._id} className="flex items-center justify-between py-2 text-sm">
                <span className="line-clamp-1">{p.name}</span>
                <span className="specline">{p.unitsSold} sold</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {lowStockProducts.length > 0 && (
        <div className="mt-6 rounded-lg border border-signal-coral/30 bg-signal-coral/5 p-4">
          <h2 className="font-display text-sm font-semibold text-signal-coral">Low stock</h2>
          <div className="mt-3 divide-y divide-line">
            {lowStockProducts.map((p) => (
              <div key={p._id} className="flex items-center justify-between py-2 text-sm">
                <span>{p.name}</span>
                <span className="specline">{p.stock} left · {p.sku}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
