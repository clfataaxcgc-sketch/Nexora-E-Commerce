import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Link } from 'react-router-dom';
import { getAllOrdersRequest, updateOrderStatusRequest } from '../../api/orderApi';
import formatCurrency from '../../utils/formatCurrency';
import Loader from '../../components/Loader';

const STATUSES = ['pending', 'confirmed', 'processing', 'shipped', 'out_for_delivery', 'delivered', 'cancelled', 'refunded'];

export default function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  const loadOrders = () => {
    getAllOrdersRequest({ limit: 50 })
      .then(({ data }) => setOrders(data.data.orders))
      .finally(() => setIsLoading(false));
  };

  useEffect(loadOrders, []);

  const handleStatusChange = async (id, status) => {
    try {
      await updateOrderStatusRequest(id, status);
      toast.success('Order status updated');
      loadOrders();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not update status');
    }
  };

  if (isLoading) return <Loader />;

  return (
    <div>
      <h1 className="font-display text-2xl font-semibold text-ink">Orders</h1>

      <div className="mt-6 overflow-x-auto rounded-lg border border-line bg-white">
        <table className="table table-sm">
          <thead>
            <tr>
              <th>Order</th>
              <th>Customer</th>
              <th>Total</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {orders.map((order) => (
              <tr key={order._id}>
                <td>
                  <Link to={`/orders/${order._id}`} className="specline hover:text-brand">
                    #{order._id.slice(-8).toUpperCase()}
                  </Link>
                </td>
                <td>{order.user?.name || 'Deleted user'}</td>
                <td className="font-mono">{formatCurrency(order.totalPrice)}</td>
                <td>
                  <select
                    value={order.status}
                    onChange={(e) => handleStatusChange(order._id, e.target.value)}
                    className="select select-bordered select-xs"
                  >
                    {STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {s.replace(/_/g, ' ')}
                      </option>
                    ))}
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {orders.length === 0 && <p className="p-6 text-center text-sm text-ink/50">No orders yet.</p>}
      </div>
    </div>
  );
}
