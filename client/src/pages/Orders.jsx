import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getMyOrdersRequest } from '../api/orderApi';
import formatCurrency from '../utils/formatCurrency';
import Loader from '../components/Loader';
import EmptyState from '../components/EmptyState';

const statusColors = {
  pending: 'badge-warning',
  confirmed: 'badge-info',
  processing: 'badge-info',
  shipped: 'badge-info',
  out_for_delivery: 'badge-info',
  delivered: 'badge-success',
  cancelled: 'badge-error',
  refunded: 'badge-error',
};

export default function Orders() {
  const [orders, setOrders] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    getMyOrdersRequest()
      .then(({ data }) => setOrders(data.data.orders))
      .finally(() => setIsLoading(false));
  }, []);

  if (isLoading) return <Loader fullScreen />;

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <h1 className="font-display text-2xl font-semibold text-ink">Your orders</h1>

      {orders.length === 0 ? (
        <div className="mt-6">
          <EmptyState
            title="No orders yet"
            description="Once you place an order, it'll show up here."
            action={
              <Link to="/products" className="btn btn-sm">
                Shop products
              </Link>
            }
          />
        </div>
      ) : (
        <div className="mt-6 divide-y divide-line rounded-lg border border-line bg-white">
          {orders.map((order) => (
            <Link
              key={order._id}
              to={`/orders/${order._id}`}
              className="flex items-center justify-between p-4 hover:bg-surface"
            >
              <div>
                <p className="specline">#{order._id.slice(-8).toUpperCase()}</p>
                <p className="mt-1 text-sm text-ink/60">
                  {new Date(order.createdAt).toLocaleDateString()} · {order.items.length} item
                  {order.items.length > 1 ? 's' : ''}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <span className={`badge ${statusColors[order.status] || 'badge-ghost'} badge-sm`}>
                  {order.status.replace(/_/g, ' ')}
                </span>
                <span className="font-mono text-sm font-medium">{formatCurrency(order.totalPrice)}</span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
