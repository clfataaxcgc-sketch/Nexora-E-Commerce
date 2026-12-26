import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { ChevronLeft } from 'lucide-react';
import { getOrderRequest, cancelOrderRequest } from '../api/orderApi';
import formatCurrency from '../utils/formatCurrency';
import Loader from '../components/Loader';
import EmptyState from '../components/EmptyState';

const CANCELLABLE = ['pending', 'confirmed', 'processing'];

export default function OrderDetails() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  const loadOrder = () => {
    getOrderRequest(id)
      .then(({ data }) => setOrder(data.data.order))
      .finally(() => setIsLoading(false));
  };

  useEffect(() => {
    loadOrder();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const handleCancel = async () => {
    try {
      await cancelOrderRequest(id);
      toast.success('Order cancelled');
      loadOrder();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not cancel order');
    }
  };

  if (isLoading) return <Loader fullScreen />;

  if (!order) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16 sm:px-6">
        <EmptyState title="Order not found" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <Link to="/orders" className="mb-6 inline-flex items-center gap-1 text-sm text-ink/60 hover:text-ink">
        <ChevronLeft className="h-4 w-4" /> Back to orders
      </Link>

      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-xl font-semibold text-ink">
            Order #{order._id.slice(-8).toUpperCase()}
          </h1>
          <p className="text-sm text-ink/60">{new Date(order.createdAt).toLocaleString()}</p>
        </div>
        <span className="badge badge-lg capitalize">{order.status.replace(/_/g, ' ')}</span>
      </div>

      <div className="mt-6 rounded-lg border border-line bg-white p-4">
        <h2 className="font-display text-sm font-semibold text-ink">Items</h2>
        <div className="mt-3 divide-y divide-line">
          {order.items.map((item) => (
            <div key={item.product} className="flex justify-between py-2 text-sm">
              <span>{item.name} × {item.quantity}</span>
              <span className="font-mono">{formatCurrency(item.price * item.quantity)}</span>
            </div>
          ))}
        </div>
        <div className="mt-3 space-y-1 border-t border-line pt-3 text-sm">
          <div className="flex justify-between text-ink/60">
            <span>Subtotal</span>
            <span className="font-mono">{formatCurrency(order.itemsPrice)}</span>
          </div>
          {order.discountAmount > 0 && (
            <div className="flex justify-between text-signal-teal">
              <span>Discount</span>
              <span className="font-mono">-{formatCurrency(order.discountAmount)}</span>
            </div>
          )}
          <div className="flex justify-between text-ink/60">
            <span>Shipping</span>
            <span className="font-mono">{formatCurrency(order.shippingPrice)}</span>
          </div>
          <div className="flex justify-between text-ink/60">
            <span>Tax</span>
            <span className="font-mono">{formatCurrency(order.taxPrice)}</span>
          </div>
          <div className="flex justify-between border-t border-line pt-2 text-base font-semibold">
            <span>Total</span>
            <span className="font-mono">{formatCurrency(order.totalPrice)}</span>
          </div>
        </div>
      </div>

      <div className="mt-4 rounded-lg border border-line bg-white p-4">
        <h2 className="font-display text-sm font-semibold text-ink">Shipping address</h2>
        <p className="mt-2 text-sm text-ink/70">
          {order.shippingAddress.fullName} · {order.shippingAddress.phone}
          <br />
          {order.shippingAddress.street}, {order.shippingAddress.city}
          {order.shippingAddress.state && `, ${order.shippingAddress.state}`} {order.shippingAddress.postalCode}
          <br />
          {order.shippingAddress.country}
        </p>
      </div>

      {order.statusHistory?.length > 0 && (
        <div className="mt-4 rounded-lg border border-line bg-white p-4">
          <h2 className="font-display text-sm font-semibold text-ink">Status history</h2>
          <ul className="mt-2 space-y-1 text-sm text-ink/60">
            {order.statusHistory.map((h, i) => (
              <li key={i} className="flex justify-between">
                <span className="capitalize">{h.status.replace(/_/g, ' ')}</span>
                <span className="specline">{new Date(h.changedAt).toLocaleString()}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {CANCELLABLE.includes(order.status) && (
        <button onClick={handleCancel} className="btn btn-outline btn-error btn-sm mt-6">
          Cancel order
        </button>
      )}
    </div>
  );
}
